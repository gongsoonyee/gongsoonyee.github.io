---
layout: post
title: "[0&1 여름방학 C언어 기초문제풀이반] 2일차 C++ STL과 Vector"
date: 2019-08-29 20:00:00 +0900
description: "0&1 여름방학 코딩캠프 C언어 기초문제풀이반 2일차. C++ 헤더별 함수, string과 cin·cout, vector와 pair의 선언·삽입·정렬을 정리하고 Vector + Pair 문제를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, 백준, C++]
image: assets/images/2019-10-08-zero-one-c-basics-2019-2/zerone-logo.png
---

2019년 8월 29일

| 일차  | 주제                   | 문제 수 |
| ----- | ---------------------- | ------- |
| 1일차 | C언어 기초, C++ STL    | 3       |
| 2일차 | C++ STL, Vector와 Pair | 1       |

2일차는 C++입니다. C 문법은 그대로 두고, 문제 풀 때 손이 덜 가게 해 주는 라이브러리를 익히는 것이 목표입니다.

## C++을 쓰는 이유

C++은 C의 확장판이라 C 코드를 `.c` 대신 `.cpp`로 저장해도 문제없이 돌아갑니다. 굳이 바꾸는 이유는 라이브러리입니다. 정렬, 문자열, 가변 길이 배열을 직접 구현하지 않아도 됩니다.

## C에서 넘어온 헤더

C 헤더는 이름 앞에 `c`를 붙이고 `.h`를 뺀 형태로 그대로 쓸 수 있습니다.

```cpp
#include <cstdio>   // printf, scanf  (= stdio.h)
#include <cstring>  // strlen, strcmp, strcpy, strcat  (= string.h)
#include <cstdlib>  // abs, atoi
#include <cmath>    // sqrt, pow
```

`strcmp(a, b)`는 사전순으로 a가 앞이면 음수, b가 앞이면 양수, 같으면 0을 돌려줍니다. 그래서 같은지 확인할 때는 `if (strcmp(a, b) == 0)`으로 씁니다.

## algorithm

```cpp
#include <algorithm>
using namespace std;

sort(arr, arr + n);   // 앞에서 n개를 오름차순 정렬
min(a, b);            // 작은 값
max(a, b);            // 큰 값
```

`using namespace std;`를 쓰지 않으면 `std::sort`, `std::min`처럼 함수 앞에 `std::`를 붙여야 합니다.

## string과 iostream

C의 `char` 배열 대신 길이를 알아서 관리해 주는 `string`을 쓸 수 있습니다.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s;
    cin >> s;                       // 입력
    cout << s << endl;              // 출력 후 줄바꿈

    s.size();                       // 길이
    s.substr(2);                    // 인덱스 2부터 끝까지
    s.substr(2, 3);                 // 인덱스 2부터 3글자
    s.find("abc");                  // "abc"가 처음 나오는 위치, 없으면 string::npos
    printf("%s\n", s.c_str());      // printf로 찍을 때는 c_str()
    s.clear();                      // 비우기
    return 0;
}
```

`substr`의 두 번째 인자는 끝 인덱스가 아니라 **길이**라는 점을 자주 헷갈립니다. 또 `string`끼리는 `==`, `<`로 바로 비교할 수 있습니다.

## vector

`vector`는 크기가 늘어나는 배열입니다. 배열처럼 `v[i]`로 접근합니다.

```cpp
#include <vector>
#include <algorithm>
using namespace std;

vector<int> v;               // 선언: vector<자료형> 이름;
v.push_back(3);              // 맨 뒤에 추가
v.push_back(1);
v.push_back(2);
v.pop_back();                // 맨 뒤 원소 삭제 (인자 없음)

sort(v.begin(), v.end());    // 정렬은 begin ~ end

for (int i = 0; i < v.size(); i++)
    printf("%d ", v[i]);     // 1 3
```

입력 개수를 미리 모르거나, 배열을 넉넉하게 잡기 애매할 때 특히 편합니다.

## pair

`pair`는 두 값을 하나로 묶습니다.

```cpp
#include <utility>   // <vector>나 <algorithm>을 넣으면 보통 같이 들어온다

pair<int, int> p;
p.first = 1;         // 첫 번째 값
p.second = 2;        // 두 번째 값
p = make_pair(3, 4);
```

`vector<pair<int, int>>`처럼 vector 안에 넣어 쓰는 경우가 많습니다. pair를 정렬하면 `first`를 먼저 비교하고, 같으면 `second`를 비교합니다.

```cpp
vector<pair<int, int>> v;
v.push_back(make_pair(2, 1));
v.push_back(make_pair(1, 5));
v.push_back(make_pair(1, 3));
sort(v.begin(), v.end());    // (1,3) (1,5) (2,1)
```

예를 들어 "점수 순으로, 같으면 번호 순으로" 같은 정렬은 `(점수, 번호)` pair로 만들어 `sort` 한 줄이면 끝납니다.

## 문제

문제는 백준 그룹 [0&1 여름방학 C언어 기초문제풀이반](https://acmicpc.net/group/6080)에 있습니다.

| 번호  | 문제          |
| ----- | ------------- |
| 16813 | Vector + Pair |

## 풀이 포인트

- 입력을 `pair`로 묶어 `vector`에 `push_back`하고, `sort(v.begin(), v.end())`로 정렬하는 흐름을 그대로 연습하는 문제입니다.
- 정렬 기준이 `first` 우선이라는 점을 이용해, 먼저 비교해야 하는 값을 `first`에 넣습니다.

이틀 동안 C 기초를 복습하고 C++ STL까지 넘어가서, 2학기 알고리즘 스터디를 위한 준비를 마쳤습니다.
