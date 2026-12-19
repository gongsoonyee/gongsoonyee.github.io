---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 24차 SVM 3"
date: 2022-02-06 16:00:00 +0900
description: "인공지능 24차. SVM 정식화를 original·Lagrangian primal·dual 세 단계로 정리하고, soft margin과 kernel trick, polynomial kernel 전개로 본 암묵적 특징 매핑, scikit-learn SVC로 Iris를 분류하는 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2022년 2월 6일

24차는 SVM의 마지막 시간입니다. 지금까지의 정식화를 세 단계로 정리하고, kernel이 실제로 어떤 특징 매핑에 해당하는지 예제로 확인한 뒤 scikit-learn으로 실습합니다.

## 1. SVM 정식화 3단계

| 단계              | 식                                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Original          | $$\min_{\mathbf{w}, b}\frac{1}{2}\lVert \mathbf{w} \rVert_2^2$$ s.t. $$y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1$$                                                   |
| Lagrangian primal | $$\max_{\alpha \ge 0}\min_{\mathbf{w}, b}\ \frac{1}{2}\lVert \mathbf{w} \rVert_2^2 - \sum_i \alpha_i\left[y_i(\mathbf{w}^\top\mathbf{x}_i + b) - 1\right]$$           |
| Lagrangian dual   | $$\max_\alpha \sum_i \alpha_i - \frac{1}{2}\sum_i\sum_j \alpha_i\alpha_j y_i y_j \mathbf{x}_i^\top\mathbf{x}_j$$ s.t. $$\alpha_i \ge 0$$, $$\sum_i \alpha_i y_i = 0$$ |

> 강의자료의 Lagrangian primal에는 제약이 $$\alpha_i \ge 1$$로 되어 있지만, 라그랑주 승수 조건은 $$\alpha_i \ge 0$$이 맞습니다.

분류기는 $$\text{sign}(\mathbf{w}^{*\top}\mathbf{x} + b^*)$$, $$\mathbf{w}^* = \sum_i \alpha_i^* y_i \mathbf{x}_i$$입니다.

## 2. Soft Margin

$$\min\frac{1}{2}\lVert \mathbf{w} \rVert_2^2 + C\sum_i \xi_i \quad \text{s.t.}\ y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1 - \xi_i,\ \xi_i \ge 0$$

$$C\sum\xi_i$$로 예외를 최소화하며, 선형 분리가 불가능해도 해가 존재합니다.

## 3. Kernel Trick

입력 공간을 고차원 특징 공간 $$\phi(\mathbf{x})$$로 보내면 분리할 수 있습니다. dual의 $$\mathbf{x}_i^\top\mathbf{x}_j$$를 $$K(\mathbf{x}_i, \mathbf{x}_j) = \phi(\mathbf{x}_i)^\top\phi(\mathbf{x}_j)$$로 바꿉니다. Kernel 함수로는 Linear, Polynomial $$(\mathbf{x}_i^\top\mathbf{x}_j + 1)^p$$, Gaussian RBF $$\exp(-\lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2 / 2\sigma^2)$$, Sigmoid $$\tanh(\kappa\mathbf{x}_i^\top\mathbf{x}_j - \delta)$$가 있고, 그중 **RBF가 가장 널리 쓰입니다.**

### Polynomial kernel 예제 (p = 4, 1차원 입력)

$$K(x_i, x_j) = (x_ix_j + 1)^4 = x_i^4x_j^4 + 4x_i^3x_j^3 + 6x_i^2x_j^2 + 4x_ix_j + 1$$

이는 $$\Phi(x) = (x^4, 2x^3, \sqrt{6}x^2, 2x, 1)$$의 내적 $$\Phi(x_i)^\top\Phi(x_j)$$와 같습니다. 즉 kernel 값 하나만 계산하면 5차원 특징 공간으로 매핑해 내적한 것과 같은 결과를 얻습니다.

다중 클래스는 [23차](/artificial-intelligence-23-svm-2/)의 One-to-Rest / One-to-One을 씁니다.

## 4. 실습: scikit-learn SVC (Iris)

입력을 표준화한 뒤 UCI의 Iris 데이터셋을 `SVC`로 분류했습니다.

$$X' := \frac{X - \mu}{\sigma}$$

> 강의자료에는 분모가 $$\sigma^2$$로 되어 있지만, 표준화(`StandardScaler`)는 표준편차 $$\sigma$$로 나눕니다.

```python
from sklearn.svm import SVC
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score
```

`load_iris`로 데이터를 불러와 `train_test_split`으로 나누고, 설정을 바꿔 가며 학습한 테스트 정확도로 0.933, 1.000, 0.978이 나왔습니다.
