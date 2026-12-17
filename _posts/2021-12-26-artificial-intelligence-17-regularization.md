---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 17차_Regularization"
date: 2021-12-26 16:00:00 +0900
description: "인공지능 17차. Matrix Factorization 실험에서 관찰한 overfitting을 출발점으로 L2/L1 regularization, 신경망의 Frobenius norm 규제와 weight decay, L2와 가우시안 prior의 관계, PyTorch의 weight_decay 설정을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 머신러닝 ]
math: true
---

2021년 12월 26일 · @gongsoonyee

17차는 **Regularization**입니다. 지난 시간의 Matrix Factorization을 실제로 학습해 보면 overfitting이 생기는데, 이를 줄이는 방법으로 비용 함수에 파라미터 크기 항을 더합니다.

## 1. Matrix Factorization의 overfitting

규제항이 없는 MF 목적함수는 다음과 같습니다.

$$J(U, V) = \sum_i^N\sum_j^M I_{ij}(r_{ij} - \mathbf{u}_i^\top\mathbf{v}_j)^2, \quad U \in \mathbb{R}^{k \times N}, V \in \mathbb{R}^{k \times M}$$

Adam, lr = 0.01, K = 16으로 학습한 loss 그래프에서 epoch이 늘수록 train loss는 계속 줄지만 test loss는 어느 시점부터 다시 커졌습니다. 전형적인 **overfitting**입니다.

## 2. Logistic Regression의 regularization

$$J(\mathbf{w}, b) = \underbrace{\frac{1}{m}\sum_{i=1}^{m} L(\hat{y}^{(i)}, y^{(i)})}_{\text{prediction cost}} + \underbrace{\frac{\lambda}{2m}\lVert \mathbf{w} \rVert_2^2 + \frac{\lambda}{2m}b^2}_{\text{regularization}}$$

- L2: $$\lVert \mathbf{w} \rVert_2^2 = \sum_j w_j^2$$
- L1: $$\lVert \mathbf{w} \rVert_1 = \sum_j \lvert w_j \rvert$$

## 3. 신경망의 regularization

층마다 가중치 행렬의 **Frobenius norm** 제곱을 더합니다.

$$J = \frac{1}{m}\sum_i L(\hat{y}^{(i)}, y^{(i)}) + \frac{\lambda}{2m}\sum_{l=1}^{L}\lVert \mathbf{W}^{[l]} \rVert_F^2, \quad \lVert \mathbf{W}^{[l]} \rVert_F^2 = \sum_i\sum_j (W_{i,j}^{[l]})^2$$

$$\mathbf{W}^{[l]} := \mathbf{W}^{[l]} - \eta\left(\nabla J_{pred} + \frac{\lambda}{m}\mathbf{W}^{[l]}\right)$$

매번 가중치를 자기 크기에 비례해 조금씩 줄이므로 **weight decay**라고도 부릅니다.

> 강의자료의 업데이트 식에는 규제항 미분이 $$\frac{\lambda}{2m}\mathbf{W}^{[l]}$$로 되어 있지만, $$\frac{\lambda}{2m}\lVert \mathbf{W} \rVert_F^2$$를 미분하면 $$\frac{\lambda}{m}\mathbf{W}$$가 맞습니다.

## 4. Matrix Factorization의 regularization

$$J(U, V) = \sum_i\sum_j I_{ij}(r_{ij} - \mathbf{u}_i^\top\mathbf{v}_j)^2 + \frac{\lambda}{2}\lVert U \rVert_F^2 + \frac{\lambda}{2}\lVert V \rVert_F^2$$

## 5. L2 regularization과 확률

각 가중치가 $$W_{ij} \sim N(0, 1/\lambda)$$를 따른다고 가정하면, 로그 우도는 $$-\frac{\lambda}{2}W_{ij}^2$$에 상수를 더한 것입니다. 따라서 L2 항을 최소화하는 것은 가중치에 **가우시안 prior**를 둔 최대우도 추정과 같습니다.

## 6. PyTorch에서의 L2

손실에 규제항을 직접 더할 수도 있지만, optimizer를 만들 때 `weight_decay`를 지정하는 방법이 권장되었습니다.

## 7. 왜 overfitting이 줄어드는가

가중치 $$\mathbf{W}$$가 작아지면 $$\mathbf{z}^{[i]} = \mathbf{W}^{[i]}\mathbf{a}^{[i-1]} + \mathbf{b}^{[i]}$$가 작은 범위에 머뭅니다. 그러면 tanh 같은 활성화가 선형에 가까운 구간에서 동작해 모델 전체가 단순해집니다.

실제로 MF에 weight decay $$10^{-5}$$를 적용한 곡선(Train-Reg / Test-Reg)에서는 test loss가 다시 커지는 현상이 완화되었습니다.
