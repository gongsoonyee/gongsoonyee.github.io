---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 19차 Review 4 Non-neural Classification"
date: 2022-01-09 16:00:00 +0900
description: "인공지능 19차. 기말 대비 복습 4로, k-NN의 거리 metric과 단점, Naive Bayes의 가정과 Air Traffic 예제 계산, 연속 속성을 위한 이산화·Gaussian 가정, 확률 0 문제를 푸는 additive smoothing을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 1월 9일

복습 네 번째는 신경망이 아닌 분류 알고리즘(k-NN, Naive Bayes, Decision tree, SVM)입니다. 이번 자료는 그중 **k-NN**과 **Naive Bayes**를 다루고, 앞에서 보지 않았던 metric 조건, Gaussian Naive Bayes, smoothing이 새로 나옵니다.

## 1. k-NN

새 데이터 주변의 가장 가까운 k개 이웃의 클래스로 분류하는 non-parametric 방법입니다(예: 키와 너비로 분류). k에 따라 결과가 달라집니다.

거리 함수가 metric이 되려면 다음을 만족해야 합니다.

- 비음수성: $$d(\mathbf{x}, \mathbf{y}) \ge 0$$
- 동일성: $$d(\mathbf{x}, \mathbf{y}) = 0 \iff \mathbf{x} = \mathbf{y}$$
- 대칭성: $$d(\mathbf{x}, \mathbf{y}) = d(\mathbf{y}, \mathbf{x})$$

대표 예는 $$L_p$$ 거리 $$\left(\sum_i \lvert x_i - y_i \rvert^p\right)^{1/p}$$입니다. p = 1이면 맨해튼, p = 2면 유클리드 거리입니다.

단점은 정확도가 데이터 품질에 좌우되고, 계산 비용이 크며, feature의 스케일이나 무관한 feature에 민감하다는 것입니다.

## 2. Bayesian Classifier

"오리처럼 걷고 오리처럼 울면 아마 오리다." 클래스 소속 확률 $$p(C_1), \dots, p(C_k)$$를 내놓는 통계적 분류기입니다.

가정은 두 가지입니다.

1. 클래스들은 서로 배타적이고 모든 경우를 포괄합니다.
2. 클래스가 주어지면 속성들은 독립입니다. 이 가정 때문에 "Naive"입니다.

Bayes 정리 $$P(F \mid E) = \frac{P(E \mid F)P(F)}{P(E)}$$에서 posterior = likelihood × prior / evidence입니다.

## 3. Naive Bayes 분류

$$P(C_i \mid \mathbf{X}) \propto P(\mathbf{X} \mid C_i)P(C_i) = \prod_{j=1}^{k} P(x_j \mid C_i)\,P(C_i)$$

$$P(\mathbf{X})$$는 모든 클래스에 공통이라 무시합니다.

### 예제: Air Traffic

속성 [Day, Season, Fog, Rain], 튜플 20개, 클래스 [On Time, Late, Very Late, Cancelled]입니다. Prior는 On Time 0.70, Late 0.10, Very Late 0.15, Cancelled 0.05입니다. 입력 (Weekday, Winter, High, Heavy)에 대해 클래스별 점수를 구합니다.

| 클래스    | 계산                                                     | 점수       |
| --------- | -------------------------------------------------------- | ---------- |
| On Time   | $$0.70 \times 0.64 \times 0.14 \times 0.29 \times 0.07$$ | 0.0013     |
| Late      | $$0.10 \times 0.50 \times 1.0 \times 0.50 \times 0.50$$  | 0.0125     |
| Very Late | $$0.15 \times 1.0 \times 0.67 \times 0.33 \times 0.67$$  | **0.0222** |
| Cancelled |                                                          | 0          |

가장 큰 **Very Late**로 분류합니다.

장점은 단순하고 잘 동작해 인기가 많다는 것이고, 단점은 모든 속성이 범주형이어야 하고 데이터가 적으면 확률 추정이 부정확하다는 것입니다.

## 4. 한계 극복

### 연속 속성

1. 구간으로 이산화합니다. 예: 24.3℃ → [20℃, 25℃)
2. 분포를 가정합니다. Gaussian을 가정하면 $$\mu_{ij}$$, $$\sigma_{ij}^2$$는 클래스 $$C_i$$에서 속성 j의 표본 평균과 분산입니다.

$$P(x_j \mid C_i) = \frac{1}{\sqrt{2\pi}\sigma_{ij}}\exp\left(-\frac{(x_j - \mu_{ij})^2}{2\sigma_{ij}^2}\right)$$

### Additive smoothing

$$P(x_j \mid C_i) = \frac{n_{ci}}{n}$$가 데이터 부족으로 0이 되면 곱 전체가 0이 됩니다(위 예제의 Cancelled처럼). 이를 막기 위해 분자와 분모에 값을 더합니다. $$m_j$$는 속성 j가 가질 수 있는 값의 수입니다.

$$P(x_j \mid C_i) = \frac{n_{ci} + \alpha}{n + m_j\alpha}$$
