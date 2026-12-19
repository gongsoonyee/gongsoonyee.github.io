---
cover: "[알고리즘 설계와 분석] 알고리즘"
layout: post
title: "[알고리즘 설계와 분석] 6차 분기한정법"
date: 2020-10-15 12:00:00 +0900
description: "알고리즘 설계와 분석 6차. 노드마다 한계값을 계산해 가지치기하는 분기한정법, 0/1 배낭 문제를 깊이우선·너비우선·최고우선 탐색으로 풀 때의 차이, 외판원 문제의 동적 계획법 풀이와 Θ(n²2ⁿ) 분석을 정리했습니다."
categories: [Study]
tags: [대학교, 알고리즘, C++]
math: true
---

2020년 10월 15일

6차는 **분기한정법(Branch-and-Bound)**입니다. 되추적처럼 상태공간트리를 쓰지만 두 가지가 다릅니다. 트리를 순회하는 방식에 제한이 없고, **최적화 문제에만** 씁니다. 핵심은 각 노드에서 계산하는 **한계값(bound)**입니다.

## 1. 한계값

한계값은 그 노드 아래로 확장했을 때 얻을 수 있는 해의 값이 어디까지인지를 나타냅니다. 이 값이 지금까지 찾은 최선해보다 좋지 않으면, 그 아래를 더 볼 필요가 없으므로 비유망입니다.

## 2. 0/1 배낭 문제

아이템을 무게당 이익 $$p_i/w_i$$가 큰 순서로 정렬합니다. 노드의 profit과 weight는 지금까지 넣은 아이템의 이익·무게 합입니다.

한계값은 "남은 공간을 무게당 이익이 큰 순서로 채우되, 마지막 아이템은 쪼개서라도 넣는다"고 보고 계산합니다. 넣으면 무게 한도 W를 넘게 되는 첫 아이템을 k라 하면

$$totweight=weight+\sum_{j=i+1}^{k-1}w_j,\qquad bound=profit+\sum_{j=i+1}^{k-1}p_j+(W-totweight)\frac{p_k}{w_k}$$

지금까지 최선해의 이익을 maxprofit이라 할 때 $$bound\le maxprofit$$이면 비유망입니다.

**예제** (n = 4, W = 16)

| i   | 이익 | 무게 | 무게당 이익 |
| --- | ---- | ---- | ----------- |
| 1   | 40   | 2    | 20          |
| 2   | 30   | 5    | 6           |
| 3   | 50   | 10   | 5           |
| 4   | 10   | 5    | 2           |

루트의 한계값은 115이고, 최적해는 아이템 1과 3을 넣은 이익 90(무게 12)입니다.

### 탐색 방법에 따른 차이

**깊이우선탐색**: 13개 노드를 방문합니다. Horowitz와 Sahni(1978)는 몬테카를로 기법으로 이 방식이 동적 계획법보다 낫다는 것을 보였고, 시간복잡도는 $$\Theta(2^{n/2})$$로 $$\Theta(2^n)$$보다 좋습니다.

**너비우선탐색 + 분기한정**: 큐를 씁니다. 이 예제에서는 오히려 17개 노드로 늘어납니다.

```cpp
void breadth_first_branch_and_bound(state_space_tree T, number& best) {
  queue_of_node Q; initialize(Q);
  v = root of T; enqueue(Q, v); best = value(v);
  while (!empty(Q)) {
    dequeue(Q, v);
    for (each child u of v) {
      if (value(u) is better than best) best = value(u);
      if (bound(u) is better than best) enqueue(Q, u);
    }
  }
}
```

**최고우선탐색(Best-First) + 분기한정**: 깊이우선과 너비우선은 한계값을 가지치기에만 쓰고 **어느 노드를 먼저 볼지에는 쓰지 않습니다.** 최고우선탐색은 우선순위 큐로 한계값이 가장 좋은 노드부터 확장합니다. 이 예제에서는 **11개** 노드로 줄어듭니다.

```cpp
void best_first_branch_and_bound(state_space_tree T, number& best) {
  priority_queue_of_node PQ; initialize(PQ);
  v = root of T; best = value(v); insert(PQ, v);
  while (!empty(PQ)) {
    remove(PQ, v);                       // 한계값이 가장 좋은 노드
    if (bound(v) is better than best)    // 꺼낼 때 다시 검사
      for (each child u of v) {
        if (value(u) is better than best) best = value(u);
        if (bound(u) is better than best) insert(PQ, u);
      }
  }
}
```

큐에 넣은 뒤에 best가 더 좋아질 수 있으므로, 꺼낼 때 유망성을 한 번 더 검사합니다.

## 3. 외판원 문제 (TSP)

음이 아닌 가중치의 방향 그래프에서, 모든 정점을 한 번씩 들러 출발점으로 돌아오는 가장 짧은 일주 경로(tour)를 구합니다. 모든 경로를 보면 $$(n-1)!$$개입니다.

### 동적 계획법 풀이

$$D[v_i][A]$$를 A의 정점을 정확히 한 번씩 거쳐 $$v_i$$에서 $$v_1$$로 가는 최단경로 길이라 하면

$$D[v_i][A]=\min_{v_j\in A}\left(W[i][j]+D[v_j][A-\{v_j\}]\right)\ (A\ne\emptyset),\qquad D[v_i][\emptyset]=W[i][1]$$

답은

$$D[v_1][V-\{v_1\}]=\min_{2\le j\le n}\left(W[1][j]+D[v_j][V-\{v_1,v_j\}]\right)$$

크기가 1인 부분집합부터 n − 2인 부분집합까지 차례로 채운 뒤 마지막 값을 구합니다.

분석에는 $$\sum_{k=1}^{n}k\binom nk=n2^{n-1}$$을 씁니다($$k\binom nk=n\binom{n-1}{k-1}$$로 증명).

$$T(n)=\sum_{k=1}^{n-2}(n-k-1)k\binom{n-1}{k}=(n-1)(n-2)2^{n-3}\in\Theta(n^22^n)$$

여전히 지수 시간이지만 차이는 큽니다. n = 20이고 기본 연산 하나에 1μs가 걸린다면, 모든 경로를 보는 방법은 19!으로 약 3,857년, 동적 계획법은 $$19\cdot18\cdot2^{17}$$로 약 45초입니다.

### 분기한정 풀이

수업에서는 정점 5개짜리 예제를 최고우선탐색으로 풀며, 각 노드의 부분 경로와 한계값을 적은 가지친 상태공간트리를 보였습니다.
