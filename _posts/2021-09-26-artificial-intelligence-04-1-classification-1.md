---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 4-1차 Classification 1"
date: 2021-09-26 16:00:00 +0900
description: "인공지능 4-1차. 날씨 데이터 예제로 ZeroR·OneR 베이스라인을 살펴보고, 조건부확률·Bayes 정리를 복습한 뒤 Naive Bayes 분류기의 가정과 장점을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2021년 9월 26일

4-1차부터 신경망이 아닌 분류 알고리즘을 봅니다. 가장 단순한 베이스라인인 ZeroR, OneR에서 출발해 확률 기반의 **Naive Bayes**까지 다룹니다.

## 1. 예제 문제: 날씨와 경기 여부

| 속성            | 값                     |
| --------------- | ---------------------- |
| Outlook         | Sunny, Overcast, Rainy |
| Temperature     | Hot, Mild, Cool        |
| Humidity        | High, Normal           |
| Wind            | True, False            |
| **Play (정답)** | Yes, No                |

## 2. 베이스라인: ZeroR과 OneR

- **ZeroR**: 속성을 아예 보지 않고 학습 데이터의 다수 클래스를 항상 답합니다. 14개 중 No 5개, Yes 9개이므로 모든 테스트에 Yes라고 답합니다.
- **OneR**: 속성 하나가 모든 일을 합니다. 한 속성만으로 규칙을 만들어 분류합니다.

## 3. 확률론 복습

| 개념        | 식                                                                                                             |
| ----------- | -------------------------------------------------------------------------------------------------------------- |
| 조건부확률  | $$P(V_i \mid V_j) = \frac{P(V_i, V_j)}{P(V_j)}$$                                                               |
| Chain rule  | $$P(V_1, \dots, V_k) = \prod_i P(V_i \mid V_{i-1}, \dots, V_1)$$, 예: $$P(abc) = P(a)P(b \mid a)P(c \mid ab)$$ |
| Bayes 정리  | $$P(a \mid b) = \frac{P(b \mid a)P(a)}{P(b)}$$                                                                 |
| 독립        | $$P(a, b) = P(a)P(b)$$                                                                                         |
| 조건부 독립 | $$P(ab \mid c) = P(a \mid c)P(b \mid c)$$                                                                      |

## 4. Naive Bayes

OneR과 반대로 **모든 속성**을 씁니다. 대신 두 가지를 가정합니다.

- 속성들은 사전에 똑같이 중요합니다.
- 클래스가 주어지면 속성들은 통계적으로 **독립**입니다.

독립 가정은 현실에서 거의 맞지 않지만, 실전에서는 잘 동작하는 경우가 많습니다.

$$\Pr[H]$$를 사전확률(prior), $$\Pr[H \mid E]$$를 사후확률(posterior)이라 합니다. 목표는 입력 $$X$$에 대해 사후확률이 가장 큰 클래스를 고르는 것입니다.

$$P(C_i \mid X) = \frac{P(X \mid C_i)P(C_i)}{P(X)}$$

$$P(X)$$는 클래스와 무관하므로 $$P(X \mid C_i)P(C_i)$$만 최대화하면 됩니다. 조건부 독립 가정 덕분에 $$P(X \mid C_i)$$는 속성별 확률의 곱으로 계산됩니다.

장점은 다음과 같습니다.

- 확률로 예측 결과를 줍니다.
- Decision tree나 일부 신경망과 비슷한 성능을 냅니다.
- 학습 예제가 들어올 때마다 확률을 점진적(incremental)으로 갱신할 수 있습니다.
