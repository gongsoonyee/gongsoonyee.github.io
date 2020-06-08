---
layout: post
title: "[0&1 자료구조 2020-1] 6주차_맵, 덱, 힙"
date: 2020-06-08 20:00:00 +0900
description: "0&1 자료구조 2020-1 6주차. 키로 값을 찾는 map, 양쪽 끝을 쓰는 deque, 우선순위 큐와 힙의 삽입·삭제, 두 개의 힙으로 중앙값 구하기를 정리하고 문제 8개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C++ ]
image: assets/images/2020-06-08-zero-one-data-structure-2020-1/zerone-logo.png
---

2020년 6월 8일 · @gongsoonyee

마지막 6주차는 맵, 덱, 힙입니다. 모두 STL로 바로 쓸 수 있지만, 힙은 안에서 어떻게 동작하는지까지 정리했습니다.

## map

```cpp
map<string, string> pw;     // 키 → 값, 키 순으로 정렬
pw["site"] = "1234";
cout << pw["site"];
if (pw.count("other")) { /* 있음 */ }
```

`map`은 O(log N), `unordered_map`은 평균 O(1)에 찾습니다. 17219 비밀번호 찾기처럼 키로 값을 꺼내기만 하면 어느 쪽이든 됩니다.

## deque

앞뒤 양쪽에서 O(1)로 넣고 뺍니다. 5430 AC는 R(뒤집기)이 나올 때마다 실제로 뒤집으면 느리므로, "지금 뒤집혀 있는지" 플래그만 바꾸고 D(버리기)는 플래그에 따라 앞이나 뒤에서 뺍니다.

## 힙

힙은 부모가 자식보다 항상 작거나(Min-Heap) 큰(Max-Heap) 완전 이진 트리입니다.

- **삽입:** 맨 끝에 넣고, 부모보다 크면(Max-Heap 기준) 자리를 바꾸며 위로 올립니다.
- **삭제:** 루트를 꺼내고 맨 끝 원소를 루트로 옮긴 뒤, 더 큰 자식과 자리를 바꾸며 아래로 내립니다.

둘 다 트리 높이만큼만 움직이므로 O(log N)입니다. C++에서는 `priority_queue`가 힙입니다.

```cpp
priority_queue<int> maxh;                              // 최대 힙
priority_queue<int, vector<int>, greater<int>> minh;   // 최소 힙
```

## 두 개의 힙으로 중앙값

1655 가운데를 말해요는 수가 하나 들어올 때마다 중앙값을 말해야 합니다. 작은 절반은 최대 힙, 큰 절반은 최소 힙에 담고 두 힙의 크기를 같거나 최대 힙이 하나 더 많게 유지하면, 최대 힙의 top이 항상 중앙값입니다.

## 문제

문제는 백준 그룹 [2020 0&1 자료구조](https://acmicpc.net/group/7628)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 10866 | [덱](https://www.acmicpc.net/problem/10866) |
| 11279 | [최대 힙](https://www.acmicpc.net/problem/11279) |
| 1927 | [최소 힙](https://www.acmicpc.net/problem/1927) |
| 17219 | [비밀번호 찾기](https://www.acmicpc.net/problem/17219) |
| 5430 | [AC](https://www.acmicpc.net/problem/5430) |
| 11286 | [절댓값 힙](https://www.acmicpc.net/problem/11286) |
| 13414 | [수강신청](https://www.acmicpc.net/problem/13414) |
| 1655 | [가운데를 말해요](https://www.acmicpc.net/problem/1655) |

## 풀이 포인트

- **10866 덱**: `deque`의 연산을 명령어에 맞춰 호출합니다.
- **11279 최대 힙, 1927 최소 힙**: 0이 들어오면 top을 출력하고 pop, 비어 있으면 0을 출력합니다. 입력이 많아 빠른 입출력이 필요합니다.
- **5430 AC**: `[1,2,3]` 꼴 입력을 쉼표로 잘라 덱에 넣고, 빈 덱에서 D를 하면 error입니다. 출력할 때 플래그가 뒤집혀 있으면 뒤에서부터 찍습니다.
- **11286 절댓값 힙**: `pair(|x|, x)`를 최소 힙에 넣으면 절댓값이 같을 때 작은 수가 먼저 나옵니다.
- **13414 수강신청**: 학번마다 마지막 클릭 순서를 map에 저장한 뒤, 순서로 정렬해서 앞에서 K명을 출력합니다.
- **1655 가운데를 말해요**: 새 수를 넣은 뒤 최대 힙의 top이 최소 힙의 top보다 크면 두 top을 맞바꿉니다.

6주 동안 STL에서 시작해 스택·큐, flood fill, 그래프, 트리, 힙까지 자료구조를 한 바퀴 돌았습니다.
