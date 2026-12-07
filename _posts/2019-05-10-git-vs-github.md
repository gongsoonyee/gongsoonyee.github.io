---
layout: post
title: "[GitHub] Git과 GitHub는 무엇이 다를까"
date: 2019-05-10 19:41:00 +0900
description: "Git과 GitHub가 함께 동작하는 흐름을 add·commit·push·pull·clone 명령어로 따라가 보고, 종류·설치·소유·용도·기능 측면에서 두 도구의 차이를 정리했습니다."
categories: [ Development, Study ]
tags: [ GitHub, 개발 기초 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2019년 5월 10일 · @gongsoonyee

Git과 GitHub는 이름이 비슷해서 같은 것처럼 부르기 쉽지만, 하나는 도구이고 하나는 서비스다. **Git**은 내 컴퓨터에서 파일의 변경 이력을 관리하는 버전 관리 도구이고, **GitHub**는 Git 저장소를 인터넷에 올려 두고 다른 사람과 함께 쓰는 호스팅 서비스다.

## 1. Git과 GitHub가 함께 동작하는 방식

개발자 각자의 컴퓨터에서는 Git으로 작업하고, GitHub에 있는 원격 저장소가 그 작업을 모으는 중심 역할을 합니다.

**내 컴퓨터에서 (Git)**

1. 코드를 수정합니다. 이 상태가 작업 디렉터리(working directory)다.
2. `git add`로 커밋할 변경 사항을 스테이징 영역(staging area)에 올린다. `git status`로 무엇이 올라갔는지 확인합니다.
3. `git commit`으로 스테이징된 변경 사항을 로컬 저장소에 기록합니다. `git log`로 커밋 이력을 본다.

```bash
git add index.html
git status
git commit -m "메인 페이지 제목 수정"
git log
```

**GitHub와 주고받기**

- `git push origin master`: 로컬 저장소의 커밋을 GitHub 원격 저장소에 올린다.
- `git pull origin master`: 다른 사람이 올린 커밋을 GitHub에서 받아와 내 브랜치에 합친다.
- `git clone <저장소 주소>`: GitHub에 있는 저장소를 내 컴퓨터로 처음 복사해 온다.

여러 명이 함께 작업할 때도 구조는 같다. 개발자 A, B, C가 각자 로컬에서 add와 commit을 반복하고, GitHub 저장소로 push한 뒤 서로의 변경을 pull로 받아온다. 새로 합류한 사람은 clone으로 시작합니다.

## 2. Git과 GitHub 비교

| 구분 | Git | GitHub |
|---|---|---|
| 종류 | 무료 오픈 소스 버전 관리 도구 | Git 저장소를 호스팅하는 웹 서비스 |
| 설치 | 개발자의 컴퓨터에 직접 설치 | 설치 없이 웹에서 사용 |
| 소유·관리 | 오픈 소스 커뮤니티가 개발 (2005년 리누스 토르발스가 만듦) | 2018년 마이크로소프트가 인수 |
| 용도 | 저장소 안 파일의 변경 이력을 버전별로 관리 | Git 저장소의 사본을 올려 공유하는 공간 |
| 기능 | 버전 관리, 브랜치, 병합 | 코드 호스팅, 풀 리퀘스트, 이슈, 프로젝트 관리 |
| 연동 | 별도 도구 설정이 거의 필요 없음 | Marketplace에서 CI·코드 리뷰 등 외부 도구 연동 |

GitHub는 무료 플랜과 유료 플랜이 함께 있습니다. 2019년 1월부터는 무료 계정에서도 비공개 저장소를 만들 수 있게 되었습니다.

## 3. 정리

Git은 GitHub 없이도 쓸 수 있습니다. 혼자 작업한다면 내 컴퓨터에서 Git만으로 버전 관리를 충분히 할 수 있고, 원격 저장소가 필요하면 GitLab이나 Bitbucket 같은 다른 서비스를 써도 됩니다. 반대로 GitHub는 Git 저장소를 다루는 서비스라 Git 없이는 의미가 없습니다.

정리하면 Git으로 내 작업의 이력을 남기고, GitHub로 그 이력을 다른 사람과 공유하고 함께 관리합니다.

다음 글 [기본 Git 명령어와 Git Flow 브랜치 전략](/git-commands-git-flow/)에서는 이 명령어들을 실제로 쓰는 순서와 브랜치 전략을 정리한다.
