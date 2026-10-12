---
layout: post
title: "[AI·도구] Aside 브라우저 유즈 에이전트의 구조와 사용법"
date: 2026-10-12 12:00:00 +0900
description: "LLM이 브라우저를 직접 조작하는 브라우저 유즈 에이전트가 페이지를 읽는 방식을 정리하고, AI 브라우저 Aside의 구조, 제작사가 발표한 벤치마크, CLI와 MCP 연결, 권한 설정을 살펴봤습니다."
categories: [ AI, Development ]
tags: [ AI 에이전트, 개발 도구, 개발 생산성 ]
image: assets/images/2026-10-12-browser-use-agent-aside/agent-tabs.png
---

2026년 10월 12일 · @gongsoonyee

## 브라우저 유즈 에이전트

브라우저 유즈(browser use) 에이전트는 LLM이 웹 브라우저를 직접 조작해서 일을 처리하는 에이전트입니다. 사용자가 자연어로 일을 맡기면 에이전트가 페이지를 열어 내용을 읽고, 버튼을 누르고, 입력 칸을 채웁니다.

API가 없는 서비스의 작업을 자동화할 때 주로 씁니다. 클리앙 모두의공원에 2026년 8월 29일 올라온 [사용기](https://www.clien.net/service/board/park/19255205)에 이런 사례가 나옵니다. 글쓴이는 수입차 딜러인 후배의 워드프레스 블로그를 REST API로 코덱스(Codex)에 연결해서, 휴대폰으로 지시하면 글이 올라가게 만들었습니다. 후배는 같은 글을 네이버 블로그에도 올리고 싶어 했는데 API로 연결할 방법이 마땅치 않았습니다. 코덱스의 브라우저 제어로 먼저 시도했을 때는 한 건을 처리하는 데 시간이 꽤 걸렸고 GPT Plus 사용량을 한 번에 다 썼다고 합니다. 글쓴이는 그 뒤 AI 브라우저 Aside를 설치해서 써 보고 이렇게 적었습니다.

> 느낌은 GPT에 대부분의 업무가 진행되는 브라우저라는 양팔을 달아준 것에 가깝습니다. 검색 결과를 보여주는 데서 그치는 게 아니라, 사람이 하던 클릭과 화면 전환, 자료 확인 같은 일을 이어서 처리하는 쪽이더군요.
>
> 맨땅헤딩, 클리앙 모두의공원, 2026.08.29

## Aside의 구조

[Aside](https://aside.com/)는 에이전트가 들어 있는 Chromium 기반 브라우저입니다. macOS 15.0 이상과 Windows에서 쓸 수 있습니다. 에이전트는 사용자가 로그인해 둔 브라우저 프로필에서 작업하므로, 사용자가 사이트마다 인증을 다시 구성하지 않아도 됩니다.

요금제는 Free, Pro(월 20달러), Max(월 200달러)입니다. Aside 요금제를 따로 결제하지 않아도 개인적으로 쓰고 있는 ChatGPT, Claude, GitHub Copilot 구독이나 API 키를 연결할 수 있습니다. 직접 써 보니 단순한 작업을 맡기는 용도라면 기본으로 주어지는 크레딧으로 충분했습니다. 크레딧이 부족해질 것 같을 때는 쓰던 구독을 연결하는 쪽이 편할 것 같습니다.

![Aside 요금 페이지. Free 요금제에 Use your existing AI subscription과 125 credits each week가 포함되어 있다]({{ '/assets/images/2026-10-12-browser-use-agent-aside/aside-plans.jpg' | relative_url }})

*출처: Aside 요금 페이지 (aside.com/pricing). 가격과 사용량은 바뀔 수 있습니다*

Settings > Models의 Providers에서 연결할 대상을 고릅니다. Subscriptions 탭에는 ChatGPT, Claude, GitHub Copilot, Grok, Kimi Code 같은 구독이, API Keys & Gateways 탭에는 직접 발급한 API 키, Local & Custom 탭에는 Ollama나 LM Studio 같은 로컬 서버가 있습니다. 도움말에는 사용자의 구독이나 API 키로 실행한 작업은 Aside 플랜 크레딧을 쓰지 않는다고 적혀 있습니다.

![Aside 도움말의 AI 제공자 연결 설명. Subscriptions 탭에 ChatGPT, Claude, GitHub Copilot 등 지원 구독이 적혀 있다]({{ '/assets/images/2026-10-12-browser-use-agent-aside/aside-providers.jpg' | relative_url }})

*출처: Aside 도움말 (docs.aside.com/help/ai)*

에이전트가 새로 여는 탭은 백그라운드에서 열리고 Agent Tabs 목록에 따로 모입니다. 사용자가 보고 있던 탭과 섞이지 않습니다.

![Aside 브라우저 오른쪽 위의 Agent Tabs 목록. 에이전트가 백그라운드에서 연 Facebook, Instagram, Gmail 탭이 따로 표시된다]({{ '/assets/images/2026-10-12-browser-use-agent-aside/agent-tabs.png' | relative_url }})

*출처: Aside 공식 블로그*

Aside 팀은 2026년 6월 25일 공개한 [연구 글](https://aside.com/blog/how-we-built-the-sota-browser-agent-that-outperforms-fable)에서 설계를 이렇게 설명했습니다.

- Aside는 코딩 에이전트 구조입니다. 주 도구는 REPL과 bash이고, 에이전트가 Playwright 문법의 JavaScript 코드를 써서 브라우저를 조작합니다. LLM이 가장 많이 학습한 데이터가 코드이고, 브라우저 자동화 API 가운데 Playwright가 가장 널리 쓰인다는 점을 이유로 들었습니다.
- Playwright를 그대로 쓰지 않고 Asidewright라는 자체 구현을 씁니다. 인터페이스는 Playwright와 같고, 각 API는 CDP(Chrome DevTools Protocol) 메서드를 얇게 감쌉니다. 팝업이 열리거나 다운로드가 시작되거나 탭이 닫히면 Asidewright가 그 사실을 에이전트에게 알려 줍니다.
- 시스템 프롬프트를 짧게 유지합니다. 도구 정의를 포함해 약 1만 토큰이고, Claude Code는 약 2만 토큰을 쓴다고 적었습니다.
- Chromium의 Blink 엔진을 고쳐서 에이전트가 연 탭이 사용자의 포커스를 가져가지 않게 했습니다. 에이전트 탭의 뷰포트는 사용자 창 크기와 상관없이 1440x900으로 고정했습니다.

## 에이전트가 페이지를 읽는 방식

에이전트가 페이지를 조작하려면 먼저 페이지 상태를 모델이 읽을 수 있는 입력으로 바꿔야 합니다. 같은 연구 글은 그 입력을 세 가지로 나누어 설명합니다.

| 방식 | 모델이 받는 입력 | 연구 글의 설명 |
|---|---|---|
| 원본 DOM, CDP | HTML 요소와 스타일 전체, 또는 CDP 메시지 | DOM 캡처는 div와 style이 내용의 90%를 차지해 잡음이 많고, CDP는 저수준 디버거 프로토콜이어서 LLM이 다루기 어렵다고 봅니다 |
| 접근성 트리 | 요소의 역할과 이름, 조작할 수 있는 요소에 붙인 ref ID | Claude, agent-browser, Playwright MCP, OpenClaw가 쓰는 방식이라고 소개합니다 |
| 스크린샷(Computer Use) | 화면 이미지와 클릭 좌표 | DOM으로 조작할 수 없는 사이트에서 쓰는 보조 수단입니다 |

Aside는 접근성 트리를 고쳐서 씁니다. 중간 요소를 휴리스틱으로 걷어 내고 포커스 상태, iframe ID, 클릭 가능 여부를 덧붙였다고 합니다. 연구 글은 aside.com/sota 페이지를 두 도구로 읽은 결과를 비교했습니다. agent-browser의 스냅샷은 1,094줄(47KB)이었고 Aside의 스냅샷은 232줄(13KB)이었습니다. 제작사가 페이지 하나에서 잰 값이어서, 다른 사이트에서도 같은 비율로 줄어드는지는 확인하지 못했습니다.

![같은 페이지를 agent-browser와 Aside로 읽은 접근성 스냅샷 비교. agent-browser는 1,094줄 47KB, Aside는 232줄 13KB]({{ '/assets/images/2026-10-12-browser-use-agent-aside/snapshot-comparison.png' | relative_url }})

*출처: Aside 공식 블로그*

## 제작사가 발표한 벤치마크 결과

연구 글은 Aside와 GPT-5.5 조합이 Online-Mind2Web, Odyssey, BU-Bench-V1에서 가장 높은 점수를 받았다고 발표했습니다. 값은 연구 글 본문과 그래프에서 옮겼습니다.

| 벤치마크 | 과제 | Aside + GPT-5.5 | 함께 실린 점수 |
|---|---|---|---|
| Online-Mind2Web | 실제 웹사이트 136곳의 과제 300개 | 99.0% | Browser Use Cloud 97.7%, GPT-5.4 CUA 92.8%, Claude Opus 4.8 + Claude Code(Playwright MCP) 84.0% |
| Odyssey | 카네기멜런대(CMU)가 만든, 여러 사이트를 오가는 과제 200개 | 75.5% | Browser Use(bcode + Claude Opus 4.7) 70.0%, Microsoft Webright + GPT-5.4 60.8%, Claude Opus 4.6 44.5%, GPT-5.4 33.5% |
| BU-Bench-V1 | Browser Use가 고른 어려운 과제 100개 | 93.0% | Browser Use(bcode + Claude Opus 4.7) 89.5%, Claude Fable 5 + Claude Code(Playwright MCP) 80%, GPT-5.5 68.0%, Gemini 3.5 Flash 58.0% |

![Online-Mind2Web 벤치마크 그래프. Aside와 GPT-5.5 High 99.0%, Browser Use Cloud 97.7%, GPT-5.4 92.8%, Claude Opus 4.8 84.0%, ChatGPT Atlas 70.9%]({{ '/assets/images/2026-10-12-browser-use-agent-aside/online-mind2web.png' | relative_url }})

*출처: Aside 공식 블로그*

- 측정과 정리를 모두 제작사가 했습니다. 독립 기관이 같은 조건으로 다시 잰 결과가 있는지는 확인하지 못했습니다.
- Claude Opus 4.8의 84.0%와 Claude Fable 5의 80%에는 연구 글에 "in our run"이라는 단서가 붙어 있습니다. Aside 팀이 직접 돌려서 얻은 값입니다.
- ChatGPT Atlas의 Online-Mind2Web 점수는 본문에 70.0%, 그래프에 70.9%로 서로 다르게 적혀 있어서 표에서 뺐습니다.
- 연구 글은 모델과 하네스(모델에 도구와 프롬프트를 붙여 실행하는 환경)를 나란히 놓고 비교했습니다. 글쓴이도 Fable을 이겼다는 제목이 관심을 끌려고 쓴 표현(ragebait)에 가깝다고 인정했고, 비교하려던 대상은 하네스의 효율이었다고 설명했습니다.

## 사용 방식

Aside에 일을 맡기는 경로는 브라우저 안의 Task 화면, CLI, Skill, MCP, REPL입니다.

| 경로 | 쓰는 경우 | 시작 방법 |
|---|---|---|
| Task 화면 | 브라우저의 Task 페이지나 사이드 패널에서 자연어로 맡길 때 | 채팅 칸에 지시문 입력 |
| CLI | 터미널이나 스크립트에서 브라우저 작업을 실행할 때 | `aside "지시문"` |
| Skill | Claude Code, Codex, Cursor 같은 코딩 에이전트가 Aside를 부르게 할 때 | `aside skills install` |
| MCP | MCP 클라이언트가 Aside의 브라우저 도구를 직접 호출할 때 | `aside mcp` |
| REPL | 사람이 정한 브라우저 단계를 코드로 실행할 때 | `aside repl` |

CLI는 Settings > Developers의 설치 버튼을 누르거나, macOS 터미널에서 `curl` 설치 스크립트를 실행해 설치합니다.

```bash
# CLI 설치와 계정 연결 확인
curl -fsSL https://releases.aside.com/install.sh | bash
aside account status

# 브라우저 작업 맡기기
aside "Open http://localhost:3000 and report the page title and main heading. Do not submit forms or change data."

# Claude Code, Codex, Cursor 등에 aside-browser Skill 설치
aside skills install
```

MCP 클라이언트에 연결할 때는 `mcp.json`에 서버를 추가합니다.

```json
{
  "mcpServers": {
    "aside": {
      "command": "aside",
      "args": ["mcp"]
    }
  }
}
```

REPL은 Playwright 문법의 JavaScript를 열린 페이지에서 바로 실행합니다.

```bash
aside repl "const page = await openTab('https://example.com'); console.log(await page.title())"
```

## 권한 설정

Aside의 권한 모드는 에이전트가 로컬 파일을 어디까지 읽고 쓸 수 있는지를 정합니다.

| 모드 | 파일 범위 |
|---|---|
| Read only | 파일을 읽기만 합니다. 만들거나 고치거나 지우지 못합니다 |
| Guard(기본값) | 허용한 폴더 안에서 읽고 씁니다. 그 밖의 폴더는 읽거나 고치기 전에 사용자에게 묻습니다 |
| Full access | 폴더마다 묻지 않고 컴퓨터 전체에서 읽고 씁니다 |

도구별 규칙은 Allow, Ask, Deny로 따로 정할 수 있고, 규칙이 겹치면 Deny가 먼저 적용됩니다. 갓대희 님의 가이드는 Read only를 고른 뒤에도 클릭, 입력, 다운로드를 하지 말라는 조건을 프롬프트에 함께 적으라고 권합니다.
