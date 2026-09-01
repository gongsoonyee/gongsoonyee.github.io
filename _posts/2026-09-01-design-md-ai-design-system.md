---
layout: post
title: "[Design] DESIGN.md로 AI 에이전트에 디자인 시스템 전달하기"
date: 2026-09-01 12:00:00 +0900
description: "DESIGN.md에 디자인 토큰과 사용 이유를 함께 기록하고 Stitch와 코딩 에이전트에 일관된 디자인 기준을 전달하는 방법을 정리했습니다."
categories: [ AI, Development ]
tags: [ DESIGN.md, 디자인 시스템, AI 에이전트 ]
image: assets/images/2026-09-01-design-md-ai-design-system/design-md.jpg
---

2026년 9월 1일 · @gongsoonyee

## 들어가며

AI 에이전트에 `파란색 버튼을 사용해 주세요`라고 요청하면 정확한 색상, 버튼 상태, 간격과 적용 범위를 매번 다시 설명해야 합니다. 값만 전달하면 왜 그 값을 사용하는지 알기 어렵고, 설명만 전달하면 도구마다 다른 값으로 구현할 수 있습니다.

Google Labs는 2026년 3월 Stitch에서 DESIGN.md를 소개하고, 4월에는 초안 명세를 오픈소스로 공개했습니다. DESIGN.md는 YAML 디자인 토큰과 Markdown 설명을 한 파일에 담아 사람, 디자인 도구와 코딩 에이전트가 같은 시각적 기준을 읽도록 합니다.

이 글은 2026년 9월 1일 시점의 alpha 명세를 기준으로 합니다. 초안 명세이므로 이후 항목과 도구 동작이 바뀔 수 있습니다.

## 1. DESIGN.md가 필요한 이유

기존 디자인 시스템에는 Figma 변수, 토큰 JSON, CSS 변수, 컴포넌트 문서와 브랜드 가이드가 따로 존재할 수 있습니다. AI 에이전트는 이 자료의 위치와 관계를 알지 못하면 일부 값만 보고 화면을 만듭니다.

DESIGN.md는 다음 두 정보를 결합합니다.

- 구조화된 토큰: 정확한 색상, 글꼴, 간격, 모서리와 컴포넌트 값을 전달합니다.
- 사람이 읽는 설명: 토큰의 역할, 적용 상황, 피해야 할 사용법을 전달합니다.

토큰은 무엇을 사용할지 정하고, 설명은 왜 그리고 언제 사용할지 알려 줍니다. 이 파일을 프로젝트의 지속적인 기준으로 관리하면 다른 세션과 도구에서도 같은 디자인 의도를 다시 읽을 수 있습니다.

## 2. 파일의 기본 구조

2026년 9월의 alpha 명세는 파일 시작의 YAML front matter와 이어지는 Markdown 본문으로 구성됩니다.

```markdown
---
version: alpha
name: Calm Workspace
colors:
  primary: "#3559E0"
  surface: "#F7F8FC"
  on-surface: "#1D2433"
typography:
  headline-lg:
    fontFamily: Pretendard
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.25
  body-md:
    fontFamily: Pretendard
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  sm: 4px
  md: 8px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
---

# Calm Workspace

## Overview

업무 정보를 빠르게 읽을 수 있는 차분하고 명확한 인터페이스입니다.

## Colors

Primary 색상은 한 화면의 가장 중요한 행동에만 사용합니다.
```

front matter의 값은 도구가 읽는 규칙이고, Markdown 본문은 사람과 에이전트가 해석할 설명입니다. 같은 이름을 여러 의미로 쓰지 않고 토큰 이름과 본문의 용어를 맞춥니다.

## 3. 필수 정보를 작게 시작하기

처음부터 모든 컴포넌트와 상태를 기록하려고 하면 실제 제품과 어긋난 문서가 만들어질 수 있습니다. 현재 화면에서 반복되는 기준부터 작성합니다.

1. 제품의 인상과 사용자 경험을 Overview에 적습니다.
2. 실제로 사용하는 주요 색상과 역할을 Colors에 적습니다.
3. 제목, 본문과 라벨의 글꼴 규칙을 Typography에 적습니다.
4. 간격 기준과 레이아웃 원칙을 Layout에 적습니다.
5. 모서리와 깊이 표현을 Shapes와 Elevation에 적습니다.
6. 반복되는 버튼과 입력 컴포넌트를 Components에 적습니다.
7. 실수하기 쉬운 규칙을 Do's and Don'ts에 적습니다.

필요하지 않은 섹션은 `omitted`에 이유를 기록할 수 있습니다.

```yaml
omitted:
  - section: rounded
    reason: "모든 컨테이너와 버튼이 직각 모서리를 사용합니다."
```

누락과 의도적인 생략을 구분하면 린터와 에이전트가 문서의 상태를 이해하기 쉽습니다.

## 4. 색상은 값보다 역할을 먼저 정하기

색상 이름을 `blue-500`처럼 외형으로만 지정하면 브랜드 색상이 바뀌었을 때 역할을 추적하기 어렵습니다. `primary`, `surface`, `on-surface`, `error`처럼 의미를 함께 전달합니다.

```yaml
colors:
  primary: "#3559E0"
  secondary: "#64748B"
  neutral: "#F7F8FC"
  error: "#BA1A1A"
```

본문에는 적용 규칙을 적습니다.

```markdown
## Colors

- **Primary:** 주요 행동과 현재 선택 상태에 사용합니다.
- **Secondary:** 보조 정보와 덜 중요한 행동에 사용합니다.
- **Neutral:** 페이지와 카드의 배경에 사용합니다.
- **Error:** 오류 메시지와 파괴적인 행동에만 사용합니다.

한 화면에서 Primary 버튼은 하나를 기본으로 합니다.
색상만으로 오류와 선택 상태를 전달하지 않습니다.
```

명세는 CSS에서 사용할 수 있는 색상 형식을 지원하고 WCAG 대비 검사를 위해 sRGB로 변환합니다. 넓은 색 영역 값을 사용해도 일반 화면에서의 대비 결과를 함께 확인합니다.

## 5. 타이포그래피를 역할별로 기록하기

글꼴 이름과 크기만 나열하지 않고 텍스트의 역할을 정합니다.

```yaml
typography:
  headline-lg:
    fontFamily: Pretendard
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.02em
  body-md:
    fontFamily: Pretendard
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  label-md:
    fontFamily: Pretendard
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.4
```

본문에는 `headline-lg는 페이지마다 한 번 사용합니다`, `label-md는 버튼과 입력 라벨에 사용합니다`처럼 적용 범위를 적습니다. 글꼴 파일의 라이선스와 로딩 방법은 코드 저장소의 문서에도 남깁니다.

## 6. 간격과 모서리의 기준 만들기

여백을 화면마다 임의의 값으로 만들면 생성할 때마다 밀도가 달라집니다. 반복 가능한 간격 단위를 정합니다.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 24px

rounded:
  sm: 4px
  md: 8px
  lg: 16px
  full: 9999px
```

Layout에는 페이지 최대 너비, 그리드 열 수, 모바일 여백과 카드 내부 간격을 설명합니다. Shapes에는 버튼, 카드, 칩이 어떤 모서리 토큰을 사용하는지 적습니다.

## 7. 컴포넌트 토큰에서 기존 토큰 참조하기

컴포넌트에 색상 값을 다시 적으면 원본 토큰과 어긋날 수 있습니다. 중괄호 경로로 다른 토큰을 참조합니다.

```yaml
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
  button-primary-hover:
    backgroundColor: "#2447C6"
```

컴포넌트 설명에는 기본, hover, focus, disabled와 loading 상태를 적습니다. 디자인 토큰이 있어도 키보드 포커스와 접근성 이름은 구현 단계에서 확인해야 합니다.

## 8. 본문 섹션 순서

2026년 9월 기준 alpha 명세는 다음 순서를 권장합니다.

1. Overview 또는 Brand & Style
2. Colors
3. Typography
4. Layout 또는 Layout & Spacing
5. Elevation & Depth
6. Shapes
7. Components
8. Do's and Don'ts

각 섹션은 `##` 제목으로 작성합니다. 명세에 없는 섹션도 보존할 수 있으므로 프로젝트에 필요한 Iconography나 Data Visualization을 추가할 수 있습니다. 다만 기존 섹션의 이름과 순서를 불필요하게 바꾸지 않습니다.

## 9. Stitch에서 가져오고 내보내기

Stitch에서는 프로젝트의 디자인 규칙을 DESIGN.md로 내보내거나 다른 프로젝트의 파일을 가져올 수 있습니다.

- 기존 프로젝트에서 파일을 내보내 현재 색상과 타이포그래피를 검토합니다.
- 설명이 모호하거나 실제 화면과 다른 부분을 수정합니다.
- 새 Stitch 프로젝트에 가져와 같은 기준으로 화면을 생성합니다.
- 결과가 규칙과 다르면 프롬프트만 반복하기보다 DESIGN.md의 설명과 토큰을 보완합니다.

DESIGN.md를 생성 결과로만 두지 않고 Git 저장소에서 리뷰합니다. 디자인 값이 바뀌면 코드의 토큰과 문서를 같은 변경 단위로 관리합니다.

## 10. 린트와 변환 도구 사용하기

오픈소스 저장소는 DESIGN.md 형식을 확인하고 다른 토큰 형식으로 연결하기 위한 CLI를 제공합니다. 2026년 9월에는 alpha 명세이므로 CLI의 명령과 옵션을 저장소 README에서 확인합니다.

검사할 항목은 다음과 같습니다.

- YAML 문법이 올바른가?
- 필수 토큰과 섹션이 있거나 생략 이유가 있는가?
- 색상 값이 유효한 CSS 색상인가?
- 토큰 참조 경로가 실제 값으로 연결되는가?
- 일반 텍스트와 배경의 대비가 WCAG 기준을 만족하는가?
- 토큰 JSON, Figma 변수와 Tailwind 설정으로 변환했을 때 값이 유지되는가?

자동 변환 후에는 이름과 단위가 대상 도구의 제약에 맞는지 diff를 확인합니다.

## 11. 저장소에서 관리하는 방법

DESIGN.md는 한 번 만들고 끝나는 설명서가 아니라 구현과 함께 바뀌는 파일입니다.

1. 저장소의 최상위나 디자인 시스템 패키지에 둡니다.
2. 색상과 컴포넌트 변경 pull request에 DESIGN.md 수정도 포함합니다.
3. 디자인 토큰 파일과 중복 값이 생기면 변환 방향을 하나로 정합니다.
4. 변경 이유와 영향을 commit 또는 pull request에 기록합니다.
5. CI에서 형식 검사와 대비 검사를 실행합니다.
6. 코드와 문서가 다르면 어느 파일을 기준으로 삼을지 저장소 문서에 명시합니다.

에이전트에게는 작업 전에 DESIGN.md를 읽고, 새 값을 임의로 만들지 않으며, 필요한 토큰이 없으면 변경안에 추가하도록 지시할 수 있습니다.

## 12. 검토 체크리스트

| 영역 | 확인할 내용 |
|---|---|
| 범위 | 현재 제품에서 실제로 쓰는 규칙인가? |
| 이름 | 같은 개념에 하나의 토큰 이름을 사용하는가? |
| 설명 | 값의 사용 이유와 금지 상황이 적혀 있는가? |
| 접근성 | 대비와 상태 구분 기준이 포함됐는가? |
| 동기화 | 코드 토큰, Figma 변수와 값이 일치하는가? |
| 변경 관리 | 디자인 변경과 DESIGN.md 수정이 함께 리뷰되는가? |
| 이식성 | 특정 도구에만 의존하지 않는 설명인가? |

## 정리

DESIGN.md는 정확한 디자인 토큰과 사람이 읽는 적용 이유를 한 파일에 담습니다. 색상, 타이포그래피, 간격과 컴포넌트 규칙을 작게 시작하고 실제 구현과 함께 관리합니다. Stitch와 코딩 에이전트가 같은 파일을 읽게 하더라도 생성 결과의 접근성, 반응형 동작과 코드 구조는 다시 검토해야 합니다.

## 참고

- [Google Blog: Stitch DESIGN.md format is now open-source](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/)
- [DESIGN.md 오픈소스 저장소](https://github.com/google-labs-code/design.md)
- [2026년 9월 이전 DESIGN.md alpha 명세](https://github.com/google-labs-code/design.md/blob/961439fc06/docs/spec.md)
- [Google Stitch: DESIGN.md Overview](https://stitch.withgoogle.com/docs/design-md/overview)
- [Google Stitch: DESIGN.md Specification](https://stitch.withgoogle.com/docs/design-md/specification)
