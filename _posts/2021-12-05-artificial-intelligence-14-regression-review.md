---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 14차 Review 1 Regression"
date: 2021-12-05 16:00:00 +0900
description: "인공지능 14차. 기말 대비 복습 1로, 학습의 기본 개념과 Linear Regression(홈런 가치 예제 포함), Gradient Descent, Logistic Regression의 손실과 gradient, Programming Assignment 1 풀이 흐름을 다시 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2021년 12월 5일

14차부터 몇 차례는 기말을 앞둔 복습입니다. 첫 번째는 **Linear / Logistic Regression**으로, [3-1차](/artificial-intelligence-03-1-basic-models/)와 [3-2차](/artificial-intelligence-03-2-linear-regression/) 내용을 다시 묶었습니다. 여기서는 새로 나온 예제와 정리 위주로 적습니다.

## 1. 기본 개념

**학습**이란 데이터를 이용해 모델의 추정값 $$\hat{y}$$가 정답 $$y$$와 비슷해지도록 파라미터를 찾는 과정입니다.

- 입력(features) $$\mathbf{x}$$ → 모델 → 출력(추정값) $$\hat{y} \approx$$ 정답(label) $$y$$
- Supervised와 Unsupervised는 **label이 있느냐**로 나뉩니다.
- Classification은 범주(예: Cat / Dog)를, Regression은 수치를 예측합니다.

## 2. Linear Regression

$$\hat{y} = \mathbf{w}^\top\mathbf{x} + b$$, 손실 $$L(y, \hat{y}) = (y - \hat{y})^2$$, 목표는 $$J(\mathbf{w}, b) = \frac{1}{n}\sum_i (y_i - \hat{y}_i)^2$$의 최소화입니다.

### 예제: 홈런의 가치

안타, 볼넷, 아웃, 삼진, 홈런, 도루 횟수로 득점을 회귀하면, 각 계수 $$w_e$$가 이벤트 e 하나의 기대 득점(Run Value)이 됩니다. 슬라이드의 계산은 다음과 같았습니다.

- 2루타 2개: $$(0.820 + 0.290) \times 2 = 2.220$$
- 홈런 1개: $$1.464 + 0.290 = 2.754$$

2루타 두 개보다 홈런 하나의 가치가 더 크다는 결론입니다.

## 3. Gradient Descent

$$\theta \leftarrow \theta - \eta\nabla_\theta J(\theta)$$

Linear Regression의 미분은 $$\frac{\partial L}{\partial w_i} = -2(y - a)x_i$$, $$\frac{\partial L}{\partial b} = -2(y - a)$$이고, m개 샘플의 gradient를 평균해 갱신합니다.

```text
w, b 랜덤 초기화; lr = 0.1
for e in 1..n_epoch:
    d_w1 = d_w2 = d_b = 0
    for i in 1..m:
        a = w1*x1 + w2*x2 + b
        d_w1 += 2(a-y)x1; d_w2 += 2(a-y)x2; d_b += 2(a-y)
    w1 -= lr*d_w1/m; w2 -= lr*d_w2/m; b -= lr*d_b/m
```

## 4. Logistic Regression

이진 분류를 위한 가장 단순한 신경망입니다.

- $$\hat{y} = P(y = 1 \mid \mathbf{x}) = \sigma(\mathbf{w}^\top\mathbf{x} + b)$$
- BCE 손실 $$L(\hat{y}, y) = -y\log\hat{y} - (1 - y)\log(1 - \hat{y})$$
- Chain rule로 구한 gradient: $$\frac{\partial L}{\partial w_i} = (a - y)x_i$$, $$\frac{\partial L}{\partial b} = a - y$$

|      | Linear Regression                 | Logistic Regression                       |
| ---- | --------------------------------- | ----------------------------------------- |
| 문제 | Regression                        | Classification                            |
| 모델 | $$\mathbf{w}^\top\mathbf{x} + b$$ | $$\sigma(\mathbf{w}^\top\mathbf{x} + b)$$ |
| 손실 | Squared Error                     | BCE                                       |

두 모델의 gradient가 $$(a - y)x_i$$ 꼴로 같은 모양이라는 점을 다시 강조했습니다(Linear는 상수배 2가 붙음).

## 5. Programming Assignment 1 풀이

논리 AND 데이터로 데이터 준비 → 모델 → 학습 → 테스트 흐름을 다시 보고, 과제 요구사항(AND, OR, XOR 각각 데이터셋 구성, numpy 배열 사용, w와 b의 랜덤 초기화, 내적·덧셈 등 numpy 연산 활용)을 짚었습니다. 제가 제출한 풀이와 결과는 3-1차 글의 과제1 절에 정리해 두었습니다.
