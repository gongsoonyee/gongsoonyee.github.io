---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 23차 SVM 2"
date: 2022-01-30 16:00:00 +0900
description: "인공지능 23차. Hard margin SVM의 Lagrangian dual, slack 변수를 둔 soft margin SVM과 C의 역할, 고차원 매핑을 kernel로 대신하는 kernel trick과 대표 kernel, 다중 클래스 SVM, SVM과 신경망 비교를 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 1월 30일

23차는 SVM의 두 번째 시간입니다. 지난 시간의 hard margin 문제를 dual로 바꿔 보고, 선형 분리가 안 되는 데이터를 다루는 두 가지 방법인 **soft margin**과 **kernel trick**을 배웁니다.

## 1. Hard margin 복습

$$\min \frac{1}{2}\lVert \mathbf{w} \rVert_2^2 \quad \text{s.t.}\ y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1$$

손실 $$\frac{1}{2}\lVert \mathbf{w} \rVert^2$$을 줄이는 것은 margin $$\frac{1}{\lVert \mathbf{w} \rVert}$$을 키우는 것이고, 제약은 두 경계($$\pm 1$$) 사이에 데이터가 하나도 없다는 뜻입니다.

## 2. Lagrangian Dual

$$\max_{\alpha}\ \sum_{i=1}^{n}\alpha_i - \frac{1}{2}\sum_{i=1}^{n}\sum_{j=1}^{n}\alpha_i\alpha_j y_i y_j \mathbf{x}_i^\top\mathbf{x}_j \quad \text{s.t.}\ \alpha_i \ge 0,\ \sum_i \alpha_i y_i = 0$$

> 강의자료에는 이 식이 "minimize"로 되어 있지만, 이 형태의 dual은 maximize 문제입니다(부호를 바꾸면 minimize로 쓸 수 있습니다).

해 $$\alpha^*$$를 구하면 $$\mathbf{w}^* = \sum_i \alpha_i^* y_i \mathbf{x}_i$$이고, 분류기는 $$f(\mathbf{x}) = \text{sign}(\mathbf{w}^{*\top}\mathbf{x} + b^*)$$입니다. dual에서 데이터가 내적 $$\mathbf{x}_i^\top\mathbf{x}_j$$로만 등장한다는 점이 뒤의 kernel trick으로 이어집니다.

## 3. Soft Margin SVM

선형 분리가 불가능한 데이터는 경계를 넘는 정도를 slack 변수 $$\xi_i$$로 허용합니다.

$$\min_{\mathbf{w}, b}\ \frac{1}{2}\lVert \mathbf{w} \rVert_2^2 + C\sum_{i=1}^{n}\xi_i \quad \text{s.t.}\ y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1 - \xi_i,\ \xi_i \ge 0$$

- $$C\sum\xi_i$$는 예외를 최소화하는 항입니다.
- C가 크면 training error를 적게 허용하고, 작으면 많이 허용합니다.
- 선형 분리가 불가능해도 해가 존재합니다. 선형 분리가 가능한 문제에서도 soft margin이 더 나은 경계를 줄 수 있습니다.

## 4. Kernel Trick

너무 어려운 데이터는 고차원으로 보내면 분리할 수 있습니다. 예: $$\phi(\mathbf{x}) = (x_1^2, x_2^2, \sqrt{2}x_1x_2)$$. 차원이 충분히 높으면 일반적으로 선형 분리가 가능합니다(N개 점은 N-1차원 이상에서 분리 가능).

dual의 $$\mathbf{x}_i^\top\mathbf{x}_j$$를 $$\phi(\mathbf{x}_i)^\top\phi(\mathbf{x}_j)$$로 바꾸고, 이를 다시 kernel 함수 $$K(\mathbf{x}_i, \mathbf{x}_j)$$로 대신합니다. 매핑 $$\phi$$를 직접 계산하지 않아도 됩니다.

| Kernel              | 식                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------- |
| Linear              | $$K = \mathbf{x}_i^\top\mathbf{x}_j$$                                                   |
| Polynomial (차수 p) | $$K = (\mathbf{x}_i^\top\mathbf{x}_j + 1)^p$$                                           |
| Gaussian (RBF)      | $$K = \exp\left(-\frac{\lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2}{2\sigma^2}\right)$$ |
| Sigmoid             | $$K = \tanh(\kappa\mathbf{x}_i^\top\mathbf{x}_j - \delta)$$                             |

## 5. Multi-class SVM

SVM은 이진 분류기라 다중 클래스는 이진 문제 여러 개로 나눕니다.

| 방식        | 모델                                                             | 예측                        |
| ----------- | ---------------------------------------------------------------- | --------------------------- |
| One-to-Rest | 클래스마다 "그 클래스 vs 나머지", 모델 수 = 클래스 수            | confidence가 가장 높은 모델 |
| One-to-One  | 클래스 쌍마다 하나, 모델 수 $$\frac{n(n-1)}{2}$$ (4클래스면 6개) | 투표                        |

## 6. SVM vs Neural Network

| SVM                            | Neural Network                        |
| ------------------------------ | ------------------------------------- |
| Deterministic                  | Nondeterministic                      |
| 좋은 일반화 성질               | 일반화는 잘 되지만 수학적 기반이 약함 |
| QP로 batch 학습, 학습이 어려움 | incremental 학습이 쉬움               |
| kernel로 복잡한 함수 학습      | 복잡한 함수는 MLP로                   |
