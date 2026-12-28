---
title: "[Agentic RAG] Adaptive RAG와 Human-in-the-Loop"
date: 2025-02-11
categories: [AI/ML]
tags: ["LangGraph", "Agentic RAG", "Adaptive RAG", "Routing", "Human-in-the-Loop"]
---

# [Agentic RAG] Adaptive RAG와 Human-in-the-Loop

RAG를 구현할 때 보통 사용자의 질문을 하나의 Vector Store에 전달하고 검색된 정보를 기반으로 답변을 생성합니다. 하지만 모든 질문이 같은 데이터 소스의 검색을 필요로 하는 것은 아닙니다. 검색할 필요가 없는 일반적인 질문도 있고, 외부의 최신 정보나 여러 종류의 내부 데이터가 필요한 경우도 있습니다.

Adaptive RAG는 질문의 특성에 맞춰 검색과 답변 생성 전략을 선택하도록 하는 접근 방식입니다.

## 1. Naive RAG와 Adaptive RAG

| 구분 | Naive RAG | Adaptive RAG (강의 구현) |
| --- | --- | --- |
| 검색 경로 | 항상 동일 | 질문 유형에 따라 변경 |
| 데이터 소스 | 주로 단일 retriever | 메뉴 DB, 와인 DB, 웹 검색 |
| 검색 필요 여부 | 기본적으로 실행 | LLM 직접 응답 경로 선택 가능 |
| 주요 추가 요소 | 없음 | 질문 분석 및 라우팅 |

논문의 Adaptive-RAG는 질문의 복잡도에 따라 검색 전략을 적응적으로 선택하는 접근입니다. 이번 강의는 그 아이디어를 응용해 질문마다 적절한 데이터 소스를 고르는 구조를 구현합니다. 논문의 원래 학습 방법까지 그대로 재현하는 것은 아닙니다.

```mermaid
flowchart TD
    S([START]) --> Q{Question Router}
    Q -->|메뉴| M[Menu Retriever]
    Q -->|와인| W[Wine Retriever]
    Q -->|외부 정보| B[Web Search]
    Q -->|직접 답변| F[LLM Fallback]
    M --> G[Generate]
    W --> G
    B --> G
    G --> E([END])
    F --> E
```

## 2. LLM을 이용한 질문 라우팅

질문을 분석하여 적절한 Tool을 선택하도록 구조화된 출력 스키마를 정의합니다. 문자열을 자유롭게 생성하게 하기보다는 미리 정해진 경로 중 하나를 선택하도록 제한합니다.

```python
from typing import Literal, TypedDict
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI

class ToolSelector(BaseModel):
    tool: Literal["search_menu", "search_wine", "search_web", "llm_fallback"]

class AdaptiveState(TypedDict, total=False):
    question: str
    documents: list[str]
    generation: str

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
route_prompt = ChatPromptTemplate.from_messages([
    ("system", """메뉴 관련 질문은 search_menu, 와인 궁합 관련 질문은
search_wine, 최신 외부 정보는 search_web, 검색이 필요 없는 간단한
질문은 llm_fallback을 선택하세요."""),
    ("human", "{question}")
])

question_router = route_prompt | llm.with_structured_output(ToolSelector)

def route_question(state: AdaptiveState):
    return question_router.invoke({"question": state["question"]}).tool
```

입력에 따른 예상 선택은 다음과 같습니다. 실제 모델 호출 결과를 기록한 표는 아닙니다.

| 질문 | 예상 선택 |
| --- | --- |
| 채식 메뉴가 있나요? | search_menu |
| 스테이크와 어울리는 와인은? | search_wine |
| 오늘의 날씨는? | search_web |
| 안녕하세요 | llm_fallback |

강의의 원래 라우터는 오류 발생 시 LLM Fallback을 선택합니다. 하지만 검색이 반드시 필요한 질문에서 라우팅에 실패한 것이라면, 근거 없이 직접 답변을 생성할 위험이 있습니다. 실제로는 분류 실패와 일반 대화에 대한 직접 응답을 구분하는 것이 좋겠습니다.

## 3. 그래프 구성

질문 라우터의 결과를 Conditional Edge와 연결합니다. 아래와 같이 검색 경로와 답변 생성 경로를 구성할 수 있습니다. 각 검색 함수는 `documents`를 반환한다고 가정합니다.

```python
from langgraph.graph import StateGraph, START, END

builder = StateGraph(AdaptiveState)
builder.add_node("search_menu", search_menu_adaptive)
builder.add_node("search_wine", search_wine_adaptive)
builder.add_node("search_web", search_web_adaptive)
builder.add_node("generate", generate_adaptive)
builder.add_node("llm_fallback", llm_fallback_adaptive)

builder.add_conditional_edges(
    START,
    route_question,
    {name: name for name in [
        "search_menu", "search_wine", "search_web", "llm_fallback"
    ]}
)
for name in ["search_menu", "search_wine", "search_web"]:
    builder.add_edge(name, "generate")

builder.add_edge("generate", END)
builder.add_edge("llm_fallback", END)

adaptive_rag = builder.compile()
```

이 구조에서는 라우터가 하나의 소스만 선택합니다. 복합 질문에 대한 검색은 여러 소스를 선택하는 라우터와 병렬 검색을 가진 Subgraph로 확장할 수 있습니다.

## 4. Human-in-the-Loop (HITL)

에이전트가 모든 업무를 자동으로 결정하도록 할 필요는 없습니다. 검색 결과를 확인하거나 수정해야 하는 단계, 중요한 행동을 승인해야 하는 단계에서는 사람이 실행에 개입할 수 있어야 합니다.

LangGraph에서는 Checkpointer를 사용하여 실행 중간 상태를 저장하고, 지정한 노드 이전에 중단한 후 외부 입력을 받아 실행을 재개할 수 있습니다. 강의에서는 답변 생성 직전에 중단점을 지정합니다.

```python
from langgraph.checkpoint.memory import MemorySaver

human_graph = builder.compile(
    checkpointer=MemorySaver(),
    interrupt_before=["generate"],
)
config = {"configurable": {"thread_id": "review-001"}}

for update in human_graph.stream(
    {"question": "스테이크 메뉴가 있나요?"}, config=config
):
    print(update)

snapshot = human_graph.get_state(config)
print(snapshot.values)
print(snapshot.next)

# 검색 결과를 검토한 뒤, 중단된 위치에서 실행을 계속한다.
if snapshot.next == ("generate",):
    result = human_graph.invoke(None, config=config)
```

- `get_state(config)`: 중단 시점의 State 및 실행 예정 노드 확인
- `update_state(config, values)`: 필요한 상태 변경
- `invoke(None, config)`: 이전 실행의 중단 위치에서 재개

강의에서는 검색 이후의 질문을 수정하는 예제도 나옵니다. 다만 질문의 의미가 달라졌다면 기존 검색 결과를 그대로 사용해서는 안 됩니다. 질문을 수정하고 검색부터 다시 실행하는 경로를 별도로 설계하는 것이 적합합니다. 또한 위 그래프의 LLM Fallback 경로는 generate 노드를 통과하지 않기 때문에 이 중단점의 적용 대상이 아닙니다. 모든 답변에 승인이 필요하다면 공통 승인 노드를 두어야 합니다.

## 5. Adaptive RAG는 언제 효과적일까요?

검색할 데이터 소스가 명확히 구분되고 질문에 따라 불필요한 검색을 줄일 수 있는 경우에 유용합니다. 반대로 도메인이 겹치거나 복합 질문이 많은 경우에는 하나의 소스만 선택하는 것이 검색 누락을 일으킬 수 있습니다.

라우터가 추가되면 LLM 호출도 추가됩니다. 따라서 검색량 감소만 볼 것이 아니라 라우팅 정확도, 검색 Recall, 최종 답변 품질, 응답 시간과 비용까지 함께 비교해야 합니다.

## 정리

Adaptive RAG를 통해 배울 수 있는 것은 검색을 무조건 수행하기보다 질문과 데이터에 맞춰 실행 전략을 분리하는 방법입니다. HITL은 그 과정에 사람의 판단을 연결하여 완전 자동화와 수동 검토 사이에서 적절한 제어점을 제공합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 38–42강
- 실습 자료: `PRJ_05_LangGraph_AgenticRAG.ipynb`
- LangGraph 0.2.34의 `interrupt_before` 예제를 기준으로 정리했으며, 검색 함수 및 모델 호출은 구조 중심으로 재구성했습니다.
