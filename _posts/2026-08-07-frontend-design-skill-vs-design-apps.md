---
layout: post
title: "[AI·도구] frontend-design 스킬 vs Claude Design·Open Design: AI로 화면 디자인하는 두 가지 방법"
date: 2026-08-07 12:00:00 +0900
description: "AI로 화면을 만들 때 쓰던 코딩 에이전트에 Anthropic의 frontend-design 스킬을 얹는 방법과, Claude Design·Open Design처럼 디자인용 하네스가 갖춰진 앱을 쓰는 방법을 비교했습니다."
categories: [ Design, AI ]
tags: [ 프론트엔드, UI 디자인, AI 에이전트 ]
image: assets/images/2026-08-07-frontend-design-skill-vs-design-apps/ai-slop-purple-gradients.jpg
---

2026년 8월 7일 · @gongsoonyee

## 들어가며

AI에게 화면을 맡기면 기능은 잘 돌아가는데 디자인은 어디서 본 것 같은 모습이 되기 쉽습니다. 바이브코딩할 때 "그냥 만들어 줘"라고만 하면 위 이미지처럼 흔한 AI slop 디자인이 반복해서 나옵니다.

*위 이미지 출처: [LinkedIn - Paul Bakaus](https://www.linkedin.com/posts/paulbakaus_ai-slop-design-tells-design-anti-patterns-ugcPost-7416272382014816256-2cs5/)*

## AI slop 디자인이 나오는 이유

바이브코딩을 하다 보면 비슷한 디자인을 자주 발견합니다.

- 보라색이나 핑크색 그라데이션, 과한 그림자, 글래스모피즘 같은 장식
- 가운데 정렬 히어로, 똑같은 3열 카드 그리드, 카드 안에 카드를 넣는 중첩 레이아웃
- 무난한 산세리프와 흔히 쓰이는 디스플레이 폰트, 추상적인 찬사와 이모지가 많은 카피

이처럼 익숙한 선택이 반복되는 디자인을 AI slop이라고 부릅니다.

그럼 AI slop 디자인은 왜 나올까요? 다양한 추론이 있지만, 프론트엔드 생태계의 기본값과 AI가 학습한 코드의 분포가 함께 영향을 줬다는 설명이 설득력 있습니다.

### 1. Tailwind UI의 기본 색상

2020년경 Tailwind CSS의 공식 컴포넌트 라이브러리인 Tailwind UI가 공개됐을 때, 예제 버튼에는 `bg-indigo-500`이 자주 쓰였습니다. 당시 인디고와 보라색 계열은 세련된 테크 기업의 브랜드 화면에서 자주 보였고, 예제에 넣기에도 무난한 색이었습니다.

Tailwind CSS를 만든 Adam Wathan은 2025년 8월 X에 다음과 같이 썼습니다.

> I'd like to formally apologize for making every button in Tailwind UI `bg-indigo-500` five years ago, leading to every AI generated UI on earth also being indigo.

이 글은 인디고 하나만으로 AI 생성 화면을 설명하는 연구 결과가 아닙니다. 다만 하나의 컴포넌트 라이브러리에서 반복된 기본값이 수많은 예제와 프로젝트에 퍼지는 과정을 보여 줍니다.

### 2. 학습 데이터의 분포 수렴

개발자는 튜토리얼과 오픈소스 예제의 코드를 그대로 가져와 쓰는 경우가 많습니다. `bg-indigo-500`을 다른 색으로 바꾸지 않은 코드가 GitHub와 웹에 반복해서 올라가면서, 특정 색상과 카드 레이아웃이 프론트엔드 코드에서 흔한 선택이 됐습니다.

Claude나 GPT 같은 대규모 언어 모델은 이런 웹의 코드를 학습합니다. 사용자가 별다른 디자인 기준 없이 "웹사이트를 만들어 줘"라고 요청하면, 모델은 학습 데이터에서 자주 등장하고 무난하게 작동하는 선택을 조합합니다. 그 결과 Inter 같은 익숙한 폰트, 둥근 카드, 보라색이나 인디고 계열의 그라데이션이 함께 나옵니다.

모델에 보라색을 좋아하는 미학적 취향이 있어서가 아닙니다. 제약이 적은 요청에서 학습 데이터의 빈도가 높은 선택으로 수렴하기 때문입니다.

## 그럼 이걸 해결하기 위한 방법은 어떤 게 있을까요?

생성 전에 디자인 방향을 정하고, 결과를 보면서 수정할 환경을 갖추면 이런 반복을 줄일 수 있습니다. 방법은 두 가지입니다.

1. 쓰던 코딩 에이전트에 디자인 스킬을 얹는 방법
2. 디자인 작업에 맞춰 하네스가 갖춰진 앱을 쓰는 방법

Claude 쪽에서는 첫 번째가 Anthropic이 공개한 frontend-design 스킬이고, 두 번째는 Claude Design과 오픈소스 Open Design입니다.

## 1. frontend-design 스킬

frontend-design은 Anthropic이 2025년 11월 [anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/frontend-design) 저장소에 공개한 스킬입니다. 실행할 코드는 없고 `SKILL.md` 파일 하나에 디자인 지침이 들어 있습니다. Claude Code에서는 공식 플러그인으로 바로 설치할 수 있습니다.

```text
/plugin install frontend-design@claude-plugins-official
```

설치한 뒤에는 평소처럼 화면을 요청하면 됩니다. 스킬이 확실히 쓰이게 하고 싶으면 요청에 "frontend-design 스킬로"라고 붙여 줍니다.

스킬이 Claude에게 요구하는 내용은 다음과 같습니다.

- 코드를 쓰기 전에 디자인 방향을 먼저 정합니다.
- 글꼴, 색상, 모션, 배경을 기본값에 맡기지 않고 직접 고릅니다.
- 흔한 글꼴, 흰 배경에 보라색 그라데이션, 똑같이 생긴 카드처럼 AI가 만든 티가 나는 선택을 피합니다.

쓰던 에디터와 저장소를 그대로 쓰고 결과도 바로 프로젝트 코드에 들어가서 가볍게 쓸 수 있습니다.

다만 스킬은 지시문일 뿐이라 결과를 보면서 다듬을 화면이 없고, 브랜드 색상이나 글꼴 같은 기준도 직접 알려 줘야 합니다. 이런 기준은 DESIGN.md 같은 파일로 정리해 두면 매번 설명하지 않아도 됩니다.

## 2. 하네스가 갖춰진 디자인 앱

하네스는 모델 주변에 붙는 작업 환경을 말합니다. 디자인 앱은 디자인 시스템, 스킬, 미리보기 캔버스, 내보내기 기능을 모델과 함께 묶어 두어서, 지침을 따로 챙기지 않아도 앱 안에서 바로 디자인 작업을 할 수 있습니다.

### Claude Design

- [Claude Design](https://claude.com/product/design)

Anthropic이 2026년 4월에 공개한 디자인 도구입니다. 채팅으로 화면 시안, 인터랙티브 프로토타입, 원페이저, 발표 자료를 만들면 옆 캔버스에 바로 나옵니다. 채팅이나 코멘트로 고쳐 달라고 하거나 직접 편집할 수 있고, 팀의 디자인 시스템도 반영됩니다. 다 만든 결과물은 파일로 내보내거나 Claude Code로 넘겨서 구현을 이어 갑니다.

설치할 게 없어서 시작하기는 가장 쉽습니다. 대신 Anthropic이 운영하는 클라우드 서비스라 Claude 모델로만 쓸 수 있습니다.

### Open Design

- [Open Design](https://open-design.ai)

Open Design은 2026년 4월 말에 나온 오픈소스(Apache-2.0) 프로젝트로, Claude Design을 내 컴퓨터에서 쓰는 대안으로 만들어졌습니다. 데스크톱 앱을 설치한 뒤 이미 쓰고 있는 Claude Code, Codex, Cursor 같은 코딩 에이전트를 연결해서 씁니다. 앱 자체에는 모델이 없습니다.

디자인 시스템(DESIGN.md)과 스킬을 고르고 화면을 설명하면, 에이전트가 실제로 동작하는 HTML 프로토타입을 프로젝트 안에 만들어 줍니다. 미리보기로 보면서 고친 뒤 HTML이나 PDF 등으로 내보냅니다. 결과물이 전부 내 컴퓨터에 파일로 남기 때문에 Git으로 관리하기도 좋습니다.

## 3. 어떤 걸 쓸까

| 구분 | frontend-design 스킬 | Claude Design | Open Design |
|---|---|---|---|
| 형태 | 지침 파일(`SKILL.md`) | Anthropic 클라우드 서비스 | 오픈소스 데스크톱 앱 |
| 모델 | 스킬을 읽는 에이전트(Claude Code 등) | Claude | 연결한 코딩 에이전트 |
| 작업 화면 | 에디터와 터미널 | 채팅 + 캔버스 | 미리보기 워크스페이스 |
| 결과물 | 프로젝트 코드 | 시안, 프로토타입, 발표 자료 | HTML 프로토타입 등 파일 |
| 잘 맞는 경우 | 코드베이스에서 바로 구현까지 | 여러 방향을 빠르게 보고 공유 | 모델과 파일을 직접 관리 |

- 이미 코드베이스가 있고 구현까지 바로 가야 하면 frontend-design 스킬이 편합니다.
- 여러 시안을 빠르게 보고 다른 사람과 같이 확인하려면 Claude Design이 편합니다.
- 쓰던 에이전트를 그대로 쓰면서 결과물을 내 파일로 관리하고 싶으면 Open Design이 잘 맞습니다.

어느 쪽을 쓰든 브랜드 기준을 DESIGN.md 같은 파일로 정리해 두면, 도구를 바꿔도 같은 기준으로 화면을 만들 수 있습니다.

## Reference

- [anthropics/skills - frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design)
- [Improving frontend design through Skills - Claude](https://claude.com/blog/improving-frontend-design-through-skills)
- [Adam Wathan on X](https://x.com/adamwathan/status/1953510802159219096)
- [Claude Design](https://claude.com/product/design)
- [nexu-io/open-design](https://github.com/nexu-io/open-design)
