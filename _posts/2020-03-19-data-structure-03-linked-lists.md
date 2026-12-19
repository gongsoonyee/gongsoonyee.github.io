---
cover: "[자료구조론] 자료구조"
layout: post
title: "[자료구조론] 3차 Linked Lists"
date: 2020-03-19 12:00:00 +0900
description: "자료구조론 3차. 단일 연결 리스트의 노드 구조와 head·tail 삽입·삭제, tail 삭제가 비효율적인 이유, header·trailer sentinel을 쓰는 이중 연결 리스트와 원형 연결 리스트를 정리하고, 이중 연결 리스트로 다항식을 구현한 HW2를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, Java]
math: true
---

2020년 3월 19일

3차는 **연결 리스트**입니다. 배열은 원소를 연속된 메모리에 두지만, 연결 리스트는 흩어진 위치에 두고 링크로 잇습니다. 단일, 이중, 원형 연결 리스트를 차례로 보고, 이중 연결 리스트로 다항식을 만든 HW2를 이어서 적습니다.

## 1. 단일 연결 리스트 (SLL)

단일 연결 리스트는 **노드의 나열**입니다. 각 노드는 원소(`element`)와 다음 노드를 가리키는 링크(`next`)를 가집니다. 자기 자신의 타입을 필드로 갖는 **자기 참조 클래스**로 만듭니다.

```java
public class Node<E> {
    private E element;
    private Node<E> next;
    public Node() { this(null, null); }
    public Node(E e, Node<E> n) { element = e; next = n; }
    public E getElement() { return element; }
    public Node<E> getNext() { return next; }
    public void setElement(E newElem) { element = newElem; }
    public void setNext(Node<E> newNext) { next = newNext; }
}
```

리스트는 첫 노드 `head`를 가지고, 필요하면 마지막 노드 `tail`과 크기 `size`도 둡니다.

```java
public class SLinkedList<E> {
    protected Node<E> head;  // 첫 노드
    protected Node<E> tail;  // 마지막 노드 (선택)
    protected long size;     // 노드 수 (선택)
    public SLinkedList() { head = tail = null; size = 0; }
}
```

순회는 `cursor = head`에서 시작해 `cursor != null`인 동안 `cursor = cursor.getNext()`로 넘어갑니다.

## 2. SLL 삽입과 삭제

**head 삽입 (`addFirst`)**: 새 노드를 만들어 원소를 넣고, 기존 head를 가리키게 한 뒤 head를 새 노드로 바꿉니다.

```java
public void addFirst(E e) {
    Node<E> n = new Node<>();
    n.setElement(e);
    n.setNext(head);
    head = n;
    if (size == 0) tail = head;   // 빈 리스트였다면 tail도 갱신
    size++;
}
```

**tail 삽입**: 새 노드의 next를 null로 두고, 기존 마지막 노드가 새 노드를 가리키게 한 뒤 tail을 갱신합니다. 기존 tail의 링크를 먼저 바꾸고 나서 tail을 옮겨야 합니다. 순서가 바뀌면 기존 마지막 노드를 잃어버립니다.

**head 삭제**: head를 다음 노드로 옮기면 끝입니다. 떨어져 나간 노드는 가비지 컬렉터가 회수합니다.

**tail 삭제는 비효율적**입니다. tail을 바로 앞 노드로 옮겨야 하는데, SLL에는 앞 노드로 가는 링크가 없어서 head부터 다시 훑어야 합니다. 이 문제를 푸는 것이 이중 연결 리스트입니다.

## 3. 이중 연결 리스트 (DLL)

각 노드가 `element`, `next`, `prev`를 가져 앞뒤 양쪽으로 움직일 수 있습니다. 그래서 양 끝과 중간 어디서든 빠르게 삽입·삭제할 수 있습니다.

구현을 단순하게 하려고 양 끝에 원소가 없는 특수 노드 **header**와 **trailer**(sentinel)를 둡니다. 빈 리스트는 header와 trailer가 서로를 가리키는 상태이고, `first()`는 `header.getNext()`, `last()`는 `trailer.getPrev()`입니다.

```
Algorithm addBefore(Node p, Node n)   // p 앞에 n 삽입
  n.setNext(p)
  n.setPrev(p.getPrev())
  p.getPrev().setNext(n)
  p.setPrev(n)
  size ← size + 1

Algorithm addAfter(Node p, Node n)    // p 뒤에 n 삽입
  n.setNext(p.getNext())
  n.setPrev(p)
  p.getNext().setPrev(n)
  p.setNext(n)
  size ← size + 1

Algorithm remove(Node p)
  p.getPrev().setNext(p.getNext())
  p.getNext().setPrev(p.getPrev())
  p.setPrev(null); p.setNext(null)
  size ← size − 1
```

> 강의 슬라이드의 `remove`에는 `size ← size + 1`로 적혀 있었는데, 삭제이므로 `size − 1`이 맞습니다.

sentinel 덕분에 양 끝 연산도 위 세 연산으로 바로 표현됩니다. 맨 앞이나 맨 뒤라고 따로 처리할 필요가 없습니다.

| 연산            | 표현                        |
| --------------- | --------------------------- |
| `addFirst(n)`   | `addAfter(header, n)`       |
| `addLast(n)`    | `addBefore(trailer, n)`     |
| `removeFirst()` | `remove(header.getNext())`  |
| `removeLast()`  | `remove(trailer.getPrev())` |

## 4. 원형 연결 리스트

마지막 노드의 next가 null 대신 **첫 노드**를 가리키는 연결 리스트입니다.

## 5. HW2: 이중 연결 리스트와 다항식

두 부분으로 된 과제였습니다. 템플릿의 "Complete the code here"를 채우는 형식입니다.

1. header·trailer sentinel이 있는 제네릭 이중 연결 리스트 `DLinkedList<T>`의 `addBefore`, `addAfter`, `remove`
2. 이 리스트로 `Polynomial` 인터페이스 구현: `getDegree`, `getCoefficient`, `add`, `mult`, `addTerm`, `removeTerm`, `evaluate`. 항은 **지수 내림차순**으로 유지하고, 없는 항을 지우려 하면 `NoSuchTermExistsException`을 던집니다.

### DLinkedList

위에서 정리한 의사코드 그대로입니다.

```java
// addAfter(p, n)
n.setNext(p.getNext()); n.setPrev(p);
p.getNext().setPrev(n); p.setNext(n); size++;

// remove(p)
p.getPrev().setNext(p.getNext()); p.getNext().setPrev(p.getPrev());
p.setPrev(null); p.setNext(null); size--;
```

`addBefore`도 대칭으로 구현했습니다.

### 다항식 연산

- **`addTerm(coeff, expo)`**: 같은 지수의 항이 있으면 계수를 더합니다. 없으면 앞에서부터 처음으로 지수가 더 작은 노드를 찾아 그 앞에 넣고, 그런 노드가 없으면 맨 뒤에 붙입니다. 이렇게 하면 늘 내림차순이 유지됩니다.
- **`getDegree`**: 첫 노드의 지수, 비어 있으면 0
- **`getCoefficient`**: `find`로 찾은 항의 계수, 없으면 0
- **`add`**: 새 다항식에 두 다항식의 항을 모두 `addTerm`
- **`mult`**: 이중 루프로 모든 항 쌍의 곱 $$(c_1c_2,\ e_1+e_2)$$를 `addTerm`
- **`removeTerm`**: 노드가 없으면 `NoSuchTermExistsException`
- **`evaluate`**: 호너 방식처럼 `temp = temp * val + coeff`를 반복

> 제가 작성한 `evaluate`에는 실수가 있습니다. 호너 방식은 모든 차수의 항이 다 있다고 가정합니다. 이 리스트에는 계수가 0인 항이 없으므로, $$x^3+1$$처럼 중간 차수가 빠진 다항식에서는 빠진 차수만큼 `val`을 덜 곱해 값이 틀립니다. 이전 항과의 지수 차이만큼 `val`을 거듭제곱해서 곱했어야 합니다.

센티넬 덕분에 삽입·삭제에서 맨 앞이나 맨 뒤를 따로 처리할 필요가 없었다는 점이 이 과제에서 가장 크게 와닿았습니다.
