---
title: "[LangChain] Tool Calling과 Custom Tool"
date: 2025-02-03
categories: [AI/ML]
tags: ["LangChain", "Tool Calling", "LLM", "AI Agent", "Python"]
---

# [LangChain] Tool Calling과 Custom Tool

LLM은 텍스트를 생성할 수 있지만, 모델 자체가 외부 DB에 접속하거나 Python 함수를 실행하는 것은 아닙니다. 검색 결과나 계산값처럼 외부에서 얻어야 하는 정보가 있다면 모델의 판단과 실제 실행을 연결하는 로직이 필요합니다. 이번 글에서는 그 연결 방식인 Tool Calling을 정리하겠습니다.

## 1. Tool Calling의 동작 과정

Tool Calling은 모델에게 사용할 수 있는 도구의 이름, 설명, 입력 스키마를 알려주고, 필요한 경우 모델이 어떤 도구를 어떤 인자로 호출할지 결정하도록 하는 방식입니다.

```mermaid
sequenceDiagram
    participant U as User
    participant A as Application
    participant L as LLM
    participant T as Tool
    U->>A: 질문
    A->>L: 질문 + Tool Schema
    L-->>A: AIMessage.tool_calls
    A->>T: 함수 실행 (args)
    T-->>A: Tool 결과
    A->>L: 기존 메시지 + ToolMessage
    L-->>A: 응답 또는 추가 Tool Call
    A-->>U: 최종 응답
```

중요한 점은 모델이 함수를 직접 실행하지 않는다는 것입니다. 첫 번째 응답에는 함수 호출에 필요한 정보가 들어 있고, 애플리케이션이 해당 정보를 파싱하여 실제 도구를 실행합니다.

| 구성 요소 | 역할 |
| --- | --- |
| HumanMessage | 사용자의 입력 |
| AIMessage | 모델의 응답 및 도구 호출 요청 |
| ToolCall | 호출 이름(name), 인자(args), ID(id) |
| ToolMessage | 도구 실행 결과와 대응하는 호출 ID |

특히 여러 도구가 한 번에 요청될 수 있으므로 각각의 결과를 원래의 `tool_call_id`와 연결해야 합니다.

## 2. Custom Tool 만들기

실습에서는 Tavily 검색, Wikipedia 검색 및 메뉴/와인 검색을 Tool로 구성합니다. 가장 간단하게는 `@tool` 데코레이터를 통해 Python 함수를 도구로 만들 수 있습니다. 아래는 외부 검색 없이 구조를 이해하기 위해 메뉴 검색으로 단순화한 예제입니다.

```python
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
from langchain_openai import ChatOpenAI

MENU = {"파스타": "토마토 파스타", "스테이크": "등심 스테이크"}

@tool
def search_menu(query: str) -> str:
    """레스토랑의 메뉴 이름으로 메뉴 정보를 검색한다."""
    return MENU.get(query, "해당 메뉴를 찾을 수 없음")

llm = ChatOpenAI(model="gpt-4o-mini")
tools = [search_menu]
llm_with_tools = llm.bind_tools(tools)
messages = [HumanMessage(content="스테이크 메뉴가 있나요?")]

ai_message = llm_with_tools.invoke(messages)
messages.append(ai_message)
for call in ai_message.tool_calls:
    messages.append(search_menu.invoke(call))

response = llm.invoke(messages) if ai_message.tool_calls else ai_message
print(response.content)
```

`bind_tools()`는 도구의 메타데이터를 모델에 전달합니다. `invoke(call)`에 ToolCall 전체를 넘겨 결과를 ToolMessage로 받을 수 있습니다. 이 예제는 도구를 한 번 선택하고 답변하는 구조이며, 연속적인 도구 호출은 별도의 반복 로직을 구현해야 합니다.

함수의 docstring은 단순한 개발자 문서가 아니라 모델이 도구를 선택하는 데 사용되는 설명입니다. 비슷한 도구가 여러 개라면 각각 무엇을 검색하며 어떤 경우에 사용해야 하는지 명확하게 구분할 필요가 있습니다.

## 3. Runnable과 LCEL 체인의 Tool 변환

강의에서 흥미로웠던 부분은 일반 함수 외에 기존 체인 전체를 도구로 만들 수 있다는 점입니다. Wikipedia 문서를 검색한 다음 요약하는 체인도 하나의 Tool이 될 수 있습니다.

```python
from langchain_core.runnables import RunnableLambda
from pydantic import BaseModel, Field

class SearchInput(BaseModel):
    query: str = Field(description="검색할 키워드")
    k: int = Field(default=2, ge=1, le=5)

def lookup(data: dict) -> list[str]:
    return [f"검색 요청: {data['query']}"][:data["k"]]

lookup_tool = RunnableLambda(lookup).as_tool(
    name="lookup",
    description="키워드에 관련된 문서를 검색한다.",
    args_schema=SearchInput,
)
```

LCEL은 `prompt | model | parser`처럼 Runnable을 합성하는 방식입니다. 검색 모듈, 요약 모듈, 출력 파서가 연결된 체인을 Tool로 감싸면 상위 에이전트는 그 내부 구현을 몰라도 호출할 수 있습니다.

Vector Store의 retriever 역시 검색 함수를 Tool로 만들면 에이전트의 여러 데이터 소스 중 하나로 사용할 수 있습니다. 실습에서는 Chroma와 Ollama의 bge-m3 임베딩을 이용해 메뉴와 와인 목록을 별도로 검색합니다.

## 4. 여러 Tool의 선택과 실행

예를 들어 "스테이크의 특징과 함께 어울리는 와인을 추천해 주세요"라는 질문이라면 메뉴 검색과 와인 검색이 모두 필요할 수 있습니다.

```python
registry = {tool.name: tool for tool in tools}

for call in ai_message.tool_calls:
    selected = registry.get(call["name"])
    if selected is None:
        raise ValueError(f"Unknown tool: {call['name']}")
    messages.append(selected.invoke(call))
```

각 도구마다 if/elif 분기를 작성하는 것보다 이름을 키로 하는 registry를 두면 도구를 추가하기 편리합니다. Few-shot 예제로 복합 질문에 어떤 도구를 조합할지 보여주는 것도 가능합니다. 단, 예제를 추가한다고 항상 정확한 도구가 선택되는 것은 아니므로 선택 실패나 잘못된 인자에 대한 검증이 필요합니다.

## 5. Tool Calling Agent

단일 Tool Calling과 Agent의 차이는 반복적인 판단입니다. 강의의 LangChain Agent 예제는 `create_tool_calling_agent`와 `AgentExecutor`를 이용합니다. 프롬프트에는 `agent_scratchpad`를 포함하여 이전 도구 실행 결과가 다음 판단에 활용되도록 합니다.

모든 업무를 Agent로 구현해야 하는 것은 아닙니다.

- 하나의 검색 도구로 해결되는 질문: 고정된 RAG 체인으로 충분합니다.
- 필요한 도구가 질문마다 달라지는 경우: Tool Calling이 적합합니다.
- 앞선 검색 결과를 보고 추가 행동을 결정해야 하는 경우: 반복 실행 가능한 Agent가 필요합니다.

Agent를 설계할 때는 종료 조건과 도구 호출 횟수의 제한도 함께 고려해야 합니다. 외부 API를 호출하는 도구라면 비용과 시간, 호출 권한까지 고려해야 합니다.

## 정리

Tool Calling을 모델의 기능 자체로 이해하기보다, 모델의 결정과 애플리케이션의 실행 사이에 정의된 인터페이스라고 생각하면 이해하기 쉽습니다. 실제 데이터 검색이나 API 호출은 프로그램이 수행하고, LLM은 도구를 선택하고 결과를 해석합니다. 복잡한 에이전트를 설계하기 위해서는 이러한 메시지의 흐름을 먼저 이해하는 것이 중요합니다.

## 참고

- 인프런 「AI 에이전트로 구현하는 RAG 시스템 (w. LangGraph)」, 8–21강
- 실습 자료: `PRJ_01_LangChain_ToolCalling.ipynb`
- 코드 예제는 강의 환경(LangChain 0.3.1)을 기준으로 학습용으로 재구성했습니다. 외부 API 호출 결과는 별도로 검증하지 않았습니다.
