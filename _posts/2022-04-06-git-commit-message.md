---
layout: post
title: "[GitHub] 좋은 Git 커밋 메시지 작성법"
date: 2022-04-06 12:00:00 +0900
description: "협업에서 널리 쓰이는 Git 커밋 메시지 구조(type, scope, subject, body, footer)와 기본 규칙 7가지, Type 목록, 이슈 연결 키워드, 커밋 템플릿 설정 방법을 정리했습니다."
categories: [ Development ]
tags: [ GitHub, Git, 개발 생산성 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2022년 4월 6일 · @gongsoonyee

## 들어가며

지금까지 커밋 메시지는 `[카테고리] 작업 내용` 정도로만 적어 왔습니다. 혼자 쓰는 저장소라면 이 정도로도 충분하지만, 여러 명이 같은 저장소에서 작업하기 시작하면 이야기가 달라집니다. `update code`, `fix bug` 같은 메시지가 쌓이면 나중에 "이 코드가 왜 바뀌었지?"를 추적하기가 거의 불가능해집니다.

Alibaba Fusion, NHN tui.calendar 같은 큰 오픈소스 저장소의 커밋 히스토리를 보면 서로 다른 팀인데도 형식이 거의 같습니다. 많이들 쓰는 규칙이 있다는 뜻이고, 이번 글에서는 그 규칙을 정리해 봅니다.

## 1. 커밋 메시지가 중요한 이유

커밋 메시지는 "코드가 무엇을, 왜 바뀌었는지"를 남기는 공식 기록입니다.

- **변경 이력 이해**: `git log`만 봐도 프로젝트 흐름이 읽힙니다.
- **협업 기록**: 리뷰어가 diff를 열기 전에 의도를 먼저 파악할 수 있습니다.
- **원인 분석**: 버그가 생겼을 때 `git blame`, `git bisect`로 원인 커밋을 빠르게 찾을 수 있습니다.
- **자동화**: 형식이 일정하면 CHANGELOG 생성, 버전 태깅 같은 작업을 도구로 자동화할 수 있습니다.

## 2. 커밋 메시지 구조

가장 널리 쓰이는 구조는 아래와 같습니다.

```
type(scope): subject        <- 제목 (필수)

body                        <- 본문 (선택)

footer                      <- 관련 이슈 등 (선택)
```

실제 예시는 이렇습니다.

```
feat(auth): Add Google OAuth login

기존에는 이메일 로그인만 지원해서 신규 가입 이탈이 많았다.
Google OAuth를 추가해 버튼 한 번으로 가입/로그인이 가능하도록 했다.

- GoogleAuthProvider 추가
- 로그인 페이지에 Google 버튼 추가

Resolves: #123
See also: #98
```

## 3. 기본 규칙 7가지

| # | 규칙 | 이유 |
| --- | --- | --- |
| 1 | 제목과 본문은 **빈 줄로 구분** | git이 첫 줄을 제목으로 인식합니다 (`git log --oneline` 등) |
| 2 | 제목은 **50자 이내** (영문 기준) | 한 줄 로그나 GitHub 화면에서 잘리지 않습니다 |
| 3 | 제목 첫 글자는 **대문자** (영문) | 일관성을 위해서입니다 |
| 4 | 제목 끝에 **마침표 금지** | 제목은 문장이 아니라 라벨에 가깝습니다 |
| 5 | 제목은 **명령문**, 과거형 X | `Fixed bug`가 아니라 `Fix bug`. "이 커밋을 적용하면 ~한다"로 읽히게 합니다 |
| 6 | 본문은 한 줄 **72자 이내** | 터미널에서 줄바꿈 없이 읽힙니다 |
| 7 | 본문에는 **어떻게보다 무엇을, 왜** | 어떻게는 코드(diff)가 이미 말해 줍니다 |

한글로 쓸 때는 3번(대문자)은 해당이 없고, 5번은 `로그인 기능 추가`처럼 명사형으로 끝내면 자연스럽습니다.

## 4. Type 정리

| Type | 언제 쓰나 |
| --- | --- |
| `feat` | 새로운 기능 추가 |
| `fix` | 버그 수정 |
| `docs` | 문서 수정 (README 등) |
| `style` | 포매팅, 세미콜론 누락 등 **로직 변화 없는** 코드 스타일 변경 |
| `design` | CSS 등 사용자 UI 디자인 변경 |
| `refactor` | 기능 변화 없는 코드 구조 개선 |
| `test` | 테스트 코드 추가, 수정 |
| `build` | 빌드 시스템, 외부 의존성 변경 |
| `ci` | CI 설정 파일 수정 (GitHub Actions 등) |
| `perf` | 성능 개선 |
| `chore` | 그 외 잡무 (패키지 매니저, `.gitignore` 수정 등) |
| `rename` | 파일/폴더명만 변경 |
| `remove` | 파일 삭제만 수행 |

실제로는 `feat`, `fix`가 대부분입니다. 하지만 `style`, `refactor`처럼 **로직이 안 바뀐 커밋을 따로 표시해 두는 것만으로도** 나중에 버그 원인을 찾을 때 후보를 크게 줄일 수 있습니다.

### scope

Type 뒤 괄호에 변경 범위(모듈, 컴포넌트, 함수명)를 적으면 더 명확해집니다.

```
fix(tab): Prevent tab index reset on reload
feat(api): Add pagination to /users endpoint
```

### Breaking change

하위 호환이 깨지는 변경은 `!`를 붙이거나 footer에 `BREAKING CHANGE:`를 적습니다.

```
feat(api)!: Change user id type from int to uuid

BREAKING CHANGE: 클라이언트는 user id를 문자열로 처리해야 한다.
```

## 5. Footer: 관련 이슈 연결

| 용도 | 키워드 |
| --- | --- |
| 해결 | `Closes`, `Fixes`, `Resolves` |
| 참고 | `Ref`, `Related to`, `See also` |

GitHub에서는 `Closes #123`, `Fixes #123`, `Resolves #123` 같은 키워드가 기본 브랜치에 머지되면 **해당 이슈가 자동으로 닫힙니다.** 팀에서 어떤 키워드를 쓸지 정해 두면 됩니다.

## 6. 좋은 예와 나쁜 예

| 나쁜 예 | 문제 | 좋은 예 |
| --- | --- | --- |
| `update code` | 무엇을 바꿨는지 모름 | `refactor(auth): Extract token validation logic` |
| `fix bug` | 어떤 버그인지 모름 | `fix(login): Handle empty password input` |
| `Fixed the login bug.` | 과거형, 마침표 | `fix(login): Fix redirect loop after login` |
| `로그인, 회원가입, README 수정` | 커밋 하나에 작업 여러 개 | 커밋 3개로 분리 |

마지막 예처럼 **한 커밋에는 하나의 작업만** 담는 것이 기본입니다. 메시지를 한 줄로 요약하기 어렵다면 커밋을 너무 크게 만든 것입니다.

## 7. 실전 팁: 커밋 템플릿 설정

매번 규칙을 떠올리기 번거롭다면 git에 템플릿을 등록해 두면 됩니다.

```bash
# ~/.gitmessage 파일 생성
cat << 'EOF' > ~/.gitmessage
# type(scope): subject  (50자 이내, 명령문, 마침표 X)
# type: feat | fix | docs | style | design | refactor | test | build | ci | perf | chore | rename | remove

# body: 무엇을, 왜 (72자 줄바꿈)

# footer: Resolves: #이슈번호 / See also: #이슈번호
EOF

# 템플릿 등록
git config --global commit.template ~/.gitmessage
```

이제 `-m` 없이 `git commit`을 입력하면 에디터에 템플릿이 뜹니다. `#`으로 시작하는 줄은 커밋에 포함되지 않습니다.

## 정리

- 구조: `type(scope): subject` + 빈 줄 + body + footer
- 제목은 50자, 명령문, 마침표 X / 본문은 72자 줄바꿈, 무엇과 왜
- 한 커밋에는 한 작업
- 팀에서 Type 목록과 이슈 키워드를 미리 합의해 두기

규칙 자체보다 **팀 전체가 같은 규칙을 꾸준히 지키는 것**이 더 중요합니다.

## 참고

- [위키독스 - 깃 git 활용 가이드, 07.02 Commit 메시지 규칙](https://wikidocs.net/332862)
- [좋은 Git Commit Message 작성 가이드라인 (jane-aeiou)](https://jane-aeiou.tistory.com/93)
