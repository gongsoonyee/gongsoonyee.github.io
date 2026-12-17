---
layout: post
title: "[Claude Code] 바이브 코딩 시대의 보안 Skills 활용법"
date: 2026-12-05 12:00:00 +0900
description: "Claude Code의 코드 리뷰와 보안 감사 Skills를 살펴보고, 개발 단계에 맞는 활용 방법을 정리했습니다."
categories: [ AI, Development ]
tags: [ AI 에이전트, Claude Code, 에이전트 스킬, 코드 품질, 보안 ]
image: assets/images/2026-12-05-claude-code-security-skills/caveman-logo-banner.png
---

2026년 12월 5일, @gongsoonyee

## 들어가며

최근 바이브 코딩으로 웹 서비스와 대시보드를 만드는 사례가 늘었습니다. 개발 과정에서 보안 취약점이 생길 수 있어, 코드와 설정을 함께 확인해야 합니다.

이 글에서는 취약점을 점검할 때 활용할 수 있는 Claude Code용 Skills와 Plugins를 정리합니다.

## 1. Skills와 Plugins의 역할

Skill은 특정 업무에 필요한 지침, 지식, 절차를 미리 정의합니다. Plugin은 Skills, Agents, Hooks 등을 묶어 배포하는 확장 기능입니다. Agent는 정해진 역할에 따라 작업을 수행하고, Hook은 코드 수정이나 작업 종료처럼 특정 이벤트가 발생할 때 실행됩니다. MCP는 외부 데이터와 도구를 Claude에 연결하는 표준 프로토콜입니다.

| 구성 요소 | 역할 |
|---|---|
| Skills | 업무별 지침과 수행 절차를 정의합니다. |
| Plugins | Skills, Agents, Hooks 등을 묶어 배포합니다. |
| Agents | 지정된 역할에 따라 독립적으로 작업합니다. |
| Hooks | 특정 이벤트에 맞춰 명령이나 검사를 실행합니다. |
| MCP | 외부 데이터와 도구를 연결합니다. |

보안 관련 기능을 적용하면 취약점 검토, 결과 재검증, 개선 방향 정리 등을 자동화할 수 있습니다. AI가 만든 결과는 사람이 근거와 실제 영향 범위를 확인해야 합니다.

## 2. 개발 생산성과 코드 품질을 위한 기능

### Caveman

[Caveman](https://github.com/JuliusBrussee/caveman)은 Claude의 답변에서 인사말이나 반복 설명을 줄이고 기술 정보를 간결하게 전달하도록 돕는 오픈소스 Skill 및 Plugin입니다. 코드 리뷰 결과나 프로젝트 지침을 짧게 정리할 때 쓸 수 있습니다.

예를 들어 일반적인 설명이 “로그인 API에서 인증 여부를 확인하는 로직이 누락된 것으로 보입니다. 인증 미들웨어를 추가해 요청자의 로그인 상태를 검증하는 것이 좋겠습니다.”라면, Caveman은 “로그인 API 인증 검증 누락. 인증 미들웨어 추가 필요.”처럼 줄일 수 있습니다.

Caveman은 보안 취약점을 직접 찾아내지 않습니다. 보안 검토에서는 설명을 지나치게 압축해 근거나 재현 절차를 놓치지 않도록 설정해야 합니다.

![Caveman 프로젝트의 로고 배너](/assets/images/2026-12-05-claude-code-security-skills/caveman-logo-banner.png)

이미지 출처: [Caveman GitHub 저장소](https://github.com/JuliusBrussee/caveman)

### Code Review

Anthropic의 [Code Review Plugin](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review)은 Pull Request의 변경 내용을 여러 관점에서 검토합니다. 프로젝트 규칙, `CLAUDE.md` 준수 여부, 코드 오류, Git 변경 이력과 맥락을 살피고 발견 사항의 신뢰도를 평가해 오탐을 줄입니다.

설치와 실행 명령은 다음과 같습니다.

```text
/plugin install code-review@claude-plugins-official
/code-review
```

새 기능을 구현한 뒤, 큰 폭으로 코드를 수정한 뒤, 운영 환경에 배포하기 전에 활용할 수 있습니다. 일반 코드 리뷰를 돕는 기능이므로 전문 보안 감사를 대신하지는 않습니다.

![Claude Code Code Review의 검토 파이프라인](/assets/images/2026-12-05-claude-code-security-skills/code-review-pipeline.svg)

이미지 출처: [Claude Code 공식 문서](https://code.claude.com/docs/en/code-review)

### Code Simplifier

Anthropic의 [Code Simplifier Plugin](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-simplifier)은 최근 수정한 코드를 중심으로 중복 로직과 복잡한 조건을 정리합니다. 기존 동작을 유지하면서 함수와 변수의 역할을 분명히 하고, 프로젝트의 코드 스타일을 맞추는 데 쓸 수 있습니다.

```text
/plugin install code-simplifier@claude-plugins-official
```

코드를 간결하게 정리하면 사람이 변경 내용을 검토하기 수월해집니다. 다만 수정 전후 테스트를 비교하고, 인증과 권한 검증 로직이 그대로 유지됐는지 확인해야 합니다.

![Code Simplifier 플러그인 저장소 이미지](/assets/images/2026-12-05-claude-code-security-skills/code-simplifier-repo.png)

이미지 출처: [Anthropic 공식 Plugins 저장소](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-simplifier)

## 3. 보안 검토에 특화된 기능

### Claude-BugHunter

[Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter)는 공개된 보안 취약점 보고서와 보안 지식을 바탕으로 구성한 오픈소스 Skill 모음입니다. 웹 애플리케이션, 인증과 권한, CVE, 클라우드, 기업용 시스템, AI 애플리케이션 보안 검토와 보고서 작성을 지원합니다. Burp Suite와 MCP를 연계하는 기능도 제공합니다.

이 Skill 모음은 공개된 취약점 보고서에서 반복해서 나타난 유형과 검증 기준을 활용합니다. 취약점 패턴 수가 곧 자동 탐지 가능한 취약점 수를 뜻하지는 않습니다.

이 도구에는 공격적인 보안 테스트 기능도 포함되어 있으므로, 소유했거나 명시적인 테스트 권한을 받은 환경에서만 사용해야 합니다. 일반 개발자는 필요한 방어적 검토 기능부터 선별해 쓰는 편이 적절합니다.

![Claude-BugHunter 저장소의 소개 이미지](/assets/images/2026-12-05-claude-code-security-skills/claude-bughunter-repo.png)

이미지 출처: [Claude-BugHunter GitHub 저장소](https://github.com/elementalsouls/Claude-BugHunter)

### Cloudflare Security Audit Skill

[Cloudflare Security Audit Skill](https://github.com/cloudflare/security-audit-skill)은 코딩 에이전트를 활용해 코드와 설정을 체계적으로 감사하는 오픈소스 Skill입니다. 시스템 구조와 점검 범위를 파악한 뒤 여러 에이전트가 영역별 검토를 수행하고, 별도의 에이전트가 발견 사항을 재검증합니다. 최종 보고서에는 문제의 근거, 심각도, 영향 범위와 개선 방향을 담을 수 있습니다.

주요 점검 영역에는 웹과 API, 인증·인가, AI·LLM, 사용자 간 데이터 분리, 메모리 안전성, 클라이언트, 공급망, 클라우드 배포와 자원 관리가 포함됩니다. 변경 코드와 전체 코드베이스를 검토하고, 다중 에이전트가 발견 사항을 재검증하는 방식으로 감사를 수행합니다.

보고서는 `FINAL-REPORT.md`, `findings.json`, `baseline.json`, `coverage-ledger.json` 등의 파일로 저장할 수 있으며, SARIF 형식도 지원합니다. Claude Code 외에 Codex와 OpenCode에서도 사용할 수 있습니다.

공식 저장소는 별도 컨테이너에서 감사를 수행하고 대상 소스 코드를 읽기 전용으로 연결하는 방식을 권장합니다. 중간 규모 프로젝트 전체 감사에 1~2.5시간, 모델 비용 17~51달러가 든 사례도 공개되어 있습니다. 실제 시간과 비용은 코드 규모, 모델, 에이전트 수에 따라 달라집니다. 정적 분석 결과는 추가 확인이 필요합니다.

![Cloudflare Security Audit Skill 소개 이미지](/assets/images/2026-12-05-claude-code-security-skills/cloudflare-security-audit.png)

이미지 출처: [Cloudflare Blog](https://blog.cloudflare.com/new-security-audit-skill/)

### Security Guidance

Anthropic의 [Security Guidance Plugin](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance)은 코드를 작성하고 수정하는 과정에서 보안 검토를 수행합니다. 필요할 때 별도로 실행하는 감사 도구와 달리 Hooks를 사용해 개발 흐름에 검사를 연결합니다.

| 단계 | 검사 방식 | 역할 |
|---|---|---|
| 코드 작성·수정 | Pattern Warnings | 정규표현식 기반으로 위험한 코드 패턴을 찾아 경고합니다. |
| 작업 종료 | LLM Diff Review | 변경 코드의 문맥을 살펴 심각한 보안 문제를 알립니다. |
| Git Commit | Agentic Commit Review | 여러 파일의 관계와 데이터 흐름을 검토합니다. |

프로젝트별 보안 정책은 `.claude/claude-security-guidance.md` 파일에 작성해 LLM Diff Review에 반영할 수 있습니다. 공식 문서상 같은 정책은 Agentic Commit Review에 적용되지 않습니다.

LLM 검토 과정에서 변경 코드와 관련 파일이 모델 제공사의 API로 전송될 수 있습니다. 사내 저장소에 적용하기 전에는 소스 코드 외부 전송 허용 여부와 추가 토큰 비용을 확인해야 합니다.

![Anthropic의 AI 기반 개발 보안 수명주기 이미지](/assets/images/2026-12-05-claude-code-security-skills/security-guidance-sdlc.png)

이미지 출처: [Anthropic 보안 개발 수명주기 안내](https://claude.com/resources/articles/how-anthropic-secures-its-ai-native-software-development-lifecycle)

설치 명령은 다음과 같습니다.

```text
/plugin install security-guidance@claude-plugins-official
```

## 4. 기능별 비교

| 항목 | Claude-BugHunter | Cloudflare Security Audit | Security Guidance |
|---|---|---|---|
| 제공 주체 | 오픈소스 커뮤니티 | Cloudflare | Anthropic |
| 주된 용도 | 보안 전문 지식 기반 검토 | 구조화된 코드 감사 | 개발 중 위험 패턴과 변경 코드 검토 |
| 실행 시점 | 필요할 때 | 요청 시 감사 | 코드 작성, 작업 종료, 커밋 시 |
| 검토 범위 | 웹, 클라우드, 기업 시스템 등 | 변경 코드 또는 전체 코드베이스 | 작성·수정·커밋한 코드 |
| 결과물 | 검토 결과와 보고서 | 구조화된 감사 보고서 | 경고와 검토 결과 |
| 도입 난이도 | 중간~높음 | 중간~높음 | 낮음 |
| 주 사용 대상 | 보안 담당자와 전문 개발자 | 개발자와 보안 담당자 | 일반 개발자와 바이브 코딩 사용자 |

세 기능은 서로 다른 시점과 범위를 다룹니다. 개발 중에는 Security Guidance를 적용하고, 변경 사항 리뷰에는 Code Review를 사용하며, 배포 전에는 Cloudflare Security Audit으로 전체 코드를 점검할 수 있습니다. 보안 전문 평가가 필요하면 Claude-BugHunter를 추가로 검토합니다.

## 5. 개발 단계에 맞춘 활용 순서

1. 기능을 구현할 때 Claude Code와 Caveman을 사용합니다. 답변을 간결하게 유지하되 보안 판단의 근거는 생략하지 않습니다.
2. 개발 과정 전반에 Security Guidance를 적용해 코드 수정과 커밋 시 위험 패턴을 확인합니다.
3. 코드 구조를 정리할 때 Code Simplifier를 실행하고, 인증·인가 로직과 테스트 결과를 비교합니다.
4. 기능 개발이 끝나면 Code Review와 기능 테스트로 변경 사항을 검토합니다.
5. 외부에 공개하기 전 Cloudflare Security Audit으로 전체 코드와 설정을 점검합니다.
6. 발견한 문제를 수정한 뒤 다시 검사하고, 서비스 기능도 재확인합니다.

개인용 프로그램에는 Caveman과 Security Guidance를 먼저 적용할 수 있습니다. 외부 공개 웹 서비스에는 Code Review와 Cloudflare Security Audit을 추가합니다. 사내 데이터나 상용 서비스가 포함되면 사내 보안 정책과 전문 검증 절차도 적용해야 합니다.


## 참고

- [Claude Code Plugins: Code Review](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-review)
- [Claude Code Plugins: Code Simplifier](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/code-simplifier)
- [Claude Code Plugins: Security Guidance](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/security-guidance)
- [Claude-BugHunter](https://github.com/elementalsouls/Claude-BugHunter)
- [Cloudflare Security Audit Skill](https://github.com/cloudflare/security-audit-skill)
- [Caveman](https://github.com/JuliusBrussee/caveman)
- Symbiotic Security, Supabase 기반 바이브 코딩 웹 애플리케이션 보안 조사, 2026년 6월 2일. 첨부 원고에 적힌 출처 기준.
