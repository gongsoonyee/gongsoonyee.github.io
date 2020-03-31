---
layout: post
title: "[GitHub] Git 명령어별 커밋 그래프 정리"
date: 2020-03-31 12:00:00 +0900
description: "Git 명령어가 작업 트리와 커밋 그래프를 어떻게 바꾸는지 명령어별로 정리했습니다."
categories: [ Development ]
tags: [ GitHub, 개발 기초, 개발 생산성 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2020년 3월 31일 · @gongsoonyee

## 들어가며

Git 명령어는 실행 결과를 파일 변화만으로 확인하기 어렵습니다. 브랜치가 어느 커밋을 가리키는지, `HEAD`가 어디로 이동하는지 함께 보면 각 명령어의 차이를 이해하기 쉽습니다.

이 글에서는 자주 사용하는 Git 명령어를 작업 트리, 스테이징 영역, 커밋 그래프의 변화로 정리합니다. 예시는 Git 공식 Cheat Sheet와 Pro Git의 다이어그램을 참고했습니다.

## 1. 작업 내용을 커밋하기

### `git init`

현재 폴더를 Git 저장소로 초기화합니다.

```bash
git init
```

명령어를 실행하면 현재 폴더에 `.git` 디렉터리가 만들어집니다. Git은 이 디렉터리에 브랜치, 커밋, 설정 정보를 저장합니다.

### `git status`

작업 트리의 변경 내용과 스테이징 영역에 올라간 파일을 확인합니다.

```bash
git status
```

### `git add`와 `git commit`

`git add`는 파일의 현재 상태를 다음 커밋에 포함하도록 스테이징 영역에 올립니다. `git commit`은 스테이징 영역의 내용을 하나의 커밋으로 저장합니다.

```bash
git add README.md
git commit -m "Add README"
```

![커밋에 따라 브랜치 포인터가 이동하는 과정]({{ '/assets/images/2020-03-31-git-command-graphs/commit-history.jpg' | relative_url }})

*출처: Pro Git 2nd Edition, Git Branching, CC BY-NC-SA 3.0*

## 2. 브랜치와 HEAD 이동

### `git branch`

브랜치를 만들거나 현재 저장소의 브랜치 목록을 확인합니다.

```bash
git branch feature/login
git branch
```

브랜치는 특정 커밋을 가리키는 이름입니다. 브랜치를 만든 뒤에도 현재 작업 중인 브랜치는 바뀌지 않습니다.

### `git checkout`

브랜치를 전환합니다. 2020년 3월 기준으로 브랜치 전환과 파일 복원에 모두 사용하던 명령어입니다.

```bash
git checkout feature/login
```

브랜치를 만들면서 바로 전환하려면 다음과 같이 실행합니다.

```bash
git checkout -b feature/login
```

![두 브랜치가 서로 다른 커밋을 가리키는 상태]({{ '/assets/images/2020-03-31-git-command-graphs/two-branches.jpg' | relative_url }})

*출처: Pro Git 2nd Edition, Git Branching, CC BY-NC-SA 3.0*

`HEAD`는 현재 작업 중인 브랜치를 가리킵니다. 브랜치를 전환하면 `HEAD`가 새 브랜치를 가리키고, 작업 디렉터리도 그 브랜치의 마지막 커밋 상태로 바뀝니다.

![HEAD가 testing 브랜치를 가리키는 상태]({{ '/assets/images/2020-03-31-git-command-graphs/head-to-testing.jpg' | relative_url }})

*출처: Pro Git 2nd Edition, Git Branching, CC BY-NC-SA 3.0*

## 3. 커밋 그래프 확인하기

### `git log`

현재 브랜치의 커밋 기록을 확인합니다.

```bash
git log
git log --oneline --graph --all
```

`--oneline`은 커밋을 한 줄로 표시하고, `--graph`는 브랜치가 갈라지고 합쳐지는 모습을 문자 그래프로 보여 줍니다.

### `git diff`

커밋되지 않은 변경 내용을 비교합니다.

```bash
git diff
git diff --staged
git diff HEAD
```

`git diff`는 작업 트리와 스테이징 영역의 차이를 보여 줍니다. `git diff --staged`는 다음 커밋에 포함될 내용을 확인할 때 사용합니다.

## 4. 브랜치 합치기

### `git merge`

현재 브랜치에 다른 브랜치의 변경 내용을 합칩니다. 먼저 변경 내용을 받을 브랜치로 이동해야 합니다.

```bash
git checkout main
git merge feature/login
```

두 브랜치가 갈라지지 않았다면 브랜치 포인터만 앞으로 이동하는 fast-forward merge가 만들어집니다. 두 브랜치에서 서로 다른 커밋이 생겼다면 Git은 공통 조상과 두 브랜치의 최신 커밋을 비교해 merge commit을 만듭니다.

![브랜치 병합 전후의 커밋 그래프]({{ '/assets/images/2020-03-31-git-command-graphs/merge-graph.jpg' | relative_url }})

*출처: Pro Git 2nd Edition, Git Branching, CC BY-NC-SA 3.0*

충돌이 발생하면 파일에서 충돌 표시를 직접 해결한 뒤 다음 명령어를 실행합니다.

```bash
git add <해결한 파일>
git commit
```

## 5. 커밋 그래프를 정리하기

### `git rebase`

현재 브랜치의 커밋을 다른 브랜치의 최신 커밋 뒤에 다시 적용합니다.

```bash
git checkout feature/login
git rebase main
```

`rebase`는 새로운 커밋을 만들면서 커밋의 부모를 바꿉니다. 이미 다른 사람과 공유한 브랜치에서 실행하면 다른 사람의 작업과 충돌할 수 있으므로, 공유 전인 개인 브랜치에서 사용하는 편이 안전합니다.

![rebase 실행 후 커밋이 이어지는 과정]({{ '/assets/images/2020-03-31-git-command-graphs/rebase-graph.jpg' | relative_url }})

*출처: Pro Git 2nd Edition, Git Branching, CC BY-NC-SA 3.0*

### `git cherry-pick`

다른 브랜치의 특정 커밋 하나를 현재 브랜치에 복사합니다.

```bash
git checkout main
git cherry-pick <commit>
```

전체 브랜치를 합치지 않고 특정 수정만 가져올 때 사용합니다.

## 6. 변경 내용을 되돌리기

### `git restore`와 `git reset`

작업 트리나 스테이징 영역의 변경을 되돌릴 때 사용합니다.

```bash
git restore README.md
git restore --staged README.md
```

`git reset`은 브랜치가 가리키는 커밋과 스테이징 영역을 되돌리는 데 사용합니다. 옵션에 따라 작업 트리의 파일까지 바뀔 수 있으므로 실행 전에 `git status`와 `git log`로 현재 상태를 확인해야 합니다.

### `git revert`

기존 커밋의 변경 내용을 반대로 적용하는 새 커밋을 만듭니다.

```bash
git revert <commit>
```

이미 원격 저장소에 공유한 커밋을 되돌릴 때는 기존 커밋 기록을 바꾸는 대신 `git revert`를 사용하는 편이 안전합니다.

## 7. 원격 저장소와 동기화하기

### `git fetch`

원격 저장소의 커밋과 브랜치 정보를 가져오지만, 현재 작업 브랜치에는 바로 합치지 않습니다.

```bash
git fetch origin
```

### `git pull`

원격 저장소의 변경 내용을 가져온 뒤 현재 브랜치에 합칩니다.

```bash
git pull origin main
```

### `git push`

현재 브랜치의 커밋을 원격 저장소에 올립니다.

```bash
git push origin main
```

원격 저장소에 올리기 전에는 `git log`, `git status`, `git diff`로 커밋할 내용과 작업 트리 상태를 확인합니다.

## 정리

Git 명령어를 외울 때 명령어 이름만 비교하면 `merge`, `rebase`, `reset`, `revert`의 차이를 구분하기 어렵습니다. 각 명령어가 브랜치 포인터, `HEAD`, 작업 트리, 커밋 그래프를 어떻게 바꾸는지 함께 확인하면 실행 결과를 예상할 수 있습니다.

## 참고

- [Git Cheat Sheet](https://git-scm.com/cheat-sheet.html)
- [Pro Git: Branches in a Nutshell](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [Pro Git: Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
- [Pro Git: Rebasing](https://git-scm.com/book/en/v2/Git-Branching-Rebasing)
- [Pro Git: Reset Demystified](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified)
- [Pro Git source repository](https://github.com/progit/progit2)
