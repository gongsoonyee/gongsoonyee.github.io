---
layout: post
title: "[0&1 C언어 기초 2019-2] 1주차_입출력과 연산자"
date: 2019-09-20 20:00:00 +0900
description: "0&1 C언어 기초 2019-2 1주차. printf·scanf와 이스케이프 시퀀스, int와 long long의 범위, 연산자 우선순위를 정리하고 입출력 문제 11개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-10-08-zero-one-c-basics-2019-2/zerone-logo.png
---

2019년 9월 20일 · @gongsoonyee

| 주차 | 주제 | 문제 수 |
|---|---|---|
| 1주차 | 입출력과 연산자 | 11 |
| 2주차 | 조건문과 반복문 | 9 |
| 3주차 | 배열, 정렬 | 6 |
| 4주차 | 문자열 | 6 |
| 5주차 | 이중배열 | 5 |
| 6주차 | 함수 | 5 |
| 7주차 | 포인터 | 2 |

1주차는 입출력과 연산자입니다. 이번 학기에는 따옴표와 역슬래시가 섞인 그림 출력 문제와, int 범위를 넘는 계산 문제가 더 들어갔습니다.

## 입출력 기본

```c
#include <stdio.h>

int main(void) {
    int a, b;
    scanf("%d %d", &a, &b);
    printf("%d\n", a + b);
    return 0;
}
```

`scanf`에는 변수의 주소(`&a`)를, `printf`에는 값을 넘깁니다.

## 이스케이프 시퀀스

| 쓰는 법 | 출력 |
|---|---|
| `\n` | 줄바꿈 |
| `\\` | `\` |
| `\"` | `"` |
| `\'` | `'` |
| `%%` | `%` (printf 안에서) |

9653 스타워즈 로고처럼 그림을 찍는 문제는 원본을 붙여 넣은 뒤 `\`와 `"`만 찾아서 고치면 됩니다.

## 자료형의 범위

| 자료형 | 크기 | 대략적인 범위 | 서식 |
|---|---|---|---|
| int | 4바이트 | ±21억 (2³¹ - 1) | `%d` |
| long long | 8바이트 | ±9.2 × 10¹⁸ | `%lld` |
| double | 8바이트 | 실수 | `%lf` / `%f` |

10만 × 10만처럼 곱이 21억을 넘으면 int는 넘쳐서 엉뚱한 값이 나옵니다. 계산 **전에** long long으로 받아야 합니다.

```c
long long a, b;
scanf("%lld %lld", &a, &b);
printf("%lld\n", (a + b) * (a - b));
```

## 연산자 우선순위

`* / %`가 `+ -`보다 먼저 계산됩니다. 헷갈리면 괄호를 칩니다. `(a + b) * (a - b)`의 괄호를 빼면 전혀 다른 식이 됩니다.

## 문제

문제는 백준 그룹 [2019-2 0&1 C언어 기초](https://acmicpc.net/group/6363)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 2557 | [Hello World](https://www.acmicpc.net/problem/2557) |
| 10718 | [We love kriii](https://www.acmicpc.net/problem/10718) |
| 10171 | [고양이](https://www.acmicpc.net/problem/10171) |
| 1000 | [A+B](https://www.acmicpc.net/problem/1000) |
| 1001 | [A-B](https://www.acmicpc.net/problem/1001) |
| 10869 | [사칙연산](https://www.acmicpc.net/problem/10869) |
| 1008 | [A/B](https://www.acmicpc.net/problem/1008) |
| 15964 | [이상한 기호](https://www.acmicpc.net/problem/15964) |
| 9653 | [스타워즈 로고](https://www.acmicpc.net/problem/9653) |
| 5337 | [웰컴](https://www.acmicpc.net/problem/5337) |
| 9654 | [나부 함대 데이터](https://www.acmicpc.net/problem/9654) |

## 풀이 포인트

- **15964 이상한 기호**: A@B = (A+B)×(A-B)입니다. 입력이 10만까지라서 결과가 int를 넘으므로 long long을 씁니다.
- **9653 스타워즈 로고, 10171 고양이**: 출력할 그림의 `\`, `"`, `'`를 이스케이프합니다.
- **9654 나부 함대 데이터**: 표 모양 그대로 줄마다 `printf`를 씁니다. 공백 개수를 정확히 맞춥니다.
- **1008 A/B**: 실수 나눗셈 후 `%.9f`로 출력합니다.
