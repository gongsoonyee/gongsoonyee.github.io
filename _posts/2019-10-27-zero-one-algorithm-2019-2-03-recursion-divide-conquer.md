---
layout: post
title: "[0&1 알고리즘 2019-2] 3주차 재귀, 분할정복"
date: 2019-10-27 20:00:00 +0900
description: "0&1 알고리즘 2019-2 3주차. 재귀 함수의 기저 조건, 거듭제곱을 반으로 나누는 분할정복과 모듈러 연산, 색종이·쿼드트리처럼 영역을 4등분하는 재귀를 정리하고 문제 8개를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준]
image: assets/images/2019-11-08-zero-one-algorithm-2019-2/zerone-logo.png
---

2019년 10월 27일

3주차는 재귀와 분할정복입니다. 큰 문제를 같은 모양의 작은 문제로 나누고, 더 나눌 수 없을 때(기저 조건) 바로 답하는 구조를 연습합니다.

## 재귀의 두 부분

```cpp
int fact(int n) {
    if (n <= 1) return 1;       // 기저 조건
    return n * fact(n - 1);     // 더 작은 문제로
}
```

기저 조건이 없거나 문제가 작아지지 않으면 끝없이 호출하다 스택이 넘칩니다.

## 거듭제곱 분할정복

1629 곱셈은 A^B mod C를 구하는데 B가 21억까지라 B번 곱하면 시간이 모자랍니다. 지수를 반으로 나누면 O(log B)가 됩니다.

```cpp
long long power(long long a, long long b, long long c) {
    if (b == 0) return 1 % c;
    long long half = power(a, b / 2, c);
    long long r = half * half % c;
    if (b % 2) r = r * (a % c) % c;   // 홀수면 a를 한 번 더
    return r;
}
```

곱할 때마다 `% c`를 해서 long long 범위를 넘지 않게 합니다.

## 영역 나누기

2630 색종이 만들기, 1992 쿼드트리, 1780 종이의 개수는 같은 틀입니다.

```cpp
void solve(int y, int x, int n) {
    if (allSame(y, x, n)) { count[g[y][x]]++; return; }  // 기저 조건
    int h = n / 2;
    solve(y, x, h);     solve(y, x + h, h);
    solve(y + h, x, h); solve(y + h, x + h, h);
}
```

1780은 9등분(`n / 3`씩), 1992는 나누기 전에 `(`를, 끝나면 `)`를 출력하는 점만 다릅니다.

## 문제

문제는 백준 그룹 2019 2학기 0&1 알고리즘의 [문제집](https://acmicpc.net/group/workbook/6412)에 모여 있습니다.

| 번호  | 문제                                                        |
| ----- | ----------------------------------------------------------- |
| 10872 | [팩토리얼](https://www.acmicpc.net/problem/10872)           |
| 10870 | [피보나치 수 5](https://www.acmicpc.net/problem/10870)      |
| 17478 | [재귀함수가 뭔가요?](https://www.acmicpc.net/problem/17478) |
| 1769  | [3의 배수](https://www.acmicpc.net/problem/1769)            |
| 1629  | [곱셈](https://www.acmicpc.net/problem/1629)                |
| 2630  | [색종이 만들기](https://www.acmicpc.net/problem/2630)       |
| 1780  | [종이의 개수](https://www.acmicpc.net/problem/1780)         |
| 1992  | [쿼드트리](https://www.acmicpc.net/problem/1992)            |

## 풀이 포인트

- **17478 재귀함수가 뭔가요?**: 깊이를 매개변수로 넘기고, 줄마다 앞에 `____`를 깊이만큼 붙입니다.
- **1769 3의 배수**: 수가 최대 100만 자리라서 문자열로 받습니다. 자릿수 합을 한 자리가 될 때까지 반복하며 횟수를 셉니다.
- **1629 곱셈**: 위 `power`를 그대로 씁니다. `1 % c`는 C = 1인 경우를 위한 것입니다.
