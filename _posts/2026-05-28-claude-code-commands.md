---
layout: post
title: "[Claude Code] 설치와 자주 쓰는 명령어 정리"
date: 2026-05-28 12:00:00 +0900
description: "Claude Code 설치 방법과 CLI 명령어, 모델과 권한 모드, 슬래시 명령어와 단축키를 한곳에 정리했습니다."
categories: [ AI, Development ]
tags: [ Claude Code, AI 에이전트 ]
image: assets/images/2026-05-28-claude-code-commands/claude-code-logo.jpg
---

2026년 5월 28일

## 들어가며

Claude Code를 쓰다 보면 명령어와 단축키를 매번 찾아보게 됩니다. 설치부터 CLI 옵션, 모델과 권한 모드, 대화창에서 쓰는 슬래시 명령어와 단축키까지 자주 쓰는 것만 골라 한곳에 정리했습니다.

## 1. 설치 및 실행

```bash
# macOS / Linux
curl -fsSL https://claude.ai/install.sh | bash

# Windows (PowerShell)
irm https://claude.ai/install.ps1 | iex

# 설치 확인 및 실행
claude --version
claude
```

### 자주 쓰는 터미널(CLI) 명령어

작업할 프로젝트 폴더로 이동한 뒤 사용합니다.

| 명령어                            | 설명                                                |
| --------------------------------- | --------------------------------------------------- |
| `claude`                          | 현재 폴더에서 새 대화형 세션 시작                   |
| `claude "질문"`                   | 초기 프롬프트를 넣어 바로 세션 시작                 |
| `claude -p "질문"`                | 응답만 출력하고 종료 (스크립트·파이프라인 자동화용) |
| `claude -c` (`--continue`)        | 현재 폴더의 가장 최근 세션 이어하기                 |
| `claude -r` (`--resume`)          | 이전 세션 목록에서 선택해 재개                      |
| `claude update` / `claude doctor` | 최신 버전 업데이트 / 설치·설정 상태 점검            |
| `claude mcp` / `claude plugin`    | MCP 서버 및 플러그인 관리                           |
| `claude --worktree`               | 격리된 환경에서 병렬 에이전트 실행                  |

---

## 2. 모델과 권한 모드

### 모델 선택 (`/model`)

| 모델                  | 특징                              | 컨텍스트 |
| --------------------- | --------------------------------- | -------- |
| **Claude Opus 4.6**   | 최고 성능, 복잡한 추론 및 설계    | 1M       |
| **Claude Sonnet 4.6** | 빠르고 효율적, 일상적인 개발 작업 | 1M       |
| **Claude Haiku 4.5**  | 경량 모델, 빠른 응답              | 200K     |

### 권한 모드 (`Shift+Tab`으로 순환)

| 모드                  | 동작 방식                                                                             | 추천 상황                                   |
| --------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------- |
| **default**           | 도구 첫 사용 시마다 승인 요청                                                         | 처음 사용하거나 신중한 작업                 |
| **plan**              | 읽기 전용 (수정 불가, 분석만)                                                         | 코드 리뷰, 아키텍처 설계                    |
| **acceptEdits**       | 파일 편집 자동 승인                                                                   | 반복 작업, 빠른 구현                        |
| **auto**              | 분류기가 안전한 작업은 승인, 파괴적 작업(`rm -rf` 등)은 차단 _(리서치 프리뷰, Team+)_ | 속도와 안전성의 균형 (`--enable-auto-mode`) |
| **bypassPermissions** | 모든 권한 검사 생략 (`--dangerously-skip-permissions`)                                | CI/CD·격리된 샌드박스 환경 전용             |

---

## 3. 대화창 핵심 명령어 & 단축키

### 컨텍스트 참조 방법

- `@파일명` / `@폴더/`: 특정 파일이나 디렉토리 참조
- `URL`: 웹 문서를 직접 참조해 질문
- `Shift + 드래그`: 이미지를 터미널에 첨부해 UI 구현이나 에러 화면 분석에 활용

### 자주 쓰는 슬래시(`/`) 명령어

| 카테고리          | 명령어                                                 | 설명                                                     |
| ----------------- | ------------------------------------------------------ | -------------------------------------------------------- |
| **세션·컨텍스트** | `/clear`, `/compact [지침]`, `/context`                | 대화 초기화 / 요약 압축 / 컨텍스트 사용량 시각화         |
|                   | `/rewind`, `/resume`, `/rename`, `/export`             | 체크포인트 되돌리기 / 세션 재개 / 이름 지정 / 내보내기   |
| **프로젝트·코드** | `/init`, `/memory`, `/add-dir`                         | `CLAUDE.md` 자동 생성 / 메모리 편집 / 작업 폴더 추가     |
|                   | `/diff`, `/security-review`, `/autofix-pr`             | 변경사항 확인 / 보안 리뷰 / PR 이슈 자동 수정            |
| **모델·실행**     | `/model`, `/fast`, `/effort`                           | 모델 전환 / 빠른 모드 토글 / 사고 깊이(`low`~`max`) 조절 |
|                   | `/plan`, `/background` (`/bg`), `/agents`              | 계획 모드 / 백그라운드 분리 / 서브에이전트 관리          |
| **설정·상태**     | `/config`, `/permissions`, `/hooks`, `/mcp`, `/plugin` | 각종 환경·권한·훅·MCP·플러그인 관리                      |
|                   | `/status`, `/usage`, `/cost`, `/stats`                 | 상태·사용량 한도·토큰 비용·통계 확인                     |

- `/output-style` 명령어는 v2.1.73에서 deprecated 되었으며, **Default / Explanatory(사고 과정과 Insight 제공) / Learning(`TODO(human)` 마커로 직접 구현 유도)** 모드는 `/config`에서 설정합니다.
- `/review` 대신 공식 플러그인(`claude plugin install code-review`) 사용이 권장됩니다.

### 필수 단축키

- `Shift+Tab`: 권한 모드 순환 전환
- `Esc`: 현재 작업 중단 (`Ctrl+C`가 아님) / `Esc` 두 번: 이전 메시지로 분기 또는 체크포인트 되돌리기
- `Ctrl+B`: 개발 서버(`pnpm dev` 등) 같은 장시간 명령을 백그라운드로 전환
- `Ctrl+R`: 이전 입력 역방향 검색
- `Ctrl+C`: 입력 지우기, 두 번 누르면 종료 / `Ctrl+D`: 세션 종료
