---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 5차 Shallow Neural Networks"
date: 2022-03-20 12:00:00 +0900
description: "딥러닝 5차. 로지스틱 회귀로는 XOR을 풀 수 없는 이유, 은닉층이 하나인 신경망의 표현과 순전파, 비선형 활성화 함수(sigmoid, tanh, ReLU, Leaky ReLU)의 필요성, 역전파 편미분과 벡터화, 같은 값으로 초기화하면 안 되는 이유를 정리하고, 로지스틱 회귀로 AND·OR·XOR을 학습한 과제 2와 shallow NN으로 XOR을 푼 과제 3-1을 풀었습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
image: assets/images/2022-03-20-dl-2022-05-shallow-neural-networks/logistic-regression-cost-by-lr.png
math: true
---

2022년 3월 20일

5차는 은닉층이 하나인 **얕은 신경망(shallow neural network)**입니다. 로지스틱 회귀가 XOR을 풀지 못하는 데서 출발해, 층을 하나 더 쌓으면 무엇이 달라지는지, 그 신경망을 경사하강법으로 어떻게 학습하는지를 손으로 유도합니다. 이 차시와 직접 이어지는 과제 2(로지스틱 회귀)와 과제 3-1(XOR)을 함께 적습니다.

> 이 차시 자료는 PDF에서 텍스트만 추출된 상태라 수식이 많이 깨져 있었습니다. 아래 수식은 깨진 텍스트와 슬라이드 흐름을 바탕으로 다시 적은 것입니다.

## 1. 로지스틱 회귀와 그 한계

로지스틱 회귀는 입력의 선형 결합에 시그모이드를 씌웁니다.

$$\hat y=\sigma(\boldsymbol{w}^\top\boldsymbol{x}+b),\qquad \sigma(z)=\frac{1}{1+e^{-z}}$$

$$L(\hat y,y)=-y\log\hat y-(1-y)\log(1-\hat y)$$

$$\hat y>0.5\iff\boldsymbol{w}^\top\boldsymbol{x}+b>0$$이므로 결정 경계는 **직선** $$\boldsymbol{w}^\top\boldsymbol{x}+b=0$$입니다. AND와 OR은 직선 하나로 0과 1을 나눌 수 있지만, **XOR은 직선 하나로 나눌 수 없습니다.** 해결책은 "모델을 더 복잡하게 만드는 것", 즉 층을 쌓는 것입니다.

## 2. 은닉층이 하나인 신경망

입력층, 은닉층, 출력층으로 된 **2층 신경망**입니다(입력층은 층 수에 세지 않습니다). 입력 $$\boldsymbol{x}\in\mathbb{R}^n$$, 은닉 유닛 h개일 때 파라미터는

$$W^{[1]}\in\mathbb{R}^{h\times n},\quad \boldsymbol{b}^{[1]}\in\mathbb{R}^{h},\quad \boldsymbol{w}^{[2]}\in\mathbb{R}^{h},\quad b^{[2]}\in\mathbb{R}$$

순전파는 다음과 같습니다. g는 활성화 함수입니다.

$$\boldsymbol{z}^{[1]}=W^{[1]}\boldsymbol{x}+\boldsymbol{b}^{[1]},\qquad \boldsymbol{a}^{[1]}=g(\boldsymbol{z}^{[1]})$$

$$z^{[2]}=\boldsymbol{w}^{[2]\top}\boldsymbol{a}^{[1]}+b^{[2]},\qquad \hat y=a^{[2]}=\sigma(z^{[2]})$$

은닉 유닛 하나하나는 로지스틱 회귀와 같은 계산($$z_i^{[1]}=\boldsymbol{w}_i^{[1]\top}\boldsymbol{x}+b_i^{[1]}$$)을 하고, 이를 행렬 하나로 묶은 것이 위 식입니다.

## 3. 왜 비선형 활성화 함수가 필요한가

활성화 함수 없이 층을 두 번 쌓으면

$$\boldsymbol{z}^{[2]}=W^{[2]}(W^{[1]}\boldsymbol{x}+\boldsymbol{b}^{[1]})+\boldsymbol{b}^{[2]}=W'\boldsymbol{x}+\boldsymbol{b}'$$

이 되어 결국 선형 함수 하나입니다. **선형 함수를 합성해도 선형 함수**이므로, 층을 아무리 쌓아도 XOR을 풀 수 없습니다. 그래서 층 사이에 비선형 함수를 넣습니다.

| 함수       | 식                                              | 범위    | 도함수                                |
| ---------- | ----------------------------------------------- | ------- | ------------------------------------- |
| Sigmoid    | $$\sigma(x)=\frac{1}{1+e^{-x}}$$                | (0, 1)  | $$\sigma(x)(1-\sigma(x))$$, 최대 0.25 |
| tanh       | $$\frac{e^x-e^{-x}}{e^x+e^{-x}}=2\sigma(2x)-1$$ | (−1, 1) | $$1-\tanh^2 x$$, 최대 1               |
| ReLU       | $$\max(0,x)$$                                   | [0, ∞)  | x < 0이면 0, x > 0이면 1              |
| Leaky ReLU | x < 0이면 ax, 아니면 x (예: a = 0.01)           | (−∞, ∞) | x < 0이면 a, x > 0이면 1              |

ReLU와 Leaky ReLU는 x = 0에서 미분이 정의되지 않습니다.

### Vanishing gradient

깊은 신경망에서는 chain rule로 앞쪽 층의 기울기를 구할 때 각 층의 도함수가 계속 곱해집니다. 시그모이드의 도함수는 최대 0.25라서, 곱할수록 기울기가 지수적으로 작아져 앞쪽 층이 거의 학습되지 않습니다. 이것이 **vanishing gradient** 문제입니다.

정해진 규칙은 없지만, 보통 출력층에는 시그모이드, 은닉층에는 tanh, ReLU, Leaky ReLU를 씁니다. 수업에서는 "성능이 비슷하면 더 단순한 것을 쓰라(ReLU를 쓰라)"는 조언이 있었습니다.

## 4. 역전파: 편미분 유도

은닉층 활성화를 tanh로 두고, 샘플 하나의 손실 $$L(a^{[2]},y)$$에 대한 편미분을 구합니다. 비용 $$J(\theta)$$는 이 손실의 합이므로 샘플마다 구해서 더하면 됩니다.

**2층**: 시그모이드와 cross entropy를 함께 미분하면 깔끔하게 정리됩니다.

$$\frac{\partial L}{\partial z^{[2]}}=\frac{\partial L}{\partial a^{[2]}}\cdot\frac{\partial a^{[2]}}{\partial z^{[2]}}=\left(\frac{-y}{a^{[2]}}+\frac{1-y}{1-a^{[2]}}\right)a^{[2]}(1-a^{[2]})=a^{[2]}-y$$

$$\frac{\partial L}{\partial b^{[2]}}=a^{[2]}-y,\qquad \frac{\partial L}{\partial w_i^{[2]}}=(a^{[2]}-y)\,a_i^{[1]}$$

**1층**: $$\frac{d}{dx}\tanh x=1-\tanh^2x$$를 쓰면

$$\frac{\partial L}{\partial b_i^{[1]}}=(a^{[2]}-y)\,w_i^{[2]}\,\big(1-(a_i^{[1]})^2\big)$$

$$\frac{\partial L}{\partial W_{ij}^{[1]}}=(a^{[2]}-y)\,w_i^{[2]}\,\big(1-(a_i^{[1]})^2\big)\,x_j$$

### 벡터화

원소마다 for문을 돌리는 대신 배열 전체에 연산을 적용하면 코드가 단순해지고, CPU·GPU의 벡터 명령어 덕분에 훨씬 빨라집니다. 위 편미분을 벡터로 묶으면

$$\nabla_{\boldsymbol{w}^{[2]}}L=(a^{[2]}-y)\,\boldsymbol{a}^{[1]}$$

$$\nabla_{\boldsymbol{b}^{[1]}}L=(a^{[2]}-y)\,\boldsymbol{w}^{[2]}\odot\boldsymbol{e}^{[1]},\qquad \boldsymbol{e}^{[1]}=1-\boldsymbol{a}^{[1]}\odot\boldsymbol{a}^{[1]}$$

$$\nabla_{W^{[1]}}L=\nabla_{\boldsymbol{b}^{[1]}}L\otimes\boldsymbol{x}$$

$$\odot$$은 원소별 곱(Hadamard product), $$\otimes$$는 외적(outer product)입니다.

### 경사하강법

파라미터를 무작위로 초기화하고, 매 epoch마다 데이터셋 D의 모든 샘플에 대해 기울기를 누적한 뒤 평균만큼 이동합니다.

$$W^{[1]}\leftarrow W^{[1]}-\eta\cdot dW^{[1]}/\vert D\vert$$

나머지 파라미터도 같은 방식입니다.

### 같은 값으로 초기화하면 안 되는 이유

모든 가중치를 같은 값으로 시작하면 은닉 유닛들이 똑같은 값을 계산하고 똑같은 기울기를 받습니다. 그러면 몇 번을 갱신해도 유닛들이 계속 똑같이 움직여서, 은닉 유닛을 여러 개 둔 의미가 없어집니다. 그래서 **무작위로 초기화**합니다.

## 5. 실습: XOR을 푸는 shallow NN

수업에서는 numpy로 XOR 데이터를 준비하고, 위 순전파와 원소별 편미분으로 학습하는 코드를 함께 봤습니다. 조건을 건 슬라이싱, `np.outer`를 이용한 외적, matplotlib으로 결과 그리기도 다뤘습니다. 이 코드에서 **for문 4개를 없애 벡터 연산으로 바꾸는 것**이 과제 3-1이었습니다.

부록으로 Anaconda 가상환경 관리 명령도 정리했습니다.

```bash
conda env list                       # 환경 목록
conda create -n <ENV_NAME> python=3.8
conda activate <ENV_NAME>
conda deactivate
conda remove -n <ENV_NAME> --all
conda install numpy                  # 활성화한 환경에 패키지 설치
```

## 6. 과제 2: 로지스틱 회귀로 AND, OR, XOR 학습하기

AND, OR, XOR 데이터셋을 각각 만들고 로지스틱 회귀로 학습하는 과제였습니다. numpy 배열과 연산(내적, 덧셈)만 쓰고, w와 b는 $$N(0,1)$$로 초기화합니다. 학습률은 최소 세 가지를 비교해야 했고, 문제지에 "어떤 연산자는 학습이 안 될 수 있다"는 힌트가 있었습니다.

```python
X = np.array([(0,0), (1,0), (0,1), (1,1)])
Y_AND = np.array([0, 0, 0, 1])
Y_OR  = np.array([0, 1, 1, 1])
Y_XOR = np.array([0, 1, 1, 0])

class logistic_regression_model():
    def __init__(self):
        self.w = np.random.normal(size=2)
        self.b = np.random.normal(size=1)

    def predict(self, x):
        z = np.inner(self.w, x) + self.b
        return 1 / (1 + exp(-z))
```

배치 경사하강법으로 학습했습니다.

$$J=-\frac{1}{m}\sum\big[y\log a+(1-y)\log(1-a)\big],\qquad \frac{\partial J}{\partial w_j}=\frac{1}{m}\sum(a-y)x_j,\qquad \frac{\partial J}{\partial b}=\frac{1}{m}\sum(a-y)$$

학습률 0.01, 0.1, 1, 10에 epoch 10000으로 맞추고, epoch마다 cost를 저장해 학습률별 loss 곡선을 그렸습니다. 입력 (0,0), (0,1), (1,0), (1,1)에 대한 예측은 다음과 같았습니다.

| 연산자 | 학습률 0.01                | 학습률 10                  |
| ------ | -------------------------- | -------------------------- |
| AND    | 0.009, 0.154, 0.155, 0.779 | ≈0, 0.0002, 0.0002, 0.9997 |
| OR     | 0.186, 0.928, 0.928, 0.999 | 0.0002, 0.9999, 0.9999, ≈1 |
| XOR    | 0.499, 0.500, 0.500, 0.500 | 0.091, 0.029, 0.029, 0.009 |

![AND, OR, XOR의 학습률별 cost 곡선]({{ '/assets/images/2022-03-20-dl-2022-05-shallow-neural-networks/logistic-regression-cost-by-lr.png' | relative_url }})

AND와 OR은 네 학습률 모두 cost가 0을 향해 내려가고, 학습률이 클수록 빨리 떨어집니다. XOR은 학습률 0.01, 0.1, 1에서 cost가 약 0.69(= ln 2, 모든 입력에 0.5를 내놓을 때의 값)에서 멈췄고, 학습률 10에서는 오히려 약 1.8에 머물렀습니다.

AND와 OR은 학습률이 클수록 cost가 빨리 줄고 예측이 정답에 수렴했습니다. XOR은 학습률 0.1과 1에서도 모두 0.5 근처만 출력했고, 학습률 10에서는 모든 입력을 0 쪽으로 예측했습니다. 어느 쪽이든 XOR은 학습되지 않았고, 선형 분리가 불가능하기 때문이라고 결론 냈습니다. 단층 모델은 선형 경계만 만들 수 있으니 층을 쌓은 MLP가 필요하다는 것입니다.

> 보고서 결론의 진리표에서 AND와 OR의 y값을 서로 바꿔 적었고, 결과 소제목에서 AND를 "Add"로 잘못 썼습니다. 코드의 `Y_AND`, `Y_OR`는 올바릅니다.

## 7. 과제 3-1: Shallow NN으로 XOR 학습하기

과제 2에서 실패한 XOR을 은닉층이 있는 신경망으로 다시 푸는 과제였습니다.

**데이터**: (0,0), (1,0), (0,1), (1,1)을 씨앗으로 1000개를 무작위로 뽑고, 표준편차 0.25의 가우시안 노이즈를 더했습니다.

![노이즈를 더한 XOR 데이터 1000개. 빨간 삼각형이 0, 파란 X가 1]({{ '/assets/images/2022-03-20-dl-2022-05-shallow-neural-networks/xor-noisy-dataset.png' | relative_url }})

대각선 방향으로 같은 클래스가 마주 보고 있어서, 직선 하나로는 두 색을 나눌 수 없다는 것이 그림으로도 보입니다.

**모델**: 입력 2, 은닉 유닛 3개, 은닉층 tanh, 출력 sigmoid, 파라미터는 $$N(0,1)$$로 초기화했습니다.

```python
def predict(self, x):
    z1 = np.matmul(self.W1, x) + self.b1
    a1 = np.tanh(z1)
    z2 = np.matmul(self.W2, a1) + self.b2
    a2 = self.sigmoid(z2)
    return a2, (z1, a1, z2, a2)
```

**학습**: 위 4절의 역전파를 그대로 구현했습니다. 학습률 1.0, 100 epoch입니다.

$$dz^{[2]}=a^{[2]}-y,\quad dW^{[2]}=a^{[1]}dz^{[2]},\quad dz^{[1]}=(1-a^{[1]2})\odot W^{[2]}dz^{[2]},\quad dW^{[1]}=dz^{[1]}\boldsymbol{x}^\top$$

원소별 for문 대신 `np.outer`와 벡터 연산을 썼습니다(샘플을 도는 루프는 남겼습니다). cost는 epoch 0에서 1.270, 50에서 0.351, 90에서 0.212로 줄었습니다.

| 입력 | (1,1) | (1,0) | (0,1) | (0,0) |
| ---- | ----- | ----- | ----- | ----- |
| 예측 | 0.098 | 0.921 | 0.970 | 0.031 |

XOR을 제대로 학습했습니다. 같은 문제를 로지스틱 회귀는 못 풀었고, 은닉층이 하나 생기자 비선형 경계를 만들 수 있게 된 것이 두 과제의 핵심 차이입니다.
