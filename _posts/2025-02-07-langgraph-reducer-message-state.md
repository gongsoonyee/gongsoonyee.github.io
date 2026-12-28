---
title: "[LangGraph] Reducer, MessagesState와 Feedback Loop"
date: 2025-02-07
categories: [AI/ML]
tags: ["LangGraph", "Reducer", "MessagesState", "Feedback Loop", "RAG"]
---

# [LangGraph] Reducer, MessagesState와 Feedback Loop

StateGraph에서 여러 노드가 동일한 상태를 업데이트한다면 기존 값은 어떻게 될까요? 검색 결과를 누적하거나 대화 메시지를 순서대로 관리하기 위해서는 상태를 병합하는 규칙이 필요합니다.

## 1. State 업데이트와 Reducer

기본적으로 상태의 필드를 갱신하면 기존 값은 새 값으로 대체됩니다. 예를 들어 검색 노드 A가 `documents=["A"]`를 반환하고 다음 노드 B가 `documents=["B"]`를 반환하면, 별도의 병합 규칙이 없을 경우 최종 결과는 B에 해당합니다.

데이터를 누적해야 하는 경우 Reducer로 병합 규칙을 지정할 수 있습니다.

```python
from typing import Annotated, TypedDict
from operator import add
from langgraph.graph import StateGraph, START, END

class SearchState(TypedDict):
    documents: Annotated[list[str], add]

def search_a(state: SearchState):
    return {"documents": ["문서 A"]}

def search_b(state: SearchState):
    return {"documents": ["문서 B"]}

builder = StateGraph(SearchState)
builder.add_node("a", search_a)
builder.add_node("b", search_b)
builder.add_edge(START, "a")
builder.add_edge("a", "b")
builder.add_edge("b", END)

graph = builder.compile()
result = graph.invoke({"documents": []})
# 예상: {"documents": ["문서 A", "문서 B"]}
```

`Annotated[list[str], add]`는 기존 리스트와 새로운 리스트를 더하는 규칙입니다. 여러 검색 노드가 병렬로 같은 필드를 갱신할 경우에도 적절한 Reducer가 있어야 상태 충돌을 피할 수 있습니다.

| 상태 값 | 적합한 병합 전략 |
| --- | --- |
| 현재 질문 | 덮어쓰기 |
| 최종 답변 | 덮어쓰기 |
| 여러 소스의 검색 결과 | 리스트 병합 또는 ID 기반 중복 제거 |
| 대화 이력 | 메시지 전용 Reducer |
| 재시도 횟수 | 명시적 덮어쓰기 또는 증가량 병합 |

## 2. Custom Reducer

강의에서 중복 문서를 제거하기 위해 `list(set(left + right))`를 사용합니다. 간단한 문자열 리스트에서는 유용하지만, 문서 순서가 바뀔 수 있습니다. 실제 RAG에서는 검색 순서가 의미를 가질 수 있으므로 순서를 유지하는 방식도 고려할 수 있습니다.

```python
def merge_unique(left: list[str], right: list[str]) -> list[str]:
    return list(dict.fromkeys(left + right))

class UniqueState(TypedDict):
    documents: Annotated[list[str], merge_unique]
```

이 예제는 문자열을 대상으로 합니다. 실제 Document를 병합한다면 문서 ID, 출처, 페이지 등의 metadata를 사용할 수 있습니다. 단순히 텍스트가 같다는 이유로 서로 다른 출처를 제거하지 않도록 주의해야 합니다.

또한 재검색 시 이전 문서가 남아 있으면 새 검색 결과를 평가하는 과정에서 문제가 생길 수 있습니다. 누적과 교체 중 어떤 정책을 쓸지 결정해야 합니다.

## 3. MessagesState

대화형 시스템에서는 사용자 메시지, AI 메시지, 도구 호출 결과가 함께 관리됩니다. LangGraph의 `add_messages`는 메시지 ID를 기준으로 새 메시지를 추가하거나 기존 메시지를 업데이트하는 Reducer입니다.

```python
from typing import Annotated, TypedDict
from langchain_core.messages import AnyMessage
from langgraph.graph.message import add_messages

class ChatState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
```

기본 메시지 필드가 정의되어 있는 `MessagesState`를 상속받으면 더 간편합니다.

```python
from langgraph.graph import MessagesState
from langchain_core.documents import Document

class RAGState(MessagesState):
    question: str
    documents: list[Document]
    grade: float
    num_generation: int
```

노드에서는 `{"messages": [response]}`처럼 새 메시지만 반환합니다. 전체 이력을 반환하면 일반 리스트 Reducer에서는 기존 항목을 중복 누적할 수 있습니다.

## 4. Feedback Loop

LLM이 한 번 생성한 답변을 최종 결과로 받아들이는 대신, 답변이 충분한지를 평가한 후 필요하면 다시 수행하도록 그래프를 구성할 수 있습니다.

```mermaid
flowchart TD
    S([START]) --> R[Retrieve and Respond]
    R --> G[Grade Answer]
    G --> C{평가 결과}
    C -->|충분| E([END])
    C -->|미달 및 재시도 가능| R
    C -->|시도 횟수 초과| F[중단 또는 불충분 표시]
    F --> E
```

강의 예제에서는 답변 평가 결과를 0~1점으로 만들고, 0.7점 미만이면 검색과 응답 생성을 반복합니다. 최대 3회 생성 후 종료하는 조건을 둡니다.

```python
from pydantic import BaseModel, Field

class GradeResponse(BaseModel):
    score: float = Field(ge=0, le=1)
    explanation: str

# llm과 grading_prompt를 정의한 상태에서 사용
grading_chain = grading_prompt | llm.with_structured_output(GradeResponse)

def grade_answer(state: RAGState):
    score = grading_chain.invoke({
        "question": state["question"],
        "context": "\n".join(d.page_content for d in state["documents"]),
        "answer": state["messages"][-1].content,
    })
    return {
        "grade": score.score,
        "num_generation": state.get("num_generation", 0) + 1,
    }

def should_retry(state: RAGState):
    if state["grade"] >= 0.7 or state["num_generation"] >= 3:
        return "end"
    return "retry"
```

## 5. 메시지 이력에서 발견할 수 있는 주의점

원본 실습의 `retrieve_and_respond()`는 마지막 메시지를 질문으로 사용합니다. 첫 요청에서는 마지막 메시지가 HumanMessage이므로 괜찮지만, 평가 후 다시 실행할 때는 직전에 생성한 AIMessage일 수 있습니다.

따라서 원래 질문을 별도 State에 저장해 두는 편이 안정적입니다. 마찬가지로 생성된 답변과 평가에 실제 사용한 검색 문서가 정확히 일치해야 합니다. 원본은 문서를 직접 검색한 후 RAG 체인에도 질문을 넘기므로 체인 내부의 검색이 중복되면 평가 문서와 생성 문서가 달라질 수 있습니다.

평가를 추가한다는 것만으로 답변 품질이 자동으로 개선되지는 않습니다. 동일한 검색과 프롬프트를 반복하면 유사한 오류가 계속 발생할 수 있고, 평가 모델도 잘못 판단할 수 있습니다.

## 정리

Reducer는 단순한 리스트 연결 기능이 아니라 State의 일관성을 정의하는 규칙입니다. Feedback Loop는 이 상태를 기반으로 반복 실행할 수 있게 하지만, 원본 질문의 유지, 문서 교체, 평가 기준, 최대 반복 횟수 그리고 최종 실패 처리까지 설계해야 합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 26–30강
- 실습 자료: `PRJ_03_LangGraph_MessageGraph.ipynb`
- 예제는 LangGraph 0.2.34 기준이며, 재시도 시 질문 참조 문제를 보완한 형태로 재구성했습니다.
