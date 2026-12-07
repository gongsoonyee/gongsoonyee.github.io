---
layout: post
title: "[GitHub] 기본 Git 명령어와 Git Flow 브랜치 전략"
date: 2019-07-11 20:00:00 +0900
description: "init·add·commit·push로 이어지는 기본 Git 명령어 흐름과 함께 쓰는 status·log·diff·clone·pull, master·develop·feature·release·hotfix 다섯 브랜치로 역할을 나누는 Git Flow 전략과 GitHub Flow를 정리했습니다."
categories: [ Development, Study ]
tags: [ GitHub, 개발 기초 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2019년 7월 11일 · @gongsoonyee

## 1. 기본 Git 명령어 흐름

파일 하나를 고쳐서 GitHub에 올리기까지는 네 단계를 거친다.

| 단계 | 명령어 | 하는 일 |
|---|---|---|
| 저장소 만들기 | `git init` | 현재 폴더에 `.git` 폴더를 만들어 Git 저장소로 바꾼다 |
| 올릴 파일 고르기 | `git add <파일명>` | 변경사항을 스테이징 영역에 올린다 |
| 기록 남기기 | `git commit -m "메시지"` | 스테이징된 변경사항을 로컬 저장소에 커밋한다 |
| 원격에 올리기 | `git push origin master` | 로컬 커밋을 원격 저장소(origin)의 master 브랜치로 보낸다 |

```bash
git init
git add README.md
git commit -m "Add README"
git remote add origin https://github.com/<사용자>/<저장소>.git
git push -u origin master
```

처음 push하기 전에는 `git remote add`로 원격 저장소 주소를 등록해야 한다. `-u` 옵션을 한 번 붙여 두면 다음부터는 `git push`만 써도 같은 곳으로 올라간다.

### 같이 알아 두면 좋은 명령어

| 명령어 | 하는 일 |
|---|---|
| `git status` | 수정됐지만 add하지 않은 파일, add했지만 커밋하지 않은 파일을 보여 준다 |
| `git log --oneline` | 커밋 기록을 한 줄씩 보여 준다 |
| `git diff` | 아직 add하지 않은 변경 내용을 줄 단위로 보여 준다 |
| `git clone <주소>` | 원격 저장소를 통째로 내려받는다. `init` + `remote add` + `pull`을 한 번에 하는 셈이다 |
| `git pull` | 원격의 새 커밋을 가져와 현재 브랜치에 합친다 (`fetch` + `merge`) |

`git add .`은 현재 폴더의 변경사항을 모두 올리니 편하지만, 올리면 안 되는 파일(비밀번호가 든 설정 파일, 빌드 결과물 등)까지 들어갈 수 있다. 이런 파일은 `.gitignore`에 적어 두면 Git이 무시한다.

## 2. Git Flow 브랜치 전략

혼자 쓸 때는 master 브랜치 하나로도 충분하지만, 여러 명이 동시에 기능을 만들고 정해진 시점에 배포하는 프로젝트에서는 브랜치를 역할별로 나누는 규칙이 필요하다. **Git Flow**는 그런 규칙 중 가장 널리 알려진 것으로, 배포 준비 과정이 분명한 프로젝트에 잘 맞는다.

| 브랜치 | 갈라지는 곳 | 합쳐지는 곳 | 역할 |
|---|---|---|---|
| `master` | | | 실제 배포된 안정 버전만 있다. 배포할 때마다 태그(`v1.0` 등)를 붙인다 |
| `develop` | master | | 다음 배포를 준비하는 개발 기준 브랜치. 완성된 기능이 모인다 |
| `feature/*` | develop | develop | 기능 하나를 개발하는 브랜치. 예: `feature/login` |
| `release/*` | develop | master, develop | 배포 직전에 버전 번호를 정하고 마지막 버그를 고치는 브랜치 |
| `hotfix/*` | master | master, develop | 배포된 버전에서 급한 버그를 고치는 브랜치 |

흐름으로 보면 다음과 같다.

1. develop에서 `feature/기능명` 브랜치를 만들어 개발하고, 끝나면 develop에 합친다.
2. 배포할 만큼 기능이 모이면 develop에서 `release/1.0`을 만든다. 이 브랜치에서는 새 기능을 넣지 않고 버그 수정과 문서 정리만 한다.
3. 준비가 끝나면 release를 master에 합치고 태그를 붙인다. release에서 고친 내용이 빠지지 않도록 develop에도 합친다.
4. 배포 후 버그가 나오면 master에서 `hotfix/1.0.1`을 만들어 고치고, master와 develop 양쪽에 합친다.

```bash
git checkout -b feature/login develop     # develop에서 기능 브랜치 만들기
# ... 작업과 커밋 ...
git checkout develop
git merge --no-ff feature/login           # 기능 브랜치를 develop에 합치기
git branch -d feature/login
```

`--no-ff`를 붙이면 fast-forward가 가능한 경우에도 병합 커밋을 따로 만들어서, 나중에 기록을 볼 때 "여기서 기능 하나가 들어왔다"는 것이 드러난다.

브랜치 이름과 병합 순서를 매번 손으로 맞추기 번거로우면 `git flow init`, `git flow feature start login`처럼 쓰는 **git-flow 확장 도구**를 설치해서 쓸 수도 있다.

다만 Git Flow가 언제나 정답은 아니다. 수시로 배포하는 웹 서비스처럼 버전을 나눠 관리할 필요가 적으면, master와 기능 브랜치만 두고 Pull Request로 바로 합치는 **GitHub Flow**처럼 단순한 방식이 더 편하다.

## 정리

- 기본 흐름은 `init → add → commit → push`이고, 중간중간 `status`와 `log`로 상태를 확인한다.
- Git Flow는 master, develop, feature, release, hotfix로 역할을 나눠 배포를 관리하는 규칙이고, 프로젝트 성격에 따라 더 단순한 GitHub Flow가 나을 수도 있다.
- 다음 글에서는 같은 작업을 GitHub Desktop 화면에서 해 본다.
