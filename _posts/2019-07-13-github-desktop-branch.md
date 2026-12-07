---
layout: post
title: "[GitHub] GitHub Desktop으로 저장소 관리하고 브랜치 만들기"
date: 2019-07-13 20:00:00 +0900
description: "GitHub Desktop에서 로컬 저장소를 추가하고, Fetch·Pull로 원격 변경사항을 가져오고, 새 브랜치를 만들어 Publish한 뒤 커밋과 Pull Request로 병합하기까지의 과정을 Git 명령어와 짝지어 정리했습니다."
categories: [ Development, Study ]
tags: [ GitHub, 개발 기초 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2019년 7월 13일 · @gongsoonyee

## 1. 로컬 저장소 추가하기

1. 상단 메뉴에서 **File > Add local repository**(Ctrl + O)를 선택한다.
2. **Local path**에서 이미 Git 저장소인 폴더를 고른다. 예: `C:\Users\<사용자>\Desktop\git_home`
3. **Add repository**를 누른다.

추가하면 왼쪽 위 **Current repository**에 저장소 이름이 뜨고, **Changes** 탭에서 폴더 안의 변경사항 목록을 볼 수 있다. 고른 폴더가 아직 Git 저장소가 아니면 `git init`에 해당하는 **create a repository** 안내가 대신 나온다.

## 2. 원격의 변경사항 가져오기

원격에 새 커밋이 생겼을 때 가져오는 과정을 확인하기 위해, GitHub 웹에서 README.md를 직접 고치고 **Commit changes**로 커밋했다.

1. GitHub Desktop에서 **Fetch origin**을 누른다. 원격 저장소의 최신 상태를 확인만 하고 내 파일은 아직 바꾸지 않는다(`git fetch`).
2. 새 커밋이 있으면 버튼이 **Pull origin**으로 바뀐다. 눌러서 로컬 브랜치에 합친다(`git pull`).
3. **History** 탭에서 웹에서 만든 커밋이 들어왔는지 확인한다.

## 3. 새 브랜치 만들기

1. 상단 메뉴에서 **Branch > New branch**(Ctrl + Shift + N)를 선택한다.
2. 브랜치 이름을 입력한다. [지난 글](/git-commands-git-flow/)의 Git Flow 규칙대로 `feature/wisdom`처럼 짓는다.
3. **Create branch**를 누르면 새 브랜치로 바로 전환되고, 상단 **Current branch**에 `feature/wisdom`이 표시된다.

이 브랜치는 아직 내 컴퓨터에만 있다. 상단 버튼이 **Publish branch**로 바뀌는데, 이것을 눌러야 원격 저장소에도 브랜치가 생긴다(`git push -u origin feature/wisdom`).

## 4. 커밋하고 Pull Request 보내기

1. 파일을 수정하고 저장한 뒤, **Changes** 탭에서 바뀐 파일과 내용을 확인한다. 커밋에 넣지 않을 파일은 체크를 끈다(`git add`로 고르는 것과 같다).
2. 왼쪽 아래에 커밋 메시지를 쓰고 **Commit to feature/wisdom**을 누른다.
3. **Push origin**(브랜치를 아직 올리지 않았다면 **Publish branch**)을 눌러 원격에 올린다.
4. **Branch > Create pull request**(Ctrl + R)를 누르면 브라우저에서 GitHub의 Pull Request 작성 화면이 열린다.
5. 합칠 대상(base)이 맞는지 확인하고, 무엇을 바꿨는지 적은 뒤 **Create pull request**를 누른다.
6. 리뷰가 끝나면 **Merge pull request**로 병합하고, 다 쓴 브랜치는 **Delete branch**로 지운다.

병합한 뒤에는 GitHub Desktop에서 기준 브랜치(master 또는 develop)로 돌아와 **Fetch origin → Pull origin**을 해야 병합된 내용이 내 컴퓨터에도 들어온다.

## 정리

| GitHub Desktop | Git 명령어 |
|---|---|
| Add local repository | (기존 저장소 열기) |
| Fetch origin | `git fetch` |
| Pull origin | `git pull` |
| New branch | `git checkout -b <브랜치>` |
| Changes 탭 체크 + Commit to … | `git add` + `git commit` |
| Publish branch | `git push -u origin <브랜치>` |
| Push origin | `git push` |
| Create pull request | (GitHub 웹에서 PR 작성) |
