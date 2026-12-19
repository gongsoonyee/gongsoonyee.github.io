---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 12차 Deep Neural Networks"
date: 2021-11-21 16:00:00 +0900
description: "인공지능 12차. Shallow NN gradient의 벡터화 해설, 여러 은닉층을 쌓은 DNN의 순전파와 출력 유형별 활성화·손실(sigmoid/BCE, softmax/CE), parameter와 hyperparameter, SGD·mini-batch·batch GD 비교, PyTorch로 MNIST DNN을 만드는 흐름을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2021년 11월 21일

12차는 은닉층을 여러 개 쌓은 **Deep Neural Network**입니다. 먼저 Shallow NN 과제의 벡터화 해설을 보고, DNN 구조와 학습 방법, PyTorch 구현으로 넘어갑니다.

## 1. Shallow NN 과제 해설: 벡터화

[10차](/artificial-intelligence-10-shallow-neural-networks/)에서 원소 하나씩 구한 편미분($$\partial L / \partial b^{[2]} = a^{[2]} - y$$, $$\partial L / \partial w_i^{[2]} = (a^{[2]} - y)a_i^{[1]}$$ 등)을 벡터·행렬로 묶으면 for loop가 사라집니다. $$\odot$$는 원소별 곱입니다.

$$\nabla_{\mathbf{b}^{[1]}} = (a^{[2]} - y)\,\mathbf{w}^{[2]} \odot (1 - \mathbf{a}^{[1]} \odot \mathbf{a}^{[1]})$$

$$\nabla_{\mathbf{W}^{[1]}} = \nabla_{\mathbf{b}^{[1]}}\,\mathbf{x}^\top$$

과제3에서 `np.outer`로 쓴 부분이 바로 두 번째 식입니다.

## 2. Deep Neural Network

Logistic Regression → 은닉층 1개 → 2개 → 5개로 층을 늘려 갑니다. 은닉층 5개짜리의 순전파는 다음과 같습니다($$f$$는 ReLU 등).

$$\mathbf{a}^{[1]} = f(\mathbf{W}^{[1]}\mathbf{x} + \mathbf{b}^{[1]}), \quad \mathbf{a}^{[i]} = f(\mathbf{W}^{[i]}\mathbf{a}^{[i-1]} + \mathbf{b}^{[i]}) \ (i = 2, 3, 4)$$

$$\hat{y} = \mathbf{a}^{[5]} = \sigma(\mathbf{W}^{[5]}\mathbf{a}^{[4]} + \mathbf{b}^{[5]})$$

클래스가 여러 개면 마지막을 softmax로 바꿉니다: $$\hat{\mathbf{y}} = \text{softmax}(\mathbf{W}^{[5]}\mathbf{a}^{[4]} + \mathbf{b}^{[5]})$$

## 3. 출력 유형

|        | Binary classification                | n-ary classification                                                    |
| ------ | ------------------------------------ | ----------------------------------------------------------------------- |
| 출력   | 0 / 1                                | 1, …, n                                                                 |
| 활성화 | $$\sigma(x) = \frac{1}{1 + e^{-x}}$$ | $$\text{softmax}(\mathbf{x})_i = \frac{e^{x_i}}{\sum_{i'} e^{x_{i'}}}$$ |
| 손실   | BCE                                  | Cross entropy $$-\sum_i y_i\log\hat{y}_i$$                              |

Softmax 출력은 모든 원소가 0 이상이고 합이 1이므로 categorical(multinoulli) 분포로 볼 수 있습니다.

> 강의자료의 cross entropy 식은 $$-\sum_i \hat{y}_i\log y_i$$로 되어 있지만, 정답 $$y$$와 예측 $$\hat{y}$$의 자리가 바뀐 것으로 $$-\sum_i y_i\log\hat{y}_i$$가 맞습니다.

## 4. Parameter와 Hyperparameter

|             | Parameter                                     | Hyperparameter                          |
| ----------- | --------------------------------------------- | --------------------------------------- |
| 위치        | 모델 내부                                     | 모델 외부                               |
| 정하는 방법 | 데이터로 추정                                 | 데이터로 추정할 수 없음                 |
| 예          | $$\mathbf{W}^{[1]}, \mathbf{b}^{[1]}, \dots$$ | learning rate, 층 수, 층별 은닉 노드 수 |

## 5. SGD, Mini-batch, Batch GD

**SGD**는 전체 gradient $$\nabla J(\mathbf{w})$$를 샘플 하나의 $$\nabla J_i(\mathbf{w})$$로 근사합니다. epoch마다 데이터를 섞고 샘플마다 갱신합니다.

**Mini-batch GD**는 epoch마다 데이터를 섞은 뒤 $$n / \text{batch size}$$개 배치마다 $$\mathbf{w} := \mathbf{w} - \eta\nabla J_b(\mathbf{w})$$로 갱신합니다. 여기서 $$J_b = \sum_{(x_i, y_i) \in b} L(y_i, \hat{y}_i)$$입니다.

|            | SGD                              | Mini-batch | GD                            |
| ---------- | -------------------------------- | ---------- | ----------------------------- |
| Batch size | 1                                | 1 < b < n  | n                             |
| 특징       | 병렬화 어려움, 갱신 빠름, 불안정 | 중간       | 병렬화 쉬움, 비효율적, 안정적 |

## 6. PyTorch로 DNN 구현 (MNIST)

`torchvision.datasets`로 MNIST를 불러온 뒤 모델 → 학습 → 테스트 순서로 진행했습니다. 층 수와 노드 수를 하이퍼파라미터로 받는 DNN을 만들 때 두 가지 컨테이너를 씁니다.

- `nn.Sequential`: 생성자에 넘긴 순서대로 모듈을 연결합니다.
- `nn.ModuleList`: 서브모듈을 리스트로 보관합니다. 인덱싱이 되고, 안에 든 모듈이 모든 Module 메서드에 제대로 등록됩니다.

이어서 MNIST에서 층 수(2, 3, 4, 5)에 따른 정확도를 그래프로 그리는 DNN 과제가 나왔습니다(힌트: `self.l_layers = ModuleList(self.l_layers)`).
