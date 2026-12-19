---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 2차 Linear Algebra & Probability"
date: 2022-03-13 12:00:00 +0900
description: "딥러닝 2차. 딥러닝에 필요한 만큼의 선형대수(스칼라·벡터·행렬·텐서, 행렬곱의 shape, Lp norm)와 확률론(PMF·PDF, chain rule, 기댓값·분산, Bernoulli·Categorical·Gaussian 분포, Bayes' rule)을 복습하고, L2 거리 최소화가 가우시안 가정의 최대우도와 같은 이유를 정리했습니다."
categories: [Study]
tags: [대학교, 딥러닝]
math: true
---

2022년 3월 13일

2차는 본격적인 내용에 앞서 딥러닝에 필요한 **선형대수**와 **확률론**을 복습합니다. 범위는 넓지 않고, 앞으로 계속 쓰게 될 표기와 개념 위주입니다.

## 1. 학습 과정 한눈에 보기

1. 입력이 모델(아키텍처 + 파라미터)을 지나며 대량의 벡터·행렬 연산을 거칩니다.
2. 출력이 나옵니다. 예) $$P(\text{Cat})=0.9$$
3. 정답과 비교해 **손실(loss)**을 계산합니다.
4. 손실이 줄어들도록 파라미터를 갱신합니다.

1~2단계를 이해하려면 선형대수가, 2~3단계를 이해하려면 확률론이 필요합니다.

## 2. 선형대수

| 이름   | 표기                                        | 설명                                                     |
| ------ | ------------------------------------------- | -------------------------------------------------------- |
| 스칼라 | $$x\in\mathbb{R}$$                          | 숫자 하나                                                |
| 벡터   | $$\boldsymbol{x}\in\mathbb{R}^n$$           | 숫자의 1차원 배열                                        |
| 행렬   | $$\boldsymbol{A}\in\mathbb{R}^{m\times n}$$ | 2차원 배열                                               |
| 텐서   |                                             | 다차원 배열 (0차원 = 스칼라, 1차원 = 벡터, 2차원 = 행렬) |

전치, 원소별 덧셈·뺄셈과 함께, 행렬곱의 **결과 shape**을 따지는 습관이 중요합니다.

$$A\in\mathbb{R}^{m\times n},\ B\in\mathbb{R}^{n\times p}\ \Rightarrow\ AB\in\mathbb{R}^{m\times p},\qquad A\boldsymbol{x}\in\mathbb{R}^m$$

### Norm

벡터의 "크기"를 재는 함수입니다.

$$\Vert\boldsymbol{x}\Vert_p=\Big(\sum_i \vert x_i\vert^p\Big)^{1/p}$$

- **L2 norm**: 가장 많이 씁니다.
- **L1 norm**: $$\sum_i\vert x_i\vert$$
- **Max norm**: $$\max_i\vert x_i\vert$$
- 행렬에는 **Frobenius norm** $$\Vert A\Vert_F=\sqrt{\sum_{i,j}A_{i,j}^2}$$을 씁니다.

두 벡터 사이의 거리는 차이의 norm $$\Vert\boldsymbol{x}-\boldsymbol{y}\Vert_p$$입니다.

## 3. 확률론

확률변수는 이산(Bernoulli, Categorical)과 연속(Gaussian, Laplace)으로 나뉩니다.

- **PMF** $$P(x)$$: $$0\le P(X=x)\le1$$, 합이 1. 예) 이산 균등분포는 $$1/k$$
- **PDF** $$p(x)$$: $$p(x)\ge0$$이고 적분이 1. **1 이하일 필요는 없습니다.** 예) 연속 균등분포는 $$1/(b-a)$$

주변 확률(sum rule), 조건부 확률, 독립과 조건부 독립을 복습했고, 결합 확률은 **chain rule**로 쪼갤 수 있습니다.

$$P(X_1,\dots,X_4)=P(X_1)\,P(X_2\mid X_1)\,P(X_3\mid X_1,X_2)\,P(X_4\mid X_1,X_2,X_3)$$

기댓값, 분산 $$\mathrm{Var}=E[f(x)^2]-E[f(x)]^2$$, 표준편차, 공분산도 함께 정리했습니다.

## 4. 주요 분포

| 분포        | 정의                            | 비고                                            |
| ----------- | ------------------------------- | ----------------------------------------------- |
| Bernoulli   | $$P(X=1)=\phi$$                 | $$E[X]=\phi$$, $$\mathrm{Var}[X]=\phi(1-\phi)$$ |
| Categorical | $$P(X=k)=p_k$$                  | multinoulli라고도 함                            |
| Gaussian    | $$\mathcal{N}(x;\mu,\sigma^2)$$ | precision $$\beta=1/\sigma^2$$로도 표현         |

**중심극한정리**에 따르면 독립인 확률변수를 많이 더하면 근사적으로 정규분포가 됩니다. 그래서 사전 지식이 없을 때 가우시안을 가정하는 것이 합리적인 선택입니다.

그 밖에 가우시안 혼합 같은 **혼합분포**와, 사후 확률이 우도 × 사전 확률에 비례한다는 **Bayes' rule**을 다뤘습니다.

## 5. 왜 L2 거리를 쓰나

데이터가 가우시안을 따른다고 가정하면 로그 확률은

$$\log P(x)=-\frac{1}{2\sigma^2}(x-\mu)^2+C$$

입니다. 그래서 예측과 정답 사이의 **L2 거리를 줄이는 것**은 가우시안 가정 아래에서 **로그 우도를 최대화하는 것**과 같습니다. 회귀에서 제곱 오차를 손실로 쓰는 이유가 여기에 있습니다.
