---
cover: "[자료구조론] 자료구조"
layout: post
title: "[자료구조론] 2차 Arrays"
date: 2020-03-12 12:00:00 +0900
description: "자료구조론 2차. List와 배열의 차이, Java 배열의 선언·생성·초기화, 삽입 정렬, 2차원 배열, (row, col, value) triple로 표현하는 희소 행렬과 Sparse Matrix ADT를 정리하고, 배열 기반 희소 행렬을 구현한 HW1을 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, Java]
math: true
---

2020년 3월 12일

2차는 가장 기본 자료구조인 **배열**입니다. Java 배열 문법을 정리하고, 배열 활용 예로 삽입 정렬과 **희소 행렬**을 다룹니다. 희소 행렬은 그대로 HW1 과제로 이어졌습니다.

## 1. List와 Array

- **List(Sequence)**: 원소 타입 E의 순서 있는 모음입니다. "정렬되어 있다"는 뜻이 아니라, 각 원소가 0부터 시작하는 **위치**를 가진다는 뜻입니다.
- **Array**: 연속된 메모리를 차지하는 같은 타입 원소의 유한 리스트입니다. 배열 이름과 인덱스로 원소를 참조하고, 담을 수 있는 원소 수를 **length**라고 합니다.

Java 배열은 first-class 객체라 배열끼리 대입할 수 있습니다. 대신 **생성한 뒤에는 크기를 바꿀 수 없습니다.** 크기가 변해야 하면 `ArrayList`나 `Vector`를 씁니다.

## 2. 배열 만들기 3단계

**① 선언**: 담을 값의 타입만 정합니다. C와 달리 크기를 쓰지 않습니다(`int[10] a`는 오류).

```java
int[] arrayOfInt;
String[] arrayOfString;
int arrayOfInt2[];   // 이렇게도 쓸 수 있음
```

`int[] a, b;`는 둘 다 배열이지만, `int a[], b;`에서 `b`는 그냥 `int`입니다.

**② 생성**: `new`로 메모리를 할당합니다. 괄호 안 숫자가 length입니다.

```java
arrayOfInt = new int[100];   // 인덱스 0 ~ 99
```

Java는 실행 중에 범위를 검사하므로 `arrayOfInt[100]`에 접근하면 `ArrayIndexOutOfBoundsException`이 납니다.

**③ 초기화**

```java
double[] squares = new double[100];
for (int i = 0; i < squares.length; i++) squares[i] = i * i;

int[] intArray = {1, 2, 3, 4, 5};             // 선언 + 생성 + 초기화
int[] intArray2 = new int[] {1, 2, 3, 4, 5};  // 이것도 가능
```

배열 일부를 복사할 때는 `System.arraycopy`를 씁니다.

```java
int[] src = {1, 2, 3, 4, 5};
int[] dest = {101, 102, 103, 104, 105, 106, 107};
System.arraycopy(src, 1, dest, 2, 3);   // dest = {101, 102, 2, 3, 4, 106, 107}
```

`java.util.Arrays`에는 자주 쓰는 메서드가 모여 있습니다.

| 메서드                 | 기능                                                              |
| ---------------------- | ----------------------------------------------------------------- |
| `equals(A, B)`         | 두 배열이 같으면 true                                             |
| `fill(A, x)`           | 모든 칸에 x 저장                                                  |
| `copyOf(A, n)`         | 크기 n 배열에 앞의 $$\min(n, A.length)$$개 복사, 남는 칸은 기본값 |
| `copyOfRange(A, s, t)` | `A[s]` ~ `A[t-1]` 부분 배열                                       |
| `sort(A)`              | 자연 순서로 정렬                                                  |
| `toString(A)`          | 문자열 표현                                                       |

## 3. 삽입 정렬

배열을 정렬된 앞부분 `A[0..k-1]`과 정렬 안 된 뒷부분 `A[k..n-1]`로 나누고, 뒷부분 원소를 하나씩 앞부분의 알맞은 자리에 끼워 넣습니다.

| i    | 배열                 |
| ---- | -------------------- |
| 시작 | `[4, 2, 3, 1, 6, 5]` |
| 1    | `[2, 4, 3, 1, 6, 5]` |
| 2    | `[2, 3, 4, 1, 6, 5]` |
| 3    | `[1, 2, 3, 4, 6, 5]` |
| 4    | 그대로               |
| 5    | `[1, 2, 3, 4, 5, 6]` |

swap으로 구현하면 이렇습니다.

```java
for (i = 1; i < n; i++) {
    j = i;
    while (j != 0 && A[j] < A[j-1]) { swap(A[j], A[j-1]); j = j - 1; }
}
```

## 4. 2차원 배열

Java의 2차원 배열은 **배열의 배열**입니다.

{% raw %}

```java
double[][] M = new double[2][3];
double[][] M2 = {{0, 1, 2}, {1, 2, 3}};
```

{% endraw %}

`M.length`는 행 수, `M[i].length`는 i행의 열 수입니다. 첫 번째 차원만 정해 두고(`new double[2][]`) 행마다 따로 만들 수도 있습니다(`M[i] = new double[3]`).

## 5. 희소 행렬

6×6 = 36칸 중 0이 아닌 값이 8개뿐인 행렬처럼, 대부분이 0인 행렬을 **희소 행렬**이라고 합니다. 2차원 배열에 그대로 담으면 0을 저장하느라 공간을 낭비합니다.

그래서 0이 아닌 원소만 **(row, col, value) triple**로 나타내 배열에 저장합니다. 행 인덱스 오름차순, 같은 행 안에서는 열 인덱스 오름차순으로 둡니다.

$$\begin{pmatrix}0&0&0&0.3\\0&1.1&0&0\\0&0&2.2&2.3\end{pmatrix} \rightarrow ((0,3,0.3),\ (1,1,1.1),\ (2,2,2.2),\ (2,3,2.3))$$

**Sparse Matrix ADT**의 연산은 다음과 같습니다.

| 연산                       | 설명                                                                              |
| -------------------------- | --------------------------------------------------------------------------------- |
| `Create(max_row, max_col)` | 최대 max_row × max_col 항목을 담는 희소 행렬                                      |
| `Transpose(a)`             | 모든 triple의 행과 열을 맞바꾼 행렬                                               |
| `Add(a, b)`                | 차원이 같으면 같은 (row, col)끼리 더한 행렬, 다르면 error                         |
| `Multiply(a, b)`           | a의 열 수 = b의 행 수이면 $$d[i][j] = \sum_k a[i][k]\cdot b[k][j]$$, 아니면 error |

전치는 열 j마다 그 열의 원소 (i, j, value)를 (j, i, value)로 옮기는 식으로 하면 결과도 행 오름차순이 유지됩니다.

## 6. HW1: 배열 기반 희소 행렬

`SparseMatrix` 인터페이스를 `Entry(row, col, value)` 배열로 구현하는 과제였습니다. 템플릿의 `/*Your code goes here*/` 부분을 채우는 형식이고, `multiply`는 구현하지 않아도 됐습니다.

### create

2차원 배열에서 0이 아닌 원소만 `put`하면서 개수를 셉니다. 다 넣은 뒤 개수가 `elemCount`와 다르면 `IllegalStateException`을 던집니다.

### transpose

각 Entry의 행과 열을 바꿔 새 행렬에 넣고, 버블 정렬을 두 번 돌렸습니다. 먼저 행 기준으로, 그다음 같은 행 안에서 열 기준으로 정렬합니다.

> 제출한 코드는 정렬 루프 범위를 원소 수(`elemCount`)가 아니라 `rowCount`, `columnCount`로 잡았고, 두 번째 정렬 조건에는 인덱스 `i`와 `j`가 섞여 있습니다. 원소 수가 행·열 수와 다르면 정렬이 덜 될 수 있다는 점이 아쉽습니다. 위에서 정리한 "열 순서대로 옮기기" 방식이 더 깔끔합니다.

### add

크기가 다르면 `IllegalArgumentException`을 던지고, 같으면 밀집 2차원 배열을 거쳐 더했습니다.

```java
double[][] madd = new double[rowCount][columnCount];
// this의 원소를 채운 뒤, other의 원소를 +=
// 0이 아닌 칸 수만큼 용량을 잡아 결과 행렬에 행 우선으로 put
```

행 우선으로 순회하므로 결과는 저절로 정렬됩니다. 다만 시간과 공간이 모두 $$O(\text{rows}\times\text{cols})$$라서, 희소 행렬을 쓰는 이점은 살리지 못하는 방식입니다. 두 triple 배열을 앞에서부터 동시에 훑으며 합치면 원소 수에 비례하는 시간에 끝낼 수 있습니다.

중간 버전에는 `add`의 while 루프에 증가문이 빠져 무한 루프가 되는 실수도 있었는데, 최종 제출본에서는 고쳤습니다.
