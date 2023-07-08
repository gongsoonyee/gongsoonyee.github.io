---
layout: post
title: "[Github] Codespaces : 브라우저에서 개발하기"
date: 2023-07-08 12:00:00 +0900
description: "GitHub Codespaces의 개념과 주요 특징, 무료 할당량 및 코어별 요금 구조, 대학원 재학 인증으로 GitHub Pro 혜택을 받아 사용하는 방법과 관리 팁을 정리했습니다."
categories: [ Study ]
tags: [ GitHub, Codespaces, 개발환경, 대학원 ]
image: assets/images/2023-07-08-github-codespaces/codespaces.png
---

2023년 7월 8일

별도의 로컬 개발 환경을 구축하지 않고도 인터넷만 연결되어 있으면 웹 브라우저에서 바로 코딩할 수 있는 **GitHub Codespaces**를 정리해 본다. 시간과 장소에 구애받지 않고 작업하던 환경을 그대로 이어갈 수 있다는 점이 가장 큰 매력이다.

---

## 1. GitHub Codespaces란?

GitHub에서 제공하는 **클라우드 기반 개발 환경**이다. GitHub가 호스팅하는 가상 머신(VM) 내의 Docker 컨테이너(기본 Ubuntu Linux 이미지) 위에서 실행되며, 원하는 리눅스 버전으로 환경을 구성할 수 있다. (Windows, macOS 컨테이너는 지원하지 않는다.)

### 주요 특징
* **클라우드 가상 머신 기반:** 프로젝트 규모에 따라 2코어부터 최대 32코어 사양까지 선택해 사용할 수 있다.
* **표준화된 개발 환경 (Dev Container):** 리포지토리 내 `devcontainer.json` 파일에 언어, 도구, 확장 프로그램 등을 정의해 두면 어디서든 동일한 환경으로 즉시 작업을 시작할 수 있다.
* **다양한 접속 방식:** 별도 설치 없이 웹 브라우저(Chrome, Edge 등)상의 VS Code(`github.dev`)로 바로 접속할 수 있고, 로컬 데스크톱 VS Code, JetBrains Gateway(IntelliJ, PyCharm 등), GitHub CLI를 통한 원격 연결도 지원한다.
* **개인 사용자 전면 개방:** 원래는 조직(Team, Enterprise) 플랜 위주였으나, 2022년 11월 GitHub Universe 이후 모든 개인 계정(Free/Pro)에도 매월 무료 할당량이 제공되기 시작했다.

---

## 2. 가격 및 무료 할당량

GitHub Codespaces는 매달 무료로 제공되는 컴퓨팅 시간과 저장공간이 있으며, 플랜에 따라 할당량이 다르다.

| 플랜 | 월 무료 컴퓨팅 할당량 | 월 무료 스토리지 |
| :--- | :--- | :--- |
| **GitHub Free** (일반 계정) | 120 코어 시간 (core hours) | 15 GB |
| **GitHub Pro** | 180 코어 시간 (core hours) | 20 GB |

### 주의할 점: 코어 수(Multiplier)에 따른 실제 사용 시간
주어지는 무료 시간은 **'코어 시간(core hours)'** 기준이기 때문에, 선택한 머신의 코어 수에 따라 실제 무료 사용 시간이 달라진다.

| 머신 사양 | 사용량 배수 (Multiplier) | 초과 시 시간당 요금 | Free 무료 시간 | Pro 무료 시간 |
| :--- | :---: | :---: | :---: | :---: |
| **2-core** | 2x | $0.18 | 60시간 | 90시간 |
| **4-core** | 4x | $0.36 | 30시간 | 45시간 |
| **8-core** | 8x | $0.72 | 15시간 | 22.5시간 |
| **16-core** | 16x | $1.44 | 7.5시간 | 11.25시간 |
| **32-core** | 32x | $2.88 | 3.75시간 | 5.6시간 |

* **스토리지 초과 요금:** 1 GB-month당 **$0.07**

2코어와 4코어의 무료 사용 시간 및 초과 요금 차이가 꽤 크기 때문에, 가벼운 작업이라면 2코어 머신을 사용하는 것이 훨씬 효율적이다.

---

## 3. 학생(대학원) 인증으로 GitHub Pro 무료로 받기

원래 GitHub Pro는 유료 플랜이지만, 학위 과정에 재학 중인 학생이라면 [**GitHub Global Campus(Student Developer Pack)**](https://education.github.com/learner/learn)를 통해 무료로 Pro 자격을 얻을 수 있다.

### 신청 자격
* 고등학교, 대학교, 대학원 등 학위/수료 과정을 제공하는 교육 기관에 재학 중일 것
* 학교에서 발급한 이메일(웹메일) 또는 재학을 증명할 수 있는 서류 제출이 가능할 것
* 만 13세 이상의 GitHub 계정 보유자

나 역시 **대학원 재학 신분**으로 학교 웹메일(및 재학 인증)을 통해 GitHub Global Campus에 신청해 **GitHub Pro 계정 인증**을 받았다.

Pro 자격을 얻으면 Codespaces 무료 할당량이 **월 180코어 시간(2코어 기준 90시간) / 20GB 스토리지**로 늘어날 뿐만 아니라, **GitHub Copilot도 무료로 사용**할 수 있어서 학생이라면 꼭 인증받아 두는 것을 추천한다.

---

## 4. 생성 및 관리 팁

### Codespace 생성 방법
1. **리포지토리에서 바로 생성:** 원하는 리포지토리 우측 상단의 `<> Code` 버튼 클릭 → `Codespaces` 탭 → `Create codespace on main` 클릭
2. **템플릿에서 생성:** GitHub 상단 메뉴의 `Codespaces` → 좌측 `Templates`에서 React, Express, Django, Flask, Jupyter 등 공식 템플릿이나 Blank 템플릿을 선택해 리포지토리 생성 없이 바로 프로토타이핑 가능

### 무료 할당량 아끼기
* **작업 후 바로 중지하기:** 접속을 끊고 1시간이 지나면 자동으로 중지되지만, Codespaces 목록에서 **`Stop codespace`**를 눌러 바로 멈춰두면 불필요한 코어 시간 소모를 줄일 수 있다.
* **사양 변경:** 목록 우측 메뉴의 **`Change machine type`**에서 언제든 코어 사양을 조절할 수 있다.
* **사용량 확인:** 우측 상단 프로필 → `Settings` → `Billing and plans` → `Plans and usage` 메뉴에서 이번 달 Codespaces 사용 시간과 스토리지 용량을 실시간으로 확인할 수 있다.
