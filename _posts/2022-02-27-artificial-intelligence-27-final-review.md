---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 27차 Final Review"
date: 2022-02-27 16:00:00 +0900
description: "인공지능 27차. 기말 범위를 정리하고, K-means 손 계산, overfitting 방지법과 precision·recall·F1, PyTorch 텐서 연산, Decision Tree 정보량, Shallow NN 역전파, soft margin SVM 정식화 예상 문제를 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 2월 27일

27차는 기말 대비 총정리입니다. 시험 범위를 확인하고, 주제별로 예시 문제를 풀어 봤습니다.

## 1. 시험 범위

- 알고리즘: Linear Regression, Logistic Regression, K-NN, Naive Bayes, Decision Trees, SVM, MLP, K-means, DBSCAN, Apriori, PCA, t-SNE, Q-Learning
- 기타: Machine learning basics, PyTorch

## 2. Clustering: K-means (K = 3)

| 단계      | A                | B                      | C                   |
| --------- | ---------------- | ---------------------- | ------------------- |
| 초기 군집 | (-1,-1), (-4,-2) | (-3,-1), (2,-2)        | (0,0), (3,2), (4,0) |
| 중심      | (-2.5, -1.5)     | (-0.5, -1.5)           | (7/3, 2/3)          |
| 재배정    | (-4,-2), (-3,-1) | (-1,-1), (0,0), (2,-2) | (3,2), (4,0)        |
| 새 중심   | (-3.5, -1.5)     | (1/3, -1.0)            | (3.5, 1.0)          |
| 재배정    | 변화 없음        | 변화 없음              | 변화 없음 → 종료    |

[6차](/artificial-intelligence-06-clustering-1/)의 예제와 같은 방식입니다.

## 3. Machine learning basics

- **Overfitting**: 학습 데이터에서는 성능이 좋지만 그 외 데이터에서는 나쁜 상황
- 방지법: Decision tree는 pruning, 신경망은 regularization, 반복 알고리즘은 early stopping 등
- 혼동 행렬 지표

$$\text{Precision} = \frac{TP}{TP + FP}, \quad \text{Recall} = \frac{TP}{TP + FN}, \quad F1 = \frac{2 \times \text{precision} \times \text{recall}}{\text{precision} + \text{recall}}$$

## 4. PyTorch

`X = tensor([[2, 0], [3, 1]])`일 때

- `X.T` → `[[2, 3], [0, 1]]`
- `X.view(1, -1)` → `[[2, 0, 3, 1]]`

## 5. Decision Tree

price, maintenance, safety로 decision을 정하는 4건짜리 데이터에서 $$\text{Info}_{price}(D)$$를 구하는 문제가 나왔습니다.

## 6. Neural Network

Shallow NN $$z^{[1]} = W^{[1]}x + b^{[1]}$$, $$a^{[1]} = \tanh(z^{[1]})$$, $$z^{[2]} = w^{[2]\top}a^{[1]} + b^{[2]}$$, $$\hat{y} = \sigma(z^{[2]})$$에서 $$\partial L(a^{[2]}, y) / \partial b^{[2]}$$를 묻는 문제입니다. 참고식으로 $$\sigma'(x) = \sigma(x)(1 - \sigma(x))$$, $$\tanh'(x) = 1 - \tanh^2 x$$가 주어졌습니다. 답은 슬라이드에 없지만, [10차](/artificial-intelligence-10-shallow-neural-networks/)에서 유도한 대로 BCE와 sigmoid 미분이 상쇄되어 $$a^{[2]} - y$$입니다.

## 7. SVM

Hard margin 정식화에 soft margin을 더한 문제 정의를 쓰는 문제입니다.

$$\min_{\mathbf{w}, b}\ \frac{1}{2}\lVert \mathbf{w} \rVert_2^2 + C\sum_i \xi_i \quad \text{s.t.}\ y_i(\mathbf{w}^\top\mathbf{x}_i + b) \ge 1 - \xi_i,\ \xi_i \ge 0$$

기말 텀프로젝트(추천 시스템)는 다음 글에 정리했습니다.
