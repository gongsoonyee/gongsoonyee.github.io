---
title: "[AI] MCP 정리"
date: 2025-03-17 18:00:00 +0900
categories: [AI, Architecture]
tags: [MCP, LLM, Agent, RAG, FunctionCalling]
---

LLM을 실제 서비스나 사내 업무에 도입하다 보면 결국 하나의 벽에 부딪힙니다. 바로 **"모델을 외부 데이터 및 도구와 어떻게 연결할 것인가?"** 하는 문제입니다.

2024년 Anthropic이 공개한 **MCP(Model Context Protocol)**는 이 문제를 해결하기 위해 등장한 개방형 표준 프로토콜입니다. 다양한 주변기기를 하나의 단자로 연결하는 것처럼, AI 모델과 외부 시스템을 표준 규격으로 이어준다는 점에서 흔히 **'AI계의 USB-C 포트'**라고 불립니다.

이번 글에서는 MCP의 등장 배경부터 핵심 아키텍처, 그리고 기존 Function Calling·RAG와의 차이점까지 한눈에 정리해 보겠습니다.

---

## 1. 왜 MCP가 필요할까? ($M \times N$ 문제 해결)

MCP 이전에는 AI 애플리케이션($M$개)마다 외부 도구($N$개: Slack, GitHub, 사내 DB 등)에 맞는 커스텀 연동 코드를 일일이 작성해야 했습니다. 새로운 모델이나 도구가 추가될 때마다 연동 비용이 기하급수적으로 늘어나는 **$M \times N$ 문제**가 발생한 것입니다.

MCP는 이 구조를 **$M + N$**으로 단순화합니다.
* **도구 제공자:** 외부 시스템을 감싸는 **MCP Server**를 표준 규격에 맞춰 한 번만 구현합니다.
* **AI 앱 개발자:** Claude, Cursor, VS Code 등 **MCP Client**가 내장된 호스트라면 별도의 커넥터 개발 없이 기존 MCP 서버들을 즉시 연결해 사용할 수 있습니다.

---

## 2. MCP 핵심 아키텍처

MCP는 클라이언트-서버 구조를 기반으로 **JSON-RPC 2.0** 메시지를 주고받습니다.

```mermaid
flowchart LR
    subgraph Host ["LLM Application (Host)"]
        LLM[LLM / Agent]
        Client1[MCP Client]
        Client2[MCP Client]
        LLM <--> Client1
        LLM <--> Client2
    end

    Client1 <-- "JSON-RPC 2.0\n(stdio / Streamable HTTP)" --> Server1[MCP Server A]
    Client2 <-- "JSON-RPC 2.0\n(stdio / Streamable HTTP)" --> Server2[MCP Server B]

    Server1 <--> DB[(Database / Local Files)]
    Server2 <--> API[External APIs / SaaS]
```

* **Host (LLM 애플리케이션):** 사용자와 직접 상호작용하는 앱(IDE, 챗봇, 에이전트 등)입니다. 전체 워크플로우를 조율하고 어떤 도구를 호출할지 결정합니다.
* **MCP Client:** Host 내부에서 각 MCP Server와 1:1 연결을 유지하며 요청 전송, 응답 파싱, 세션 관리를 담당합니다.
* **MCP Server:** 실제 데이터 소스나 외부 API를 표준 인터페이스로 노출하는 경량 프로그램입니다.
  * **로컬 환경:** 표준 입출력(`stdio`) 방식으로 통신
  * **원격 환경:** `Streamable HTTP`(구 SSE) 방식으로 통신

---

## 3. 서버가 제공하는 3가지 핵심 요소 (Primitives)

MCP 서버는 LLM이 외부 세계를 읽고 제어할 수 있도록 세 가지 기능을 제공합니다.

| 요소 | 역할 | REST API 비유 | 활용 예시 |
| :--- | :--- | :--- | :--- |
| **Resources** | 모델에 컨텍스트 데이터 제공 (읽기 전용) | `GET` | 로컬 파일 내용, DB 레코드, 서버 로그 조회 |
| **Tools** | 외부 시스템에 영향을 주는 작업 실행 | `POST` / `PUT` | 이메일 발송, 외부 API 호출, DB 업데이트 |
| **Prompts** | 재사용 가능한 상호작용 템플릿 제공 | 워크플로우 레시피 | 코드 리뷰, 장애 원인 분석용 사전 정의 프롬프트 |

---

## 4. 기존 개념과의 차이: Function Calling & RAG

### vs Function Calling
* **Function Calling**은 특정 LLM 벤더의 API 스펙에 맞춰 도구 스키마를 직접 정의하고 바인딩해야 합니다.
* **MCP**는 특정 모델에 종속되지 않고, 클라이언트가 서버로부터 사용 가능한 도구 목록을 동적으로 탐색(`tools/list`)하고 실행하는 **표준 통신 프로토콜**입니다.

### vs RAG
* **RAG**는 주로 정적인 문서(PDF, 위키 등)에서 관련 텍스트를 검색해 프롬프트에 주입하는 **조회 중심** 패턴입니다.
* **MCP**는 실시간 데이터 조회뿐만 아니라 외부 시스템에서 **직접 액션을 실행**하는 양방향 상호작용까지 포괄합니다.
* 실무에서는 둘 중 하나만 선택하기보다, **정적 지식 검색은 RAG로, 실시간 데이터 조회 및 액션 실행은 MCP로 결합**해 아키텍처를 설계하는 경우가 많습니다.

---

## 5. 마무리

MCP는 LLM 에이전트 생태계의 파편화된 연동 방식을 하나로 묶어주는 핵심 인프라로 자리 잡고 있습니다. 매번 새로운 툴 연동을 위해 커스텀 코드를 짜는 대신, 표준화된 MCP 서버를 구축하고 재사용하는 것만으로도 에이전트 개발 및 유지보수 비용을 크게 줄일 수 있습니다.
