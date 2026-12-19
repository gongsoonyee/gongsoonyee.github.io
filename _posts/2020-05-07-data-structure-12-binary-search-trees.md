---
cover: "[자료구조론] 자료구조"
layout: post
title: "[자료구조론] 12차 Binary Search Trees"
date: 2020-05-07 12:00:00 +0900
description: "자료구조론 12차. 순서 맵(ordered map)과 search table, 이진 탐색 트리의 정의와 탐색·삽입·삭제(자식이 하나인 경우와 둘인 경우), 높이에 따른 성능, 중위 배열의 가운데부터 다시 삽입하는 balance 연산을 정리했습니다."
categories: [Study]
tags: [대학교, 알고리즘, Java]
math: true
---

2020년 5월 7일

11차의 정렬된 배열(search table)은 조회가 $$O(\log n)$$이지만 삽입·삭제가 $$O(n)$$이었습니다. 12차의 **이진 탐색 트리(BST)**는 원소를 밀 필요 없이 링크만 바꿔 삽입·삭제합니다. 대신 성능이 트리 **높이**에 달려 있다는 문제가 생깁니다.

## 1. 순서 맵 (Ordered Map)

키가 전순서를 이룬다고 하면, 맵에 "순서"를 쓰는 연산을 더할 수 있습니다.

| 연산              | 반환                  |
| ----------------- | --------------------- |
| `firstEntry()`    | 가장 작은 키          |
| `lastEntry()`     | 가장 큰 키            |
| `floorEntry(k)`   | k 이하인 가장 큰 키   |
| `ceilingEntry(k)` | k 이상인 가장 작은 키 |

맵이 비어 있으면 모두 null입니다.

정렬된 배열에서는 get, floorEntry, ceilingEntry를 모두 이진 탐색으로 $$O(\log n)$$에 할 수 있습니다. 하지만 put과 remove는 최악 $$n-1$$개를 밀어야 해서 $$O(n)$$입니다.

## 2. 이진 탐색 트리

모든 노드에 대해 **왼쪽 서브트리의 키 ≤ 노드의 키 < 오른쪽 서브트리의 키**가 성립하는 이진 트리입니다. 키는 내부 노드에 저장하고, 외부 노드는 아무것도 담지 않는 자리 표시자입니다.

이 성질 때문에 BST를 **중위 순회하면 키가 오름차순으로** 나옵니다.

## 3. 탐색

루트에서 시작해 찾는 키가 작으면 왼쪽, 크면 오른쪽으로 내려갑니다.

```
Algorithm TreeSearch(k, v)
  if T.isExternal(v) return v
  if k < key(v)      return TreeSearch(k, T.left(v))
  else if k = key(v) return v
  else               return TreeSearch(k, T.right(v))
```

외부 노드에 닿으면 키가 없는 것입니다. 예를 들어 `get(4)`는 6에서 왼쪽, 2에서 오른쪽으로 가서 4를 찾습니다.

## 4. 삽입

`TreeSearch`로 k를 찾다가 도착한 외부 노드 w에 k를 넣고, w를 내부 노드로 확장합니다. 5를 넣으면 6 → 2 → 4를 거쳐 4의 오른쪽 자리에 들어갑니다.

## 5. 삭제

BST 연산 중 가장 복잡합니다. 지운 뒤에도 BST 성질이 유지되어야 하기 때문입니다.

**Case I: 지울 노드 v의 자식 중 하나가 외부 노드인 경우**

외부 자식 w와 v를 함께 없애고(`removeExternal(w)`), v의 다른 자식을 v 자리로 올립니다. 4를 지우면 4의 자식 5가 그 자리로 올라갑니다.

**Case II: 두 자식이 모두 내부 노드인 경우**

1. 중위 순회에서 v 바로 다음에 오는 노드 w(**중위 후속자**)를 찾습니다. v의 오른쪽 서브트리에서 가장 왼쪽 노드입니다.
2. w의 키를 v에 복사합니다.
3. w와 그 왼쪽 자식 z(반드시 외부 노드)를 `removeExternal(z)`로 없앱니다.

후속자는 왼쪽 자식이 없으므로 Case I처럼 쉽게 지울 수 있습니다. 3을 지우면 후속자 5가 3 자리로 복사됩니다.

## 6. 성능

n개 항목을 담은 높이 h의 BST에서

| 항목                                       | 성능     |
| ------------------------------------------ | -------- |
| 공간                                       | $$O(n)$$ |
| get, floorEntry, ceilingEntry, put, remove | $$O(h)$$ |

문제는 h입니다. 최선이면 $$O(\log n)$$이지만, 정렬된 순서로 키를 넣으면 한쪽으로만 길게 늘어져 **최악 $$O(n)$$**이 됩니다. 연결 리스트와 다를 게 없어집니다.

## 7. Balance 연산

그래서 트리를 다시 균형 잡힌 모양으로 만드는 `balance()` 연산을 생각해 봤습니다. 언제 부를지는 클라이언트가 정합니다.

기본 아이디어는 트리의 원소를 배열에 모두 꺼낸 뒤 새 트리에 다시 넣는 것입니다. 그런데 꺼내는 순서와 넣는 순서에 따라 결과가 달라집니다.

- **중위 순회**로 꺼내 그대로 넣으면, 정렬된 순서로 넣는 셈이라 한쪽으로 치우친 트리가 됩니다.
- **전위 순회**로 꺼내 넣으면, 원래 모양이 그대로 복원됩니다.

목표는 각 노드의 왼쪽과 오른쪽 서브트리 크기를 최대한 비슷하게 만드는 것입니다. 방법은 중위 순회로 꺼낸 정렬된 배열에서 **가운데 원소를 먼저 넣고**, 왼쪽 절반과 오른쪽 절반에 같은 방법을 재귀로 적용하는 것입니다.

```
for index in 0..count-1: array[index] = tree.getNext(INORDER)
tree = new BinarySearchTree()
InsertTree(0, count - 1)

InsertTree(low, high)
  if low == high: tree.add(array[low])                                // 1개 남음
  else if low + 1 == high: tree.add(array[low]); tree.add(array[high]) // 2개 남음
  else:
    mid = (low + high) / 2
    tree.add(array[mid])
    InsertTree(low, mid - 1)
    InsertTree(mid + 1, high)
```

5차의 이진 탐색과 같은 모양의 재귀입니다. 다만 매번 전체를 다시 만드는 건 비싸서, 삽입·삭제할 때마다 조금씩 균형을 맞추는 방법이 다음 차시의 **AVL 트리**입니다.
