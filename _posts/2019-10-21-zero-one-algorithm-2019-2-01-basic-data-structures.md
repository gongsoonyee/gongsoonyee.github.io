---
layout: post
title: "[0&1 알고리즘 2019-2] 1주차 기초자료구조"
date: 2019-10-21 20:00:00 +0900
description: "0&1 알고리즘 2019-2 1주차. sort와 비교 함수로 여러 기준 정렬하기, 스택과 큐의 동작과 STL 사용법을 정리하고 정렬·스택·큐 문제 8개를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준]
image: assets/images/2019-11-08-zero-one-algorithm-2019-2/zerone-logo.png
---

2019년 10월 21일

| 주차  | 주제           | 문제 수 |
| ----- | -------------- | ------- |
| 1주차 | 기초자료구조   | 8       |
| 2주차 | 완전탐색       | 8       |
| 3주차 | 재귀, 분할정복 | 8       |
| 4주차 | 동적계획법     | 8       |
| 5주차 | 동적계획법2    | 8       |
| 6주차 | 이분탐색       | 5       |
| 7주차 | 그리디         | 6       |

1주차는 알고리즘 문제에서 가장 자주 쓰는 도구인 정렬, 스택, 큐입니다. 직접 구현하기보다 C++ STL을 쓰는 법에 집중했습니다.

## 여러 기준으로 정렬하기

`sort`에 비교 함수를 넘기면 원하는 기준으로 정렬합니다. 비교 함수는 "a가 b보다 앞에 와야 하면 true"를 돌려줍니다.

```cpp
struct Student { string name; int kor, eng, math; };

bool cmp(const Student& a, const Student& b) {
    if (a.kor != b.kor) return a.kor > b.kor;     // 국어 내림차순
    if (a.eng != b.eng) return a.eng < b.eng;     // 영어 오름차순
    if (a.math != b.math) return a.math > b.math; // 수학 내림차순
    return a.name < b.name;                       // 이름 사전순
}

sort(v.begin(), v.end(), cmp);
```

10825 국영수, 1431 시리얼 번호, 11651 좌표 정렬하기 2가 모두 이 틀에서 기준만 바꾸면 됩니다.

## 스택과 큐

|           | 스택 (`stack`)               | 큐 (`queue`)               |
| --------- | ---------------------------- | -------------------------- |
| 순서      | 나중에 넣은 것이 먼저 (LIFO) | 먼저 넣은 것이 먼저 (FIFO) |
| 넣기      | `push(x)`                    | `push(x)`                  |
| 빼기      | `pop()`                      | `pop()`                    |
| 꺼내 보기 | `top()`                      | `front()`, `back()`        |

`pop()`은 값을 돌려주지 않으니 `top()`이나 `front()`로 먼저 읽고 뺍니다. 비어 있을 때 꺼내면 런타임 에러가 나므로 `empty()`를 먼저 확인합니다.

양쪽 끝에서 넣고 뺄 수 있는 `deque`도 있습니다. `push_front`, `push_back`, `pop_front`, `pop_back`을 모두 지원합니다.

## 문제

문제는 백준 그룹 2019 2학기 0&1 알고리즘의 [문제집](https://acmicpc.net/group/workbook/6412)에 모여 있습니다.

| 번호  | 문제                                                     |
| ----- | -------------------------------------------------------- |
| 13417 | [카드 문자열](https://www.acmicpc.net/problem/13417)     |
| 11651 | [좌표 정렬하기 2](https://www.acmicpc.net/problem/11651) |
| 1431  | [시리얼 번호](https://www.acmicpc.net/problem/1431)      |
| 10825 | [국영수](https://www.acmicpc.net/problem/10825)          |
| 10828 | [스택](https://www.acmicpc.net/problem/10828)            |
| 9012  | [괄호](https://www.acmicpc.net/problem/9012)             |
| 10845 | [큐](https://www.acmicpc.net/problem/10845)              |
| 1966  | [프린터 큐](https://www.acmicpc.net/problem/1966)        |

## 풀이 포인트

- **1431 시리얼 번호**: 길이 → 숫자 자릿수 합 → 사전순 순서로 비교합니다.
- **9012 괄호**: `(`면 push, `)`면 pop하되 비어 있으면 실패, 끝났을 때 비어 있어야 성공입니다.
- **1966 프린터 큐**: 큐에 (중요도, 처음 위치)를 넣고, 맨 앞보다 중요도가 높은 문서가 남아 있으면 뒤로 보내고 아니면 인쇄합니다. 궁금한 문서가 인쇄될 때의 순서를 출력합니다.
- **13417 카드 문자열**: `deque`에 카드를 하나씩 놓는데, 맨 앞 글자보다 작거나 같으면 앞에, 크면 뒤에 붙입니다.
