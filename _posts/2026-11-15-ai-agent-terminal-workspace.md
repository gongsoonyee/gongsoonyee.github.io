---
title: "[AI·도구] AI 에이전트 시대의 터미널 워크스페이스 비교 (tmux · cmux · herdr · orca)"
date: 2026-11-15
categories: [개발도구]
tags: [herdr, tmux, cmux, orca, 터미널, AIAgent]
---

Claude Code, Codex, Gemini CLI처럼 터미널에서 돌아가는 AI 코딩 에이전트를 여러 개 동시에 띄워 놓고 작업하는 일이 잦아지면서, 자연스럽게 **터미널 멀티플렉서와 전용 워크스페이스 도구**에 다시 관심이 쏠리고 있습니다.

## 1. 왜 다시 터미널 워크스페이스인가?
- 예전에는 서버 SSH 세션 유지나 로그 모니터링 때문에 `tmux`를 썼다면, 이제는 **기능별·브랜치별로 여러 AI 에이전트를 병렬 실행**하고 진행 상황을 한눈에 감시하는 용도로 터미널 워크스페이스가 필요해졌습니다.
- 탭을 수십 개 열어두는 것보다 세션·창(Window)·패널(Pane) 단위로 작업 맥락을 묶어두면 전환 비용이 크게 줄어듭니다.

## 2. 주요 도구 비교 키워드
- **`tmux`:** 가장 표준적인 터미널 멀티플렉서. 세션 분리(Detach/Attach), 화면 분할, 원격 서버 작업 유지에 강하고 생태계와 설정 자료가 방대합니다.
  - 기본 흐름: `tmux new -s work` → 화면 분할(`Prefix + %`, `Prefix + "`) → `Prefix + d`로 백그라운드 유지 → `tmux attach -t work`로 복귀.
- **`cmux`:** `tmux` 기반 워크플로우를 더 편하게 다루거나 에이전트·멀티 세션 관리에 맞춘 도구/환경으로 함께 많이 비교됩니다.
- **`herdr`:** AI 에이전트 병렬 작업을 겨냥해 주목받고 있는 터미널 워크스페이스 도구.
- **`orca`:** 멀티 세션/에이전트 오케스트레이션 관점에서 함께 살펴볼 후보입니다.

## 3. 정리 및 도입 포인트
결국 핵심은 "어떤 도구가 더 멋있는가"보다 **① 여러 에이전트 세션을 한 화면에서 놓치지 않고 모니터링할 수 있는지**, **② git worktree 등과 결합해 작업 디렉터리를 깔끔하게 격리할 수 있는지**에 달려 있습니다.

## 참고 링크
- [herdr 소개 (daleseo)](https://daleseo.com/herdr/)
- [herdr: Terminal Workspace for AI Agents (DND 블로그)](https://blog.dnd.ac/herdr-terminal-workspace-for-ai-agents/)
- [tmux / cmux 참고 1 (iamipro)](https://iamipro.tistory.com/1427)
- [tmux / cmux 참고 2 (goddaehee)](https://goddaehee.tistory.com/557)
- [tmux / cmux 참고 3 (네이버 블로그)](https://m.blog.naver.com/PostView.naver?blogId=wjddn9252&logNo=222567463296&navType=byt)
