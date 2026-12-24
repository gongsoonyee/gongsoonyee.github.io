---
layout: post
title: "[GitHub] GitHub 프로필 꾸미기 (README, 기술 스택 배지, GitHub Stats)"
date: 2022-12-01 12:00:00 +0900
description: "같은 아이디의 레포지토리로 GitHub 프로필 README를 만들고, Shields.io 기술 스택 배지, GitHub Readme Stats, 방문자 수 배지, 블로그·연락처 버튼을 추가하는 방법을 정리했습니다."
categories: [ Development ]
tags: [ GitHub, GitHub 프로필, README ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2022년 12월 1일

GitHub 프로필 README를 꾸며 보기로 했습니다.
같은 아이디의 레포지토리를 만들면 GitHub 프로필 메인 페이지에 뜬다고 해서 한번 해 봤습니다.

기술 스택이나 활동 통계, 블로그 링크 등을 같이 적어 보려고 합니다.
배운 게 생길 때마다 하나씩 늘려 볼 계획입니다.

![GitHub 프로필 README: Hi there 인사, 방문자 수 배지, GitHub Stats 카드, solved.ac 티어 카드, Languages 기술 스택 배지]({{ '/assets/images/2022-12-01-github-profile-readme/github-profile-readme.png' | relative_url }})

## 1. GitHub Profile README 생성하기

먼저 GitHub에서 새로운 Repository를 생성합니다.

- Repository name을 본인의 GitHub 아이디와 동일하게 설정
- Public으로 설정
- Add a README file 체크
- Create repository 클릭

예를 들어 GitHub 아이디가 `gongsoonyee`라면 아래와 같이 생성하면 됩니다.

```text
github.com/gongsoonyee/gongsoonyee
```

이후 해당 Repository의 `README.md`를 수정하면 GitHub 프로필 상단에 작성한 내용이 노출됩니다.

## 2. 기술 스택 배지 추가하기

기술 스택은 Shields.io를 활용하면 간단하게 배지 형태로 표현할 수 있습니다.

- [Shields.io](https://shields.io/)
- [Simple Icons](https://simpleicons.org/)

Simple Icons에서 원하는 기술의 로고명과 색상 코드를 찾아 적용하면 됩니다.

### 기본 사용법

```markdown
![기술명](https://img.shields.io/badge/기술명-색상코드?style=for-the-badge&logo=로고명&logoColor=white)
```

| 옵션 | 설명 |
|---|---|
| style | 배지 디자인 |
| logo | 사용할 아이콘 |
| logoColor | 아이콘 색상 |
| 색상코드 | 배경 색상 HEX 코드 (# 제외) |

### 적용 예시

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)

```markdown
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
```

기술명에 공백이 들어가는 경우 `%20`으로 치환해 주면 됩니다.

## 3. GitHub Stats 추가하기

- [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats)

GitHub 활동 통계를 카드 형태로 보여 주는 오픈소스 프로젝트입니다.

`username`에 본인의 GitHub 아이디를 입력하고 원하는 테마를 적용하면 됩니다.

```markdown
![GitHub Stats](https://github-readme-stats.vercel.app/api?username=gongsoonyee&show_icons=true&theme=radical)
```

개인적으로는 배경색이나 글자 색상을 직접 지정해서 전체적인 프로필 분위기를 맞추는 것도 괜찮은 것 같습니다.

## 4. 백준 티어 추가하기

- [mazassumnida](https://github.com/mazassumnida/mazassumnida)

알고리즘 공부를 하고 있다면 solved.ac 프로필도 추가할 수 있습니다.

```markdown
[![Solved.ac Profile](https://mazassumnida.wtf/api/v2/generate_badge?boj=백준아이디)](https://solved.ac/백준아이디/)
```

`백준아이디` 부분을 본인의 아이디로 변경하면 됩니다.

## 5. 방문자 수 배지 추가하기

- [HITS](https://hits.seeyoufarm.com)

GitHub 프로필이나 웹사이트, Notion에 방문자 수를 배지로 보여 줄 수 있습니다.

TARGET URL에 본인의 GitHub 프로필 URL을 넣고, 원하는 색상을 고른 다음 COPY 버튼을 눌러 마크다운을 복사합니다.
복사한 코드를 `README.md`에 붙여 넣으면 됩니다.

```markdown
![Hits](https://hits.seeyoufarm.com/api/count/incr/badge.svg?url=https%3A%2F%2Fgithub.com%2Fgongsoonyee&count_bg=%23FFDAC7&title_bg=%23FFADAD&title=hits&edge_flat=false)
```

## 6. 블로그 및 연락처 추가하기

앞서 사용한 배지에 링크를 연결하면 개인 블로그나 이메일로 이동할 수 있는 버튼도 만들 수 있습니다.

```markdown
[![Blog](https://img.shields.io/badge/Tech%20Blog-181717?style=flat-square&logo=github&logoColor=white)](https://gongsoonyee.github.io/)

[![Gmail](https://img.shields.io/badge/Gmail-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:your-email@gmail.com)
```

기본적으로 마크다운 이미지 문법을 링크 문법으로 한 번 더 감싸는 구조입니다.

```markdown
[![이미지 설명](이미지 URL)](이동할 URL)
```

## Reference

- [GitHub Profile 꾸미기 - soo_vely의 개발로그](https://soo-vely-dev.tistory.com/159)
- [Shields.io](https://shields.io/)
- [Simple Icons](https://simpleicons.org/)
- [GitHub Readme Stats](https://github.com/anuraghazra/github-readme-stats)
