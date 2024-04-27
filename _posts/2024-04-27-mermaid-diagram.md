---
layout: post
title: "[Markdown] Mermaid로 코드만으로 다이어그램 그리기"
date: 2024-04-27 12:00:00 +0900
description: "Mermaid를 사용해 마크다운 문서에 플로차트와 다이어그램을 작성하고 VS Code에서 미리 보는 방법을 정리했습니다."
categories: [ Development ]
tags: [ VS Code, 개발 도구, 개발 기초 ]
image: assets/images/2024-04-27-mermaid-diagram/mermaid-markdown-preview.jpg
---

2024년 4월 27일 · @gongsoonyee

## 들어가며

마크다운 문서를 작성하다 보면 플로차트나 시퀀스 다이어그램을 넣어야 할 때가 있습니다. 별도의 그래픽 툴 없이 텍스트만으로 다이어그램을 작성할 수 있는 Mermaid를 정리했습니다.

## 1. Mermaid란?

[Mermaid](https://mermaid.js.org/syntax/flowchart.html)는 마크다운 문서나 웹 페이지에서 코드 형태로 다이어그램을 작성하면 자동으로 렌더링해 주는 오픈소스 JavaScript 라이브러리입니다.

- **텍스트 기반**: 코드로 작성하기 때문에 Git 버전 관리와 협업이 편리합니다.
- **자동 렌더링**: 구문을 작성하면 시각적인 다이어그램으로 변환됩니다.
- **다양한 지원**: 플로차트, 시퀀스, 클래스, 상태도, 간트 차트 등 여러 형태를 지원합니다.

## 2. VS Code에서 미리보기

VS Code에서 마크다운 프리뷰로 다이어그램을 확인하려면 **Markdown Preview Mermaid Support** 확장 프로그램을 설치하면 됩니다.

## 3. 기본 사용 예시

마크다운 코드 블록의 언어를 `mermaid`로 지정하면 다이어그램을 작성할 수 있습니다.

```mermaid
flowchart LR
    A[시작] --> B[종료]
```

복잡한 툴을 켜지 않고도 문서 안에서 아키텍처나 흐름도를 정리할 수 있어 개발 문서 작성에 유용합니다.

## 정리

Mermaid는 코드 블록만으로 문서에 다이어그램을 추가할 수 있어 마크다운 기반 개발 문서와 잘 맞습니다. 작성한 코드를 저장소에서 관리할 수 있고, VS Code 프리뷰에서 결과를 바로 확인할 수 있습니다.

## 참고

- [Mermaid 공식 문서](https://mermaid.js.org/syntax/flowchart.html)
