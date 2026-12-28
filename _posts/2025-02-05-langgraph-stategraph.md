---
title: "[LangGraph] StateGraph와 조건부 분기"
date: 2025-02-05
categories: [AI/ML]
tags: ["LangGraph", "StateGraph", "Workflow", "AI Agent", "Python"]
---

# [LangGraph] StateGraph와 조건부 분기

LangChain의 LCEL을 사용하면 Prompt, LLM, Parser 등을 체인으로 연결할 수 있습니다. 하지만 RAG 결과를 평가하여 검색을 다시 수행하거나, 질문 유형별로 다른 경로를 선택하려면 단순한 직렬 체인만으로는 실행 흐름을 표현하기 불편합니다. LangGraph에서는 이를 상태를 가진 그래프로 모델링합니다.

## 1. LangGraph의 기본 구성

| 구성 요소 | 설명 |
| --- | --- |
| State | 노드가 참조하고 갱신하는 공유 데이터 |
| Node | 상태를 입력받아 작업을 수행하고 변경사항을 반환하는 함수 |
| Edge | 노드 간 실행 순서 |
| Conditional Edge | 현재 상태에 따라 다음 노드를 선택하는 분기 |
| START / END | 그래프의 진입 및 종료 위치 |

LLM이 사용되는 노드와 사용되지 않는 노드를 같이 구성할 수 있습니다. Graph라는 자료구조를 사용한다고 모든 노드가 AI 에이전트여야 하는 것은 아닙니다.

```mermaid
flowchart LR
    S([START]) --> A[입력 분석]
    A --> B{메뉴 질문인가?}
    B -->|Yes| C[메뉴 검색]
    C --> D[검색 기반 답변 생성]
    B -->|No| E[일반 답변]
    D --> F([END])
    E --> F
```

## 2. State 정의 방법

강의에서는 `TypedDict`를 사용하여 레스토랑 메뉴 질문에 답하는 시스템의 상태를 정의합니다. 타입은 각 노드가 기대하는 데이터에 대한 계약으로 활용할 수 있습니다.

```python
from typing import TypedDict

class MenuState(TypedDict, total=False):
    user_query: str
    is_menu_related: bool
    search_results: list[str]
    final_answer: str
```

상태에 질문뿐만 아니라 분류 결과, 검색 결과, 답변을 저장하면 앞선 노드에서 수행한 작업 결과를 다음 노드에서 그대로 사용할 수 있습니다. 초기 입력에 존재하지 않는 값은 후속 노드에서 채워지므로 이 예제에서는 `total=False`를 사용했습니다. 필수 입력이 정말 존재하는지에 대한 검증은 별도로 필요합니다.

## 3. Node 작성

Node는 작업 전체를 수행하는 함수보다는 하나의 역할만 수행하도록 구성하는 편이 좋습니다. 아래 예시는 강의의 Chroma 및 LLM 호출을 간단한 Python 함수로 대체하여 그래프 구조에 집중한 예제입니다.

```python
def analyze_input(state: MenuState):
    is_menu = any(word in state["user_query"]
                  for word in ["메뉴", "파스타", "스테이크"])
    return {"is_menu_related": is_menu}

def search_menu_info(state: MenuState):
    return {"search_results": ["토마토 파스타", "등심 스테이크"]}

def generate_menu_response(state: MenuState):
    return {"final_answer": ", ".join(state["search_results"])}

def generate_general_response(state: MenuState):
    return {"final_answer": "메뉴 외 질문입니다."}
```

노드는 전체 State를 다시 만들 필요 없이 수정하고 싶은 키만 반환할 수 있습니다. 다른 상태 값들은 그대로 유지됩니다. 동일한 키를 여러 노드가 업데이트할 때의 규칙은 Reducer를 활용해서 정의할 수 있습니다.

실제 강의의 구현에서는 `analyze_input`이 LLM의 응답을 True/False로 해석하고, `search_menu_info`가 Chroma의 `similarity_search(..., k=2)`를 사용합니다. 답변 노드는 검색 결과를 프롬프트에 전달합니다.

## 4. Conditional Edge를 이용한 분기

```python
from typing import Literal
from langgraph.graph import StateGraph, START, END

def route(state: MenuState) -> Literal["menu", "general"]:
    return "menu" if state["is_menu_related"] else "general"

builder = StateGraph(MenuState)
builder.add_node("analyze", analyze_input)
builder.add_node("search", search_menu_info)
builder.add_node("answer_menu", generate_menu_response)
builder.add_node("answer_general", generate_general_response)

builder.add_edge(START, "analyze")
builder.add_conditional_edges(
    "analyze",
    route,
    {"menu": "search", "general": "answer_general"},
)
builder.add_edge("search", "answer_menu")
builder.add_edge("answer_menu", END)
builder.add_edge("answer_general", END)

graph = builder.compile()
result = graph.invoke({"user_query": "파스타 메뉴가 있나요?"})
print(result["final_answer"])
```

일반 Edge는 다음에 실행될 노드가 고정되어 있는 반면, Conditional Edge는 라우팅 함수의 반환값에 따라 달라집니다. 여기서 분류 노드의 역할은 질문을 판별하는 것이고, 라우팅 함수의 역할은 판별 결과와 실행 경로를 연결하는 것입니다.

둘을 분리하면 LLM의 분류 방식을 변경하더라도 전체 워크플로우를 수정할 필요가 없습니다.

## 5. 실행 흐름 확인

`invoke()`는 그래프 실행의 최종 결과가 필요할 때 사용할 수 있고, `stream()`은 실행 중 노드별 업데이트를 확인하는 데 유용합니다.

```python
for update in graph.stream({"user_query": "파스타 메뉴 추천"}):
    print(update)

print(graph.get_graph().draw_mermaid())
```

그래프가 고정된 경로를 가지더라도 상태에 따라 실행은 달라질 수 있습니다. 따라서 전체 그래프 그림과 실제 한 요청에서 지나간 노드를 구분해서 확인해야 합니다.

## 6. 설계하면서 고려할 점

- LLM이 출력한 문자열을 그대로 노드 이름으로 사용하기보다 제한된 타입이나 정해진 반환값으로 검증합니다.
- Web API 서버에 활용할 때는 노드 안에서 `input()`을 기다리기보다는 요청 데이터로 초기 상태를 전달하는 편이 낫습니다.
- State에 모든 중간 데이터를 무조건 보관하면 관리가 어려워집니다. 다음 단계나 추적에 필요한 정보 중심으로 정의합니다.
- 검색 실패와 분류 실패를 단순히 일반 질문으로 처리해도 되는지 구분합니다. 네트워크 오류와 실제 검색 결과 없음은 다른 상황입니다.

## 정리

LangGraph의 핵심은 LLM 호출을 그래프에 넣는 것이 아니라, 어떤 상태에서 무엇을 실행하고 어느 단계로 이동할지를 명확하게 표현할 수 있다는 점입니다. 단순한 체인에서 에이전트 시스템으로 확장할 때 State와 Node의 책임부터 나누는 것이 중요하다고 생각합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 22–25강
- 실습 자료: `PRJ_02_LangGraph_StateGraph.ipynb`
- LangGraph 0.2.34 기준의 단순화 예제로, 외부 DB와 모델 호출은 생략했습니다.
