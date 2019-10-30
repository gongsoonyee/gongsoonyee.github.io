---
layout: post
title: "[0&1 알고리즘 2019-2] 4주차_동적계획법"
date: 2019-10-30 20:00:00 +0900
description: "0&1 알고리즘 2019-2 4주차. 같은 부분 문제를 다시 풀지 않도록 저장하는 동적계획법, 점화식 세우기와 메모이제이션·바텀업을 정리하고 DP 입문 문제 8개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준 ]
image: assets/images/2019-11-08-zero-one-algorithm-2019-2/zerone-logo.png
---

2019년 10월 30일 · @gongsoonyee

4주차는 동적계획법(DP)입니다. 지난 주차 재귀 피보나치가 느렸던 이유는 같은 값을 계속 다시 계산했기 때문인데, 한 번 구한 값을 저장해 두면 해결됩니다.

## 점화식부터

DP는 "dp[i]가 무엇인지" 정의하고, dp[i]를 더 작은 dp 값으로 나타내는 점화식을 세우는 것이 전부입니다.

1463 1로 만들기: dp[i] = i를 1로 만드는 최소 연산 횟수

```cpp
dp[1] = 0;
for (int i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + 1;
    if (i % 2 == 0) dp[i] = min(dp[i], dp[i / 2] + 1);
    if (i % 3 == 0) dp[i] = min(dp[i], dp[i / 3] + 1);
}
```

## 바텀업과 메모이제이션

- **바텀업**: 위처럼 작은 i부터 표를 채웁니다.
- **메모이제이션**: 재귀로 쓰되, 이미 구한 값이면 저장해 둔 값을 바로 돌려줍니다.

```cpp
int memo[41];   // -1로 초기화
int fibo(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = fibo(n - 1) + fibo(n - 2);
}
```

## 이번 주차 점화식 모음

| 문제 | dp[n] 정의 | 점화식 |
|---|---|---|
| 11726 2×n 타일링 | 2×n을 채우는 방법 수 | dp[n-1] + dp[n-2] |
| 11727 2×n 타일링 2 | 같음 (2×2 타일 추가) | dp[n-1] + 2·dp[n-2] |
| 2193 이친수 | n자리 이친수 개수 | dp[n-1] + dp[n-2] |
| 1149 RGB거리 | i번 집을 색 c로 칠할 때 최소 비용 | cost[i][c] + min(나머지 두 색의 dp[i-1]) |

## 문제

문제는 백준 그룹 2019 2학기 0&1 알고리즘의 [문제집](https://acmicpc.net/group/workbook/6412)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 1003 | [피보나치 함수](https://www.acmicpc.net/problem/1003) |
| 17212 | [달나라 토끼를 위한 구매대금 지불 도우미](https://www.acmicpc.net/problem/17212) ([HEPC 2019 Rookie League C번](/hepc-2019-rookie-league/)) |
| 1463 | [1로 만들기](https://www.acmicpc.net/problem/1463) |
| 11726 | [2×n 타일링](https://www.acmicpc.net/problem/11726) |
| 11727 | [2×n 타일링 2](https://www.acmicpc.net/problem/11727) |
| 2193 | [이친수](https://www.acmicpc.net/problem/2193) |
| 1149 | [RGB거리](https://www.acmicpc.net/problem/1149) |
| 2156 | [포도주 시식](https://www.acmicpc.net/problem/2156) |

## 풀이 포인트

- **1003 피보나치 함수**: fibo(n)이 0과 1을 몇 번 호출하는지도 피보나치처럼 더해집니다. zero[n] = zero[n-1] + zero[n-2], one도 같습니다.
- **17212 달나라 토끼를 위한 구매대금 지불 도우미**: 동전 1, 2, 5, 7원으로 N원을 만드는 최소 개수. dp[i] = min(dp[i - coin]) + 1입니다.
- **11726, 11727**: 매 단계 10007로 나눈 나머지를 저장합니다.
- **2193 이친수**: N이 90까지라 int를 넘으므로 long long을 씁니다.
- **2156 포도주 시식**: 연속 세 잔을 못 마시므로 dp[i] = max(dp[i-1], dp[i-2] + w[i], dp[i-3] + w[i-1] + w[i])입니다.
