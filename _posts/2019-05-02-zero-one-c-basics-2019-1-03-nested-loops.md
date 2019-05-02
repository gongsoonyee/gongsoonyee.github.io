---
layout: post
title: "[0&1 C언어 기초 2019-1] 3주차_반복문 조건문 심화"
date: 2019-05-02 20:00:00 +0900
description: "0&1 C언어 기초 2019-1 3주차. 최댓값과 그 위치 찾기, 이중 반복문으로 별 찍기를 할 때 줄 번호로 공백과 별 개수를 세는 방법을 정리하고 문제 7개를 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-05-14-zero-one-c-basics-2019-1/zerone-logo.png
---

2019년 5월 2일 · @gongsoonyee

3주차는 반복문과 조건문을 겹쳐 쓰는 연습입니다. 핵심은 별 찍기로, 줄 번호와 공백·별 개수 사이의 관계식을 세우는 것입니다.

## 최댓값과 위치

```c
int max = -1, idx = 0;
for (int i = 1; i <= 9; i++) {
    int a;
    scanf("%d", &a);
    if (a > max) { max = a; idx = i; }
}
```

최댓값을 갱신할 때 위치도 같이 저장하면 2562 최댓값을 한 번에 풀 수 있습니다.

## 이중 반복문으로 별 찍기

바깥 반복은 **줄**, 안쪽 반복은 그 줄에 찍을 **문자**를 담당합니다. 줄 번호 i(1부터)에 대해 공백과 별이 몇 개인지만 세면 됩니다.

| 문제 | i번째 줄 공백 | i번째 줄 별 |
|---|---|---|
| 2438 별 찍기 - 1 | 0 | i |
| 2439 별 찍기 - 2 | n - i | i |
| 2442 별 찍기 - 5 | n - i | 2i - 1 |

```c
for (int i = 1; i <= n; i++) {
    for (int j = 0; j < n - i; j++) printf(" ");
    for (int j = 0; j < 2 * i - 1; j++) printf("*");
    printf("\n");
}
```

오른쪽 끝의 공백은 찍지 않아야 출력 형식 오류가 나지 않습니다.

## 문제

문제는 백준 그룹 [2019 0&1 C언어 기초](https://acmicpc.net/group/4804)에 모여 있습니다.

| 번호 | 문제 |
|---|---|
| 2562 | [최댓값](https://www.acmicpc.net/problem/2562) |
| 10886 | [0 = not cute / 1 = cute](https://www.acmicpc.net/problem/10886) |
| 2438 | [별 찍기 - 1](https://www.acmicpc.net/problem/2438) |
| 2439 | [별 찍기 - 2](https://www.acmicpc.net/problem/2439) |
| 2442 | [별 찍기 - 5](https://www.acmicpc.net/problem/2442) |
| 10990 | [별 찍기 - 15](https://www.acmicpc.net/problem/10990) |
| 2446 | [별 찍기 - 9](https://www.acmicpc.net/problem/2446) |

## 풀이 포인트

- **10886 0 = not cute / 1 = cute**: 0과 1의 개수를 따로 세서 비교합니다.
- **10990 별 찍기 - 15**: 첫 줄은 별 하나, 그 다음 줄부터는 `공백(n-i) + * + 공백(2i-3) + *` 꼴입니다.
- **2446 별 찍기 - 9**: 2442를 위아래로 붙인 모양입니다. 위쪽은 i를 n부터 1까지, 아래쪽은 2부터 n까지 돌립니다.
