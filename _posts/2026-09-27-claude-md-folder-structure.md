---
layout: post
title: "[AI·도구] CLAUDE.md 세팅법"
date: 2026-09-27 12:00:00 +0900
description: "길어진 CLAUDE.md를 Claude Code의 .claude 폴더 안 rules, skills, hooks, agents로 나누는 방법과 각 폴더의 역할을 정리했습니다."
categories: [ AI, Development ]
tags: [ Claude Code, CLAUDE.md, AI 에이전트, 에이전트 스킬 ]
image: assets/images/2026-09-27-claude-md-folder-structure/vscode-claude-folder.png
---

2026년 9월 27일 · @gongsoonyee

## 들어가며

Claude Code를 오래 쓰다 보면 CLAUDE.md가 점점 길어집니다. 빌드 명령, 테스트 규칙, API 규칙, 배포 절차, 절대 건드리면 안 되는 파일까지 한 파일에 쌓입니다.

CLAUDE.md는 매 세션 시작할 때 통째로 읽힙니다. 지금 작업과 상관없는 내용도 매번 컨텍스트를 차지하고, 길어질수록 정작 중요한 규칙이 묻힙니다. 공식 문서도 CLAUDE.md에는 매 세션 필요한 사실만 두고, 여러 단계로 된 절차나 코드 일부에만 해당하는 규칙은 스킬이나 경로별 규칙으로 옮기라고 안내합니다.

지난번에 정리한 [andrej-karpathy-skills]({{ '/andrej-karpathy-skills/' | relative_url }})처럼 CLAUDE.md에 좋은 지침을 넣는 것도 중요하지만, 이번에는 무엇을 CLAUDE.md 밖으로 빼서 어디에 둘지 정리합니다.

## 전체 구조

![VS Code에서 연 .claude 폴더 구조]({{ '/assets/images/2026-09-27-claude-md-folder-structure/vscode-claude-folder.png' | relative_url }})

트리로 보면 이런 구조입니다.

```text
my-project/
├── CLAUDE.md              # 간결한 사실 기록
└── .claude/
    ├── settings.json      # 권한, 훅 등록
    ├── rules/             # 주제별 규칙
    │   ├── testing.md
    │   └── api.md
    ├── skills/            # 호출할 때 로드
    │   └── deploy/
    │       └── SKILL.md
    ├── hooks/             # 강제 차단
    │   └── protect-files.sh
    └── agents/            # 대량 작업 위임
        └── test-runner.md
```

| 위치 | 언제 읽히나 | 무엇을 두나 |
|---|---|---|
| `CLAUDE.md` | 매 세션 시작 | 빌드 명령, 구조, 항상 지킬 규칙 |
| `settings.json` | 세션 시작 시 적용 | 권한, 훅 등록, 환경 변수 |
| `rules/*.md` | `paths`가 없으면 세션 시작, 있으면 맞는 파일을 다룰 때 | 주제별 규칙 |
| `skills/<이름>/SKILL.md` | 평소에는 설명만, 호출할 때 본문 | 여러 단계로 된 절차 |
| `hooks/*.sh` | `settings.json`에 등록한 이벤트가 일어날 때 실행 | 반드시 막아야 하는 동작 |
| `agents/*.md` | 작업을 위임할 때 | 출력이 많은 작업 |

## 1. CLAUDE.md: 간결한 사실만

프로젝트 루트의 CLAUDE.md에는 매번 알아야 하는 사실만 남깁니다. 설치·빌드·테스트 명령, 폴더 구조, 커밋 형식처럼 어떤 작업을 하든 필요한 내용입니다.

```markdown
# my-project

## 빌드·테스트
- 설치: `npm install`
- 개발 서버: `npm run dev`
- 테스트: `npm test`

## 구조
- `src/api/`: REST API 핸들러
- `src/web/`: 프론트엔드

## 항상 지킬 것
- 커밋 메시지는 Conventional Commits 형식
- 패키지 매니저는 npm만 사용
```

같은 실수를 두 번 하거나, 지난 세션에 했던 설명을 또 하고 있다면 CLAUDE.md에 추가할 때입니다. 반대로 특정 폴더에서만 필요한 내용이라면 아래 폴더로 보냅니다.

## 2. settings.json: 권한과 훅 등록

`.claude/settings.json`은 지침이 아니라 설정 파일입니다. 어떤 도구를 허용하거나 막을지(`permissions`), 어떤 이벤트에 어떤 스크립트를 실행할지(`hooks`)를 적습니다. 저장소에 커밋하면 팀원 모두에게 같은 설정이 적용되고, 나만 쓰는 설정은 `settings.local.json`에 따로 둡니다.

## 3. rules/: 주제별 규칙

`.claude/rules/`에는 CLAUDE.md에 있던 규칙을 주제별 파일로 나눠 둡니다. Claude Code v2.0.64(2025년 12월)에 추가된 기능입니다. 폴더 안의 `.md` 파일은 하위 폴더까지 자동으로 읽힙니다.

핵심은 `paths` 프런트매터입니다. `paths`를 적은 규칙은 해당 경로의 파일을 다룰 때만 로드됩니다.

```markdown
---
paths: "src/api/**/*.ts"
---

# API 규칙
- 모든 엔드포인트는 입력값을 검증합니다
- 에러 응답은 { error: { code, message } } 형식을 따릅니다
```

이렇게 두면 프런트엔드 작업을 할 때는 API 규칙이 컨텍스트를 차지하지 않습니다. `paths`가 없는 규칙은 CLAUDE.md처럼 세션 시작 때 읽힙니다.

## 4. skills/: 호출할 때만 로드

배포 순서처럼 여러 단계로 된 절차는 스킬로 옮깁니다. `.claude/skills/<이름>/SKILL.md` 형태로 만들고, 평소에는 프런트매터의 `description`만 컨텍스트에 올라가 있습니다. 요청이 설명과 맞으면 Claude가 본문을 불러오고, `/deploy`처럼 직접 호출할 수도 있습니다.

```markdown
---
name: deploy
description: 스테이징과 프로덕션 배포 절차. 배포를 요청받았을 때 사용합니다.
---

# 배포 절차
1. `npm test`로 전체 테스트를 통과시킵니다
2. `npm run build`로 빌드합니다
3. 스테이징에 배포하고 상태를 확인합니다
4. 확인이 끝나면 프로덕션에 배포합니다
```

한 달에 몇 번 쓰는 절차가 매 세션 컨텍스트를 차지하지 않게 됩니다.

## 5. hooks/: 지침이 아니라 강제 차단

CLAUDE.md와 rules는 Claude가 읽고 따르는 지침이라서, 어길 가능성이 남아 있습니다. `.env` 수정 금지처럼 절대 어기면 안 되는 규칙은 훅으로 막습니다. 훅은 모델의 판단과 상관없이 Claude Code가 직접 실행하는 스크립트입니다.

`hooks/` 폴더 자체가 특별한 폴더는 아니고, 스크립트를 모아 두는 곳입니다. 실제 연결은 `settings.json`에서 합니다. 아래는 파일을 수정하기 전(`PreToolUse`)에 스크립트를 실행하도록 등록한 예시입니다.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"
          }
        ]
      }
    ]
  }
}
```

스크립트는 표준 입력으로 도구 호출 정보를 JSON으로 받습니다. 종료 코드 2로 끝나면 해당 작업이 막히고, 표준 에러에 쓴 메시지가 Claude에게 전달됩니다.

```bash
#!/bin/bash
# .env, package-lock.json, .git 내부 파일 수정을 막습니다
file_path=$(jq -r '.tool_input.file_path // empty')

case "$file_path" in
  *.env|*package-lock.json|*/.git/*)
    echo "보호된 파일은 수정할 수 없습니다: $file_path" >&2
    exit 2
    ;;
esac

exit 0
```

스크립트에는 실행 권한(`chmod +x`)을 줘야 합니다.

## 6. agents/: 대량 작업 위임

테스트 전체 실행이나 로그 분석처럼 출력이 많은 작업은 서브에이전트에게 맡깁니다. `.claude/agents/*.md`에 정의한 서브에이전트는 자기만의 컨텍스트에서 일하고, 메인 대화에는 결과 요약만 돌려줍니다. 수백 줄짜리 테스트 로그가 메인 컨텍스트를 채우지 않습니다.

```markdown
---
name: test-runner
description: 테스트를 실행하고 실패한 테스트만 요약해서 보고합니다. 코드를 바꾼 뒤 테스트가 필요할 때 사용합니다.
tools: Bash, Read, Grep
---

전체 테스트를 실행하고, 실패한 테스트의 이름과 원인만 짧게 정리해서 돌려줍니다.
통과한 테스트의 로그는 포함하지 않습니다.
```

`tools`로 서브에이전트가 쓸 수 있는 도구를 제한할 수 있습니다.

## Reference

- [How Claude remembers your project - Claude Code Docs](https://code.claude.com/docs/en/memory)
- [Explore the .claude directory - Claude Code Docs](https://code.claude.com/docs/en/claude-directory)
- [Extend Claude with skills - Claude Code Docs](https://code.claude.com/docs/en/skills)
- [Hooks guide - Claude Code Docs](https://code.claude.com/docs/en/hooks-guide)
- [Create custom subagents - Claude Code Docs](https://code.claude.com/docs/en/sub-agents)
