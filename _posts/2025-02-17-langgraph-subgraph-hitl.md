---
title: "[LangGraph] Subgraph와 Human-in-the-Loop 기반 RAG 워크플로우"
date: 2025-02-17
categories: [AI/ML]
tags: ["LangGraph", "Subgraph", "Agentic RAG", "Human-in-the-Loop", "Multi-source RAG"]
---

# [LangGraph] Subgraph와 Human-in-the-Loop 기반 RAG 워크플로우

Agentic RAG를 구현할 때 하나의 그래프에 모든 검색 도구, 평가 함수, 재시도 로직을 넣기 시작하면 점점 관리하기 어려워집니다. 특히 질문에 따라 여러 도메인의 자료를 같이 검색해야 한다면 검색 단계를 별도의 그래프로 분리하는 방법을 고려할 수 있습니다.

이번 글에서는 Subgraph를 활용해 여러 데이터 소스의 검색 과정을 모듈화하고, 답변 평가 및 사용자 승인 절차를 연결하는 RAG 워크플로우를 정리합니다.

## 1. Subgraph

Subgraph는 그래프를 다른 그래프의 노드처럼 활용할 수 있도록 하는 구조입니다. 검색, 문서 평가, 답변 생성 등의 여러 단계를 하나의 하위 그래프로 묶으면 상위 그래프는 큰 업무 흐름에 집중할 수 있습니다.

```mermaid
flowchart TD
    START([START]) --> S
    subgraph S[검색 Subgraph]
        A[질문 분석] --> B[메뉴 검색]
        A --> C[와인 검색]
        A --> D[웹 검색]
        B --> F[문서 평가 및 필터링]
        C --> F
        D --> F
    end
    S --> G[답변 생성]
    G --> H{답변 평가}
    H -->|불충분| R[질문 재작성]
    R --> S
    H -->|충분| END([END])
```

강의에서는 메뉴, 와인, 웹 검색에 대한 노드를 각각 정의하고, 검색 결과를 하나의 문서 목록으로 병합한 다음 문서 관련성을 평가합니다. 이후 해당 그래프를 메인 Self RAG 그래프의 검색 노드로 등록합니다.

## 2. 여러 소스에서 검색 결과 합치기

서로 다른 검색 노드가 같은 State에 문서를 추가하게 되므로 Reducer가 필요합니다.

```python
from operator import add
from typing import Annotated, TypedDict
from langchain_core.documents import Document
from langgraph.graph import StateGraph, START, END

class SearchState(TypedDict, total=False):
    question: str
    documents: Annotated[list[Document], add]
    filtered_documents: list[Document]

def search_menu(state: SearchState):
    return {"documents": [
        Document(page_content="메뉴 검색 예시", metadata={"source": "menu"})
    ]}

def search_wine(state: SearchState):
    return {"documents": [
        Document(page_content="와인 검색 예시", metadata={"source": "wine"})
    ]}

def filter_documents(state: SearchState):
    # 실제 구현에서는 관련성 평가 및 중복 제거를 수행한다.
    return {"filtered_documents": state["documents"]}

search_builder = StateGraph(SearchState)
search_builder.add_node("menu", search_menu)
search_builder.add_node("wine", search_wine)
search_builder.add_node("filter", filter_documents)
search_builder.add_edge(START, "menu")
search_builder.add_edge(START, "wine")
search_builder.add_edge(["menu", "wine"], "filter")
search_builder.add_edge("filter", END)
search_graph = search_builder.compile()
```

위 예제에서는 두 가지 검색을 모두 수행합니다. 강의의 확장된 예제처럼 라우터가 데이터 소스 목록을 반환하도록 하면 필요한 검색 노드만 선택할 수 있습니다. 고정된 모든 검색 노드의 종료를 기다리는 join과 선택된 일부 노드만 실행하는 조건부 fan-out은 구조를 구분해야 합니다.

### 부모와 자식의 State 계약

부모와 자식이 같은 State 키를 공유한다면 컴파일한 Subgraph를 바로 노드에 등록할 수도 있습니다. 다만 문서 누적 및 필터링 결과가 섞이지 않게 명시적으로 변환하는 방법도 있습니다.

```python
class MainState(TypedDict, total=False):
    question: str
    documents: list[Document]
    generation: str

def retrieve_with_subgraph(state: MainState):
    result = search_graph.invoke({
        "question": state["question"],
        "documents": [],
    })
    return {"documents": result["filtered_documents"]}

main_builder = StateGraph(MainState)
main_builder.add_node("search_data", retrieve_with_subgraph)
# 이후 generate, grade, rewrite 노드를 연결한다.
```

원본 실습에서 검색 Subgraph는 필터링 결과를 `filtered_documents`에 저장하지만, 메인 그래프의 기존 생성 함수는 `documents`를 참조합니다. 위처럼 입출력을 명확하게 매핑하면 필터링하지 않은 문서가 답변 생성에 사용되는 문제를 방지할 수 있습니다. 재검색에서도 새로 초기화한 문서를 사용하도록 합니다.

## 3. Multi-source RAG로 확장하기

앞에서 만든 검색 Subgraph에 Adaptive RAG의 라우터를 연결하면 질문에 필요한 검색 노드만 선택적으로 실행할 수 있습니다. 메뉴, 와인, 웹 검색처럼 서로 다른 데이터 소스에서 얻은 결과를 모아 답변을 생성하고, 필요할 때 재검색하도록 구성하는 방식입니다.

### 검색 문서의 출처 관리

여러 데이터 소스의 검색 결과를 합칠 때는 문서의 본문뿐만 아니라 출처와 문서 ID를 함께 저장하는 것이 중요합니다. 이를 통해 동일한 문서의 중복을 제거하고 답변이 어느 검색 결과를 근거로 하는지 확인할 수 있습니다.

```python
from langchain_core.documents import Document

def build_document(
    document_id: str, section: str, text: str,
    source: str, updated_at: str
) -> Document:
    return Document(
        page_content=text,
        metadata={
            "document_id": document_id,
            "section": section,
            "source": source,
            "updated_at": updated_at,
        },
    )
```

위 예제는 검색 결과를 공통 문서 형식으로 정규화하는 방식입니다. 실제로는 데이터 소스에 맞게 URL, 문서의 위치, 검색 점수 등의 metadata를 추가할 수 있습니다.

## 4. 검색, 답변 평가와 승인 워크플로우

```mermaid
flowchart TD
    S([START]) --> R[질문 분석 / 검색 소스 선택]
    R --> P[메뉴 검색]
    R --> L[와인 검색]
    R --> W[웹 검색]
    P --> G[검색 결과 종합 및 답변 생성]
    L --> G
    W --> G
    G --> E[ReAct Answer Reviewer]
    E --> U{Human Review}
    U -->|승인| Z([END])
    U -->|거부| R
```

질문에 따라 하나 이상의 검색 노드를 선택하고 다음과 같이 처리합니다.

1. 선택된 검색 도구로 관련 자료를 찾습니다.
2. 검색 결과의 관련성과 정보 충분성을 평가하고 필요한 근거를 정리합니다.
3. 정보가 부족하면 질문을 재작성하여 재검색합니다.
4. 필요한 근거와 출처를 바탕으로 답변을 생성합니다.

서로 다른 데이터 소스의 결과는 종합 노드에서 합칩니다. 검색 결과가 충돌한다면 이를 숨기지 않고 출처와 불확실성을 명확하게 전달하도록 설계하는 것이 좋겠습니다.

## 5. Answer Reviewer

최종 답변을 다시 평가하는 역할을 ReAct 에이전트로 분리합니다. 생성된 답변과 원본 질문을 전달하고, 필요한 경우 평가 에이전트에게도 검색 도구를 제공하여 근거를 재확인할 수 있게 합니다.

답변 평가 방식의 예로 6개 항목을 각 10점으로 평가하여 총 60점 만점의 리포트를 구성할 수 있습니다. 아래는 구조화된 평가 결과를 저장하는 출력 스키마 예제입니다.

```python
from pydantic import BaseModel, Field

class Criterion(BaseModel):
    name: str
    score: int = Field(ge=0, le=10)
    comment: str

class ReviewReport(BaseModel):
    criteria: list[Criterion] = Field(min_length=6, max_length=6)
    explanation: str

    @property
    def total_score(self) -> int:
        return sum(c.score for c in self.criteria)
```

예를 들어 질문 관련성, 근거 충실도, 출처 명확성, 정보 충분성, 내부 일관성, 가독성 등을 평가하도록 설정할 수 있습니다. 평가 결과를 점수만으로 표현하면 어떤 부분에서 문제가 있었는지 알기 어려우므로 항목별 근거와 의견을 함께 저장합니다.

## 6. 승인 절차와 실행 재개

모델 평가가 끝나더라도 사람이 답변과 근거, 평가 의견을 검토하고 승인 또는 거부할 수 있게 합니다. 강의에서는 처음에 콘솔 `input()`으로 승인을 받고, 이후 Gradio에서 비동기적인 사용자 응답을 받을 수 있도록 `interrupt_before`와 Checkpointer를 적용합니다.

```python
from langgraph.checkpoint.memory import MemorySaver

# final_builder에 human_review, 평가 및 승인 분기 노드가
# 정의되어 있다고 가정한 실행 흐름 예시
review_graph = final_builder.compile(
    checkpointer=MemorySaver(),
    interrupt_before=["human_review"],
)

config = {"configurable": {"thread_id": "rag-review-001"}}
review_graph.invoke({"question": "스테이크와 어울리는 와인을 추천해 주세요"}, config=config)

snapshot = review_graph.get_state(config)
print(snapshot.values.get("final_answer"))
print(snapshot.values.get("review_report"))

# 승인 요청에 대한 실제 사용자의 선택을 받은 뒤 처리:
# review_graph.update_state(config, {"approval": "approved"})
# review_graph.invoke(None, config=config)
```

승인되면 종료하고, 거부되면 질문 분석 단계로 돌아가도록 조건부 Edge를 연결합니다. 재실행 때에는 이전 답변, 문서와 평가가 새 실행에 잘못 섞이지 않도록 초기화 정책을 정의해야 합니다. 승인 대기 중 동일한 thread에 중복 요청이 들어오는 문제도 실제 API 서버에서는 처리할 필요가 있습니다.

## 7. 전체 학습 정리

단순한 검색 기반 응답에서 시작해 Tool Calling, StateGraph, Reducer, ReAct, Adaptive/Self/Corrective RAG를 조합하면 도메인별 처리 전략과 실패 복구가 가능한 시스템으로 발전시킬 수 있습니다.

여기에서 가장 중요한 목표는 에이전트의 개수를 늘리는 것이 아니라 다음 단계에 필요한 입력과 출력의 계약을 정의하고, 판단 오류가 일어날 수 있는 지점에서 적절한 평가 및 제어를 제공하는 것입니다.

근거의 정확성이 중요한 경우에는 출처를 보존하고, 근거가 부족한 경우에는 이를 명시해야 합니다. 평가 점수와 사용자의 승인이 답변의 정확성을 보장하는 것은 아니므로 필요에 따라 별도의 검증 절차를 구성해야 합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 41–42강, 45–47강 및 답변 평가·승인 실습
- 실습 자료: `PRJ_05_LangGraph_AgenticRAG.ipynb`의 Subgraph 구현
- 검색 결과의 정규화, 답변 평가 및 승인 예제는 강의의 구조를 일반적인 multi-source RAG에 적용하도록 재구성했습니다. 실제 API 호출 및 성능은 별도로 검증하지 않았습니다.
