---
layout: post
title: "[GitHub] GitHub Actions 실패 원인 찾기"
date: 2024-03-07 12:00:00 +0900
description: "GitHub Actions가 실패한 위치를 찾고 YAML 문법, 액션 버전, 실행 권한과 종료 코드를 구분해 로그를 읽는 방법을 정리했습니다."
categories: [ Development ]
tags: [ GitHub, GitHub Actions, 개발 생산성 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2024년 3월 7일 · @gongsoonyee

## 들어가며

GitHub Actions가 실패하면 화면 마지막의 `Process completed with exit code`만 보고 원인을 판단하기 쉽습니다. 종료 코드는 실패 종류를 좁혀 주지만, 실제 원인은 같은 스텝에서 먼저 출력된 오류 줄에 있습니다.

실행이 만들어지지 않은 YAML 문법 오류, `Set up job`에서 발생한 액션 참조 오류, 명령을 실행한 뒤 나온 권한과 테스트 오류는 확인할 위치가 다릅니다. 실패한 위치부터 찾고 오류 문구와 종료 코드를 함께 읽는 순서를 정리합니다.

## 1. 실행 요약에서 실패 위치 찾기

저장소의 Actions 탭에서 실패한 실행을 엽니다. 실행 요약에는 잡과 스텝의 상태가 표시됩니다.

1. 실패한 워크플로 실행을 선택합니다.
2. 빨간색으로 표시된 잡을 엽니다.
3. 자동으로 펼쳐진 실패 스텝을 확인합니다.
4. 로그 아래쪽의 오류 줄과 종료 코드를 함께 읽습니다.
5. 특정 로그 줄을 공유할 때는 줄 번호를 눌러 고정 링크를 복사합니다.

GitHub가 추가하는 `Set up job`은 러너와 액션을 준비하는 단계입니다. `Complete job`은 실행 결과와 후처리를 기록합니다. 내가 작성한 `run` 명령에 도달하기 전에 실패했다면 이 두 단계의 로그도 확인합니다.

## 2. 잡이 없으면 워크플로 문법 확인하기

워크플로 파일을 읽지 못하면 잡이 만들어지지 않습니다. 실행 이름이 워크플로 이름 대신 `.github/workflows/check.yml` 같은 파일 경로로 표시될 수 있습니다.

다음 YAML에서 콜론 뒤의 공백은 매핑 문법으로 해석될 수 있습니다.

```yaml
name: Check
on: push

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - run: echo "start"
      - run: echo build: done
```

실행 요약의 Annotations에서 파일과 줄 번호를 확인합니다.

```text
Invalid workflow file: .github/workflows/check.yml#L9
You have an error in your yaml syntax on line 9
```

셸 명령 전체를 문자열로 묶습니다.

```yaml
- run: "echo build: done"
```

YAML 들여쓰기는 탭 대신 공백을 사용합니다. `jobs`, 잡 이름, `steps`와 각 스텝의 깊이가 맞는지도 봅니다.

## 3. Set up job에서 실패하면 액션 참조 확인하기

다음 형태의 오류는 `uses`에 적은 저장소, 액션 경로 또는 버전을 찾지 못했다는 뜻입니다.

```text
Unable to resolve action
repository not found
unable to find version
```

```yaml
steps:
  - uses: actions/setup-python@존재하지-않는-버전
```

액션의 Marketplace 페이지나 공식 저장소에서 지원하는 태그를 확인합니다. 이름이 비슷한 저장소를 사용하지 않았는지, 조직 이름과 액션 이름에 오타가 없는지도 봅니다.

태그 목록은 터미널에서도 확인할 수 있습니다.

```bash
git ls-remote --tags https://github.com/actions/setup-python
```

서드파티 액션의 버전을 바꿀 때는 변경 로그와 권한 요청을 읽습니다. 태그 대신 커밋 SHA로 고정하는 조직 정책을 사용한다면 승인된 SHA를 적용합니다.

## 4. 오류 줄과 종료 코드 함께 읽기

| 종료 코드 | 자주 함께 보이는 문구 | 먼저 확인할 곳 |
|---|---|---|
| 1 | 테스트 실패, 일반 명령 오류 | 오류 줄, 테스트의 예상값과 실제값 |
| 2 | 잘못된 명령 인자, 셸 문법 | 실행한 명령과 옵션 |
| 126 | Permission denied | 스크립트 실행 권한 |
| 127 | command not found | 설치 단계와 PATH |
| 100 | apt 잠금 파일, are you root | Ubuntu 패키지 설치 권한 |
| 137 | killed, out of memory | 메모리 사용량과 프로세스 종료 |

같은 종료 코드라도 명령과 오류 문구에 따라 원인이 달라집니다. 코드만 외워서 고치지 않고 실패한 스텝의 전체 로그를 읽습니다.

## 5. Permission denied와 종료 코드 126

저장소의 셸 스크립트를 직접 실행할 때 실행 권한이 없으면 실패합니다.

```yaml
- name: Build
  run: ./scripts/build.sh
```

로그에는 다음 문구가 함께 나타납니다.

```text
./scripts/build.sh: Permission denied
Process completed with exit code 126
```

로컬 파일 권한과 Git에 저장된 모드를 확인합니다.

```bash
ls -l scripts/build.sh
git ls-files --stage scripts/build.sh
```

`100644`는 일반 파일이고 `100755`는 실행 권한이 저장된 파일입니다. 권한을 추가하고 Git diff를 봅니다.

```bash
chmod +x scripts/build.sh
git add scripts/build.sh
git diff --cached
```

변경 결과에 다음 모드 차이가 표시되는지 확인합니다.

```text
old mode 100644
new mode 100755
```

## 6. command not found와 종료 코드 127

`command not found`가 보이면 실행하려는 도구를 앞선 스텝에서 설치했는지 확인합니다.

```text
pytest: command not found
Process completed with exit code 127
```

Python 프로젝트라면 설치와 실행이 같은 Python 환경을 사용하는지 봅니다.

```yaml
steps:
  - name: Install dependencies
    run: python -m pip install -r requirements.txt
  - name: Test
    run: python -m pytest
```

명령 이름의 오타, 운영체제별 실행 파일 이름과 PATH 변경도 확인합니다. 한 스텝에서 설정한 일반 셸 변수는 다음 스텝에 자동으로 남지 않습니다.

## 7. apt 설치와 종료 코드 100

Ubuntu 러너에서 관리자 권한 없이 시스템 패키지를 설치하면 잠금 파일 오류가 날 수 있습니다.

```yaml
- run: apt-get install -y graphviz
```

```text
Could not open lock file /var/lib/dpkg/lock-frontend
Permission denied
are you root?
Process completed with exit code 100
```

GitHub-hosted Ubuntu runner에서는 설치 명령 앞에 `sudo`를 붙입니다.

```yaml
- run: sudo apt-get update && sudo apt-get install -y graphviz
```

`apt-get update`와 설치를 같은 스텝에서 실행하면 패키지 목록과 설치 시점이 가까워집니다. 패키지 설치가 자주 반복된다면 캐시나 설치가 포함된 컨테이너 이미지를 검토합니다.

## 8. 테스트 실패와 종료 코드 1

테스트 명령이 실행된 뒤 실패했다면 러너와 Actions 설정은 이미 동작한 상태입니다. 테스트 로그에서 처음 실패한 항목을 봅니다.

```text
FAILED tests/test_total.py::test_total
E assert 9 == 10
Process completed with exit code 1
```

다음 항목을 확인합니다.

- 실패한 테스트 이름
- 예상값과 실제값
- 테스트가 읽은 환경 변수와 fixture
- 시간대, 파일 경로와 운영체제 차이
- 앞선 테스트가 남긴 상태

실패를 숨기려고 명령 뒤에 `|| true`를 붙이면 워크플로가 성공으로 표시될 수 있습니다. 허용할 실패와 배포를 막아야 할 실패를 먼저 구분합니다.

## 9. GitHub CLI로 실패 로그 읽기

최근 실패한 실행을 조회합니다.

```bash
gh run list --status failure
```

실행 번호를 골라 실패한 스텝의 로그만 읽습니다.

```bash
gh run view RUN_ID --log-failed
```

특정 잡의 전체 로그가 필요하면 잡 번호를 사용합니다.

```bash
gh run view --job JOB_ID --log
```

오류 문구를 검색할 때는 `error`, `failed`, `permission denied`처럼 로그에 실제로 나온 문자열을 사용합니다.

```bash
gh run view --job JOB_ID --log | grep -i "permission denied"
```

## 10. 수정 후 새 실행 확인하기

워크플로 파일이나 코드를 고친 뒤에는 새 커밋으로 만들어진 실행을 확인합니다. 이전 실패 실행의 화면만 새로 고쳐서는 수정 결과를 검증할 수 없습니다.

1. 고친 파일의 Git diff를 확인합니다.
2. 커밋과 push 후 새 실행 번호가 생겼는지 봅니다.
3. 이전에 실패한 스텝이 성공했는지 확인합니다.
4. 뒤쪽 스텝에서 새 오류가 발생하지 않았는지 끝까지 봅니다.
5. 배포 워크플로라면 실제 배포 결과도 확인합니다.

## 정리

잡이 만들어지지 않았다면 YAML 문법과 Annotations를 확인합니다. `Set up job`에서 실패하면 액션 이름과 버전을 보고, 명령 실행 뒤 실패하면 오류 줄과 종료 코드를 함께 읽습니다. 수정한 뒤에는 새 실행 번호의 결과를 확인합니다.

## 참고

- [GitHub Actions 실패 원인 찾기: 오류 줄과 종료 코드 읽기](https://www.lainyzine.com/ko/article/github-actions-failed-run-find-cause/) (2026년 10월에 발행된 추가 참고 자료)
- [GitHub Docs: Using workflow run logs](https://docs.github.com/en/actions/how-tos/monitor-workflows/use-workflow-run-logs)
- [GitHub Docs: Workflow syntax for GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [GitHub CLI: gh run view](https://cli.github.com/manual/gh_run_view)
- [GitHub Docs: Security hardening for GitHub Actions](https://docs.github.com/en/actions/how-tos/security-for-github-actions/security-guides/security-hardening-for-github-actions)
