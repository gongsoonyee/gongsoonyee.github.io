---
cover: "[자료구조론] 자료구조"
layout: post
title: "[자료구조론] 5차 Recursion"
date: 2020-04-02 12:00:00 +0900
description: "자료구조론 5차. base case와 recursive call, 선형·꼬리·이진·다중 재귀, 지수 시간 피보나치를 선형 재귀로 바꾸는 방법, English ruler와 이진 탐색을 정리하고, 회문·꼬리재귀 피보나치·미로 탐색을 재귀로 푼 HW4를 풀었습니다."
categories: [Study]
tags: [대학교, 알고리즘, Java]
math: true
---

2020년 4월 2일

5차는 **재귀**입니다. 재귀의 기본 구조와 종류를 정리하고, 같은 피보나치라도 재귀를 어떻게 짜느냐에 따라 지수 시간이 되기도 하고 선형 시간이 되기도 한다는 걸 봅니다. 이어서 재귀 세 문제를 푼 HW4를 적습니다.

## 1. 재귀의 구조

재귀는 메서드가 **자기 자신을 호출**하는 것입니다. 팩토리얼이 대표적입니다.

$$f(n)=\begin{cases}1 & n=0\\ n\cdot f(n-1) & \text{otherwise}\end{cases}$$

재귀 메서드는 두 부분으로 이루어집니다.

- **Base case**: 재귀 호출 없이 바로 답을 내는 입력. 최소 하나는 있어야 하고, 모든 호출 사슬은 결국 여기에 도달해야 합니다.
- **Recursive call**: 자기 자신을 호출하는 부분. 매 호출이 base case 쪽으로 다가가야 합니다.

호출을 상자로, 호출 관계와 반환값을 화살표로 그린 것을 **recursion trace**라고 합니다.

## 2. 재귀의 종류

| 종류               | 재귀 호출 횟수                                   |
| ------------------ | ------------------------------------------------ |
| Linear recursion   | 최대 1번                                         |
| └ Tail recursion   | 재귀 호출이 메서드의 **마지막 연산**인 선형 재귀 |
| Binary recursion   | 2번                                              |
| Multiple recursion | 3번 이상                                         |

### 선형 재귀

base case를 먼저 검사하고, 아니면 재귀 호출을 한 번만 합니다.

```
Algorithm linearSum(A, n)          // 배열 앞 n개의 합
  if n = 0 then return 0
  else return linearSum(A, n − 1) + A[n − 1]

Algorithm reverseArray(A, i, j)    // A[i..j] 뒤집기
  if i < j then
    Swap A[i] and A[j]
    reverseArray(A, i + 1, j − 1)
  return
```

`reverseArray(A)`가 아니라 `reverseArray(A, i, j)`처럼, 재귀를 쉽게 하려고 인자를 더 두는 경우가 많습니다.

### 꼬리 재귀

`reverseArray`처럼 재귀 호출이 마지막에 오면 **반복문으로 쉽게 바꿀 수 있습니다.** 인자만 갱신하고 처음으로 돌아가면 되기 때문입니다.

```
Algorithm IterativeReverseArray(A, i, j)
  while i < j do
    Swap A[i] and A[j]
    i ← i + 1
    j ← j − 1
  return
```

## 3. 피보나치: 이진 재귀의 함정

$$F_0=0,\quad F_1=1,\quad F_i=F_{i-1}+F_{i-2}\ (i>1)$$

정의를 그대로 옮기면 이진 재귀가 됩니다.

```
Algorithm BinaryFib(k)
  if k ≤ 1 then return k
  else return BinaryFib(k − 1) + BinaryFib(k − 2)
```

`BinaryFib(k)`의 호출 수를 $$n_k$$라 하면 $$n_k = n_{k-1}+n_{k-2}+1$$입니다.

| k       | 0   | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   |
| ------- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $$n_k$$ | 1   | 1   | 3   | 5   | 9   | 15  | 25  | 41  | 67  |

두 단계마다 최소 두 배가 되므로 $$n_k > 2^{k/2}$$, **지수적으로** 늘어납니다. 같은 값을 계속 다시 계산하기 때문입니다.

피보나치 수를 **쌍으로** 돌려주면 선형 재귀로 바꿀 수 있습니다.

```
Algorithm LinearFibonacci(k)       // 반환: (F_k, F_{k-1})
  if k = 1 then return (k, 0)
  else
    (i, j) ← LinearFibonacci(k − 1)
    return (i + j, i)
```

재귀 호출이 $$k-1$$번이면 끝납니다.

## 4. 예제: English Ruler

자의 눈금을 그리는 문제입니다. 중앙 눈금 길이가 $$L$$인 구간은 "중앙 눈금 $$L-1$$인 구간 + 길이 $$L$$ 눈금 하나 + 중앙 눈금 $$L-1$$인 구간"으로 정의됩니다. 재귀 호출이 두 번인 이진 재귀입니다.

```java
public static void drawInterval(int tickLength) {
    if (tickLength > 0) {
        drawInterval(tickLength - 1);  // 왼쪽 절반
        drawLine(tickLength);          // 가운데 눈금
        drawInterval(tickLength - 1);  // 오른쪽 절반
    }
}

public static void drawRuler(int nInches, int majorLength) {
    drawLine(majorLength, 0);
    for (int i = 1; i <= nInches; i++) {
        drawInterval(majorLength - 1);
        drawLine(majorLength, i);
    }
}
```

## 5. 예제: 이진 탐색

정렬된 리스트에서 target을 찾습니다.

- target = `data[mid]` → 찾음
- target < `data[mid]` → 앞쪽 절반에서 재귀
- target > `data[mid]` → 뒤쪽 절반에서 재귀

비교 한 번마다 남은 구간이 절반 이하로 줄어드므로 최대 $$\log n$$단계, 즉 $$O(\log n)$$입니다.

## 6. 재귀를 쓸까 말까

기준은 **효율성과 명확성**입니다. 많은 문제에서 재귀 풀이가 더 간단하고 자연스럽습니다. 하지만 호출마다 activation record를 만들고 지우며 run-time stack을 관리해야 하므로, 반복문보다 오버헤드가 큽니다.

## 7. HW4: Recursions

세 문제를 모두 재귀로 푸는 과제였습니다.

### Problem 1: 회문 판정

알파벳만 비교하고 대소문자는 무시합니다. 구두점, 공백, 숫자도 무시합니다. `"Madam I'm Adam"`, `""`, `"!@#"`는 모두 회문입니다.

양 끝에서 안쪽으로 좁혀 가는 재귀로 풀었습니다.

```java
if (start >= end) return true;
else if (!isAlpha(as.charAt(start))) return isPalindrome(as, start + 1, end);
else if (!isAlpha(as.charAt(end)))   return isPalindrome(as, start, end - 1);
else if (toLower(as.charAt(start)) != toLower(as.charAt(end))) return false;
else return isPalindrome(as, start + 1, end - 1);
```

알파벳이 아닌 글자는 한쪽만 한 칸 건너뛰고, 둘 다 알파벳이면 소문자로 바꿔 비교합니다. 위에서 말한 "재귀를 쉽게 하려고 인자(`start`, `end`)를 더 두는" 방식 그대로입니다.

### Problem 2: 꼬리재귀 피보나치

주어진 재귀판과 반복판을 참고해 꼬리재귀판을 만드는 문제였습니다.

```java
private static int FiboTailRecHelper(int n, int before, int next) {
    if (n == 0) return before;
    else return FiboTailRecHelper(n - 1, next, before + next);
}
public static int fibTailRec(int n) { return FiboTailRecHelper(n, 0, 1); }
```

$$(F_k, F_{k+1})$$를 누적 인자로 넘기면서 n을 줄입니다. 재귀 호출이 마지막 연산이라 꼬리 재귀이고, 강의의 `LinearFibonacci`처럼 호출이 n번이면 끝납니다.

### Problem 3: 미로

M×N 행렬(0은 통로, 1은 벽)에서 입구부터 출구까지 길이 있는지 판정합니다. 탐색 순서는 북 → 동 → 남 → 서로 정해져 있고, 경로를 출력할 필요는 없습니다.

`moveTo(row, col)`을 다음처럼 짰습니다.

- 범위를 벗어나거나 벽(1)이면 false
- 출구면 true
- 그 밖에는 현재 칸을 1로 바꿔 방문 표시하고, 북 `(row-1)`, 동 `(col+1)`, 남 `(row+1)`, 서 `(col-1)` 순으로 재귀 호출

> 방문 표시를 별도 `visited` 배열이 아니라 `maze` 배열에 직접 했습니다. 그래서 같은 `Maze` 객체로 다시 탐색하면 이전 탐색 흔적 때문에 결과가 달라질 수 있습니다. 제공된 테스트도 배열 하나를 여러 테스트가 함께 써서, 이 부작용이 영향을 줄 수 있는 구조였습니다. 입력을 직접 바꾸지 않는 편이 안전합니다.

문자열 양 끝 좁히기, 누적 인자를 쓰는 꼬리 재귀, 백트래킹 DFS까지, 재귀의 대표적인 모양 세 가지를 한 번씩 써 본 과제였습니다.
