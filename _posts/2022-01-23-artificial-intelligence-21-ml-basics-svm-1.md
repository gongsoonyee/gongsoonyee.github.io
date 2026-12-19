---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 21차 ML Basics & SVM 1"
date: 2022-01-23 16:00:00 +0900
description: "인공지능 21차. Train/Valid/Test 분할과 early stopping, generalization 개념을 정리하고, margin을 최대화하는 Linear SVM의 정식화와 제약 최적화, Lagrangian dual로 푸는 흐름을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 1월 23일

21차는 머신러닝 실무의 기본 개념을 짚고, **Support Vector Machine(SVM)**을 시작합니다.

## 1. Train / Valid / Test

응용 머신러닝은 층 수, 은닉 노드 수, learning rate, 활성화 함수 같은 하이퍼파라미터를 바꿔 가며 반복하는 과정입니다. 그래서 데이터를 세 가지로 나눕니다.

| 세트        | 용도                |
| ----------- | ------------------- |
| Train       | 파라미터 학습       |
| Valid (Dev) | 하이퍼파라미터 튜닝 |
| Test        | 최종 평가           |

- **Early stopping**: "몇 epoch까지 학습할지"도 하이퍼파라미터입니다.
- **분포 불일치 주의**: Train은 웹에서 모은 고양이 사진, Dev/Test는 앱 사용자가 찍은 사진처럼 분포가 다를 수 있습니다. 적어도 Dev와 Test는 같은 분포여야 합니다.
- **Generalization performance**: 학습된 모델이 학습에 쓰지 않은(out-of-sample) 데이터에서 내는 성능입니다.
- Overfitting을 피하는 방법: regularization(weight decay), early stopping, 모델 크기 줄이기 등

## 2. SVM 개요

Vapnik 등(1992)이 제안했고, 선형·비선형 데이터 모두 분류할 수 있습니다.

| 장점                                           | 단점                           |
| ---------------------------------------------- | ------------------------------ |
| 좋은 일반화 성능                               | 대규모 데이터에 부적합         |
| 차원 수가 샘플 수보다 많은 고차원에서도 효과적 | 확률 추정을 직접 제공하지 않음 |

손글씨 숫자 인식, 객체 인식, 화자 식별, 시계열 예측 등에 쓰이며, 예로 기온과 습도로 테니스를 칠지 분류하는 문제를 들었습니다.

## 3. Linear SVM

데이터 $$\langle \mathbf{x}_i, y_i \rangle$$, $$\mathbf{x}_i \in \mathbb{R}^d$$, $$y_i \in \{-1, +1\}$$에 대해 좋은 분리 초평면 $$\mathbf{w}^\top\mathbf{x} + b = 0$$을 찾습니다. 두 클래스를 나누는 초평면은 여러 개일 수 있는데, 그중 **margin이 가장 큰** 것을 고릅니다. 학습 데이터에 대한 margin을 최대화하는 것이 generalization error를 최소화하는 것으로 이어진다는 것이 SVM의 아이디어입니다.

- 경계: $$\mathbf{w}^\top\mathbf{x} + b = \pm 1$$
- 조건: $$y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1$$
- Margin $$= \frac{1}{\lVert \mathbf{w} \rVert_2}$$ (점과 초평면 사이 거리 공식으로 구함)

따라서 margin 최대화는 $$\lVert \mathbf{w} \rVert$$ 최소화와 같습니다.

## 4. 제약 최적화

$$\min_{\mathbf{w}, b}\ \frac{1}{2}\lVert \mathbf{w} \rVert_2^2 \quad \text{s.t.}\ y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1,\ i = 1, \dots, n$$

학습할 파라미터는 $$\mathbf{w}, b$$이고, 제약을 만족하면 학습 데이터를 완벽히 분리합니다. 이 문제를 Lagrangian formulation으로 바꾸고, 다시 **Lagrangian dual**로 바꾸면 quadratic programming(convex optimization)으로 풀 수 있습니다. dual 형태는 [23차 SVM 2](/artificial-intelligence-23-svm-2/)에서 다룹니다.

## 5. 새 데이터 분류

최적해 $$\mathbf{w}^*, b^*$$를 구하면 새 데이터는 초평면의 어느 쪽에 있는지로 분류합니다.

$$f(\mathbf{x}, \mathbf{w}^*, b^*) = \text{sign}(\mathbf{w}^{*\top}\mathbf{x} + b^*)$$
