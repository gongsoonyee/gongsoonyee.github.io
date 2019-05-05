---
layout: post
title: "[0&1 C언어 기초 2019-1] 4주차_배열"
date: 2019-05-05 20:00:00 +0900
description: "0&1 C언어 기초 2019-1 4주차. 배열 선언과 0부터 시작하는 인덱스, 값을 인덱스로 쓰는 개수 세기 배열을 정리하고 문제 6개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-05-14-zero-one-c-basics-2019-1/zerone-logo.png
---

2019년 5월 5일 · @gongsoonyee

4주차는 배열입니다. 같은 자료형의 값 여러 개를 한 이름으로 묶어 두고 번호로 꺼내 씁니다.

## 선언과 인덱스

```c
int a[5] = {10, 20, 30, 40, 50};
printf("%d", a[0]);   // 10
printf("%d", a[4]);   // 50, a[5]는 범위 밖
```

크기가 5면 인덱스는 0부터 4까지입니다. 범위 밖을 읽어도 컴파일러가 막아 주지 않으니 반복문 조건을 `i < 5`로 맞춥니다.

## 값을 인덱스로 쓰기

값의 범위가 작으면 그 값 자체를 인덱스로 쓰는 배열이 편합니다.

```c
int seen[31] = {0};       // 0으로 초기화
for (int i = 0; i < 28; i++) {
    int x;
    scanf("%d", &x);
    seen[x] = 1;          // x번 학생 제출
}
for (int i = 1; i <= 30; i++)
    if (!seen[i]) printf("%d\n", i);
```

5597 과제 안 내신 분, 1453 피시방 알바, 3052 나머지가 모두 이 패턴입니다.

## 문제

문제는 백준 그룹 [2019 0&1 C언어 기초](https://acmicpc.net/group/4804)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 10039 | [평균 점수](https://www.acmicpc.net/problem/10039) |
| 10807 | [개수 세기](https://www.acmicpc.net/problem/10807) |
| 5597 | [과제 안 내신 분..?](https://www.acmicpc.net/problem/5597) |
| 1453 | [피시방 알바](https://www.acmicpc.net/problem/1453) |
| 3052 | [나머지](https://www.acmicpc.net/problem/3052) |
| 2920 | [음계](https://www.acmicpc.net/problem/2920) |

## 풀이 포인트

- **10039 평균 점수**: 40점 미만은 40점으로 바꾼 뒤 다섯 명의 평균을 냅니다.
- **1453 피시방 알바**: `seat[x]`가 이미 1이면 거절 수를 하나 늘립니다.
- **3052 나머지**: 42로 나눈 나머지 `seen[x % 42]`를 표시하고, 1인 칸의 개수를 셉니다.
- **2920 음계**: 앞뒤 원소를 비교해서 계속 1씩 오르면 ascending, 계속 내려가면 descending, 아니면 mixed입니다.
