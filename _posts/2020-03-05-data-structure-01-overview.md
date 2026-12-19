---
cover: "[자료구조론] 자료구조"
layout: post
title: "[자료구조론] 1차 Overview"
date: 2020-03-05 12:00:00 +0900
description: "자료구조론 1차. 알고리즘의 정의와 5가지 조건, 의사코드 표기법, 데이터 타입과 Collection, 그리고 명세와 구현을 분리하는 ADT(추상 데이터 타입)를 정리했습니다."
categories: [Study]
tags: [대학교, 알고리즘, Java]
math: true
---

2020년 3월 5일

| 차시 | 주제                   | 과제                        |
| ---- | ---------------------- | --------------------------- |
| 1차  | Overview               |                             |
| 2차  | Arrays                 | HW1 희소 행렬               |
| 3차  | Linked Lists           | HW2 이중 연결 리스트 다항식 |
| 4차  | Analysis of Algorithms | HW3 알고리즘 분석           |
| 5차  | Recursion              | HW4 재귀                    |
| 8차  | Trees                  |                             |
| 9차  | Priority Queues        |                             |
| 10차 | Heaps                  |                             |
| 11차 | Maps Hash Tables       |                             |
| 12차 | Binary Search Trees    |                             |
| 13차 | AVL Trees              |                             |
| 14차 | Sorting                |                             |

1차는 수업 전체의 바탕이 되는 개념, 즉 **알고리즘**, **데이터 타입**, **ADT**를 다룹니다.

## 1. 알고리즘

알고리즘은 따르면 특정 작업을 완수하는 **유한한 명령의 나열**입니다. 다음 5가지 조건을 만족해야 합니다.

| 조건                   | 뜻                                                 |
| ---------------------- | -------------------------------------------------- |
| Input                  | 외부에서 주어지는 값이 0개 이상                    |
| Output                 | 결과를 최소 1개 생성                               |
| Definiteness (명확성)  | 각 명령이 분명하고 모호하지 않음                   |
| Finiteness (유한성)    | 모든 경우에 유한한 단계 뒤 종료                    |
| Effectiveness (효용성) | 각 명령이 종이와 연필로 수행할 수 있을 만큼 기본적 |

## 2. 알고리즘을 적는 방법

- **자연어**: 명확성을 보장하기 어렵습니다.
- **순서도 같은 그림**: 작고 단순한 알고리즘에만 적합합니다.
- **의사코드(pseudocode)**: 프로그래밍 언어의 구조에 자연어를 섞은 형태입니다. 영어 문장보다 구조적이고, 실제 프로그램보다 덜 상세해서 저수준 설계 문제를 감춰 줍니다.

수업에서는 Java 또는 의사코드를 씁니다. 배열에서 최댓값을 찾는 예시입니다.

```
Algorithm arrayMax(A, n)
  Input array A of n integers
  Output maximum element of A
  currentMax ← A[0]
  for i ← 1 to n − 1 do
    if A[i] > currentMax then
      currentMax ← A[i]
  return currentMax
```

의사코드 표기 규칙은 다음과 같습니다.

- 제어 흐름: `if … then … [else …]`, `while … do …`, `repeat … until …`, `for … do …`. 중괄호 대신 들여쓰기를 씁니다.
- 메서드 선언은 `Algorithm method(arg, …)`와 Input/Output, 호출은 `var.method(arg, …)`, 반환은 `return expression`입니다.
- 대입은 `←`(Java의 `=`), 동등 비교는 `=`(Java의 `==`)입니다. $$n^2$$ 같은 수학 표기도 허용합니다.

## 3. 데이터 타입

데이터 타입은 **값의 모음(domain)**과 **그 값에 작용하는 연산의 집합**으로 정해지는 데이터의 범주입니다.

- Java `int`: 값은 $$\{-2^{31}, \dots, 2^{31}-1\}$$, 연산은 `+ - * / << >>` 등
- `boolean`: 값은 `{true, false}`, 연산은 and, or, not

Java의 데이터 타입은 두 가지로 나뉩니다.

- **Primitive**: `boolean`, `byte`, `char`, `short`, `int`, `long`, `float`, `double`
- **Reference**: interface와 class(사용자 정의 타입), 배열

## 4. Collection과 자료구조

**Collection**은 여러 데이터 항목으로 이루어진 원소입니다. 구성 요소끼리 관계를 가지고 조직되어 있으면 structured, 아니면 unstructured입니다.

**자료구조**는 원소 사이의 관계(Set, One-to-One, One-to-Many, Many-to-Many 등)를 반영해 데이터 모음을 논리적으로 조직한 것입니다.

- **구현에 종속된 것**: Array, Linked List
- **구현과 독립적인 것**: Stack, Queue, Tree, Hash Table, Heap, Graph 등. 보통 ADT로 먼저 정의합니다.

## 5. ADT (Abstract Data Type)

ADT는 속성(domain과 연산)을 **특정 구현과 독립적으로 명세한** 데이터 타입입니다. 핵심은 **명세와 구현의 분리**이고, Java에서는 interface와 class로 ADT를 정의합니다.

수업 예제는 **Bag ADT**였습니다. 같은 항목이 여러 개 들어갈 수 있는 Collection이고, Java 배열로 구현하면서 remove 연산을 다뤘습니다.

ADT를 쓰는 이유는 세 가지입니다.

- **Generalization**: 프로그래밍 언어의 기본 타입처럼 쓸 수 있습니다.
- **Encapsulation(정보 은닉)**: 정의와 연산을 프로그램의 한 부분에 모아 두므로, 쓰는 쪽은 구현 세부를 몰라도 됩니다.
- **계층화**: ADT 위에 다른 ADT를 쌓을 수 있습니다.
