---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 11차 NNs in PyTorch"
date: 2021-11-14 16:00:00 +0900
description: "인공지능 11차. PyTorch의 Tensor 생성과 연산(슬라이싱, sum·mean·max, view·squeeze, broadcasting), autograd와 in-place 연산 주의점, nn.Module과 optimizer로 Shallow NN을 학습하는 흐름을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2021년 11월 14일

11차는 10차에서 numpy로 직접 미분해 짰던 Shallow NN을 **PyTorch**로 다시 구현합니다. 신경망 연산은 결국 행렬 곱, 원소별 연산(덧셈, 곱셈, 활성화), 손실 계산(MSE, CrossEntropy 등)의 조합이고, PyTorch는 이것들을 GPU에서 빠르게 돌리고 미분까지 자동으로 해 줍니다. 슬라이드의 코드 예시는 대부분 이미지라 API 설명 위주로 정리했습니다.

## 1. PyTorch

오픈소스 딥러닝 프레임워크로, 두 가지 핵심 기능을 제공합니다.

- GPU 가속이 되는 NumPy 같은 **Tensor 연산**
- **자동 미분(autograd)**

배우기 쉽고 생태계가 커지고 있다는 점도 장점으로 꼽았습니다. 내용은 Tensor → Tensor 연산 → Autograd → Module 순서입니다.

## 2. torch.Tensor

선형대수의 텐서처럼 다차원 배열이고, GPU 가속을 빼면 NumPy `ndarray`와 거의 같습니다. NumPy 연산 대부분을 PyTorch도 제공합니다.

- 생성: Python 리스트로 초기화, `ones` / `zeros`, `ones_like` / `zeros_like`
- 데이터 타입 지정: `dtype` 키워드 인자를 쓰거나, 타입이 정해진 텐서 클래스를 씁니다.

## 3. Tensor 연산

| 기능         | 내용                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------- |
| 원소 접근    | NumPy와 같지만 결과가 항상 Tensor. Python 숫자가 필요하면 `item()`                              |
| 슬라이싱     | `[start:end]`, start 포함·end 제외, 기본값 0과 길이. 음수 인덱스는 뒤에서부터(-1이 마지막)      |
| 모양·전치    | `X.shape`(차원 튜플), `X.T`(2차원 전치)                                                         |
| `torch.sum`  | `X.sum()`과 같음. `dim`으로 줄일 차원, `keepdim`으로 차원 유지 여부, `dtype`으로 연산 전 형변환 |
| `torch.mean` | `dim`, `keepdim`                                                                                |
| `torch.max`  | `dim`을 주면 (max, max_indices)를 반환. 인덱스만 필요하면 `torch.argmax`                        |
| 이항 연산    | 덧셈 $$z_{ij} = x_{ij} + y_{ij}$$, 원소별 곱 $$z_{ij} = x_{ij} * y_{ij}$$, 행렬 곱, 내적        |

### 차원 다루기

"차원과 모양 때문에 고생하게 될 것"이라는 말과 함께 다음을 소개했습니다.

- `X.view(*shape)`: 데이터와 원소 수는 그대로 두고 모양만 바꾼 텐서를 반환합니다.
- `squeeze` / `unsqueeze`: 모양 (4, 1, 3)인 X에 `X.squeeze(dim=1)`을 하면 (4, 3), 거꾸로 `Y.unsqueeze(dim=1)`을 하면 다시 (4, 1, 3)입니다.
- **Broadcasting**: 크기가 다른 텐서를 자동으로 늘려 연산합니다. 마지막 차원부터 거슬러 올라가며 비교했을 때 각 차원이 같거나, 한쪽이 1이거나, 한쪽에 그 차원이 없으면 broadcastable합니다.
- NumPy 변환: `torch.from_numpy(a)`로 ndarray → Tensor, `t.numpy()`로 Tensor → ndarray

## 4. Autograd

Shallow NN 정도는 손으로 미분할 만하지만, AlexNet 같은 구조를 손으로 미분하기는 어렵습니다. `torch.autograd`는 신경망 학습을 떠받치는 PyTorch의 자동 미분 엔진입니다.

1. 미분을 추적할 텐서를 `requires_grad=True`로 만듭니다.
2. 출력을 예측하고 손실을 계산합니다.
3. `backward()`를 호출하면 계산 그래프의 leaf 텐서들에 대한 gradient가 계산됩니다.
4. `w.grad`로 gradient를 읽습니다.
5. 파라미터 갱신은 `torch.no_grad()` 안에서 합니다(gradient 계산을 끔).

예제로는 $$a = \mathbf{w}^\top\mathbf{x}$$, $$L = \left(a - \frac{x_1 + x_2}{2}\right)^2$$을 이 순서대로 계산했습니다.

### In-place 연산 주의

In-place 연산은 텐서를 복사하지 않고 내용을 직접 바꾸는 연산입니다(예: `Y[1,2] = 3`, `A += Y`). PyTorch 문서도 autograd에서 in-place 연산 지원은 어려운 문제라 대부분의 경우 쓰지 말라고 권합니다. 특히 **파라미터에서 손실까지 이어지는 경로의 텐서에는 절대 in-place 연산을 쓰지 말라**는 것이 강조점이었습니다.

```python
# in-place:  A += X
A = A + X

# in-place:  a[i:] = 0
mask = torch.ones_like(a)
mask[i:] = 0
a = a * mask
```

autograd만으로 Shallow NN을 구현하는 실습(데이터 준비 → 모델 → 학습 → 테스트)이 이어졌습니다.

## 5. nn.Module

PyTorch는 신경망을 **모듈**로 표현합니다.

- 계산의 구성 단위로, 계산 그래프의 노드 하나나 서브그래프를 나타냅니다.
- autograd와 긴밀하게 연결되어 학습할 파라미터를 지정하기 쉽습니다.
- 저장·복원, CPU/GPU 간 이동이 쉽습니다.

커스텀 모듈은 `forward`를 정의하고, 모델 객체를 함수처럼 호출하면 `forward`가 실행됩니다. `nn.Linear(4, 3)`, `nn.Linear(3, 1)` 같은 모듈을 블록처럼 쌓아 신경망을 만듭니다.

```python
model = YourModel()
optimizer = torch.optim.SGD(model.parameters(), lr=learning_rate)

y_hat = model(input)            # forward
loss = compute_loss(y, y_hat)   # 손실 함수는 직접 구현
model.zero_grad()
loss.backward()
optimizer.step()
```

마지막으로 autograd와 `nn.Module`을 함께 써서 Shallow NN을 다시 구현했습니다. PyTorch에는 깊은 신경망을 만들고 학습하는 훨씬 강력한 기능들이 있고, 이는 다음 시간으로 이어집니다.
