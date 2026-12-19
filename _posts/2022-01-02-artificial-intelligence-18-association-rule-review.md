---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 18차 Review 3 Association Rule"
date: 2022-01-02 16:00:00 +0900
description: "인공지능 18차. 기말 대비 복습 3으로, 연관 규칙의 support·confidence 정의, frequent itemset과 규칙 생성의 두 단계, naive counting의 한계와 Apriori pruning 예제를 다시 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 1월 2일

복습 세 번째는 **연관 규칙 마이닝**입니다. [5차 Pattern Mining](/artificial-intelligence-05-pattern-mining/)의 핵심만 다시 짚었습니다.

## 1. 연관 규칙

데이터 사이의 규칙(예: `{라면, 우유} → {커피}`)으로, 구매 패턴을 분석해 연관 물품 쿠폰·할인이나 온라인 서점의 "이 책을 산 다른 구매자가 산 책" 같은 추천에 씁니다.

## 2. 문제 정의

입력은 거래 DB D(각 거래는 item 집합), MinSupp, MinConf입니다. 규칙 $$X \to Y$$는 support와 confidence가 각각 MinSupp, MinConf 이상이어야 합니다.

$$\text{Support}(X) = \frac{X\text{를 포함한 거래 수}}{\lvert D \rvert}, \quad \text{Confidence}(X \to Y) = \frac{\text{Support}(X \cup Y)}{\text{Support}(X)}$$

| TID | Items      |
| --- | ---------- |
| 10  | a, c, d    |
| 20  | b, c, e    |
| 30  | a, b, c, e |
| 40  | b, e       |

이 DB에서 $$\text{Sup}(\{b\}) = 0.75$$, $$\text{Sup}(\{b, c\}) = 0.5$$, $$\text{Conf}(b \to c) = 0.5 / 0.75 = 0.66$$입니다.

## 3. 두 단계

1. Support가 MinSupp 이상인 frequent itemset을 모두 찾습니다. 가장 비싼 단계입니다.
2. frequent itemset에서 confidence가 MinConf 이상인 규칙을 찾습니다. 간단합니다.

## 4. Naive counting

거래마다 포함된 모든 부분집합의 개수를 올리는 방법입니다. 위 DB에서 Supmin = 2이면 frequent itemset은 A, B, C, E, AC, BC, BE, CE, BCE입니다. 하지만 item이 d개면 itemset이 $$2^d$$개라 카운터가 너무 많아집니다.

## 5. Apriori

Agrawal & Srikant(VLDB'94)의 **pruning 원리**: infrequent itemset의 superset은 만들지도, 검사하지도 않습니다.

**예(Min_sup = 2, DB: acdf, bce, abce, be, af)**

| 단계               | 결과                                         |
| ------------------ | -------------------------------------------- |
| Frequent 1-itemset | a 3, b 3, c 3, e 3, f 2 (d는 1이라 제거)     |
| Frequent 2-itemset | ac 2, af 2, bc 2, be 3, ce 2                 |
| 3-후보             | acf, bce → acf는 cf가 frequent가 아니라 제거 |
| Frequent 3-itemset | bce 2                                        |
