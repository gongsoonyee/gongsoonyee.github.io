---
title: "[LangGraph] ReAct Agent와 Checkpoint 기반 Memory"
date: 2025-02-09
categories: [AI/ML]
tags: ["LangGraph", "ReAct", "AI Agent", "Checkpoint", "Memory"]
---

# [LangGraph] ReAct Agent와 Checkpoint 기반 Memory

Tool Calling을 통해 모델이 사용할 도구를 선택할 수 있다는 것을 정리했습니다. 그렇다면 한 번 도구를 실행했을 때 얻은 결과만으로 질문을 해결하지 못하는 경우에는 어떻게 해야 할까요? ReAct 패턴에서는 판단과 행동, 그리고 결과의 관찰을 반복하는 형태로 문제를 해결합니다.

## 1. ReAct (Reasoning + Acting)

ReAct는 모델이 현재의 정보와 도구 실행 결과를 기반으로 필요한 다음 행동을 결정하는 패턴입니다. 여기서 모델 내부의 상세한 추론 과정이 반드시 노출되어야 하는 것은 아닙니다. 실제 실행 시에는 도구 호출 메시지와 도구 응답, 다음 행동 선택을 통해 흐름을 확인할 수 있습니다.

```mermaid
flowchart TD
    S([START]) --> A[LLM 판단 및 응답]
    A --> C{Tool Call 존재?}
    C -->|Yes| T[Tool 실행]
    T --> O[ToolMessage를 상태에 추가]
    O --> A
    C -->|No| E([END])
```

기존의 고정된 RAG가 한 번의 검색을 거쳐 답변을 생성한다면, ReAct Agent는 필요에 따라 메뉴 검색 이후 와인 검색을 하거나 웹에서 추가 정보를 찾는 식으로 행동을 조합할 수 있습니다.

## 2. ToolNode의 역할

LangGraph에서 도구를 직접 순회하고 실행하는 로직은 `ToolNode`를 활용해 추상화할 수 있습니다. ToolNode는 마지막 AIMessage의 도구 요청들을 읽어 해당 Tool을 실행하고, 결과를 messages State에 반환합니다.

아래 예제는 강의의 ReAct 그래프를 구조 중심으로 단순화한 것입니다.

```python
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, StateGraph, START, END
from langgraph.prebuilt import ToolNode

@tool
def search_menu(query: str) -> str:
    """레스토랑 메뉴를 검색한다."""
    return "파스타, 스테이크"

@tool
def search_wine(query: str) -> str:
    """음식과 어울리는 와인 정보를 검색한다."""
    return "레드 와인, 화이트 와인"

tools = [search_menu, search_wine]
llm = ChatOpenAI(model="gpt-4o-mini").bind_tools(tools)

def call_model(state: MessagesState):
    return {"messages": [llm.invoke(state["messages"])]}

def should_continue(state: MessagesState):
    if state["messages"][-1].tool_calls:
        return "tools"
    return END

builder = StateGraph(MessagesState)
builder.add_node("agent", call_model)
builder.add_node("tools", ToolNode(tools))
builder.add_edge(START, "agent")
builder.add_conditional_edges(
    "agent", should_continue, {"tools": "tools", END: END}
)
builder.add_edge("tools", "agent")
graph = builder.compile()
```

도구 실행 노드에서 다시 agent 노드로 돌아오는 Edge가 핵심입니다. 이전 Tool 결과가 다음 모델 호출의 입력이 되므로, 모델은 필요한 경우 다른 Tool을 요청할 수 있습니다.

직접 구현한 `should_continue` 대신 강의에서 제공하는 `tools_condition`을 적용할 수도 있습니다. 이때 도구 노드 이름을 일반적인 기본값인 `tools`로 유지하거나 적절한 매핑을 지정합니다.

```python
# 위 그래프를 구성할 때 조건부 엣지 등록을 다음으로 대체
from langgraph.prebuilt import tools_condition
# builder.add_conditional_edges("agent", tools_condition)
```

더 간단한 구현은 `create_react_agent`를 활용하는 방식입니다. 편의 함수의 내부에 어떤 상태와 반복 흐름이 있는지 이해하면 직접 그래프를 만들 것인지, 기본 구현을 활용할 것인지 판단할 수 있습니다.

## 3. 대화 이력과 Checkpoint

별도의 메모리 설정 없이 그래프를 여러 번 `invoke()` 하면 이전 호출의 상태가 계속 이어지는 것을 기대하기 어렵습니다. 예를 들어 첫 질문에서 파스타를 추천받고 두 번째 질문에서 "그중 하나만 더 자세히 설명해 주세요"라고 말하면 앞선 대화가 필요합니다.

Checkpointer는 그래프 실행의 상태를 저장하고 재사용할 수 있도록 해 줍니다. 강의에서는 `MemorySaver`를 사용합니다.

```python
from langgraph.checkpoint.memory import MemorySaver
from langchain_core.messages import HumanMessage

memory = MemorySaver()
graph_memory = builder.compile(checkpointer=memory)

config = {"configurable": {"thread_id": "conversation-001"}}

graph_memory.invoke(
    {"messages": [HumanMessage(content="파스타 메뉴를 추천해 줘")]},
    config=config,
)

result = graph_memory.invoke(
    {"messages": [HumanMessage(content="그중 하나만 설명해 줘")]},
    config=config,
)

print(result["messages"][-1].content)
```

`thread_id`는 대화 및 실행 상태를 구분하는 키입니다. 동일한 ID를 사용하면 이전 상태를 활용할 수 있고 새로운 ID를 사용하면 독립적인 대화가 됩니다.

| 구성 요소 | 의미 |
| --- | --- |
| MessagesState | 현재 그래프가 다루는 메시지 구조 |
| add_messages | 메시지 병합 방식 |
| Checkpointer | 그래프 상태 저장 및 복원 |
| thread_id | 저장된 상태를 구분하는 식별자 |

MemorySaver는 메모리에 저장되므로 프로세스 종료 후에도 유지되는 영속 저장을 제공하는 것은 아닙니다. 세션이 여러 개인 서비스에서는 사용자별 thread를 안전하게 분리해야 하며, 클라이언트가 전달한 ID를 무조건 신뢰해서는 안 됩니다.

## 4. ReAct의 한계

에이전트의 자유도가 높아지면 호출 횟수와 응답 시간이 일정하지 않을 수 있습니다. 필요한 답변을 얻었는데도 계속 도구를 호출하거나, 검색 결과가 없어서 반복할 수 있습니다.

- 최대 반복 횟수 및 실행 시간 제한
- 도구 입력 검증과 실패 처리
- 도구 실행 전 접근 권한 확인
- 모델 입력으로 전달하는 외부 문서의 크기 제한
- Checkpoint에 저장되는 대화의 보존 정책

정해진 업무 순서가 명확한 경우에는 StateGraph의 고정된 경로를 구성하고, 일부 단계에만 ReAct Agent를 사용하는 방법도 고려할 수 있습니다.

## 정리

ReAct는 복잡한 작업을 모델의 반복적인 도구 선택으로 해결합니다. Memory는 이러한 반복 실행과 다음 사용자 요청 사이에서 State를 연결해 주는 별도의 역할입니다. 에이전트가 어떤 행동을 수행할지와 이전 상태를 어떻게 이어갈지는 각각 다른 설계 문제라는 것을 구분해야 합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 31–37강
- 실습 자료: `PRJ_04_LangGraph_ReAct_Memory.ipynb`
- 예제는 LangGraph 0.2.34 기준으로 재구성했으며 모델 API 호출은 검증하지 않았습니다.
