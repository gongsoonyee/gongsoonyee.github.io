---
layout: post
title: "[0&1 알고리즘 2019-2] 5주차 동적계획법2"
date: 2019-11-02 20:00:00 +0900
description: "0&1 알고리즘 2019-2 5주차. 가장 긴 증가하는 부분 수열(LIS)과 변형, LCS 2차원 DP, 마지막 상태를 차원에 넣는 DP, 구간 DP를 정리하고 문제 8개를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준]
image: assets/images/2019-11-08-zero-one-algorithm-2019-2/zerone-logo.png
---

2019년 11월 2일

5주차는 동적계획법 두 번째 주입니다. dp 배열의 차원을 늘려서 "어디서 끝나는지", "두 문자열의 어디까지 봤는지", "어느 구간인지"를 상태로 담는 법을 익힙니다.

## LIS: i번째에서 끝나는 수열

dp[i] = a[i]로 끝나는 가장 긴 증가하는 부분 수열의 길이

```cpp
for (int i = 0; i < n; i++) {
    dp[i] = 1;
    for (int j = 0; j < i; j++)
        if (a[j] < a[i]) dp[i] = max(dp[i], dp[j] + 1);
}
int answer = *max_element(dp, dp + n);
```

부등호를 반대로 하면 11722 가장 긴 감소하는 부분 수열, `+1` 대신 `+a[i]`를 하면 11055 가장 큰 증가하는 부분 수열입니다.

## LCS: 두 문자열의 2차원 표

dp[i][j] = A의 앞 i글자와 B의 앞 j글자의 최장 공통 부분 수열 길이

```cpp
for (int i = 1; i <= n; i++)
    for (int j = 1; j <= m; j++)
        dp[i][j] = (A[i-1] == B[j-1]) ? dp[i-1][j-1] + 1
                                      : max(dp[i-1][j], dp[i][j-1]);
```

## 마지막 상태를 차원에 넣기

다음 칸에 무엇이 올 수 있는지가 마지막 값에 달려 있으면, 그 값을 dp의 차원으로 넣습니다.

- **2688 줄어들지 않아**: dp[n][d] = n자리이고 마지막 숫자가 d인 수의 개수. 다음 숫자는 d 이상이어야 합니다.
- **2698 인접한 비트의 개수**: dp[n][k][b] = 길이 n, 인접 비트 수 k, 마지막 비트 b인 수열 개수.

## 구간 DP

dp[i][j] = i부터 j까지 구간의 답. 짧은 구간부터 채웁니다.

- **11049 행렬 곱셈 순서**: dp[i][j] = min over k (dp[i][k] + dp[k+1][j] + r[i]·c[k]·c[j])
- **10942 팰린드롬?**: s[i] == s[j]이고 dp[i+1][j-1]이 참이면 dp[i][j]도 참

## 문제

문제는 백준 그룹 2019 2학기 0&1 알고리즘의 [문제집](https://acmicpc.net/group/workbook/6412)에 모여 있습니다.

| 번호  | 문제                                                                |
| ----- | ------------------------------------------------------------------- |
| 11053 | [가장 긴 증가하는 부분 수열](https://www.acmicpc.net/problem/11053) |
| 11722 | [가장 긴 감소하는 부분 수열](https://www.acmicpc.net/problem/11722) |
| 11055 | [가장 큰 증가하는 부분 수열](https://www.acmicpc.net/problem/11055) |
| 9251  | [LCS](https://www.acmicpc.net/problem/9251)                         |
| 2688  | [줄어들지 않아](https://www.acmicpc.net/problem/2688)               |
| 2698  | [인접한 비트의 개수](https://www.acmicpc.net/problem/2698)          |
| 11049 | [행렬 곱셈 순서](https://www.acmicpc.net/problem/11049)             |
| 10942 | [팰린드롬?](https://www.acmicpc.net/problem/10942)                  |

## 풀이 포인트

- **9251 LCS**: 위 2차원 표의 dp[n][m]이 답입니다.
- **2688 줄어들지 않아**: 64자리까지라서 long long이 필요합니다.
- **11049 행렬 곱셈 순서**: 구간 길이를 바깥 반복으로 두어야 작은 구간이 먼저 채워집니다.
- **10942 팰린드롬?**: 질문이 100만 개라 표를 미리 다 채워 두고 O(1)로 답하며, 입출력은 `scanf`/`printf`나 `ios::sync_with_stdio(false)`로 빠르게 합니다.
