---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 15차 Review 2 MLP"
date: 2021-12-12 16:00:00 +0900
description: "인공지능 15차. 기말 대비 복습 2로, Logistic Regression의 한계에서 출발한 Shallow NN과 MLP, 비선형 활성화의 필요성, 활성화 함수, 출력 유형별 활성화·손실, PyTorch Module 학습 흐름을 다시 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2021년 12월 12일

복습 두 번째는 **MLP(다층 퍼셉트론)**입니다. [10차](/artificial-intelligence-10-shallow-neural-networks/), [11차](/artificial-intelligence-11-nns-in-pytorch/), [12차](/artificial-intelligence-12-deep-neural-networks/) 내용을 한 흐름으로 묶었습니다.

## 1. Logistic Regression의 한계 → Shallow NN

$$\hat{y} = \sigma(\mathbf{w}^\top\mathbf{x} + b)$$로는 복잡한 결정 경계를 표현할 수 없으니 "더 복잡하게 만든다"는 것이 출발점입니다. 은닉층 하나짜리 신경망의 순전파는 다음과 같습니다.

$$\mathbf{z}^{[1]} = \mathbf{W}^{[1]}\mathbf{x} + \mathbf{b}^{[1]}, \quad \mathbf{a}^{[1]} = g(\mathbf{z}^{[1]}), \quad z^{[2]} = \mathbf{w}^{[2]\top}\mathbf{a}^{[1]} + b^{[2]}, \quad \hat{y} = \sigma(z^{[2]})$$

파라미터는 $$\mathbf{W}^{[1]} \in \mathbb{R}^{h \times m}$$, $$\mathbf{b}^{[1]} \in \mathbb{R}^h$$, $$\mathbf{w}^{[2]} \in \mathbb{R}^h$$, $$b^{[2]} \in \mathbb{R}$$입니다.

## 2. 비선형 활성화가 필요한 이유

$$\mathbf{z}_2 = \mathbf{W}_2(\mathbf{W}_1\mathbf{x} + \mathbf{b}_1) + \mathbf{b}_2 = \mathbf{W}'\mathbf{x} + \mathbf{b}'$$

선형 함수의 합성은 선형 함수이므로, 비선형 활성화가 없으면 층을 쌓는 의미가 없습니다.

## 3. 활성화 함수

정해진 규칙은 없지만 보통 출력층은 sigmoid, 은닉층은 tanh / ReLU / Leaky ReLU를 씁니다.

| 함수       | 식                                                      | 범위    | 도함수                            |
| ---------- | ------------------------------------------------------- | ------- | --------------------------------- |
| tanh       | $$\frac{e^x - e^{-x}}{e^x + e^{-x}} = 2\sigma(2x) - 1$$ | (-1, 1) | $$1 - \tanh^2 x$$ (0 초과 1 이하) |
| ReLU       | $$\max(0, x)$$                                          | [0, ∞)  | x < 0이면 0, x > 0이면 1          |
| Leaky ReLU | x < 0이면 $$ax$$ ($$a \ll 1$$, 예: 0.01)                | (-∞, ∞) | a 또는 1                          |

## 4. Deep Neural Network와 출력 유형

은닉층을 1, 2, 5개로 늘린 구조에서 $$\mathbf{a}^{[i]} = f(\mathbf{W}^{[i]}\mathbf{a}^{[i-1]} + \mathbf{b}^{[i]})$$를 반복하고, 마지막 층에서 sigmoid나 softmax를 씌웁니다.

|        | Binary        | n-ary Classification                                                    |
| ------ | ------------- | ----------------------------------------------------------------------- |
| 출력   | 0 / 1         | 1, …, n                                                                 |
| 활성화 | $$\sigma(x)$$ | $$\text{softmax}(\mathbf{x})_i = \frac{e^{x_i}}{\sum_{i'} e^{x_{i'}}}$$ |
| 손실   | BCE           | Cross entropy                                                           |

Softmax는 각 값이 0 이상이고 합이 1이라 categorical(multinoulli) 분포가 됩니다.

## 5. PyTorch

Module은 계산 그래프의 노드나 서브그래프이고, autograd와 통합되어 있으며 저장·복원과 CPU/GPU 이동이 쉽습니다. `nn.Linear(4, 3)`, `nn.Linear(3, 1)` 같은 모듈을 쌓아 모델을 만들고, 다음 흐름으로 학습합니다.

```python
model = YourModel()
optimizer = torch.optim.SGD(model.parameters(), lr=learning_rate)
y_hat = model(input)            # forward
loss = compute_loss(y, y_hat)   # 직접 구현
model.zero_grad()
loss.backward()
optimizer.step()
```

MNIST 예제는 `torchvision.datasets`로 데이터를 불러와 모델 → 학습 → 테스트 순서로 진행했습니다.
