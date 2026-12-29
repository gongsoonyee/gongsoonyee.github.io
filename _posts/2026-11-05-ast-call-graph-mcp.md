---
title: "[AI·도구] AST·Call Graph 기반 코드 분석 MCP 도구 정리 (tree-sitter + SQLite)"
date: 2026-11-05
categories: [AI/ML]
tags: [MCP, AST, tree-sitter, SQLite, CallGraph, AICoding]
---

Claude Code나 Cursor 같은 AI 코딩 에이전트로 규모가 큰 저장소를 다루다 보면, 에이전트가 함수 하나를 고치기 위해 수십 개 파일을 `grep`하고 통째로 읽어 들이느라 **토큰과 툴 호출 횟수가 급격히 늘어나는 문제**를 자주 겪습니다.

이 문제를 구조적으로 해결하려는 접근이 바로 **AST(Abstract Syntax Tree)와 Call Graph 기반 코드 분석 MCP 서버**입니다.

## 1. 왜 텍스트 검색(`grep`)만으로는 부족할까?
- 단순 문자열 검색은 주석, 테스트 코드, 이름만 같은 다른 메서드까지 전부 끌고 와 컨텍스트를 오염시킵니다.
- 반대로 `tree-sitter`로 코드를 구문 트리(AST)로 파싱하고 **심볼 정의·호출 관계(Call Graph)·import 의존성**을 그래프로 인덱싱해 두면, 에이전트가 필요한 함수와 영향 범위만 정확히 짚어낼 수 있습니다.

## 2. 특히 흥미로웠던 아키텍처 포인트
- **`tree-sitter` 기반 AST 파싱:** 다양한 프로그래밍 언어를 빠르고 일관되게 구문 분석.
- **전체 관계 그래프화:** symbol, call graph, import 관계까지 전부 그래프로 저장.
- **SQLite 기반 Local-First 구조:** 무거운 외부 그래프 DB를 띄울 필요 없이 로컬 SQLite 파일 하나로 즉시 동작.
- **MCP(Model Context Protocol) 서버 제공:** Claude Code, Cursor, Codex, Gemini CLI 등 주요 AI 코딩 도구에 바로 연결 가능.
- **영향도 분석 지원:** 특정 함수를 수정할 때 어디가 영향을 받는지 파악하는 `impact analysis`와 `caller/callee tracing` 지원.

## 3. 기대 효과 (README 벤치마크 메모)
- **Tool calls 약 70% 감소**
- **Token usage 약 57% 감소**

*(발행 전 보완: 해당 오픈소스 프로젝트 이름·GitHub 링크와 실제 내 저장소에 붙여본 체감 비교 로그 추가 예정)*
