---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 20차 Decision Tree"
date: 2022-01-16 16:00:00 +0900
description: "인공지능 20차. Self-information과 entropy, information gain 계산, Decision Tree의 building·pruning 단계, buys_computer 예제의 속성 선택, reduced-error pruning과 연속 속성의 split point를 다시 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 1월 16일

20차는 **Decision Tree** 복습입니다. [8차](/artificial-intelligence-08-classification-2/)와 [9차](/artificial-intelligence-09-classification-3/) 내용을 다시 묶되, 정보량과 entropy를 좀 더 직관적으로 설명하는 부분이 추가되었습니다.

## 1. Information과 Entropy

같은 1000비트라도 `000…0`은 "0을 1000번"으로 짧게 표현할 수 있습니다. 즉 담긴 정보량이 다릅니다.

- **Self-information**: 신호를 인코딩하는 데 필요한 최소 비트 수, $$I(x) = -\log P(x)$$. 자주 나오는 패턴일수록 짧게 압축할 수 있습니다.
- **Entropy**: 기대 정보량 $$H(X) = \mathbb{E}[I(x)] = -\sum_x P(x)\log P(x)$$. 불순도 척도로 씁니다.

O 4개, X 4개면 $$H = 1$$, O 8개, X 0개면 $$H = 0$$입니다.

## 2. Information Gain

D(O 4, X 4)를 $$D_1$$(O 4, X 1)과 $$D_2$$(O 0, X 3)로 나누는 예입니다. 정보량을 원소 수 × entropy로 두면

- $$I(D) = 8 \cdot H(D) = 8$$
- $$I(D_1) = 5 \cdot H(D_1) = 5 \times 0.7219 \approx 3.61$$
- $$I(D_2) = 0$$

이고, Gain $$= I(D) - (I(D_1) + I(D_2)) \approx 8 - 3.61 = 4.39$$입니다.

> 강의자료에는 Gain이 $$8 - 0.7219 = 7.2781$$로 되어 있지만, 0.7219는 $$H(D_1)$$이므로 원소 수 5를 곱한 $$I(D_1) \approx 3.61$$을 빼야 합니다. 맞는 값은 약 4.39입니다.

## 3. Decision Tree 알고리즘

- **Building phase**: 노드마다 최적 분할 속성으로 재귀적으로 나눕니다. root 속성 선택 → 값마다 branch → 인스턴스 분할 → 각 branch에서 반복 → 모든 인스턴스가 같은 클래스면 정지. 날씨(Y 9, N 5) 예제로 information gain에 따른 속성 선택을 보였습니다.
- **Pruning phase**: overfitting을 막기 위해 leaf를 재귀적으로 가지치기합니다. 작고 불완전한 트리가 일반적으로 더 정확합니다.

## 4. 속성 선택 예제 (buys_computer)

$$\text{Info}(D) = I(9, 5) = -\frac{9}{14}\log_2\frac{9}{14} - \frac{5}{14}\log_2\frac{5}{14} = 0.940$$

| age   | yes | no  | I     |
| ----- | --- | --- | ----- |
| ≤ 30  | 2   | 3   | 0.971 |
| 31…40 | 4   | 0   | 0     |
| > 40  | 3   | 2   | 0.971 |

$$\text{Info}_{age}(D) = \frac{5}{14}I(2, 3) + \frac{4}{14}I(4, 0) + \frac{5}{14}I(3, 2) = 0.694$$

Gain(age) = 0.246, Gain(income) = 0.029, Gain(student) = 0.151, Gain(credit_rating) = 0.048이므로 **age**를 고릅니다.

## 5. Overfitting과 Pruning

가지가 너무 많으면 노이즈와 이상치까지 반영해 처음 보는 데이터의 정확도가 떨어집니다.

- **Prepruning**: 정보가 불확실해지면 성장을 멈춥니다.
- **Postpruning**(실무에서 선호): 다 키운 뒤 불확실한 부분을 제거합니다. 튜플 20001개 노드가 20000 대 1로 갈리는 분할은 없애는 편이 낫습니다.

**Reduced-error pruning**은 train / validation으로 나눠 train으로 full tree를 만든 뒤, 각 노드를 제거했을 때 validation 정확도를 평가해 가장 많이 올리는 노드를 greedy하게 제거하고, 더 이상 이득이 없으면 멈춥니다. **Subtree replacement**는 bottom-up으로 모든 서브트리를 고려한 뒤 교체 여부를 정합니다.

## 6. 연속형 데이터

가능한 split point가 많으므로 (1) 속성값으로 정렬하고 (2) 각 split point를 information gain으로 평가합니다. 예를 들어 salary를 정렬하면 10000(reject), 15000(reject), 18000(accept), 40000(accept), 75000(accept)입니다. 이렇게 속성 하나씩 기준을 정하므로 결정 경계는 축에 평행한 모양이 됩니다.
