---
layout: post
title: "[0&1 C언어 기초 2019-2] 2주차_조건문과 반복문"
date: 2019-09-23 20:00:00 +0900
description: "0&1 C언어 기초 2019-2 2주차. 조건문과 논리 연산자로 윤년 판별, 입력 끝까지 읽는 반복문, 자릿수를 나누는 / 10과 % 10을 정리하고 문제 9개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-10-08-zero-one-c-basics-2019-2/zerone-logo.png
---

2019년 9월 23일 · @gongsoonyee

2주차는 조건문과 반복문입니다. 조건을 논리 연산자로 묶는 법과, 언제 끝날지 모르는 입력을 반복문으로 받는 법을 익힙니다.

## 조건을 묶기

2753 윤년은 "4의 배수이면서 100의 배수가 아니거나, 400의 배수"입니다. 말 그대로 옮기면 됩니다.

```c
if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) printf("1");
else printf("0");
```

`&&`가 `||`보다 먼저 계산되지만, 괄호를 쳐 두면 읽는 사람이 헷갈리지 않습니다.

## 끝 조건이 있는 반복

10952 A+B - 5는 `0 0`이 들어오면 멈춥니다. 몇 번 돌지 모를 때는 `while`에 무한 반복을 걸고 안에서 빠져나옵니다.

```c
while (1) {
    int a, b;
    scanf("%d %d", &a, &b);
    if (a == 0 && b == 0) break;
    printf("%d\n", a + b);
}
```

## 자릿수 다루기

`n / 10`은 일의 자리를 떼어 낸 수, `n % 10`은 일의 자리입니다. 1110 더하기 사이클은 이 두 연산으로 새 수를 만듭니다.

```c
int next = (n % 10) * 10 + (n / 10 + n % 10) % 10;
```

## 문제

문제는 백준 그룹 [2019-2 0&1 C언어 기초](https://acmicpc.net/group/6363)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 1330 | [두 수 비교하기](https://www.acmicpc.net/problem/1330) |
| 2753 | [윤년](https://www.acmicpc.net/problem/2753) |
| 10952 | [A+B - 5](https://www.acmicpc.net/problem/10952) |
| 2739 | [구구단](https://www.acmicpc.net/problem/2739) |
| 10871 | [X보다 작은 수](https://www.acmicpc.net/problem/10871) |
| 2438 | [별 찍기 - 1](https://www.acmicpc.net/problem/2438) |
| 1110 | [더하기 사이클](https://www.acmicpc.net/problem/1110) |
| 8974 | [희주의 수학시험](https://www.acmicpc.net/problem/8974) |
| 9625 | [BABBA](https://www.acmicpc.net/problem/9625) |

## 풀이 포인트

- **1110 더하기 사이클**: 위의 식을 원래 수로 돌아올 때까지 반복하고 횟수를 셉니다. 처음 수가 0인 경우도 사이클 길이가 1입니다.
- **8974 희주의 수학시험**: 1, 2, 2, 3, 3, 3, …인 수열을 배열에 1000개까지 만든 뒤 A번째부터 B번째까지 더합니다.
- **9625 BABBA**: 버튼을 누를 때마다 A는 B가 되고 B는 BA가 됩니다. 새 A 개수 = 이전 B 개수, 새 B 개수 = 이전 A + B 개수로 K번 반복합니다.
