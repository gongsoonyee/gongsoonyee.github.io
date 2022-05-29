---
layout: post
title: "[boj] 백준허브(BaekjoonHub)로 GitHub 자동 연동하기"
date: 2022-05-29 12:00:00 +0900
description: "백준에서 맞힌 코드를 GitHub 리포지토리에 자동으로 올려 주는 크롬 확장 프로그램 백준허브의 설치와 GitHub 인증, 리포지토리 연결, 플랫폼·언어별 정리 옵션, 제출 후 자동 커밋 동작을 정리했습니다."
categories: [ Development ]
tags: [ 백준, 알고리즘, GitHub ]
image: assets/images/baekjoon/baekjoon-logo.png
---

2022년 5월 29일 · @gongsoonyee

![백준 로고]({{ '/assets/images/baekjoon/baekjoon-logo.png' | relative_url }})

요즘 알고리즘 스터디를 하면서 백준 문제를 풀 일이 부쩍 많아졌습니다. 기왕 푸는 거 매일매일 기록용으로 남겨두면 좋겠다는 생각이 들었는데, 매번 코드를 따로 정리해서 GitHub에 올리는 건 생각보다 번거롭더라고요.

그래서 맞힌 코드를 자동으로 GitHub 리포지토리에 업로드해 주는 크롬 확장 프로그램, 백준허브(BaekjoonHub)를 연동해 보았습니다. 설정 방법도 간단해서 정리해 둡니다.

## 1. 백준허브 설치 및 GitHub 인증

1. 크롬 웹 스토어에서 [백준허브(BaekjoonHub)](https://chromewebstore.google.com/detail/%EB%B0%B1%EC%A4%80%ED%97%88%EB%B8%8Cbaekjoonhub/ccammcjdkpgjmcpijpahlehmapgmphmk?hl=ko) 확장 프로그램을 설치합니다.
2. 설치가 완료되면 브라우저의 확장 프로그램 목록에서 **백준허브**를 선택해 실행합니다.
3. **Authenticate** 버튼을 눌러 GitHub 계정 인증을 진행합니다.

## 2. 리포지토리 연결 설정

인증 후 소스코드를 저장할 리포지토리 연결 방식을 선택합니다.

- **새로운 리포지토리 생성 (`Create a new Private Repository`)**
  - 알고리즘 문제 소스코드를 GitHub에 처음 업로드하는 경우 선택합니다.
  - 입력한 이름으로 자신의 GitHub 계정에 새로운 Private 리포지토리가 생성됩니다.
- **기존 리포지토리와 연결 (`Link an Existing Repository`)**
  - 기존에 백준허브를 사용하던 경우 선택합니다.
  - 사용하던 리포지토리 이름을 `github.com/{username}/{repository}` 형식으로 입력합니다.

## 3. 정리 옵션 설정 (Organizing Option)

리포지토리 내부의 폴더 구조를 **플랫폼 기준** 또는 **언어 기준**으로 선택할 수 있습니다.

| 옵션 | 설명 | 저장 경로 예시 |
|---|---|---|
| **Organize by Platform** | 플랫폼(백준, 프로그래머스 등)별로 분류 | `백준/Gold/문제/문제.py` |
| **Organize by Language** | 작성 언어(Python, C++, Java 등)별로 분류 | `Python/Gold/문제/문제.py` |

## 4. 자동 커밋 동작 확인

설정을 마친 뒤 문제를 제출하면 채점 결과에 따라 아래와 같이 동작합니다.

- **오답인 경우:** 소스코드를 커밋하지 않으며, 별도의 아이콘도 표시되지 않습니다.
- **정답인 경우:** 채점 결과 옆에 작은 로딩 아이콘이 표시되고, GitHub 업로드에 성공하면 초록색 체크 아이콘(`✓`)으로 변경됩니다.

이제 문제만 잘 풀면 풀이 기록도 자동으로 쌓이고 잔디도 꾸준히 심을 수 있게 되었습니다. 스터디를 핑계 삼아 매일매일 조금씩 채워나가 보려고 합니다.
