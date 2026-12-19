---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 5차 Pattern Mining"
date: 2021-10-03 16:00:00 +0900
description: "인공지능 5차. 연관 규칙의 support·confidence, frequent itemset을 찾는 Apriori 알고리즘의 downward closure와 후보 생성, confidence의 anti-monotonicity를 이용한 규칙 생성을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2021년 10월 3일

5차는 함께 일어나는 항목들의 패턴을 찾는 **Frequent Pattern Mining**입니다. 그중 연관 규칙(Association Rule)과 Apriori 알고리즘을 다룹니다. 시작 부분에서 Naive Bayes의 $$p(C_k \mid \mathbf{x}) \propto p(\mathbf{x} \mid C_k)p(C_k)$$, $$p(\mathbf{x} \mid C_k) = \prod_i p(x_i \mid C_k)$$를 짧게 복습했습니다.

## 1. Frequent Pattern Mining 개요

| 문제                | 대표 알고리즘       |
| ------------------- | ------------------- |
| Association rules   | Apriori, FP-tree    |
| Sequential patterns | Apriori, PrefixSpan |

## 2. 연관 규칙

`{라면, 우유} → {커피}`처럼 "라면과 우유를 산 사람은 커피도 산다"는 형태의 규칙입니다. 활용 예는 다음과 같습니다.

- 연관 물품 쿠폰·할인, 아마존식 상품 추천
- Cross-selling(보험, 카메라와 지갑)
- 진열 순서, 카탈로그 디자인

문제는 거래 DB(각 거래는 item 집합)에서 조건을 만족하는 규칙 $$X \to Y$$를 모두 찾는 것입니다.

## 3. Support와 Confidence

$$\text{support}(X \to Y) = \frac{X \cup Y\text{를 포함한 거래 수}}{\text{전체 거래 수}}, \quad \text{confidence}(X \to Y) = \frac{X, Y\text{를 모두 포함한 거래 수}}{X\text{를 포함한 거래 수}}$$

거래가 {a,c,d}, {b,c,e}, {a,b,c,e}, {b,e}일 때 $$B \Rightarrow C$$는 support 50%(4개 중 2개), confidence 66%(B가 있는 3개 중 2개)입니다.

## 4. 두 단계 풀이

1. 최소 지지도(min support)를 넘는 **frequent itemset**을 모두 찾습니다. 가장 비용이 크고 연구가 많이 된 단계입니다.
2. frequent itemset으로 최소 신뢰도를 넘는 규칙을 만듭니다. 상대적으로 간단합니다.

예를 들어 최소 지지도 40%, 최소 신뢰도 100%, 거래 5개인 경우 frequent itemset {b,c,e}에서 만들 수 있는 규칙 중 `{b,c} → {e}`, `{c,e} → {b}`만 신뢰도 100%를 만족했습니다.

거래마다 모든 부분집합의 개수를 세는 naive 방법은 item이 d개면 $$2^d$$개의 카운터가 필요합니다. 상품이 30개만 돼도 약 10억 가지입니다.

## 5. Apriori

핵심 관찰은 **downward closure**입니다. frequent itemset의 모든 부분집합도 frequent입니다. 뒤집어 말하면, infrequent itemset의 superset은 만들거나 검사할 필요가 없습니다.

1. DB를 한 번 훑어 frequent 1-itemset을 구합니다.
2. 길이 k인 frequent itemset으로 길이 k+1 후보를 만듭니다.
3. DB로 후보를 검사합니다.
4. 후보가 더 없으면 끝냅니다.

```text
F1 = {frequent items}
for k = 1; Fk != ∅; k++:
    C(k+1) = candidate-generate(Fk)
    for t in DB: for c in C(k+1): if c ⊆ t: c.count++
    F(k+1) = {c | c.count/|DB| >= min_support}
return ∪ Fk
```

`candidate-generate`는 앞 k-1개 item이 같은 두 k-itemset을 합쳐 (k+1)-후보를 만들고, k-크기 부분집합 중 $$F_k$$에 없는 것이 하나라도 있으면 후보를 지웁니다.

**예(min_sup = 2)**: $$F_1$$ = {a, b, c, e, f} → $$F_2$$ = {ac, af, bc, be, ce} → 3-후보 {acf, bce} 중 acf는 부분집합 cf가 frequent가 아니라 제거 → $$F_3$$ = {bce}

확장성 있는 방법으로는 Apriori 외에 FP-growth, Vertical data format(Charm)이 소개되었습니다.

## 6. 규칙 생성

Naive하게는 각 frequent itemset f의 모든 부분집합 c에 대해 $$\frac{\text{support}(f)}{\text{support}(f - c)} \ge \text{minconf}$$이면 $$(f - c) \to c$$를 출력합니다.

여기서 **anti-monotonicity**를 쓰면 검사할 규칙을 줄일 수 있습니다. 같은 itemset에서 나온 규칙은 consequent(오른쪽)가 작을수록 confidence가 큽니다.

$$\text{conf}(\{A,B,C\} \to \{D\}) \ge \text{conf}(\{A,B\} \to \{C,D\}) \ge \text{conf}(\{A\} \to \{B,C,D\})$$

따라서 consequent c가 유효하지 않으면 c를 포함하는 더 큰 consequent도 유효하지 않고, Apriori의 후보 생성을 consequent에 그대로 적용할 수 있습니다. 예를 들어 ABCDE에서 ACDE→B와 ABCE→D만 유효하다면, 다음으로 검사할 규칙은 두 consequent를 합친 ACE→BD 하나뿐입니다.
