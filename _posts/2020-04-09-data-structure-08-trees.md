---
cover: "[자료구조론] 자료구조"
layout: post
title: "[자료구조론] 8차_Trees"
date: 2020-04-09 12:00:00 +0900
description: "자료구조론 8차. 트리의 정의와 용어, Tree ADT, 깊이와 높이를 구하는 재귀 알고리즘, 전위·후위·중위·레벨 순회와 오일러 투어, 이진 트리의 종류와 노드 수-높이 성질, 산술식 트리, 연결 구조와 배열 기반 표현을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, Java ]
math: true
---

2020년 4월 9일 · @gongsoonyee

8차부터는 비선형 자료구조인 **트리**입니다. 이후 차시의 힙, 이진 탐색 트리, AVL 트리가 모두 트리 위에 쌓이므로 용어와 순회를 확실히 잡고 가야 합니다.

## 1. 트리의 정의와 용어

트리는 **부모-자식 관계**로 이루어진 계층 구조입니다. 비어 있지 않다면 부모가 없는 노드 **root**가 하나 있고, 나머지 노드는 모두 부모가 정확히 하나입니다. 그래서 루트에서 각 노드로 가는 경로가 유일합니다. 조직도, 파일 시스템 등에 쓰입니다.

| 용어 | 뜻 |
|---|---|
| Root | 부모가 없는 노드 |
| Internal node | 자식이 하나 이상인 노드 |
| External node (leaf) | 자식이 없는 노드 |
| Ancestors / Descendants | 부모·조부모… / 자식·손자… |
| Subtree | 어떤 노드와 그 자손으로 이루어진 트리 |
| Ordered tree | 각 노드의 자식들 사이에 순서가 있는 트리 |

**Tree ADT**는 노드를 position으로 추상화하고, 다음 메서드를 제공합니다.

- 일반: `size()`, `isEmpty()`, `iterator()`, `positions()`
- 접근: `root()`, `parent(p)`, `children(p)`
- 질의: `isInternal(p)`, `isExternal(p)`, `isRoot(p)`
- 갱신: `replace(p, o)`

## 2. 깊이와 높이

**depth(v)**는 v의 조상 수(자기 자신 제외)입니다. 루트는 0입니다. 부모 쪽으로 올라가며 셉니다.

```
Algorithm depth(T, v)
  if T.isRoot(v) return 0
  else return 1 + depth(T, T.parent(v))
```

**height(v)**는 외부 노드면 0, 아니면 1 + 자식들 높이의 최댓값입니다. 자식 쪽으로 내려가며 구합니다.

```
Algorithm height(T, v)
  if T.isExternal(v) return 0
  h ← 0
  for each child w of v: h ← max(h, height(T, w))
  return 1 + h
```

트리의 높이는 루트의 높이이고, 외부 노드 깊이의 최댓값과 같습니다.

## 3. 순회

| 순회 | 방문 순서 | 쓰임 |
|---|---|---|
| Preorder | 노드 → 자손 | 구조화된 문서(목차) 출력 |
| Postorder | 자손 → 노드 | 디렉터리의 디스크 사용량 계산 |
| Level-order | 레벨 순서대로 | 너비 우선 탐색 |

```
preOrder(v):  visit(v); for each child w: preOrder(w)
postOrder(v): for each child w: postOrder(w); visit(v)
```

후위 순회가 디스크 사용량 계산에 맞는 이유는, 폴더 크기를 알려면 안에 든 것들의 크기를 먼저 알아야 하기 때문입니다.

## 4. 이진 트리

각 내부 노드의 자식이 최대 2개이고, 자식이 (left, right) 순서쌍인 트리입니다. 자식이 **정확히** 2개면 proper 이진 트리라고 합니다. 재귀적으로는 "노드 하나짜리 트리이거나, 루트의 두 자식이 각각 이진 트리인 트리"로 정의합니다.

- **Full binary tree**: 모든 잎이 같은 레벨에 있고, 잎이 아닌 노드는 모두 자식이 2개
- **Complete binary tree**: 마지막 직전 레벨까지 꽉 차 있고, 마지막 레벨의 잎이 최대한 왼쪽에 몰려 있음

complete binary tree는 10차 힙에서 다시 나옵니다.

**BinaryTree ADT**는 Tree ADT에 `left(p)`, `right(p)`, `hasLeft(p)`, `hasRight(p)`를 더합니다.

### 노드 수와 높이의 관계

$$n$$은 노드 수, $$n_e$$는 외부 노드 수, $$n_i$$는 내부 노드 수, $$h$$는 높이입니다.

| | 일반 이진 트리 | Proper 이진 트리 |
|---|---|---|
| 노드 수 | $$h+1 \le n \le 2^{h+1}-1$$ | $$2h+1 \le n \le 2^{h+1}-1$$ |
| 외부 노드 | $$1 \le n_e \le 2^h$$ | $$h+1 \le n_e \le 2^h$$ |
| 내부 노드 | $$h \le n_i \le 2^h-1$$ | $$h \le n_i \le 2^h-1$$ |
| 높이 | $$\log_2(n+1)-1 \le h \le n-1$$ | $$\log_2(n+1)-1 \le h \le (n-1)/2$$ |

proper 이진 트리에서는 항상 $$n_e = n_i + 1$$입니다.

높이의 하한 $$\log_2(n+1)-1$$이 중요합니다. 트리를 잘 채우면 높이를 $$O(\log n)$$으로 만들 수 있다는 뜻이고, 이후 차시의 자료구조들이 이 성질을 노립니다.

## 5. 중위 순회와 산술식 트리

**Inorder**는 왼쪽 서브트리 → 노드 → 오른쪽 서브트리 순서입니다. 트리를 그릴 때 $$x(v)$$를 중위 순위, $$y(v)$$를 깊이로 두면 겹치지 않게 그릴 수 있습니다.

**산술식 트리**는 내부 노드가 연산자, 외부 노드가 피연산자인 이진 트리입니다. $$(2\times(a-1))+(3\times b)$$를 예로 들면

- **출력**은 중위 순회를 고쳐서, 왼쪽 서브트리 전에 `(`, 오른쪽 서브트리 뒤에 `)`를 찍습니다. 결과는 `((2 × (a − 1)) + (3 × b))`입니다.
- **계산**은 후위 순회를 고쳐서, 양쪽 서브트리 값을 먼저 구한 뒤 연산자를 적용합니다.

```
evalExpr(v):
  if isExternal(v) return v.element()
  x ← evalExpr(left(v))
  y ← evalExpr(right(v))
  ◊ ← v에 저장된 연산자
  return x ◊ y
```

이진 트리는 결정 트리(내부 노드는 예/아니오 질문, 외부 노드는 결정)로도 쓰입니다.

**Euler Tour**는 트리 둘레를 한 바퀴 돌면서 각 노드를 왼쪽·아래·오른쪽에서 한 번씩 만나는 순회입니다. 언제 방문 처리를 하느냐에 따라 전위·중위·후위가 되므로, 세 순회를 하나로 일반화한 것입니다.

## 6. 트리의 표현

- **일반 트리의 연결 구조**: 노드 = (원소, 부모, 자식 노드 시퀀스)
- **이진 트리의 연결 구조**: 노드 = (원소, 부모, 왼쪽 자식, 오른쪽 자식)
- **배열 기반 표현**: 노드 v를 `A[rank(v)]`에 저장합니다.
  - $$\text{rank}(root) = 1$$
  - 왼쪽 자식: $$2\cdot\text{rank}(parent)$$
  - 오른쪽 자식: $$2\cdot\text{rank}(parent)+1$$

배열 표현은 링크를 저장하지 않아도 부모와 자식을 계산으로 찾을 수 있습니다. 대신 트리가 한쪽으로 치우치면 빈칸이 많아집니다. complete binary tree처럼 꽉 찬 트리에 잘 맞고, 그래서 힙을 배열로 구현합니다.
