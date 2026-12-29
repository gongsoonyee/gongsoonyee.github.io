---
layout: post
title: "[AI·도구] 스미더리 : MCP 마켓플레이스"
date: 2025-03-23 12:00:00 +0900
description: "Smithery에서 MCP 서버를 검색하고 웹에서 테스트한 뒤, Python 에이전트에 연결하는 과정을 정리했습니다."
categories: [ AI/ML, Development ]
tags: [ MCP, LLM, AI 에이전트, 오픈소스 ]
---

2025년 3월 23일

[스미더리(Smithery)](https://smithery.ai/)는 MCP(Model Context Protocol)를 기반으로 언어 모델(LLM)과 외부 데이터·도구를 연결하는 언어 모델 확장 플랫폼이자 MCP 레지스트리입니다.

LLM이 외부 API나 데이터 소스와 연동할 때는 데이터와 도구가 서로 분리되어 있거나, 서비스마다 별도 연동 코드를 작성해야 하는 문제가 생깁니다. Smithery는 MCP 서버를 한곳에서 찾고 테스트한 뒤, 클라이언트 설정에 바로 추가할 수 있게 합니다.

## 1. 핵심 기능

### MCP 서버 검색 및 관리

Smithery의 레지스트리에서 필요한 MCP 서버를 검색할 수 있습니다. DuckDuckGo 검색 서버나 Etherscan 서버처럼 용도별로 분류된 서버 페이지에서 제공하는 Tools 목록을 확인할 수 있습니다.

### 웹 UI에서 도구 테스트

GitHub 계정으로 로그인한 뒤 서버 페이지의 **Tools** 탭에서 **Connect**를 누르면 별도 코드를 작성하지 않고 도구를 실행해 볼 수 있습니다. 입력 파라미터를 넣고 **Run**을 누르면 응답을 확인할 수 있습니다. 연결이나 실행이 시간 초과로 끝나면 잠시 후 다시 시도합니다.

### MCP 서버 호스팅 및 배포

개발자는 직접 만든 MCP 서버를 Smithery에 배포할 수 있습니다. 서버를 운영하고 다른 개발자와 공유하는 과정에서 필요한 관리 기능을 Smithery에서 사용할 수 있습니다.

### 표준 설정으로 클라이언트 연동

MCP 표준을 사용하는 서버는 클라이언트 설정에 같은 방식으로 추가할 수 있습니다. 서버의 **Install** 탭에서 JSON 설정이나 CLI 명령을 확인한 뒤, 사용하는 클라이언트에 맞춰 등록합니다.

## 2. 서버 탐색부터 클라이언트 연동까지

### 2.1 웹에서 서버 탐색 및 사전 테스트

1. [smithery.ai](https://smithery.ai/)에 접속해 GitHub 계정으로 로그인합니다.
2. 원하는 서버를 검색합니다. 예를 들어 DuckDuckGo Search Server 페이지에서 `search`, `fetch_content` 같은 Tools를 확인합니다.
3. **Tools** 탭에서 **Connect**를 누르고 파라미터를 입력한 뒤 **Run**을 눌러 동작을 확인합니다.

웹 UI에서 먼저 실행해 보면 클라이언트에 연결하기 전에 서버 이름, 도구 이름, 입력 형식을 확인할 수 있습니다.

### 2.2 API 키 발급 및 환경 변수 관리

서버 **Overview** 페이지의 **Install** 탭에서 JSON 설정을 선택하면 실행 명령과 함께 개인 `--key` 값이 포함된 설정을 확인할 수 있습니다.

키를 소스 코드에 직접 적지 않고 `.env` 파일에 저장합니다.

```dotenv
SMITHERY_KEY=your-smithery-key
```

Python에서 환경 변수를 읽으려면 `python-dotenv`의 `load_dotenv()`를 사용합니다.

### 2.3 Python 에이전트에 MCP 서버 연결

`MultiServerMCPClient`를 사용하면 Smithery에서 실행하는 stdio 서버와 로컬에서 실행하는 SSE 서버를 하나의 에이전트에 연결할 수 있습니다.

```python
import os

from dotenv import load_dotenv
from langchain_mcp_adapters.client import MultiServerMCPClient
from langgraph.prebuilt import create_react_agent

load_dotenv()

async with MultiServerMCPClient(
    {
        "duckduckgo-mcp-server": {
            "command": "npx",
            "args": [
                "-y",
                "@smithery/cli@latest",
                "run",
                "@nickclyde/duckduckgo-mcp-server",
                "--key",
                os.getenv("SMITHERY_KEY"),
            ],
            "transport": "stdio",
        },
        "weather": {
            "url": "http://localhost:9000/sse",
            "transport": "sse",
        },
    }
) as client:
    agent = create_react_agent(model, client.get_tools())
    response = await agent.ainvoke(
        {"messages": "오늘의 주요 뉴스를 자세히 알려줘"}
    )
```

위 설정에서 `duckduckgo-mcp-server`는 Smithery CLI를 통해 실행하고, `weather`는 로컬 SSE 엔드포인트에 연결합니다. 에이전트는 `client.get_tools()`로 두 서버의 도구를 받아 사용할 수 있습니다.

사용자가 뉴스를 요청하면 에이전트가 검색 도구로 결과를 찾고, 필요한 링크의 본문을 `fetch_content` 도구로 읽은 뒤 답변을 생성하도록 구성할 수 있습니다.

## 정리

Smithery는 MCP 서버를 찾고 웹에서 실행해 본 뒤, 클라이언트 설정으로 옮기는 작업을 한 화면에서 처리합니다. 직접 구축한 서버를 배포해 공유할 수도 있으며, Python 에이전트에서는 원격 서버와 로컬 서버를 함께 등록할 수 있습니다.

## 참고

- [Smithery](https://smithery.ai/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
