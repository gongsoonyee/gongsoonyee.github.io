---
layout: post
title: "[GitHub] GitHub vs GitLab 비교"
date: 2025-06-15 12:00:00 +0900
description: "회사에서 GitLab을 쓰게 되면서 GitHub과 GitLab을 비교했습니다. 용어 대응표, 인포그랩이 꼽은 핵심 차이 5가지, CI/CD 설정 방식과 조직 구조 차이, 상황별 선택 기준을 정리했습니다."
categories: [ Development ]
tags: [ GitHub, GitLab ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2025년 6월 15일 · @gongsoonyee

## 들어가며

학교와 개인 프로젝트에서는 늘 GitHub만 써 왔는데, 회사에 들어오니 대부분 GitLab을 쓰고 있었습니다. 둘 다 Git 기반이라 기본 사용법은 같지만 용어, CI/CD 설정, 운영 방식이 꽤 다릅니다. 그래서 두 플랫폼을 한번 제대로 비교해 봤습니다.

참고한 자료는 GitLab 파트너사인 인포그랩의 2023년 8월 글입니다. GitLab 쪽 관점이 강하게 들어간 글이라, 그 주장을 정리하되 GitHub 쪽 반론과 실무 차이도 같이 적었습니다.

## 1. 한 줄 요약

| | GitHub | GitLab |
| --- | --- | --- |
| 정체성 | 개발자 커뮤니티 + 코드 호스팅 플랫폼 | 올인원 DevSecOps 플랫폼 |
| 강점 | 압도적인 사용자 수, 오픈소스 생태계, Copilot | 기능 통합, 자체 설치(Self-managed), 내장 보안 검사 |
| 주로 쓰는 곳 | 오픈소스, 스타트업, 개인 | 기업 사내망, 보안/규제가 중요한 조직 |

## 2. 용어 대응표

회사에 와서 가장 먼저 헷갈린 것이 용어였습니다.

| 개념 | GitHub | GitLab |
| --- | --- | --- |
| 코드 병합 요청 | Pull Request (PR) | Merge Request (MR) |
| 저장소를 묶는 단위 | Organization | Group (하위 Subgroup 중첩 가능) |
| 저장소 | Repository | Project |
| CI/CD | GitHub Actions | GitLab CI/CD |
| CI 설정 파일 | `.github/workflows/*.yml` (여러 개) | `.gitlab-ci.yml` (루트에 하나, include로 분리 가능) |
| 실행 머신 | Runner | Runner |
| 재사용 단위 | Action (마켓플레이스) | CI/CD Component, include 템플릿 |
| 템플릿 폴더 | `.github/` | `.gitlab/` |
| 패키지/이미지 저장소 | GitHub Packages, ghcr.io | Package Registry, Container Registry |
| 자체 설치형 | GitHub Enterprise Server | GitLab Self-managed (CE/EE) |

## 3. 인포그랩이 꼽은 핵심 차이 5가지

아래는 2023년 8월 기준 인포그랩(GitLab 파트너) 글의 주장을 요약한 것입니다.

### 3.1 총소유비용(TCO)

- **TCO**: 시스템 도입 초기 비용과 운영, 유지보수 비용을 모두 합친 것입니다.
- **GitLab 주장**: GitLab은 이슈, CI/CD, 보안 검사, 레지스트리 등을 한 플랫폼에서 기본 제공합니다. GitHub은 부족한 기능을 서드파티 도구로 채워야 하고, 이를 조달, 연동, 유지하는 숨은 비용과 컨텍스트 스위칭 비용이 생긴다고 설명합니다.

### 3.2 보안

- **GitLab 주장**: 보안이 개발 라이프사이클 전체에 통합되어 있고, DAST, Container Scanning, API 보안, Fuzz Testing 같은 검사를 기본 제공합니다. 안전하지 않은 코드나 라이선스가 머지되지 않게 막는 정책도 있습니다.
- **GitHub 쪽 강점**: SAST가 CodeQL 기반이라 GitHub와 커뮤니티가 만든 쿼리가 많고, 직접 쿼리를 작성할 수도 있습니다.

| 검사 종류 | GitLab | GitHub (2023.08 기준, 인포그랩 자료) |
| --- | --- | --- |
| Secret Detection | O | O |
| SAST | O | O |
| Dependency Scanning | O | O |
| Container Scanning | O | X |
| License Compliance | O | X |
| DAST | O | X |
| API Security / Fuzzing | O | X |
| IaC Scanning | O | X |
| Code Quality | O | X |

GitHub에서 X로 표시된 항목은 "기본 내장이 아니다"라는 의미에 가깝습니다. 실무에서는 Actions 마켓플레이스의 서드파티 스캐너(Trivy 등)를 붙여서 비슷한 기능을 구성하는 경우가 많습니다. 결국 3.1의 TCO 논쟁과 같은 이야기입니다.

### 3.3 클라우드 전략

- **GitLab 주장**: 특정 클라우드에 묶이지 않는 클라우드 애그노스틱 방식이라 멀티 클라우드, 온프레미스 어디든 배포할 수 있습니다. GitHub은 Azure(Microsoft)에 의존한다고 설명합니다.
- **보충**: GitHub도 GitHub Enterprise Server로 자체 서버에 설치할 수 있습니다. 다만 GitLab은 무료 Community Edition부터 자체 설치가 가능해서, 사내망에 직접 띄우는 문턱이 훨씬 낮습니다. 회사들이 GitLab을 많이 쓰는 가장 현실적인 이유가 이것이라고 느꼈습니다.

### 3.4 마이그레이션

- **GitLab 주장**: 전용 importer로 GitHub 프로젝트를 이슈, MR, 코멘트 이력까지 옮길 수 있습니다. 반대로 GitHub은 Git 저장소만 옮겨지고 설정, 정책, 토론 이력은 다시 만들어야 한다고 설명합니다.
- **보충**: GitHub도 엔터프라이즈 고객용 마이그레이션 도구(GitHub Enterprise Importer)를 제공하니, 이 부분은 2023년 GitLab 측 주장으로 보는 것이 맞습니다.

### 3.5 대용량 저장소

- GitHub은 50MB가 넘는 파일에 경고하고, 100MB를 초과하는 파일은 push를 차단합니다. 큰 파일은 Git LFS를 써야 하고, 저장소는 1GB 이하를 권장하며 5GB를 넘으면 경고합니다.
- GitLab은 대용량 저장소 작업 흐름을 막지 않는다고 설명합니다.
- 모델 가중치나 데이터셋을 다루는 AI 쪽 업무라면 이 차이가 체감될 수 있습니다. 다만 어느 쪽이든 대용량 바이너리는 Git LFS나 별도 스토리지(S3 등)에 두는 것이 정석입니다.

## 4. 실무에서 체감하는 차이

자료에는 없지만 직접 써 보며 느낀 차이를 정리했습니다.

### 4.1 CI/CD 설정 방식

같은 "테스트 실행"을 두 플랫폼에서 작성하면 이렇게 다릅니다.

**GitHub Actions** (`.github/workflows/test.yml`)

```yaml
name: Test
on:
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -r requirements.txt
      - run: pytest
```

**GitLab CI/CD** (`.gitlab-ci.yml`)

```yaml
stages:
  - test

test:
  stage: test
  image: python:3.11
  script:
    - pip install -r requirements.txt
    - pytest
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
```

| | GitHub Actions | GitLab CI/CD |
| --- | --- | --- |
| 설정 파일 | 워크플로우마다 파일 분리 | 루트의 `.gitlab-ci.yml` 하나 (include로 분리) |
| 실행 순서 | Job 기본 병렬, `needs`로 의존성 | `stages` 순서대로, 같은 stage는 병렬 |
| 환경 준비 | `checkout`, `setup-*` 같은 Action 조합 | `image:`로 Docker 이미지 지정, 코드는 자동 checkout |
| 재사용 | 마켓플레이스 Action이 매우 풍부 | `include`, CI/CD Component |
| 트리거 조건 | `on:` | `rules:` / `only`, `except` |

GitHub은 남이 만든 Action을 조립하는 느낌이고, GitLab은 Docker 이미지 위에서 스크립트를 직접 돌리는 느낌입니다.

### 4.2 조직 구조

GitLab은 Group 안에 Subgroup을 여러 단계로 중첩할 수 있어서 `회사/본부/팀/프로젝트` 같은 구조를 그대로 옮기기 좋습니다. GitHub은 Organization 아래가 평평해서 Team과 권한으로 나눕니다. 큰 회사가 GitLab을 선호하는 또 하나의 이유입니다.

### 4.3 생태계

오픈소스, 포트폴리오, 외부 협업은 여전히 GitHub이 압도적입니다. 이력서에 붙이는 링크도, 참고하는 오픈소스 코드도 대부분 GitHub에 있습니다. 그래서 **회사 업무는 GitLab, 개인 공부와 오픈소스는 GitHub**으로 둘 다 쓰게 될 것 같습니다.

## 5. 어떤 것을 고를까

| 상황 | 추천 |
| --- | --- |
| 오픈소스 공개, 외부 기여자 유치 | GitHub |
| 개인 프로젝트, 포트폴리오 | GitHub |
| 사내망/온프레미스에 직접 설치해야 함 | GitLab (CE부터 가능) |
| 보안 검사, 이슈, CI/CD, 레지스트리를 한 곳에서 | GitLab |
| Copilot 등 AI 코딩 도구와의 통합 중시 | GitHub |
| 이미 Microsoft/Azure 생태계를 쓰는 조직 | GitHub |

## 정리

- 두 플랫폼 모두 Git 기반이라 `clone`, `commit`, `push`는 똑같습니다. 차이는 **그 위에 얹힌 협업, CI/CD, 운영 방식**입니다.
- GitLab은 "하나로 다 되는 플랫폼 + 자체 설치", GitHub은 "거대한 생태계 + 조립식 확장"으로 정리할 수 있습니다.
- 참고 자료는 GitLab 파트너의 글이라 GitLab에 유리하게 쓰여 있고, 2023년 기준이라 이후 GitHub에 추가된 기능도 있습니다. 실제로 선택하기 전에는 양쪽 공식 문서로 최신 상황을 확인하는 것이 좋습니다.

회사에 와서 PR을 MR이라고 부르는 것부터 적응 중인데, 개념은 같으니 용어 대응표만 머리에 넣어 두면 금방 익숙해질 것 같습니다.

## 참고

- [GitLab vs GitHub 비교: 핵심 차이점과 지원 기능 (인포그랩, 2023.08.29)](https://insight.infograb.net/blog/2023/08/29/gitlab-vs-github/)
- [GitLab CI/CD vs GitHub Action 비교하기 (인포그랩)](https://insight.infograb.net/blog/2021/05/31/gitlab-ci-vs-github-action/)
- [GitHub Docs - About large files on GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)
