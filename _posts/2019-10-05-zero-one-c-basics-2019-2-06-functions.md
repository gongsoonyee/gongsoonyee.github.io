---
layout: post
title: "[0&1 C언어 기초 2019-2] 6주차 함수"
date: 2019-10-05 20:00:00 +0900
description: "0&1 C언어 기초 2019-2 6주차. 앞에서 푼 문제를 함수로 다시 나누어 보고, 매개변수 전달 방식과 재귀 피보나치, 최대공약수 함수를 정리했습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준, C]
image: assets/images/2019-10-08-zero-one-c-basics-2019-2/zerone-logo.png
---

2019년 10월 5일

6주차는 함수입니다. 문제집에 이미 푼 A+B, 더하기 사이클이 다시 들어 있는데, 같은 문제를 함수로 나눠서 다시 짜 보는 것이 목적입니다.

## 함수로 나누기

1110 더하기 사이클에서 "다음 수 만들기"를 함수로 떼어 내면 `main`은 반복만 남습니다.

```c
int next(int n) {
    return (n % 10) * 10 + (n / 10 + n % 10) % 10;
}

int main(void) {
    int n, cur, cnt = 0;
    scanf("%d", &n);
    cur = n;
    do {
        cur = next(cur);
        cnt++;
    } while (cur != n);
    printf("%d", cnt);
    return 0;
}
```

## 값에 의한 전달

C의 함수는 인자의 **값을 복사해서** 받습니다. 함수 안에서 매개변수를 바꿔도 부른 쪽의 변수는 그대로입니다.

```c
void inc(int x) { x++; }

int a = 1;
inc(a);
printf("%d", a);   // 여전히 1
```

부른 쪽의 변수를 바꾸려면 주소를 넘겨야 하는데, 이것이 다음 주차 포인터의 주제입니다.

## 재귀 피보나치

```c
int fibo(int n) {
    if (n <= 1) return n;          // fibo(0) = 0, fibo(1) = 1
    return fibo(n - 1) + fibo(n - 2);
}
```

정의를 그대로 옮긴 코드지만 같은 값을 여러 번 다시 계산해서 호출 횟수가 지수적으로 늘어납니다. 10870 피보나치 수 5는 n ≤ 20이라 괜찮지만, n이 커지면 배열에 값을 저장해 두어야 합니다.

## 문제

문제는 백준 그룹 [2019-2 0&1 C언어 기초](https://acmicpc.net/group/6363)에 모여 있습니다.

| 번호  | 문제                                                            |
| ----- | --------------------------------------------------------------- |
| 1000  | [A+B](https://www.acmicpc.net/problem/1000)                     |
| 10952 | [A+B - 5](https://www.acmicpc.net/problem/10952)                |
| 1110  | [더하기 사이클](https://www.acmicpc.net/problem/1110)           |
| 10870 | [피보나치 수 5](https://www.acmicpc.net/problem/10870)          |
| 2609  | [최대공약수와 최소공배수](https://www.acmicpc.net/problem/2609) |

## 풀이 포인트

- **10952 A+B - 5**: 두 수를 더하는 함수를 따로 만들고 `main`은 입력 반복만 맡깁니다.
- **2609 최대공약수와 최소공배수**: `gcd(a, b)`를 유클리드 호제법으로 만들고, 최소공배수는 `a / gcd(a, b) * b`로 구합니다.
