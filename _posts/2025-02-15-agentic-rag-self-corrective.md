---
title: "[Agentic RAG] Self RAG와 Corrective RAG 비교"
date: 2025-02-15
categories: [AI/ML]
tags: ["LangGraph", "Agentic RAG", "Self RAG", "Corrective RAG", "RAG Evaluation"]
---

# [Agentic RAG] Self RAG와 Corrective RAG 비교

RAG에서 검색을 사용한다고 해서 모델의 답변이 항상 정확해지는 것은 아닙니다. 검색된 문서가 질문과 관련이 없거나, 필요한 정보가 부족하거나, 모델이 문서에 없는 내용을 생성하는 등 다양한 문제가 발생할 수 있습니다.

이번 글에서는 검색과 답변 생성 과정에 평가를 추가하고 실패한 단계에 따라 다른 복구 경로를 구성하는 Self RAG와 Corrective RAG(CRAG)를 정리합니다.

## 1. RAG의 실패를 구분하기

| 실패 종류 | 의미 | 가능한 대응 |
| --- | --- | --- |
| Retrieval failure | 관련 문서를 검색하지 못함 | 쿼리 재작성, 검색 소스 변경 |
| Irrelevant context | 검색 결과에 불필요한 문서 포함 | 문서 필터링 |
| Unsupported generation | 답변이 검색 근거에 뒷받침되지 않음 | 생성 재시도, 근거 확인 |
| Unhelpful answer | 질문의 요구에 답하지 못함 | 질문 분석 또는 검색 재수행 |

모든 실패에 동일하게 검색을 반복하는 것보다는 실패 원인에 맞게 대응하는 방법이 더 합리적입니다.

## 2. Self RAG

Self-RAG 논문은 검색과 생성, 자기 평가를 위한 reflection token 등을 이용하는 접근을 제안합니다. 강의에서는 별도의 모델 학습 대신 LLM 기반 Grader들을 LangGraph의 조건부 Edge에 연결해 자기 평가 아이디어를 구현합니다.

### 구현 흐름

```mermaid
flowchart TD
    S([START]) --> R[Retrieve]
    R --> D[Grade Documents]
    D -->|관련 문서 없음| Q[Rewrite Query]
    Q --> R
    D -->|관련 문서 있음| G[Generate]
    G --> H{근거에 기반한 답변인가?}
    H -->|No| G
    H -->|Yes| A{질문에 적절한 답인가?}
    A -->|No| Q
    A -->|Yes| E([END])
    D -. 한도 도달 .-> F[근거 부족 처리]
    H -. 한도 도달 .-> F
    Q -. 한도 도달 .-> F
    F --> E
```

### Grader의 종류

- Retrieval Grader: 각 문서가 질문과 관련이 있는지 평가합니다.
- Hallucination Grader: 생성한 답변이 제공된 문서에 근거하는지 평가합니다.
- Answer Grader: 답변이 질문을 제대로 해결하는지 평가합니다.

이렇게 평가를 분리하면 문서가 적절하지 않은 경우에는 재검색을 수행하고, 문서는 적절하지만 생성이 잘못된 경우에는 답변 생성만 다시 수행할 수 있습니다.

```python
from typing import Literal, TypedDict
from pydantic import BaseModel
from langchain_core.documents import Document

class BinaryGrade(BaseModel):
    binary_score: Literal["yes", "no"]

class SelfRAGState(TypedDict, total=False):
    original_question: str
    question: str
    documents: list[Document]
    generation: str
    attempts: int

def grade_documents(state: SelfRAGState):
    docs = [
        doc for doc in state["documents"]
        if retrieval_grader.invoke({
            "question": state["question"],
            "document": doc.page_content,
        }).binary_score == "yes"
    ]
    return {"documents": docs}

def route_after_generation(state: SelfRAGState):
    if state.get("attempts", 0) >= 3:
        return "limit_reached"
    grounded = hallucination_grader.invoke({
        "documents": state["documents"],
        "generation": state["generation"],
    })
    if grounded.binary_score == "no":
        return "regenerate"
    useful = answer_grader.invoke({
        "question": state["original_question"],
        "generation": state["generation"],
    })
    return "end" if useful.binary_score == "yes" else "rewrite"
```

위 코드의 Grader는 각각 평가 프롬프트와 `llm.with_structured_output(BinaryGrade)`를 연결해 정의합니다. 생성 및 쿼리 재작성 노드가 attempts를 증가시키고 한도에 도달했을 때의 처리 경로를 따로 연결해야 합니다.

원본 실습은 질문 재작성과 답변 생성의 횟수를 `num_generations`로 함께 관리하고 일정 횟수를 넘기면 종료합니다. 이 경우에도 최종 응답이 좋은 답변이라는 보장은 없으므로 종료 상태에서 정상 성공과 제한 도달을 구분할 필요가 있습니다. 또한 쿼리가 재작성되더라도 최초 사용자 질문은 유지해야 합니다.

## 3. Corrective RAG (CRAG)

CRAG는 답변 생성 이후의 평가보다는 검색된 정보의 품질을 평가하고 보정하는 과정에 좀 더 집중합니다.

강의에서는 검색 문서의 관련성을 `correct`, `incorrect`, `ambiguous`로 분류하고, 적절하다고 판단된 정보에서 질문에 필요한 핵심 내용을 추출합니다. 유효한 지식이 없으면 질문을 재작성하고 웹 검색을 수행합니다.

```mermaid
flowchart TD
    S([START]) --> R[Retrieve]
    R --> D[Grade Documents]
    D --> K[Refine Knowledge]
    K --> C{유효한 지식이 있는가?}
    C -->|Yes| G[Generate]
    C -->|No| Q[Rewrite Question]
    Q --> W[Web Search]
    W --> G
    G --> E([END])
```

원래 CRAG의 아이디어에는 검색 평가 결과에 따른 지식 정제 및 외부 검색 보완이 포함됩니다. 강의 코드는 그 중 유효한 지식이 남아 있는지에 따라 웹 검색 경로로 분기합니다.

### Knowledge Refinement

검색 결과 전체가 항상 필요한 것은 아닙니다. 문서에서 질문과 관련된 문장이나 정보를 골라내면 생성 모델에 전달할 context를 줄일 수 있습니다.

```python
class RetrievalGrade(BaseModel):
    relevance_score: Literal["correct", "incorrect", "ambiguous"]

class RefinedKnowledge(BaseModel):
    binary_score: Literal["yes", "no"]
    knowledge_strip: str

def refine_knowledge(state):
    knowledge = []
    for doc, grade in state["retrieved_documents"]:
        if grade != "correct":
            continue
        result = knowledge_refiner.invoke({
            "question": state["question"],
            "document": doc.page_content,
        })
        if result.binary_score == "yes":
            knowledge.append(Document(
                page_content=result.knowledge_strip,
                metadata=dict(doc.metadata),
            ))
    return {"knowledge_strips": knowledge}
```

강의의 원본 구현은 정제된 텍스트로 새 Document를 생성합니다. 위 예제는 원문 출처를 확인할 수 있도록 metadata를 보존하는 형태로 재구성했습니다. 단, 모델이 정제 과정에서 내용을 변형할 수 있으므로 원문 인용이 필요한 분야에서는 원본 문서도 함께 유지해야 합니다.

웹 검색을 대체 경로로 활용하더라도 결과가 비어 있거나 상충할 수 있습니다. 원본 CRAG 코드에서는 웹 검색을 거친 뒤 바로 생성 단계로 진행하는데, 보완 구현이라면 검색 근거 부족을 반환하는 종료 조건도 두는 것이 좋겠습니다.

## 4. Adaptive / Self / Corrective RAG 비교

| 아키텍처 | 주요 판단 시점 | 초점 | 실패 시 대응 |
| --- | --- | --- | --- |
| Adaptive | 검색 전 | 어떤 전략 또는 소스가 적절한가 | 다른 경로 선택 |
| Self | 검색 후, 답변 생성 후 | 문서 및 답변의 자체 평가 | 재검색 또는 재생성 |
| Corrective | 검색 후, 생성 전 | 검색 품질의 교정 | 지식 정제, 웹 검색 |

이 구조들은 서로 배타적이지 않습니다. Adaptive 라우터로 데이터 소스를 선택하고, CRAG의 방식으로 문서를 보정한 다음 Self RAG처럼 답변의 근거와 관련성을 평가하는 구조도 가능합니다.

다만 단계를 많이 추가할수록 비용과 실행 시간이 증가하며 Grader의 잘못된 판단까지 시스템의 오류가 될 수 있습니다.

## 5. 비교 실험을 한다면

각 아키텍처가 실제로 효과가 있는지 확인하기 위해 동일한 질문 데이터셋으로 비교하는 실험을 설계할 수 있습니다.

- 단순 질문, 다중 소스 질문, 검색 결과가 없는 질문을 구분합니다.
- 동일한 Retriever, Embedding, LLM을 사용하고 실행 흐름만 변경합니다.
- 관련 문서 검색률(Recall@K), 답변의 근거 충실도, 질문 해결 여부를 평가합니다.
- 모델 호출 횟수, 재시도 횟수, 응답 시간, 토큰 비용을 같이 기록합니다.
- LLM Grader의 판단과 사람의 정답 또는 평가를 별도로 비교합니다.

이는 이후 실험을 위한 설계이며, 측정값은 아직 수집하지 않았습니다.

## 정리

Agentic RAG는 단순히 여러 에이전트를 활용하는 구조가 아니라 RAG의 실패를 어떤 기준으로 판단하고 어떻게 복구할 것인지를 설계하는 방식으로 이해할 수 있습니다. 상황에 맞는 복구 전략을 선택하고, 근거가 부족하면 무리하게 답변하지 않는 것이 중요합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 43–44강 및 48–49강
- 실습 자료: `PRJ_05_LangGraph_AgenticRAG.ipynb`
- Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection
- Corrective Retrieval Augmented Generation
- 논문은 강의에서 다룬 개념의 참고 제목이며, 이 글은 강의 실습 중심의 정리입니다. 예제와 성능 비교는 실제 실행 결과가 아닙니다.
