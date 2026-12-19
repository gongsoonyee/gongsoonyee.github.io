---
layout: post
title: "[0&1 알고리즘 2019-2] 6주차 이분탐색"
date: 2019-11-05 20:00:00 +0900
description: "0&1 알고리즘 2019-2 6주차. 정렬된 배열에서 범위를 반씩 줄이는 이분탐색, 답을 정해 놓고 가능한지 확인하는 매개변수 탐색을 정리하고 문제 5개를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준]
image: assets/images/2019-11-08-zero-one-algorithm-2019-2/zerone-logo.png
---

2019년 11월 5일

6주차는 이분탐색입니다. 정렬된 배열에서 값을 찾는 기본형과, 최적값 문제를 "이 값으로 가능한가?"라는 예/아니오 문제로 바꿔서 푸는 매개변수 탐색을 다룹니다.

## 기본 이분탐색

정렬된 배열에서 가운데 값과 비교해 범위를 절반씩 줄이므로 O(log N)입니다.

```cpp
sort(a.begin(), a.end());
bool found = binary_search(a.begin(), a.end(), x);
```

N개의 질문마다 선형 탐색을 하면 O(N·M)이지만, 한 번 정렬하고 이분탐색하면 O((N + M) log N)입니다. 1920 수 찾기와 10815 숫자 카드가 이 차이로 시간 초과가 갈립니다.

## 매개변수 탐색

2805 나무 자르기: "절단기 높이 H로 잘랐을 때 M미터 이상 얻을 수 있는가?"는 H가 낮을수록 참입니다. 이렇게 답이 어느 지점을 기준으로 참/거짓이 갈리면 그 경계를 이분탐색으로 찾습니다.

```cpp
long long lo = 0, hi = *max_element(h.begin(), h.end()), ans = 0;
while (lo <= hi) {
    long long mid = (lo + hi) / 2;
    long long got = 0;
    for (long long t : h) if (t > mid) got += t - mid;
    if (got >= M) { ans = mid; lo = mid + 1; }  // 가능하면 더 높여 본다
    else hi = mid - 1;
}
```

확인 함수가 O(N)이니 전체는 O(N log 최댓값)입니다. 잘린 길이의 합은 int를 넘을 수 있어 long long을 씁니다.

## 문제

문제는 백준 그룹 2019 2학기 0&1 알고리즘의 [문제집](https://acmicpc.net/group/workbook/6412)에 모여 있습니다.

| 번호  | 문제                                                |
| ----- | --------------------------------------------------- |
| 10815 | [숫자 카드](https://www.acmicpc.net/problem/10815)  |
| 1920  | [수 찾기](https://www.acmicpc.net/problem/1920)     |
| 2805  | [나무 자르기](https://www.acmicpc.net/problem/2805) |
| 2512  | [예산](https://www.acmicpc.net/problem/2512)        |
| 2343  | [기타 레슨](https://www.acmicpc.net/problem/2343)   |

## 풀이 포인트

- **2512 예산**: 상한액 X로 배정했을 때 총액이 예산 이하인지 확인하고, 가능한 X 중 최댓값을 찾습니다. 모든 요청을 줄 수 있으면 요청 최댓값이 답입니다.
- **2343 기타 레슨**: 블루레이 크기 S로 강의를 순서대로 담을 때 필요한 개수가 M 이하인지 확인합니다. 최솟값을 찾으므로 가능하면 hi를 줄이고, lo의 시작은 가장 긴 강의 길이입니다.
