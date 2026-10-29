---
layout: post
title: "[Markdown] Mermaid를 최대 500배 빠르게 렌더링하는 Pele"
date: 2026-10-29 12:00:00 +0900
description: "Mermaid를 대체할 초경량 SVG 렌더러 Pele의 특징과 설치 방법을 정리했습니다."
categories: [ Development ]
tags: [ 개발 도구, 개발 기초, 오픈소스 ]
image: assets/images/2026-10-29-pele-mermaid-renderer/pele-logo.jpg
---

2026년 10월 29일 · @gongsoonyee

## 들어가며

마크다운 문서에서 다이어그램을 그릴 때 자주 사용하는 Mermaid.js는 편리하지만, 라이브러리 크기가 크고 렌더링 속도가 느려지는 아쉬움이 있습니다. Obsidian 팀은 이를 대체할 초경량 오픈소스 렌더러 **Pele**를 공개했습니다.

## 1. Pele란?

[Pele](https://pele.run/)은 Mermaid 다이어그램을 SVG로 렌더링하는 오픈소스 라이브러리입니다. MIT 라이선스로 배포되며, Mermaid.js를 대신해 문서와 블로그에서 다이어그램을 렌더링할 수 있습니다.

- **속도와 크기**: 외부 의존성이 없고, Mermaid.js보다 크기는 6배 작으며 렌더링 속도는 최대 500배 빠릅니다.
- **CSS 변수 기반 테마**: CSS 변수로 다이어그램의 색상과 스타일을 커스터마이징할 수 있습니다.
- **높은 호환성**: Mermaid 12.1.0에 내장된 모든 다이어그램 유형을 지원합니다.

## 2. 설치 및 체험

npm으로 패키지를 설치할 수 있습니다.

```bash
npm install pele
```

공식 [플레이그라운드](https://pele.run/playground)에서는 다이어그램을 실시간으로 렌더링하고 Mermaid와 비교할 수 있습니다.

## 정리

Pele는 Mermaid 문법과의 호환성을 유지하면서 더 작은 크기와 빠른 렌더링을 제공하는 SVG 렌더러입니다. 블로그나 문서 도구에서 다이어그램 렌더링 성능을 개선해야 한다면 Mermaid의 대안으로 검토할 수 있습니다.

## 참고

- [Pele 공식 사이트](https://pele.run/)
- [Pele Playground](https://pele.run/playground)
