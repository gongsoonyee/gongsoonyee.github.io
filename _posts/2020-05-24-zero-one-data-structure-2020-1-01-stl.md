---
layout: post
title: "[0&1 자료구조 2020-1] 1주차 STL"
date: 2020-05-24 20:00:00 +0900
description: "0&1 자료구조 2020-1 1주차. C++ STL의 vector, string, pair와 sort·stable_sort, 비교 함수, set과 binary_search를 정리하고 정렬·문자열 문제 11개를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준, C++]
image: assets/images/2020-06-08-zero-one-data-structure-2020-1/zerone-logo.png
---

2020년 5월 24일

| 주차  | 주제       | 문제 수 |
| ----- | ---------- | ------- |
| 1주차 | STL        | 11      |
| 2주차 | 스택, 큐   | 11      |
| 3주차 | Flood fill | 8       |
| 4주차 | 그래프     | 18      |
| 5주차 | 트리       | 7       |
| 6주차 | 맵, 덱, 힙 | 8       |

1주차는 C++ STL입니다. 앞으로 스택, 큐, 그래프를 다룰 때 직접 구현하지 않고 STL 컨테이너를 쓰기 때문에, 자주 쓰는 것부터 손에 익힙니다.

## vector와 string

```cpp
vector<int> v;          // 크기가 늘어나는 배열
v.push_back(3);
v.size();               // 원소 개수

string s = "hello";
s.size();               // 5
s.substr(1, 3);         // "ell" (1번부터 3글자)
reverse(s.begin(), s.end());
```

## 정렬

```cpp
sort(v.begin(), v.end());                    // 오름차순
sort(v.begin(), v.end(), greater<int>());    // 내림차순
```

`pair`는 첫 번째 값, 두 번째 값 순서로 비교되므로 (y, x)로 넣으면 11651 좌표 정렬하기 2가 바로 풀립니다. 기준이 복잡하면 비교 함수를 넘깁니다.

```cpp
sort(v.begin(), v.end(), [](const auto& a, const auto& b) {
    if (a.size() != b.size()) return a.size() < b.size();
    return a < b;
});
```

`sort`는 값이 같은 원소의 원래 순서를 지키지 않습니다. 10814 나이순 정렬처럼 "나이가 같으면 먼저 가입한 순서"가 필요하면 `stable_sort`를 씁니다.

## set과 이분탐색

```cpp
set<string> s;          // 중복 없이 정렬된 상태로 저장
s.insert("abc");
if (s.count("abc")) { /* 있음 */ }

sort(v.begin(), v.end());
binary_search(v.begin(), v.end(), x);   // 정렬된 vector에서 O(log N)
```

1764 듣보잡은 듣도 못한 사람을 set에 넣고, 보도 못한 사람마다 set에 있는지 확인하면 됩니다.

## 문제

문제는 백준 그룹 [2020 0&1 자료구조](https://acmicpc.net/group/7628)에 모여 있습니다.

| 번호  | 문제                                                     |
| ----- | -------------------------------------------------------- |
| 2743  | [단어 길이 재기](https://www.acmicpc.net/problem/2743)   |
| 9086  | [문자열](https://www.acmicpc.net/problem/9086)           |
| 2751  | [수 정렬하기 2](https://www.acmicpc.net/problem/2751)    |
| 11931 | [수 정렬하기 4](https://www.acmicpc.net/problem/11931)   |
| 11656 | [접미사 배열](https://www.acmicpc.net/problem/11656)     |
| 11651 | [좌표 정렬하기 2](https://www.acmicpc.net/problem/11651) |
| 10814 | [나이순 정렬](https://www.acmicpc.net/problem/10814)     |
| 1431  | [시리얼 번호](https://www.acmicpc.net/problem/1431)      |
| 10825 | [국영수](https://www.acmicpc.net/problem/10825)          |
| 1764  | [듣보잡](https://www.acmicpc.net/problem/1764)           |
| 1251  | [단어 나누기](https://www.acmicpc.net/problem/1251)      |

## 풀이 포인트

- **2751 수 정렬하기 2**: N이 100만이라 `sort`(O(N log N))와 빠른 입출력(`ios::sync_with_stdio(false); cin.tie(0);`, `endl` 대신 `'\n'`)이 필요합니다.
- **11656 접미사 배열**: `s.substr(i)`를 모두 vector에 넣고 정렬합니다.
- **1431 시리얼 번호**: 길이 → 숫자 합 → 사전순으로 비교하는 함수를 씁니다.
- **1251 단어 나누기**: 자를 두 위치를 이중 반복으로 모두 정하고, 세 조각을 각각 뒤집어 이어 붙인 것 중 사전순 최솟값을 구합니다.
