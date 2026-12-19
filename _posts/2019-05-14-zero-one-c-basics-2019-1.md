---
layout: post
title: "[0&1 C언어 기초 2019-1] 7주차 함수"
date: 2019-05-14 20:00:00 +0900
description: "0&1 C언어 기초 2019-1 7주차. 함수의 정의와 매개변수·반환값, 유클리드 호제법과 재귀 팩토리얼을 정리하고 함수 문제 5개를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준, C]
image: assets/images/2019-05-14-zero-one-c-basics-2019-1/zerone-logo.png
---

2019년 5월 14일

마지막 7주차는 함수입니다. 반복되는 코드를 이름 붙여 묶고, 함수가 자기 자신을 부르는 재귀까지 다룹니다.

## 함수의 모양

```c
int add(int a, int b) {   // 반환형 이름(매개변수)
    return a + b;
}

int main(void) {
    printf("%d", add(1, 2));  // 3
    return 0;
}
```

`main`보다 아래에 함수를 쓰려면 `main` 위에 `int add(int a, int b);`처럼 선언만 먼저 해 둡니다. 반환값이 없으면 반환형을 `void`로 씁니다.

## 유클리드 호제법

두 수의 최대공약수는 `gcd(a, b) = gcd(b, a % b)`를 b가 0이 될 때까지 반복해서 구합니다.

```c
int gcd(int a, int b) {
    while (b) {
        int t = a % b;
        a = b;
        b = t;
    }
    return a;
}
// 최소공배수 = a / gcd(a, b) * b
```

최소공배수를 `a * b / gcd`로 계산하면 곱에서 오버플로가 날 수 있으니 먼저 나눕니다.

## 재귀

함수가 자기 자신을 부르는 것을 재귀라고 합니다. 반드시 멈추는 조건이 있어야 합니다.

```c
int fact(int n) {
    if (n <= 1) return 1;     // 멈추는 조건 (0! = 1)
    return n * fact(n - 1);
}
```

## 문제

문제는 백준 그룹 [2019 0&1 C언어 기초](https://acmicpc.net/group/4804)에 모여 있습니다.

| 번호  | 문제                                                            |
| ----- | --------------------------------------------------------------- |
| 9316  | [Hello Judge](https://www.acmicpc.net/problem/9316)             |
| 2739  | [구구단](https://www.acmicpc.net/problem/2739)                  |
| 2609  | [최대공약수와 최소공배수](https://www.acmicpc.net/problem/2609) |
| 10872 | [팩토리얼](https://www.acmicpc.net/problem/10872)               |
| 10987 | [모음의 개수](https://www.acmicpc.net/problem/10987)            |

## 풀이 포인트

- **9316 Hello Judge**: `void` 함수 안에서 `Hello World, Judge i!`를 찍게 하고 반복문에서 부릅니다.
- **2609 최대공약수와 최소공배수**: 위 `gcd`를 그대로 씁니다.
- **10872 팩토리얼**: 0! = 1인 경우를 빠뜨리지 않습니다.
- **10987 모음의 개수**: `a e i o u`인지 검사하는 함수를 따로 만들면 읽기 쉽습니다.

7주에 걸쳐 입출력부터 함수까지, C로 문제를 풀 때 필요한 기본기를 한 바퀴 돌았습니다.
