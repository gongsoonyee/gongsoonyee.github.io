---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 10차 Shallow Neural Networks"
date: 2021-11-07 16:00:00 +0900
description: "인공지능 10차. 은닉층 하나짜리 신경망의 벡터화된 순전파, 비선형 활성화가 필요한 이유, sigmoid·tanh·ReLU·Leaky ReLU와 vanishing gradient, tanh 은닉층의 역전파 유도와 대칭 초기화 문제를 정리하고, XOR 신경망의 학습 코드에서 for loop를 걷어낸 과제3을 풀었습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
image: assets/images/2021-11-07-artificial-intelligence-10-shallow-neural-networks/xor-data-and-predictions.jpg
math: true
---

2021년 11월 7일

10차는 Logistic Regression에 은닉층을 하나 더한 **Shallow Neural Network**입니다. 과제1에서 Logistic Regression으로 풀리지 않았던 XOR을 이번에는 신경망으로 풉니다.

## 1. Logistic Regression의 한계

$$\hat{y} = \sigma(\mathbf{w}^\top\mathbf{x} + b)$$의 결정 경계는 직선(초평면)입니다. 그래서 XOR처럼 직선 하나로 나눌 수 없는 문제는 풀지 못합니다. 해결책은 모델을 더 복잡하게 만드는 것입니다.

## 2. 2-layer 신경망

입력층 $$\mathbf{a}^{[0]} = \mathbf{x}$$ → 은닉층 $$\mathbf{a}^{[1]}$$(예: 노드 4개) → 출력층 $$\hat{y} = a^{[2]}$$ 구조입니다. 은닉 노드 하나하나는 Logistic Regression과 같습니다.

$$z_i^{[1]} = \mathbf{w}_i^{[1]\top}\mathbf{x} + b_i^{[1]}, \quad a_i^{[1]} = \sigma(z_i^{[1]})$$

노드별 가중치 $$\mathbf{w}_i^{[1]\top}$$를 행으로 쌓아 행렬로 쓰면 한 번에 계산할 수 있습니다. 입력 차원이 m, 은닉 노드가 h개일 때 파라미터는 $$\mathbf{W}^{[1]} \in \mathbb{R}^{h \times m}$$, $$\mathbf{b}^{[1]} \in \mathbb{R}^h$$, $$\mathbf{w}^{[2]} \in \mathbb{R}^h$$, $$b^{[2]} \in \mathbb{R}$$입니다.

$$\mathbf{z}^{[1]} = \mathbf{W}^{[1]}\mathbf{x} + \mathbf{b}^{[1]}, \quad \mathbf{a}^{[1]} = g(\mathbf{z}^{[1]})$$

$$z^{[2]} = \mathbf{w}^{[2]\top}\mathbf{a}^{[1]} + b^{[2]}, \quad \hat{y} = a^{[2]} = \sigma(z^{[2]})$$

## 3. 비선형 활성화가 필요한 이유

활성화 없이 선형 변환만 쌓으면

$$\mathbf{z}^{[2]} = \mathbf{W}^{[2]}(\mathbf{W}^{[1]}\mathbf{x} + \mathbf{b}^{[1]}) + \mathbf{b}^{[2]} = \mathbf{W}'\mathbf{x} + \mathbf{b}'$$

이 되어 층을 아무리 쌓아도 선형 모델 하나와 같습니다. 선형 함수의 합성은 선형 함수입니다.

## 4. 활성화 함수

| 함수       | 식                                                      | 범위    | 도함수                            |
| ---------- | ------------------------------------------------------- | ------- | --------------------------------- |
| Sigmoid    | $$\frac{1}{1 + e^{-x}}$$                                | (0, 1)  | $$\sigma(1 - \sigma)$$, 최대 0.25 |
| tanh       | $$\frac{e^x - e^{-x}}{e^x + e^{-x}} = 2\sigma(2x) - 1$$ | (-1, 1) | $$1 - \tanh^2 x$$, 최대 1         |
| ReLU       | $$\max(0, x)$$                                          | [0, ∞)  | x < 0이면 0, x > 0이면 1          |
| Leaky ReLU | x < 0이면 $$ax$$ ($$a \ll 1$$, 예: 0.01), 아니면 $$x$$  | (-∞, ∞) | x < 0이면 a, x > 0이면 1          |

**Vanishing gradient**: 깊은 망에서는 chain rule로 미분값이 계속 곱해지는데, 그 값이 작으면 역전파되는 오차가 층을 지날수록 지수적으로 줄어듭니다. sigmoid의 도함수가 최대 0.25라는 점이 문제가 됩니다.

정해진 규칙은 없지만, 보통 출력층은 sigmoid, 은닉층은 tanh / ReLU / Leaky ReLU를 씁니다. 성능이 비슷하면 단순한 ReLU를 고릅니다.

## 5. 역전파 유도 (은닉층 = tanh)

파라미터 $$\theta = \{\mathbf{W}^{[1]}, \mathbf{b}^{[1]}, \mathbf{w}^{[2]}, b^{[2]}\}$$를 $$\theta := \theta - \eta\nabla J$$로 갱신합니다. 손실은 BCE입니다.

| 파라미터         | 편미분                                           |
| ---------------- | ------------------------------------------------ |
| $$b^{[2]}$$      | $$a^{[2]} - y$$ (BCE와 sigmoid 미분이 상쇄)      |
| $$w_i^{[2]}$$    | $$(a^{[2]} - y)a_i^{[1]}$$                       |
| $$b_i^{[1]}$$    | $$(a^{[2]} - y)w_i^{[2]}(1 - (a_i^{[1]})^2)$$    |
| $$W_{ij}^{[1]}$$ | $$(a^{[2]} - y)w_i^{[2]}(1 - (a_i^{[1]})^2)x_j$$ |

$$1 - (a_i^{[1]})^2$$는 tanh의 도함수입니다.

## 6. Gradient Descent와 초기화

파라미터를 랜덤 초기화하고, epoch마다 gradient 누적값을 0으로 둔 뒤 데이터 $$(x, y) \in D$$마다 위 편미분을 더하고, 마지막에 $$\theta \mathrel{-}= \eta \cdot d\theta / \lvert D \rvert$$로 갱신합니다.

**왜 랜덤 초기화인가**: 모든 가중치를 같은 값으로 두면 모든 은닉 노드의 gradient가 같아집니다($$\partial L / \partial b_1^{[1]} = \partial L / \partial b_2^{[1]} = \cdots$$). 그러면 노드들이 계속 똑같이 움직여 대칭이 깨지지 않으므로, 은닉 노드를 여러 개 둔 의미가 없어집니다.

## 7. 실습: XOR용 Shallow NN

numpy 슬라이싱, `numpy.where(condition, x, y)`(조건이 True면 x, 아니면 y), 조건 슬라이싱을 익힌 뒤 데이터 준비 → matplotlib 플로팅 → 모델 → 학습 → 테스트 순서로 진행했습니다. 숙제는 학습 코드를 for loop 없이 동작하도록 고치는 것이었고(2층 부분은 Logistic Regression 참고), 이것이 과제3입니다.

## 8. 과제3: Shallow NN에서 for loop 걷어내기

### 데이터

XOR 네 점을 기준으로 N = 1000개를 샘플링하고 가우시안 노이즈(scale 0.25)를 더한 뒤 클래스별 산점도로 확인했습니다.

### 모델 (입력 2, 은닉 3)

$$z_1 = W_1x + b_1, \quad a_1 = \tanh(z_1), \quad z_2 = W_2a_1 + b_2, \quad a_2 = \sigma(z_2)$$

### 학습 함수

은닉 유닛과 입력 차원에 대한 반복문을 원소별 곱과 `np.outer`로 바꿨습니다. 5절의 표를 벡터로 옮긴 것입니다.

```python
diff = a2 - y
db2 += diff
dW2 += a1*diff                                   # remove for loops
db1 += (1-a1**2)*model.W2*diff
dW1 += np.outer((1-a1**2)*model.W2*diff, x)      # remove for loops
```

- `(1-a1**2)`가 tanh의 도함수입니다.
- $$W_1$$의 gradient는 은닉층 오차 벡터와 입력 x의 외적입니다.
- 샘플에 대한 반복 `for x, y in zip(X, Y)`는 남겨 두었고, 누적 후 m으로 나눠 lr = 0.1로 갱신했습니다.

### 결과

| 입력  | 예측값 | XOR 정답 |
| ----- | ------ | -------- |
| (1,1) | 0.366  | 0        |
| (1,0) | 0.569  | 1        |
| (0,1) | 0.388  | 1        |
| (0,0) | 0.619  | 0        |

0.5를 기준으로 보면 (1,1)과 (1,0)은 맞지만 (0,1)과 (0,0)은 반대로 나왔습니다.

![노이즈를 더한 XOR 데이터 산점도(빨간 삼각형 0, 파란 X 1)와 네 입력에 대한 예측값]({{ '/assets/images/2021-11-07-artificial-intelligence-10-shallow-neural-networks/xor-data-and-predictions.jpg' | relative_url }})

이 과제의 벡터화 해설은 [12차 Deep Neural Networks](/artificial-intelligence-12-deep-neural-networks/)에서 이어집니다.
