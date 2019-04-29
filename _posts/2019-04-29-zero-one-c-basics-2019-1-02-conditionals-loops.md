---
layout: post
title: "[0&1 C언어 기초 2019-1] 2주차_조건문과 반복문"
date: 2019-04-29 20:00:00 +0900
description: "0&1 C언어 기초 2019-1 2주차. if·else if 조건문과 for·while 반복문, 반복문 안에서 조건으로 거르는 패턴을 정리하고 문제 6개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-05-14-zero-one-c-basics-2019-1/zerone-logo.png
---

2019년 4월 29일 · @gongsoonyee

2주차는 조건문과 반복문입니다. 프로그램이 상황에 따라 다르게 움직이고, 같은 일을 여러 번 하게 만드는 두 도구입니다.

## 조건문

```c
if (score >= 90) printf("A");
else if (score >= 80) printf("B");
else printf("F");
```

위에서부터 차례로 검사해서 처음 참인 곳 하나만 실행합니다. 그래서 9498 시험 성적처럼 구간을 나눌 때는 큰 값부터 검사하면 조건을 `score >= 80 && score < 90`처럼 두 번 쓰지 않아도 됩니다.

비교 연산자는 `== != < > <= >=`, 논리 연산자는 `&&`(그리고), `||`(또는), `!`(아님)입니다. `=`는 대입이고 `==`가 비교라는 점을 자주 헷갈립니다.

## 반복문

```c
for (int i = 1; i <= n; i++) {   // 초기식; 조건식; 증감식
    printf("%d\n", i);
}

int i = n;
while (i >= 1) {
    printf("%d\n", i);
    i--;
}
```

횟수가 정해져 있으면 `for`, 조건이 만족되는 동안 돌리면 `while`이 읽기 편합니다.

## 반복문 + 조건문

입력을 하나씩 읽으면서 조건에 맞는 것만 처리하는 패턴이 가장 많이 나옵니다.

```c
for (int i = 0; i < n; i++) {
    int a;
    scanf("%d", &a);
    if (a < x) printf("%d ", a);
}
```

## 문제

문제는 백준 그룹 [2019 0&1 C언어 기초](https://acmicpc.net/group/4804)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 9498 | [시험 성적](https://www.acmicpc.net/problem/9498) |
| 2480 | [주사위 세개](https://www.acmicpc.net/problem/2480) |
| 2741 | [N 찍기](https://www.acmicpc.net/problem/2741) |
| 2742 | [기찍 N](https://www.acmicpc.net/problem/2742) |
| 10871 | [X보다 작은 수](https://www.acmicpc.net/problem/10871) |
| 2576 | [홀수](https://www.acmicpc.net/problem/2576) |

## 풀이 포인트

- **2480 주사위 세개**: 세 눈이 모두 같은 경우, 두 개만 같은 경우, 모두 다른 경우를 나눕니다. 두 개만 같은 경우는 어느 둘이 같은지 세 가지를 확인합니다.
- **2742 기찍 N**: `for (i = n; i >= 1; i--)`로 거꾸로 셉니다.
- **2576 홀수**: 홀수의 합과 최솟값을 같이 구하고, 홀수가 하나도 없으면 -1을 출력합니다. 최솟값의 초깃값은 입력보다 큰 수(예: 101)로 둡니다.
