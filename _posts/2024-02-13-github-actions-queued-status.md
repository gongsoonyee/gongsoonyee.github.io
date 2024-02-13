---
layout: post
title: "[GitHub] GitHub Actions가 Queued에서 멈출 때 확인할 것"
date: 2024-02-13 12:00:00 +0900
description: "GitHub Actions 실행이 Queued 상태에 오래 머물 때 서비스 장애, 러너, 동시 실행과 승인 조건을 구분해서 확인하는 순서를 정리했습니다."
categories: [ Development ]
tags: [ GitHub, GitHub Actions, 개발 생산성 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2024년 2월 13일 · @gongsoonyee

## 들어가며

GitHub Actions 워크플로를 실행했는데 잡이 시작되지 않고 `Queued` 상태에 오래 머무는 현상을 발견했습니다. YAML 문법이 틀렸을 때처럼 즉시 실패하지도 않고, 실행 로그도 생기지 않아 원인을 찾기 어렵습니다.

Queued는 GitHub가 워크플로 실행 요청을 받았지만 잡을 실행할 러너가 아직 배정되지 않았다는 뜻입니다. 서비스 장애, 러너 부족, 잘못된 러너 레이블, 동시 실행 제한과 환경 승인처럼 서로 다른 원인이 같은 화면으로 보일 수 있습니다.

## 1. 실행 상태 구분

| 상태 | 뜻 | 먼저 확인할 곳 |
|---|---|---|
| Queued | 실행 요청은 생성됐지만 잡이 러너에서 시작되지 않았습니다. | GitHub Status, 러너와 동시 실행 설정 |
| In progress | 러너가 잡이나 스텝을 실행하고 있습니다. | 현재 스텝 로그 |
| Waiting | 환경 승인이나 대기 타이머 같은 조건을 기다립니다. | Environment 보호 규칙 |
| Pending | 검사 결과가 아직 끝나지 않았습니다. | 브랜치 보호와 연결된 검사 |
| Failure | 잡이나 스텝이 실행된 뒤 실패했습니다. | 실패한 스텝의 로그 |

Queued 상태에서는 실행 로그가 없거나 `Set up job` 앞에서 멈출 수 있습니다. 코드와 명령을 고치기 전에 러너가 배정되지 않은 이유부터 확인합니다.

## 2. GitHub Status 확인하기

여러 저장소에서 같은 시각에 Actions가 지연되거나 평소 실행되던 워크플로가 갑자기 Queued에 머문다면 GitHub Status를 확인합니다.

1. [GitHub Status](https://www.githubstatus.com/)를 엽니다.
2. Git Operations와 Actions 항목의 상태를 봅니다.
3. Incident가 있으면 상세 페이지의 조사, 원인 확인과 복구 상태를 읽습니다.
4. Incident History에서 실행이 지연된 시각과 장애 시각을 비교합니다.

서비스 장애 중에는 워크플로 파일을 수정해도 같은 지연이 이어질 수 있습니다. GitHub가 복구를 알린 뒤 새 실행을 만들거나 기존 실행을 다시 실행합니다.

## 3. GitHub-hosted runner 확인하기

GitHub-hosted runner를 쓰는 기본 잡은 다음과 같이 운영체제 이미지를 지정합니다.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo "test"
```

`runs-on`에 오타가 있거나 사용할 수 없는 레이블을 지정하면 맞는 러너를 찾지 못합니다. GitHub 문서에서 지원하는 레이블인지 확인합니다.

조직과 저장소 정책으로 특정 러너 그룹만 사용할 수 있다면 워크플로가 그 그룹에 접근할 수 있는지도 봅니다. 공개 저장소와 비공개 저장소는 요금과 러너 사용 정책이 다르므로 Actions 사용량과 결제 제한도 함께 확인합니다.

## 4. Self-hosted runner 확인하기

Self-hosted runner에서는 다음 항목을 순서대로 봅니다.

1. 저장소나 조직의 `Settings > Actions > Runners`에서 러너가 Online인지 확인합니다.
2. 러너 서비스가 실행 중인지 서버에서 확인합니다.
3. 워크플로의 레이블과 러너에 등록된 레이블이 같은지 비교합니다.
4. 같은 러너가 다른 잡을 실행하고 있는지 봅니다.
5. 러너가 속한 그룹을 현재 저장소에서 사용할 수 있는지 확인합니다.

예를 들어 워크플로가 다음 레이블을 요구한다면 세 레이블을 모두 가진 러너가 필요합니다.

```yaml
jobs:
  build:
    runs-on: [self-hosted, linux, x64]
    steps:
      - run: uname -a
```

러너가 `self-hosted`와 `linux`만 가지고 있다면 `x64` 조건 때문에 배정되지 않을 수 있습니다. 레이블을 지우기 전에 운영체제와 CPU 구조가 잡의 요구 사항에 맞는지 확인합니다.

## 5. 동시 실행 설정 확인하기

워크플로에 `concurrency`를 설정하면 같은 그룹의 실행을 한 번에 하나만 처리할 수 있습니다.

```yaml
name: Deploy

concurrency:
  group: production-deploy
  cancel-in-progress: false

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - run: echo "deploy"
```

앞선 배포가 오래 실행 중이면 다음 실행은 기다립니다. 최신 실행만 필요하다면 `cancel-in-progress: true`를 검토할 수 있습니다. 배포와 데이터 마이그레이션처럼 중간 취소가 위험한 작업에는 적용하지 않습니다.

저장소의 Actions 목록에서 같은 워크플로와 같은 브랜치의 이전 실행이 끝나지 않았는지 확인합니다. 필요 없는 실행을 취소할 때는 해당 실행이 외부 시스템에 남긴 작업이 없는지도 봅니다.

## 6. 환경 승인과 보호 규칙 확인하기

잡이 Environment를 사용하면 승인자, 대기 타이머와 배포 브랜치 제한이 적용될 수 있습니다.

```yaml
jobs:
  deploy:
    environment: production
    runs-on: ubuntu-latest
    steps:
      - run: echo "release"
```

실행 요약 화면에 Review deployments가 표시되면 승인 대기 상태입니다. Environment 설정에서 다음 항목을 확인합니다.

- Required reviewers
- Wait timer
- Deployment branches and tags
- Environment secrets 접근 조건

승인 없이 자동으로 배포해야 하는지, 운영 배포에 사람 확인이 필요한지부터 정한 뒤 보호 규칙을 바꿉니다.

## 7. GitHub CLI로 대기 실행 확인하기

GitHub CLI를 사용하면 터미널에서 최근 실행을 볼 수 있습니다.

```bash
gh run list --status queued --limit 20
```

실행 번호를 확인한 뒤 상세 정보를 봅니다.

```bash
gh run view RUN_ID
```

실행이 시작된 뒤 실패했다면 다음 글에서 다루는 로그 확인 단계로 넘어갑니다. Queued 상태에는 스텝 로그가 아직 없으므로 `--log-failed`로도 원인을 찾을 수 없습니다.

## 8. 재실행 전에 남길 정보

문제가 잠시 후 사라져도 다음 정보를 기록하면 같은 현상을 비교하기 쉽습니다.

- 저장소와 워크플로 이름
- 실행 번호와 커밋 SHA
- Queued가 시작된 시각과 지속 시간
- `runs-on` 값과 러너 종류
- GitHub Status Incident 링크
- 동시 실행과 Environment 설정
- 재실행 후 시작됐는지 여부

`timeout-minutes`는 실행 중인 잡의 최대 시간을 제한합니다. 러너가 배정되기 전의 Queued 문제를 해결하는 설정으로 사용하지 않습니다.

## 정리

Queued 상태에서는 코드 로그보다 GitHub Status, 러너 배정 조건, 동시 실행과 Environment 규칙을 먼저 확인합니다. Self-hosted runner를 사용한다면 Online 상태와 레이블을 함께 봅니다. 원인을 확인한 뒤 서비스 복구를 기다리거나 러너와 워크플로 설정을 고칩니다.

## 참고

- [GitHub Actions Queued 상태의 원인 파악하기](https://job-dongsani.tistory.com/37) (2024년 11월에 발행된 추가 참고 자료)
- [GitHub Status](https://www.githubstatus.com/)
- [GitHub Docs: Choosing the runner for a job](https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/choose-the-runner-for-a-job)
- [GitHub Docs: Using self-hosted runners in a workflow](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/use-in-a-workflow)
- [GitHub Docs: Control workflow concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)
- [GitHub Docs: Managing environments for deployment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)
