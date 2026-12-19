---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 3-1차 Basic Models"
date: 2021-09-12 16:00:00 +0900
description: "인공지능 3-1차. 학습 유형, Linear Regression과 Gradient Descent, Logistic Regression의 모델·BCE 손실·계산 그래프 기반 미분을 정리하고, AND/OR/XOR을 Logistic Regression으로 학습한 과제1을 풀었습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
image: assets/images/2021-09-12-artificial-intelligence-03-1-basic-models/logic-gate-loss-curves.png
math: true
---

2021년 9월 12일

3-1차는 머신러닝의 가장 기본 모델인 **Linear Regression**과 **Logistic Regression**을 다룹니다. Logistic Regression의 미분을 계산 그래프로 직접 유도하고, 이를 numpy로 구현하는 과제1로 이어졌습니다.

## 1. 학습 유형

| 유형                   | 내용                                                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| Supervised Learning    | 정답(label)이 있는 데이터로 학습. 범주를 맞히는 **Classification**과 수치를 맞히는 **Regression**으로 나뉨 |
| Unsupervised Learning  | 정답 없이 데이터의 구조를 찾음                                                                             |
| Reinforcement Learning | 환경과 상호작용하며 보상을 최대화                                                                          |

## 2. Linear Regression

수치를 예측하는 고전 통계 기법(1805년부터 쓰임)입니다. 입력도 출력도 수치이고, 예로 광고비로 매출을 예측하는 문제를 들었습니다.

학습 데이터 $$D = \{(x_1, y_1), \dots, (x_n, y_n)\}$$가 주어지면, 평균 제곱 오차를 최소화하는 $$w, b$$를 찾습니다.

$$E(w, b) = \frac{1}{n}\sum_{i=1}^{n}\left(y_i - (w x_i + b)\right)^2$$

입력이 여러 개면 Multivariate Linear Regression이 됩니다.

## 3. Gradient Descent

비용 함수 $$J$$를 최소화하는 반복 알고리즘입니다. $$\eta$$는 learning rate입니다.

- 스칼라: $$w := w - \eta \frac{dJ(w)}{dw}$$
- 벡터: $$\theta := \theta - \eta \nabla_\theta J(\theta)$$

## 4. Logistic Regression

이진 분류(예: 고양이 사진이면 1, 아니면 0)를 위한 단순한 모델로, 가장 단순한 신경망이라고도 볼 수 있습니다. **Model = Architecture + Parameters**라는 관점으로 설명합니다.

- 입력 $$\mathbf{x} \in \mathbb{R}^n$$, 출력 $$y \in \{0, 1\}$$
- 원하는 것: $$\hat{y} = P(y = 1 \mid \mathbf{x})$$, 즉 $$0 \le \hat{y} \le 1$$
- $$\hat{y} = \mathbf{w}^\top\mathbf{x} + b$$로는 범위가 맞지 않으므로 sigmoid를 씌웁니다.

$$\hat{y} = \sigma(\mathbf{w}^\top\mathbf{x} + b), \quad \sigma(z) = \frac{1}{1 + e^{-z}}$$

파라미터는 $$\Theta = \{\mathbf{w}, b\}$$이고 $$\sigma(-\infty) = 0$$, $$\sigma(+\infty) = 1$$입니다.

### 손실과 비용

손실 함수로 **Binary Cross Entropy**를 씁니다.

$$L(\hat{y}, y) = -y\log\hat{y} - (1 - y)\log(1 - \hat{y})$$

$$y = 1$$이면 $$-\log\hat{y}$$, $$y = 0$$이면 $$-\log(1 - \hat{y})$$만 남습니다. m개 샘플에 대한 비용 함수는 손실의 평균입니다.

$$J(\mathbf{w}, b) = \frac{1}{m}\sum_{i=1}^{m} L(\hat{y}^{(i)}, y^{(i)})$$

이 $$J$$를 최소화하는 $$\mathbf{w}, b$$를 Gradient Descent로 찾습니다.

## 5. 계산 그래프와 Chain Rule

$$J(a, b, c) = 3(a + bc)$$를 $$u = bc$$, $$v = a + u$$, $$J = 3v$$로 쪼갠 계산 그래프를 예로 듭니다. $$a = 5, b = 3, c = 2$$이면 $$u = 6$$, $$v = 11$$, $$J = 33$$입니다.

뒤에서부터 chain rule로 미분을 전달합니다.

| 미분      | 계산                                       | 값  |
| --------- | ------------------------------------------ | --- |
| $$dJ/da$$ | $$\frac{dJ}{dv}\frac{dv}{da} = 3 \cdot 1$$ | 3   |
| $$dJ/db$$ | $$\frac{dJ}{du}\frac{du}{db} = 3 \cdot c$$ | 6   |
| $$dJ/dc$$ | $$\frac{dJ}{du}\frac{du}{dc} = 3 \cdot b$$ | 9   |

## 6. Logistic Regression의 미분

필요한 두 가지 미분은 $$\frac{d}{dx}\log x = \frac{1}{x}$$, $$\frac{d}{dx}\sigma(x) = \sigma(x)(1 - \sigma(x))$$입니다.

입력이 두 개일 때 $$z = w_1x_1 + w_2x_2 + b$$, $$a = \sigma(z)$$, $$L(a, y) = -y\log a - (1 - y)\log(1 - a)$$입니다.

$$\frac{dL}{dw_i} = \frac{dL}{da}\frac{da}{dz}\frac{dz}{dw_i} = \left(-\frac{y}{a} + \frac{1 - y}{1 - a}\right)a(1 - a)x_i = (a - y)x_i$$

같은 방식으로 $$\frac{dL}{db} = a - y$$입니다. BCE와 sigmoid의 미분이 깔끔하게 상쇄되는 것이 핵심입니다. m개 샘플에서는 이를 평균합니다.

$$\frac{\partial J}{\partial w_k} = \frac{1}{m}\sum_{i=1}^{m}(\hat{y}^{(i)} - y^{(i)})x_k^{(i)}, \quad \frac{\partial J}{\partial b} = \frac{1}{m}\sum_{i=1}^{m}(\hat{y}^{(i)} - y^{(i)})$$

```text
w, b 랜덤 초기화; lr = 0.1
for e = 1 to n_epoch:
    J = 0; d_w1 = 0; d_w2 = 0; d_b = 0
    for i = 1 to m:
        z = w1*x1(i) + w2*x2(i) + b
        a = σ(z)
        d_w1 += (a - y(i)) * x1(i)
        d_w2 += (a - y(i)) * x2(i)
        d_b  += (a - y(i))
    w1 -= lr * d_w1 / m
    w2 -= lr * d_w2 / m
    b  -= lr * d_b / m
```

## 7. 실습: 논리 AND

$$y = x_1 \text{ AND } x_2$$ 진리표(00→0, 01→0, 10→0, 11→1)로 데이터 준비 → 모델 → 학습 → 테스트 순서의 Python 코드를 따라갔습니다. 과제에 필요한 numpy 사용법(리스트로 초기화, 내적, 덧셈, 스칼라 곱, $$N(0, 1)$$ 랜덤 초기화)도 함께 소개했습니다.

## 8. 과제1: Boolean 연산자 Logistic Regression

### 요구사항

- AND, OR, XOR 각각에 대해 데이터셋을 만들고 Logistic Regression 모델을 학습합니다(어떤 연산자는 학습이 안 될 수 있다는 힌트가 있었습니다).
- numpy 배열을 쓰고 x, y는 리스트로, w, b는 랜덤으로 초기화합니다.
- 제출: 짧은 보고서와 소스 코드. 연산자마다 loss 그래프(learning rate 3개 이상), 예측 결과를 포함합니다.

### 실험 조건

learning rate를 0.01, 0.1, 1, 10으로 10배씩 키우고 epoch은 10000으로 통일했습니다.

```python
X = [(0,0), (1,0), (0,1), (1,1)]
Y_AND = [0, 0, 0, 1]
Y_OR  = [0, 1, 1, 1]
Y_XOR = [0, 1, 1, 0]
```

### 학습 코드

모델은 $$z = \mathbf{w} \cdot \mathbf{x} + b$$, $$a = \sigma(z)$$이고, 위에서 유도한 gradient를 그대로 numpy로 옮겼습니다.

```python
for x, y in zip(X, Y):
    a = model.predict(x)
    if y == 1: cost -= log(a)
    else:      cost -= log(1-a)
    dw0 += np.inner((a-y), x[0]); dw1 += np.inner((a-y), x[1]); db += (a-y)
cost /= m
model.w[0] -= lr*dw0/m; model.w[1] -= lr*dw1/m; model.b -= lr*db/m
```

### 결과

| 연산자 | 결과                                                                                   |
| ------ | -------------------------------------------------------------------------------------- |
| AND    | learning rate가 클수록 cost가 빨리 0에 수렴. lr=10에서 (1,1) 예측 ≈ 0.9997, 나머지 ≈ 0 |
| OR     | 마찬가지로 빠르게 수렴. lr=10에서 (0,0) ≈ 0.0002, 나머지 ≈ 0.9999                      |
| XOR    | lr 0.01~1은 cost가 약 0.69에서 멈추고 예측이 모두 ≈ 0.5. lr=10은 cost ≈ 1.8에서 정체   |

![AND(그래프 제목은 Add로 잘못 씀), OR, XOR의 learning rate별 cost 곡선]({{ '/assets/images/2021-09-12-artificial-intelligence-03-1-basic-models/logic-gate-loss-curves.png' | relative_url }})

> 예측값을 출력하는 코드에는 입력이 (0,0), (1,0), (1,0), (1,1)로 들어가 있어 (1,0)이 두 번 확인되고 (0,1)은 확인되지 않았습니다.

AND와 OR은 직선 하나로 나눌 수 있어서 learning rate가 클수록 빨리 학습됩니다. XOR은 직선 하나로 나눌 수 없으므로 learning rate와 상관없이 학습되지 않습니다. 보고서에서는 해결책으로 다층 퍼셉트론(MLP)을 제시하고, NAND·OR·AND 같은 게이트를 조합해 XOR을 만드는 그림을 붙였습니다. 이 문제는 [10차 Shallow Neural Networks](/artificial-intelligence-10-shallow-neural-networks/)에서 은닉층으로 다시 풀게 됩니다.
