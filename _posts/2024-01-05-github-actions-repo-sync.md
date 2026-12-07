---
layout: post
title: "[GitHub] GitHub Actions로 두 저장소 동기화와 자동 테스트 구성하기"
date: 2024-01-05 12:00:00 +0900
description: "GitHub Actions의 구성 요소, Runner, 변수와 시크릿을 정리하고, PR이 올라오면 자동으로 테스트하고 머지되면 다른 저장소로 동기화하는 워크플로우를 작성했습니다. 무한 루프와 권한 문제 같은 주의점도 함께 다룹니다."
categories: [ Development ]
tags: [ GitHub, GitHub Actions, 개발 생산성 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2024년 1월 5일 · @gongsoonyee

{% raw %}

## 들어가며

작업하다 보니 **두 저장소 간 코드를 동기화해야 하는 상황**이 생겼습니다. 저장소 A에 PR이 올라가면 자동으로 테스트가 돌고, 머지되면 저장소 B에도 자동으로 반영되는 흐름을 만들고 싶었습니다. 손으로 하면 매번 빠뜨리거나 실수할 게 뻔해서 GitHub Actions로 자동화해 봤습니다.

이 글은 두 부분으로 나눕니다.

1. GitHub Actions 기본 개념 (구성 요소, 실행 환경, 변수와 시크릿)
2. 실전: PR 테스트와 저장소 간 동기화 워크플로우

## 1. GitHub Actions란

GitHub Actions는 **저장소에 통합된 CI/CD 도구**입니다. Jenkins처럼 별도 서버를 띄우지 않아도, 저장소에 YAML 파일 하나만 넣으면 push, PR 같은 이벤트에 맞춰 빌드, 테스트, 배포를 자동으로 실행합니다. 결과는 저장소의 **Actions 탭**에서 실시간으로 확인할 수 있습니다.

## 2. 주요 구성 요소

| 구성 요소 | 설명 | 비유 |
| --- | --- | --- |
| **Workflow** | 자동화 작업 전체. `.github/workflows/*.yml` 파일 하나가 워크플로우 하나 | Jenkinsfile |
| **Event** | 워크플로우를 실행시키는 트리거. `push`, `pull_request`, `schedule`, `workflow_dispatch`(수동 실행) 등 | 시작 버튼 |
| **Job** | 워크플로우 안의 작업 단위. 기본은 병렬 실행, `needs`로 순서 지정 가능 | 스테이지 |
| **Step** | Job 안에서 순서대로 실행되는 명령 | 한 줄 한 줄의 작업 |
| **Action** | 재사용 가능한 Step 묶음. 마켓플레이스에서 가져다 쓰거나 직접 작성 | 라이브러리 함수 |
| **Runner** | Job을 실제로 실행하는 머신 | 작업자 |

이 구성 요소가 YAML에서 어떻게 보이는지 정리하면 이렇습니다.

```yaml
name: Hello World            # Workflow
on:                          # Event
  workflow_dispatch:
  push:

jobs:
  build:                     # Job
    runs-on: ubuntu-latest   # Runner
    steps:                   # Steps
      - uses: actions/checkout@v4   # Action (마켓플레이스)
      - name: Say hello              # 직접 작성한 Step
        run: echo "Hello World! GitHub Actions"
```

## 3. 실행 환경 (Runner)

### 3.1 GitHub-hosted Runner

GitHub가 제공하는 클라우드 머신에서 실행됩니다. 인프라를 따로 준비할 필요가 없어서 가장 간단합니다.

```yaml
runs-on: ubuntu-latest   # windows-latest, macos-latest도 가능
```

### 3.2 Self-hosted Runner

내 서버를 Runner로 등록해서 쓰는 방식입니다. 사내 폐쇄망, GPU 서버, 특수한 의존성이 필요한 경우에 씁니다.

- 등록: **Repository > Settings > Actions > Runners > New self-hosted runner**에서 OS를 고르면 설치 스크립트를 보여 줍니다.
- 스크립트를 실행할 때 화면에 나오는 **token 값**이 필요합니다.
- root 계정으로 실행하면 막히는데, 꼭 root로 돌려야 한다면 `export RUNNER_ALLOW_RUNASROOT="1"`을 추가합니다.

```bash
mkdir actions-runner && cd actions-runner
# (Settings 화면에 나온 curl, tar 명령으로 다운로드 및 압축 해제)
./config.sh --url https://github.com/<owner>/<repo> --token <TOKEN>
./run.sh
```

워크플로우에서는 이렇게 지정합니다.

```yaml
runs-on: self-hosted
```

### 3.3 act: 로컬에서 미리 돌려 보기

워크플로우를 고칠 때마다 push해서 확인하면 커밋 히스토리가 지저분해집니다. [act](https://github.com/nektos/act)를 쓰면 Docker 위에서 로컬로 워크플로우를 실행해 볼 수 있습니다.

```bash
brew install act
act -l                                   # 워크플로우 목록 확인
act -W .github/workflows/test.yml        # 특정 워크플로우만 실행
act --secret-file my.secrets             # 로컬에서는 GitHub 시크릿을 못 쓰니 파일로 주입
```

GitHub 환경과 완전히 같지는 않으니, 최종 확인은 실제 GitHub에서 한 번 더 해야 합니다.

## 4. 변수와 시크릿

서버 IP 같은 설정값이나 토큰 같은 민감 정보는 코드에 직접 쓰지 않고 **Repository > Settings > Secrets and variables > Actions**에 등록합니다.

| 구분 | 용도 | 참조 문법 | 로그 출력 |
| --- | --- | --- | --- |
| Variables | 일반 설정값 (서버 IP, 저장소 이름 등) | `${{ vars.NAME }}` | 그대로 보임 |
| Secrets | 민감 정보 (토큰, 비밀번호, SSH 키) | `${{ secrets.NAME }}` | `***`로 마스킹 |

```yaml
steps:
  - run: |
      echo "MESSAGE: ${{ vars.MESSAGE }}"
      echo "SECRET: ${{ secrets.APP_SECRET }}"   # 로그에는 *** 로 찍힌다
```

GitHub가 기본으로 제공하는 값도 있습니다. 예를 들어 `${{ github.sha }}`는 현재 커밋 해시, `${{ github.event_name }}`은 트리거된 이벤트 이름입니다.

## 5. 실전: PR 테스트와 저장소 간 동기화

### 5.1 목표

```
[저장소 A]                                [저장소 B]
 PR 생성/업데이트 ──> 테스트 실행
        │
   테스트 통과 + 머지 (main push)
        │
        └──> 동기화 Job ──── git push ───> main 브랜치 갱신
```

- **PR 단계**: 저장소 A에 PR이 올라오면 자동으로 테스트 실행
- **머지 단계**: main에 머지되면 테스트를 한 번 더 돌리고, 통과하면 저장소 B로 push

### 5.2 사전 준비: 다른 저장소에 push할 권한

워크플로우가 기본으로 받는 `GITHUB_TOKEN`은 **자기 저장소에만** 권한이 있습니다. 저장소 B에 push하려면 별도 인증 수단이 필요합니다.

| 방법 | 설정 | 특징 |
| --- | --- | --- |
| **Fine-grained PAT** | 저장소 B에만 `Contents: Read and write` 권한을 준 토큰 발급 | 설정이 가장 간단 |
| **Deploy Key** | SSH 키 쌍 생성, 공개키는 저장소 B의 Deploy keys(쓰기 허용)에, 개인키는 저장소 A의 Secret에 | 저장소 하나에만 묶여서 범위가 좁음 |
| **GitHub App** | 앱 생성 후 토큰 발급 | 조직 단위 운영에 적합, 설정은 가장 복잡 |

여기서는 PAT를 씁니다. 발급한 토큰을 저장소 A의 Secrets에 `TARGET_REPO_TOKEN`으로, 저장소 B 경로를 Variables에 `TARGET_REPO`(예: `my-org/repo-b`)로 등록합니다.

### 5.3 워크플로우 작성 (저장소 A)

`.github/workflows/test-and-sync.yml`

```yaml
name: Test and Sync

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"

      - name: Install dependencies
        run: pip install -r requirements.txt

      - name: Run tests
        run: pytest

  sync:
    needs: test                              # 테스트 통과해야 실행
    if: github.event_name == 'push'          # PR일 때는 테스트만, 머지(push)일 때만 동기화
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0                     # 전체 히스토리 (얕은 clone이면 push 거부될 수 있음)
          persist-credentials: false         # 아래 설명 참고

      - name: Push to target repo
        env:
          TOKEN: ${{ secrets.TARGET_REPO_TOKEN }}
        run: |
          git remote add target https://x-access-token:${TOKEN}@github.com/${{ vars.TARGET_REPO }}.git
          git push target HEAD:main
```

포인트를 정리하면 이렇습니다.

- **`needs: test`**: 테스트가 실패하면 동기화가 아예 실행되지 않습니다.
- **`if: github.event_name == 'push'`**: 하나의 워크플로우로 PR(테스트만)과 머지(테스트 + 동기화)를 모두 처리합니다.
- **`persist-credentials: false`**: `actions/checkout`은 기본적으로 `GITHUB_TOKEN`을 git 설정에 심어 둡니다. 이 상태로 다른 저장소에 push하면 그 토큰이 먼저 쓰여서 403 권한 에러가 납니다. 그래서 끄고 PAT로 인증합니다.
- **`fetch-depth: 0`**: 기본 checkout은 최신 커밋 1개만 가져옵니다. 히스토리를 통째로 넘기려면 전체를 받아야 합니다.

### 5.4 변형: PR 단계에서 저장소 B에서도 테스트하기

"저장소 A의 변경이 저장소 B 환경에서도 잘 도는지" PR 단계에서 확인하고 싶다면, PR이 올라올 때 저장소 B의 별도 브랜치로 push하고 저장소 B 쪽 워크플로우가 그 브랜치를 테스트하게 만들 수 있습니다.

저장소 A 쪽 sync Job에서 조건과 push 대상만 바꿉니다.

```yaml
  sync-pr:
    needs: test
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Push PR branch to target repo
        env:
          TOKEN: ${{ secrets.TARGET_REPO_TOKEN }}
        run: |
          git remote add target https://x-access-token:${TOKEN}@github.com/${{ vars.TARGET_REPO }}.git
          git push --force target HEAD:refs/heads/sync/pr-${{ github.event.pull_request.number }}
```

저장소 B에는 `sync/**` 브랜치 push에 반응하는 테스트 워크플로우를 둡니다.

```yaml
# 저장소 B: .github/workflows/test-sync.yml
on:
  push:
    branches: ["sync/**"]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: ./run_tests.sh
```

참고로 fork에서 올라온 PR에는 보안상 시크릿이 전달되지 않습니다. 같은 저장소 안의 브랜치로 올린 PR에서만 이 방식이 동작합니다.

## 6. 주의할 점

### 6.1 무한 루프

워크플로우 안에서 **자기 저장소에 다시 push하는** 로직이 있으면 push가 또 워크플로우를 트리거해서 무한 루프에 빠질 수 있습니다. 참고한 글에서도 하룻밤 사이 워크플로우가 300개쯤 돌아간 사례가 나옵니다.

- `GITHUB_TOKEN`으로 한 push는 새 워크플로우를 트리거하지 않지만, **PAT로 한 push는 트리거합니다.**
- 저장소 B에도 "push되면 저장소 A로 동기화"하는 워크플로우를 두면 A와 B가 서로 핑퐁을 칩니다. 동기화는 **한 방향으로만** 설계하는 것이 안전합니다.
- 특정 경로 변경은 무시하고 싶다면 `paths-ignore`를 씁니다.

```yaml
on:
  push:
    branches: [main]
    paths-ignore:
      - "deploy/**"
```

### 6.2 Workflow permissions

워크플로우가 **자기 저장소에** 커밋하거나 push해야 한다면 `GITHUB_TOKEN`에 쓰기 권한이 있어야 합니다. **Settings > Actions > General > Workflow permissions**에서 `Read and write permissions`로 바꾸거나, 워크플로우 파일에 필요한 권한만 명시합니다.

```yaml
permissions:
  contents: write
```

### 6.3 저장소 B에서 직접 수정 금지

단방향 동기화에서 저장소 B에 누군가 직접 커밋하면 다음 동기화 때 push가 거부됩니다(non-fast-forward). 저장소 B의 main에는 브랜치 보호 규칙을 걸고 동기화 계정만 push하도록 막아 두는 것이 좋습니다.

## 정리

- Actions는 `Workflow > Job > Step` 구조의 YAML 하나로 동작합니다.
- PR에는 테스트만, 머지(push)에는 테스트와 동기화를 `needs`와 `if`로 분기합니다.
- 다른 저장소에 push하려면 `GITHUB_TOKEN`이 아닌 PAT나 Deploy Key가 필요하고, checkout의 `persist-credentials: false`를 잊지 말아야 합니다.
- 동기화는 한 방향으로, 무한 루프와 직접 수정을 막는 장치를 함께 둡니다.

Jenkins의 Groovy보다 YAML이 훨씬 읽기 쉽고, PR 화면에서 바로 테스트 결과(체크 표시)를 볼 수 있다는 것이 가장 큰 장점이었습니다.

## 참고

- [GitHub Actions 기본 사용 방법 및 CI/CD 워크플로우 구성 (hackjsp)](https://hackjsp.tistory.com/72)
- [GitHub Docs - Understanding GitHub Actions](https://docs.github.com/en/actions/about-github-actions/understanding-github-actions)
- [actions/checkout](https://github.com/actions/checkout)
- [nektos/act](https://github.com/nektos/act)

{% endraw %}
