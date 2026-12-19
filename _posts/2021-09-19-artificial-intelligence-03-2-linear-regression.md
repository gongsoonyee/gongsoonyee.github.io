---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 3-2차 Linear Regression"
date: 2021-09-19 16:00:00 +0900
description: "인공지능 3-2차. Linear Regression과 Logistic Regression의 모델·손실을 비교하고, 계산 그래프로 Linear Regression의 gradient를 유도해 Gradient Descent 학습 의사코드로 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2021년 9월 19일

3-2차는 지난 시간의 Logistic Regression 유도를 그대로 Linear Regression에 적용해 봅니다. 두 모델은 모델 식과 손실만 다르고 학습 절차는 같습니다.

## 1. 두 모델 비교

|          | Linear Regression                                 | Logistic Regression                                  |
| -------- | ------------------------------------------------- | ---------------------------------------------------- |
| 문제     | Regression                                        | Classification                                       |
| 모델     | $$\hat{y} = \mathbf{w}^\top\mathbf{x} + b$$       | $$\hat{y} = \sigma(\mathbf{w}^\top\mathbf{x} + b)$$  |
| 파라미터 | $$\mathbf{w} \in \mathbb{R}^n, b \in \mathbb{R}$$ | 동일                                                 |
| 손실     | Squared error $$L = (y - \hat{y})^2$$             | BCE $$L = -y\log\hat{y} - (1 - y)\log(1 - \hat{y})$$ |

비용 함수는 둘 다 손실의 평균 $$J(\mathbf{w}, b) = \frac{1}{m}\sum_{i=1}^{m} L(\hat{y}^{(i)}, y^{(i)})$$입니다.

## 2. 계산 그래프로 gradient 구하기

Logistic Regression은 $$z = w_1x_1 + w_2x_2 + b$$, $$a = \sigma(z)$$를 거쳐 $$\frac{dL}{dw_i} = \frac{dL}{da}\frac{da}{dz}\frac{dz}{dw_i}$$로 미분했습니다.

Linear Regression은 sigmoid가 없으므로 한 단계가 줄어듭니다. $$a = w_1x_1 + w_2x_2 + b$$, $$L = (y - a)^2$$이면

$$\frac{dL}{dw_i} = \frac{dL}{da}\frac{da}{dw_i} = -2(y - a)x_i, \quad \frac{dL}{db} = -2(y - a)$$

m개 샘플에 대해서는 평균을 냅니다.

$$\frac{\partial J}{\partial w_j} = \frac{1}{m}\sum_{i} 2(a^{(i)} - y^{(i)})x_j^{(i)}, \quad \frac{\partial J}{\partial b} = \frac{1}{m}\sum_{i} 2(a^{(i)} - y^{(i)})$$

Logistic Regression의 $$(a - y)x_i$$와 형태가 거의 같다는 점이 눈에 띕니다.

## 3. 학습 의사코드

```text
w, b 랜덤 초기화; lr = 0.1
for e in 1..n_epochs:
    J = 0; d_w1 = 0; d_w2 = 0; d_b = 0
    for i in 1..m:
        a = w1*x1(i) + w2*x2(i) + b
        d_w1 += 2(a - y)x1(i); d_w2 += 2(a - y)x2(i); d_b += 2(a - y)
    w1 -= lr*d_w1/m; w2 -= lr*d_w2/m; b -= lr*d_b/m
```

> 강의자료 의사코드에는 `a = σ(z)`로 되어 있지만, Linear Regression에서는 활성화 없이 $$a = z$$가 맞습니다.
