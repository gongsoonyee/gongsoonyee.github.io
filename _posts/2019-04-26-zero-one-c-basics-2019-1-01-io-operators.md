---
layout: post
title: "[0&1 C언어 기초 2019-1] 1주차_입출력과 연산자"
date: 2019-04-26 20:00:00 +0900
description: "0&1 C언어 기초 2019-1 1주차. printf와 scanf, 서식 지정자와 이스케이프 시퀀스, 정수 나눗셈과 실수 나눗셈을 정리하고 입출력·사칙연산 문제 7개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-05-14-zero-one-c-basics-2019-1/zerone-logo.png
---

2019년 4월 26일 · @gongsoonyee

| 주차 | 주제 | 문제 수 |
|---|---|---|
| 1주차 | 입출력과 연산자 | 7 |
| 2주차 | 조건문과 반복문 | 6 |
| 3주차 | 반복문 조건문 심화 | 7 |
| 4주차 | 배열 | 6 |
| 5주차 | 문자열 | 7 |
| 6주차 | 이중배열 | 4 |
| 7주차 | 함수 | 5 |

1주차는 C 프로그램의 뼈대와 입출력, 그리고 사칙연산입니다. 앞으로 모든 문제의 입력과 출력이 여기서 시작합니다.

## 프로그램의 뼈대

```c
#include <stdio.h>

int main(void) {
    printf("Hello World!\n");
    return 0;
}
```

`#include <stdio.h>`가 있어야 `printf`, `scanf`를 쓸 수 있고, 프로그램은 `main` 함수에서 시작합니다.

## printf와 서식 지정자

| 서식 | 자료형 | 예 |
|---|---|---|
| `%d` | int | `printf("%d", 3);` |
| `%lld` | long long | 큰 정수 |
| `%f`, `%lf` | double | `printf("%.2f", x);` 소수점 둘째 자리까지 |
| `%c` | char | 문자 하나 |
| `%s` | char 배열 | 문자열 |

## 이스케이프 시퀀스

따옴표와 역슬래시는 문자열 안에서 특별한 뜻을 가지므로 그대로 찍으려면 앞에 `\`를 붙입니다.

| 쓰는 법 | 출력 |
|---|---|
| `\n` | 줄바꿈 |
| `\\` | `\` |
| `\"` | `"` |
| `\'` | `'` |

10171 고양이처럼 그림을 찍는 문제는 이 표만 알면 됩니다.

## scanf

```c
int a, b;
scanf("%d %d", &a, &b);   // 변수 앞에 & (주소)
```

`scanf`에는 값을 넣을 **주소**를 넘겨야 해서 `&`를 붙입니다. 빠뜨리면 컴파일은 되지만 실행 중에 죽습니다.

## 사칙연산과 나눗셈

정수끼리 나누면 몫만 남습니다. `7 / 2`는 3이고, 나머지는 `%`로 구합니다.

```c
printf("%d\n", 7 / 2);   // 3
printf("%d\n", 7 % 2);   // 1
printf("%.9f\n", 7.0 / 2); // 3.500000000
```

실수 결과가 필요하면 한쪽을 `double`로 바꿔서 나눕니다.

## 문제

문제는 백준 그룹 [2019 0&1 C언어 기초](https://acmicpc.net/group/4804)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 2557 | [Hello World](https://www.acmicpc.net/problem/2557) |
| 10718 | [We love kriii](https://www.acmicpc.net/problem/10718) |
| 10171 | [고양이](https://www.acmicpc.net/problem/10171) |
| 1000 | [A+B](https://www.acmicpc.net/problem/1000) |
| 1001 | [A-B](https://www.acmicpc.net/problem/1001) |
| 10869 | [사칙연산](https://www.acmicpc.net/problem/10869) |
| 1008 | [A/B](https://www.acmicpc.net/problem/1008) |

## 풀이 포인트

- **10869 사칙연산**: `+ - * / %` 다섯 줄을 차례로 출력합니다. `/`는 몫입니다.
- **1008 A/B**: 오차 10⁻⁹까지 허용하므로 `double`로 나누고 `%.9f` 이상으로 출력합니다.
- **10171 고양이**: `\`와 `'`를 이스케이프해야 그림이 깨지지 않습니다.
