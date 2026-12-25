---
layout: post
title: "[AI·도구] WelsonJS MCP는 웹에 어떻게 접근할까?"
date: 2026-12-26 00:00:00 +0900
description: "Windows 자동화 프레임워크 WelsonJS의 MCP 서버 구조와 http_request의 프록시·외부 API 연동 방식, 일반 Web Fetch와의 차이, 한계점을 정리했습니다."
categories: [ AI/ML, Development ]
tags: [ MCP, AI 에이전트, 자동화 ]
image: assets/images/2026-12-26-welsonjs-mcp/welsonjs.png
---

2026년 12월 26일

최근 MCP 관련 프로젝트를 살펴보다가 [WelsonJS](https://github.com/gnh1201/welsonjs)라는 프레임워크를 알게 되었습니다. 일반적인 웹 검색 도구로는 접근하기 어려운 웹사이트에도 접근할 수 있다는 후기가 있던데, 어떤 기술적 차이가 있는지 궁금해 관련 내용을 살펴보았습니다.

> **GitHub:** [https://github.com/gnh1201/welsonjs](https://github.com/gnh1201/welsonjs)

## 1. WelsonJS란?

[WelsonJS](https://github.com/gnh1201/welsonjs)는 Windows에 내장된 Windows Script Host(WSH)의 JavaScript 엔진을 기반으로 동작하는 오픈소스 자동화 프레임워크입니다.

Node.js와 같은 별도의 JavaScript 런타임에 의존하지 않고 Windows의 다양한 시스템 기능을 활용할 수 있다는 특징이 있습니다.

주요 기능은 다음과 같습니다.

- HTTP 및 HTTPS 요청
- 프록시 서버 연동
- Windows 네이티브 애플리케이션 제어
- 파일 시스템 접근
- Shell 및 프로세스 실행
- 마우스 및 키보드 제어
- COM 인터페이스 활용

이러한 기능을 MCP 서버를 통해 제공함으로써 LLM이 외부 시스템과 상호작용할 수 있도록 합니다.

## 2. WelsonJS MCP의 아키텍처

WelsonJS MCP는 Standard Input/Output(stdio)을 기반으로 JSON-RPC 메시지를 주고받습니다.

```text
LLM / AI Agent
      │
      ▼
MCP Client
      │
      │ JSON-RPC (stdio)
      ▼
WelsonJS MCP Server
      │
      ▼
Windows Script Host
      │
      ├── HTTP / Proxy
      ├── COM Interface
      ├── Shell
      ├── File System
      └── Desktop Automation
```

웹 접근과 관련해서 주목할 만한 MCP Tool은 두 가지입니다.

| Tool | 설명 |
|---|---|
| `evaluate_js` | JavaScript 코드를 실행하여 시스템 기능 활용 |
| `http_request` | 직접 또는 프록시를 통한 HTTP/HTTPS 요청 |

특히 `http_request`는 단순한 HTTP Client를 넘어 여러 유형의 프록시를 지원합니다.

## 3. 일반적인 Web Fetch는 왜 차단될까?

웹사이트는 자동화된 요청이나 크롤러를 식별하기 위해 다양한 보안 시스템을 사용합니다.

대표적인 서비스로 Cloudflare가 있습니다.

Cloudflare와 같은 Bot Detection 시스템은 다음과 같은 정보를 종합적으로 활용합니다.

- IP 주소 및 IP 평판
- HTTP Header
- TLS Fingerprint
- Browser Fingerprint
- JavaScript 실행 여부
- Cookie 및 Session 정보
- 요청 빈도와 행동 패턴

따라서 단순히 User-Agent를 브라우저와 동일하게 변경한다고 해서 정상적인 브라우저 요청으로 인식되는 것은 아닙니다.

일반적인 HTTP Client는 브라우저 환경에서 실행되는 JavaScript나 세션 관리 등의 동작을 그대로 수행하지 못할 수 있기 때문입니다.

```text
AI Agent
    ↓
Web Fetch Tool
    ↓
HTTP Request
    ↓
Bot Detection / WAF
    ↓
403 Forbidden
```

## 4. WelsonJS는 어떻게 다른 접근 방식을 제공할까?

WelsonJS의 핵심은 자체적인 안티봇 우회 알고리즘보다는 **다양한 네트워크 요청 방식을 하나의 인터페이스로 제공한다는 점**에 있습니다.

`http_request`는 내부적으로 `lib/http.js`를 활용하며, 프록시 설정에 따라 서로 다른 방식으로 요청을 처리합니다.

```text
AI Agent
    ↓
WelsonJS MCP
    ↓
http_request
    ├── Direct Request
    ├── Stateful Proxy
    ├── Stateless Proxy
    ├── JSON-RPC Relay
    └── SERP API
    ↓
Target Website / Service
```

### 4.1. Direct Request

WelsonJS가 실행되는 로컬 환경에서 직접 HTTP 요청을 수행하는 방식입니다.

클라우드 기반 Web Fetch 서비스와 달리 사용자의 로컬 PC가 요청의 출발점이 될 수 있습니다.

따라서 실행 환경에 따라 출발지 IP나 접근 가능한 네트워크 범위가 달라질 수 있습니다.

### 4.2. Stateful Proxy

프록시 서버를 네트워크 통신의 중간 경로로 사용하는 방식입니다.

```text
WelsonJS → Proxy Server → Target Website
```

WelsonJS는 cURL을 활용해 이러한 유형의 프록시 요청을 처리합니다.

프로젝트 문서에는 Tor, Fiddler, mitmproxy 등의 연동 방식이 명시되어 있습니다.

다만 모든 프록시가 외부 IP를 변경하거나 봇 탐지를 해결해 주는 것은 아닙니다. 프록시의 실제 동작 방식에 따라 효과가 달라집니다.

### 4.3. Stateless Proxy

외부 서비스의 API를 호출하여 웹사이트 수집을 위임하는 방식입니다.

```text
WelsonJS → Scraping API → Target Website
```

ScrapeOps, ScrapingAnt와 같은 서비스가 이에 해당합니다.

외부 서비스가 제공하는 기능에 따라 브라우저 렌더링이나 프록시 등을 활용할 수 있습니다.

이 경우 실제 웹사이트 수집 능력은 WelsonJS 자체보다는 연동된 외부 서비스에 의존합니다.

### 4.4. JSON-RPC Relay

별도의 중계 서버에 JSON-RPC 요청을 전달하고, 해당 서버가 웹 요청을 수행하는 방식입니다.

```text
WelsonJS → JSON-RPC Relay → Target Website
```

요청을 수행하는 실행 환경을 분리할 수 있다는 특징이 있습니다.

### 4.5. SERP API

Search Engine Results Page API를 활용하여 검색 엔진의 결과를 가져오는 방식입니다.

대상 웹사이트의 원본 HTML을 직접 수집하는 것과는 다르지만, 검색 결과에 포함된 정보를 활용할 수 있습니다.

## 5. 기존 방식과의 차이점

| 구분 | 일반 HTTP Client | Playwright MCP | WelsonJS MCP |
|---|---|---|---|
| 주요 목적 | HTTP 통신 | 브라우저 자동화 | 범용 시스템 자동화 |
| JavaScript 렌더링 | 기본 미지원 | 지원 | 별도 실행 방식 활용 |
| 프록시 | 설정 가능 | 설정 가능 | 다양한 프록시 및 외부 API 연동 |
| OS 제어 | 자체 기능 아님 | 제한적 | 지원 |
| 실행 환경 | 다양한 OS | 다양한 OS | Windows |
| LLM 연동 | 별도 구현 | MCP | MCP |

WelsonJS는 브라우저 자동화 도구나 웹 크롤링 도구 하나를 대체하기보다는, 다양한 자동화 수단을 LLM이 사용할 수 있도록 연결하는 범용 실행 환경에 가깝습니다.

## 6. 한계점

WelsonJS를 사용한다고 모든 웹사이트에 접근할 수 있는 것은 아닙니다.

- 로그인이나 별도의 접근 권한이 필요한 웹사이트
- 강력한 Bot Detection이 적용된 웹사이트
- 네트워크 자체가 차단된 환경
- CAPTCHA 인증이 필요한 웹사이트

위와 같은 환경에서는 별도의 정상적인 접근 권한이나 인증, 지원되는 접속 방식이 필요합니다.

또한 Windows 시스템의 파일, 프로세스, 네트워크 등에 직접 접근할 수 있으므로 MCP의 실행 권한과 보안 관리에도 주의해야 합니다.

프로젝트 문서상 `evaluate_js`의 임의 코드 실행은 기본적으로 비활성화되어 있지만, 호출 시 `allowUnsafeEval: true`를 지정하면 허용되므로 주의가 필요합니다.

## 7. 마무리

처음에는 WelsonJS MCP에 별도의 웹사이트 차단 우회 알고리즘이 구현되어 있을 것이라고 생각했습니다.

하지만 관련 문서를 살펴보니 핵심은 새로운 우회 기술보다는 기존의 다양한 네트워크 및 시스템 자동화 기술을 MCP 인터페이스로 통합한 것에 가까웠습니다.

결국 MCP 자체가 새로운 실행 능력을 만들어내는 것은 아닙니다. MCP 서버가 어떤 도구와 실행 환경을 제공하느냐에 따라 AI 에이전트가 수행할 수 있는 작업의 범위가 달라집니다.

WelsonJS는 이러한 관점에서 LLM의 실행 범위를 HTTP 요청에서 프록시, 브라우저, 운영체제 수준으로 확장한 사례라고 볼 수 있을 것 같습니다.

---

## References

- [WelsonJS GitHub Repository](https://github.com/gnh1201/welsonjs)
- [WelsonJS MCP Tool Documentation](https://github.com/gnh1201/welsonjs/blob/master/SKILL.md)
- [WelsonJS Agent Architecture Guide](https://github.com/gnh1201/welsonjs/blob/master/AGENTS.md)
- [WelsonJS Quick Start](https://welson.js.org/docs/quick-start.html)
- [Cloudflare Bot Detection Engines](https://developers.cloudflare.com/bots/concepts/bot-detection-engines/)
- [Cloudflare JavaScript Detections](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/javascript-detections/)
