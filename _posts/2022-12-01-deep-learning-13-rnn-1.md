---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 13차 순환 신경망 (1)"
date: 2022-12-01 12:00:00 +0900
description: "딥러닝의기초및응용 13차. 순환 뉴런과 순환 층의 출력식, 메모리 셀, 시퀀스-투-시퀀스·시퀀스-투-벡터·벡터-투-시퀀스·인코더-디코더, BPTT를 정리하고, 합성 시계열로 순진한 예측·선형 회귀·SimpleRNN·심층 RNN을 비교한 뒤 여러 타임 스텝을 예측하는 세 가지 방법을 실습했습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
math: true
---

2022년 12월 1일

13차는 **순환 신경망(RNN)**입니다. 앞에서 받은 입력을 기억해 두었다가 다음 입력을 처리할 때 반영하는 모델로, 주가 같은 시계열이나 문장처럼 **길이가 정해지지 않은 시퀀스**를 다룰 수 있습니다. 자율주행 경로 예측, 번역, 음성 인식, 감성 분석 등에 쓰입니다.

## 1. 순환 뉴런과 순환 층

지금까지 본 신경망은 신호가 한 방향(입력 → 출력)으로만 흘렀습니다. 순환 뉴런은 출력을 **자기 자신에게도 다시 보냅니다**. 시간 축으로 펼쳐 보면, 타임 스텝 t마다 그 시점의 입력 $$\mathbf{x}_{(t)}$$와 직전 출력 $$\mathbf{y}_{(t-1)}$$을 함께 받습니다.

그래서 순환 뉴런은 가중치를 두 벌 가집니다. 입력용 $$\mathbf{w}_x$$와 이전 출력용 $$\mathbf{w}_y$$입니다. 샘플 하나에 대한 순환 층의 출력은

$$\mathbf{y}_{(t)}=\phi\left(\mathbf{W}_x^T\mathbf{x}_{(t)}+\mathbf{W}_y^T\mathbf{y}_{(t-1)}+\mathbf{b}\right)$$

입니다. 가중치는 모든 타임 스텝에서 같고, 활성화 함수로는 보통 tanh를 씁니다.

미니배치 전체로 쓰면 다음과 같습니다.

$$\mathbf{Y}_{(t)}=\phi\left(\mathbf{X}_{(t)}\mathbf{W}_x+\mathbf{Y}_{(t-1)}\mathbf{W}_y+\mathbf{b}\right)=\phi\left([\mathbf{X}_{(t)}\ \ \mathbf{Y}_{(t-1)}]\,\mathbf{W}+\mathbf{b}\right)$$

| 기호                                                                | 크기                                           |
| ------------------------------------------------------------------- | ---------------------------------------------- |
| $$\mathbf{Y}_{(t)}$$                                                | $$m\times n_{neurons}$$                        |
| $$\mathbf{X}_{(t)}$$                                                | $$m\times n_{inputs}$$                         |
| $$\mathbf{W}_x$$                                                    | $$n_{inputs}\times n_{neurons}$$               |
| $$\mathbf{W}_y$$                                                    | $$n_{neurons}\times n_{neurons}$$              |
| $$\mathbf{W}$$ ($$\mathbf{W}_x$$ 아래에 $$\mathbf{W}_y$$를 쌓은 것) | $$(n_{inputs}+n_{neurons})\times n_{neurons}$$ |

## 2. 메모리 셀

t 시점의 출력은 t 시점의 입력과 t−1 시점의 출력으로 정해지고, t−1 시점의 출력은 다시 그 앞의 것들로 정해집니다. 결국 출력은 **지금까지의 모든 입력의 함수**이므로 일종의 메모리를 가진 셈입니다. 타임 스텝에 걸쳐 상태를 보존하는 이런 부분을 **메모리 셀**이라고 합니다.

$$\mathbf{h}_{(t)}=f\left(\mathbf{h}_{(t-1)},\mathbf{x}_{(t)}\right)$$

여기서 h는 셀의 **은닉 상태**입니다. 기본 셀에서는 은닉 상태가 곧 출력이지만, 더 복잡한 셀에서는 둘이 다를 수 있습니다. 기본 셀은 10스텝 정도의 짧은 패턴만 배울 수 있는 단기 기억 셀이고, 더 긴 패턴은 LSTM이나 GRU 같은 장단기 기억 셀이 필요합니다.

## 3. 입력과 출력 시퀀스

| 형식             | 입력 → 출력                                   | 예                                     |
| ---------------- | --------------------------------------------- | -------------------------------------- |
| 시퀀스-투-시퀀스 | 시퀀스 → 시퀀스                               | 최근 N일 주가 → 각 시점의 하루 뒤 가격 |
| 시퀀스-투-벡터   | 시퀀스 → 벡터 (마지막 출력만 사용)            | 영화 리뷰 단어열 → 감성 점수(−1~1)     |
| 벡터-투-시퀀스   | 벡터 → 시퀀스                                 | 이미지 → 캡션                          |
| 인코더-디코더    | 시퀀스-투-벡터 인코더 + 벡터-투-시퀀스 디코더 | 번역                                   |

번역은 단어를 하나씩 바로 옮기는 시퀀스-투-시퀀스보다 인코더-디코더가 잘 작동합니다. 문장의 끝에 나오는 단어가 앞부분 번역에 영향을 줄 수 있어서, 문장 전체를 다 읽은 뒤 번역하는 편이 낫기 때문입니다.

## 4. BPTT

RNN은 시간 축으로 펼친 네트워크에 일반 역전파를 적용해 훈련합니다. 이를 **BPTT**(Backpropagation Through Time)라고 합니다.

1. 펼친 네트워크로 정방향 계산을 합니다.
2. 손실 $$C(\mathbf{y}_{(0)},\dots,\mathbf{y}_{(T)})$$로 출력 시퀀스를 평가합니다. 손실에 쓰이지 않는 출력은 무시합니다. 예를 들어 시퀀스-투-벡터라면 마지막 출력만 씁니다.
3. 손실에 쓰인 모든 출력에서부터 펼친 네트워크를 따라 그래디언트를 역전파합니다.
4. 계산된 그래디언트로 파라미터를 업데이트합니다. W와 b는 모든 타임 스텝이 공유하므로, 각 타임 스텝의 그래디언트가 모두 합쳐집니다.

## 5. 시계열 예측 실습

타임 스텝마다 값이 하나인 시계열(시간당 접속자 수, 일별 기온)을 **단변량**, 여러 개인 시계열(기업의 분기별 재무 지표)을 **다변량** 시계열이라고 합니다. 대표적인 작업은 미래 값을 맞히는 **예측**과 빠진 과거 값을 채우는 **결측치 대치**입니다.

실습에서는 사인파 두 개에 잡음을 더한 합성 시계열을 썼습니다.

```python
def generate_time_series(batch_size, n_steps):
    freq1, freq2, offsets1, offsets2 = np.random.rand(4, batch_size, 1)
    time = np.linspace(0, 1, n_steps)
    series = 0.5 * np.sin((time - offsets1) * (freq1 * 10 + 10))   # 파동 1
    series += 0.2 * np.sin((time - offsets2) * (freq2 * 20 + 20))  # 파동 2
    series += 0.1 * (np.random.rand(batch_size, n_steps) - 0.5)    # 잡음
    return series[..., np.newaxis].astype(np.float32)               # [배치, 타임 스텝, 1]

n_steps = 50
series = generate_time_series(10000, n_steps + 1)
X_train, y_train = series[:7000, :n_steps], series[:7000, -1]
X_valid, y_valid = series[7000:9000, :n_steps], series[7000:9000, -1]
X_test, y_test = series[9000:, :n_steps], series[9000:, -1]
```

50스텝을 보고 51번째 값을 맞히는 문제입니다. 순환 층의 입력은 `[배치, 타임 스텝, 차원]`의 3D 형태여야 해서 마지막에 축을 하나 추가합니다.

먼저 비교 기준을 세웁니다. 새 모델이 기준보다 나은지 알아야 하기 때문입니다.

```python
y_pred = X_valid[:, -1]     # 순진한 예측: 마지막 값을 그대로 사용

model = keras.models.Sequential([     # 선형 회귀
    keras.layers.Flatten(input_shape=[50, 1]),
    keras.layers.Dense(1)])
```

이제 RNN입니다.

```python
model = keras.models.Sequential([keras.layers.SimpleRNN(1, input_shape=[None, 1])])

model = keras.models.Sequential([     # 심층 RNN
    keras.layers.SimpleRNN(20, return_sequences=True, input_shape=[None, 1]),
    keras.layers.SimpleRNN(20, return_sequences=True),
    keras.layers.SimpleRNN(1)])
```

RNN은 어떤 길이의 시퀀스든 처리할 수 있어서 입력 길이를 `None`으로 둡니다. 케라스의 순환 층은 기본적으로 마지막 출력만 돌려주므로, 다른 순환 층 위에 쌓을 층은 `return_sequences=True`로 모든 타임 스텝의 출력을 넘겨야 합니다.

| 모델                       | 검증 MSE | 비고          |
| -------------------------- | -------- | ------------- |
| 순진한 예측                | 0.0202   |               |
| 선형 회귀                  | 0.0042   | 파라미터 51개 |
| SimpleRNN(1)               | 0.0109   | 파라미터 3개  |
| 심층 RNN (20 → 20 → 1)     | 0.0029   |               |
| 심층 RNN, 출력층을 Dense로 | 0.0026   |               |

SimpleRNN(1)은 순진한 예측보다는 낫지만 선형 회귀에 집니다. 파라미터가 입력 가중치, 순환 가중치, 편향 3개뿐이니 당연합니다. 층을 쌓은 심층 RNN에서야 선형 회귀를 넘어섭니다.

심층 RNN의 마지막 층에는 아쉬운 점이 있습니다. 뉴런이 하나라 은닉 상태가 숫자 하나뿐이어서 정보를 거의 담지 못하고, SimpleRNN은 tanh로 고정돼 출력 범위도 −1~1로 묶입니다. 그래서 마지막 층을 `Dense(1)`로 바꾸면 성능은 비슷하거나 조금 낫고 훈련은 더 빨라집니다.

> 강의 슬라이드의 "개선된 심층 RNN" 코드에는 마지막 층이 여전히 `SimpleRNN(1)`로 적혀 있었는데, 설명대로라면 `Dense(1)`이 맞습니다.

## 6. 여러 타임 스텝 예측

한 스텝이 아니라 앞으로 10스텝을 예측하려면 어떻게 할까요?

**방법 0: 한 스텝 예측을 반복합니다.** 다음 값을 예측하고, 그 값을 입력 끝에 붙여 다시 예측하기를 10번 반복합니다.

```python
for step_ahead in range(10):
    y_pred_one = model.predict(X[:, step_ahead:])[:, np.newaxis, :]
    X = np.concatenate([X, y_pred_one], axis=1)
```

단순하지만 예측 오차가 다음 예측의 입력이 되어 **오차가 쌓입니다**.

**방법 1: 10개를 한 번에 예측합니다(시퀀스-투-벡터).** 타깃을 다음 10개 값(`series[:, -10:, 0]`)으로 두고 출력층을 `Dense(10)`으로 바꿉니다.

**방법 2: 매 타임 스텝마다 다음 10개를 예측합니다(시퀀스-투-시퀀스).** 마지막 스텝만이 아니라 모든 스텝에서 손실을 계산하니 그래디언트가 더 많이 흘러 훈련이 안정되고 빨라집니다.

```python
Y = np.empty((10000, n_steps, 10))     # 각 타깃은 10차원 벡터의 시퀀스
for step_ahead in range(1, 10 + 1):
    Y[:, :, step_ahead - 1] = series[:, step_ahead:step_ahead + n_steps, 0]

model = keras.models.Sequential([
    keras.layers.SimpleRNN(20, return_sequences=True, input_shape=[None, 1]),
    keras.layers.SimpleRNN(20, return_sequences=True),
    keras.layers.TimeDistributed(keras.layers.Dense(10))])

def last_time_step_mse(Y_true, Y_pred):      # 평가는 마지막 스텝의 예측만으로
    return keras.metrics.mean_squared_error(Y_true[:, -1], Y_pred[:, -1])
```

`TimeDistributed`는 Dense 층을 타임 스텝마다 따로 적용합니다. 타깃에는 입력에 있는 값도 들어가지만, 각 시점에서는 과거만 보고 예측하므로 문제없습니다(인과 모델).

| 10스텝 예측 방법          | MSE    |
| ------------------------- | ------ |
| 순진한 예측               | 0.223  |
| 선형 회귀                 | 0.0188 |
| 한 스텝 예측 반복         | 0.029  |
| 방법 1 (시퀀스-투-벡터)   | 0.0094 |
| 방법 2 (시퀀스-투-시퀀스) | 0.0065 |

두 방법을 섞어 10개씩 예측하고 이어 붙이기를 반복할 수도 있습니다. 예측의 불확실성이 궁금하다면 9차에서 배운 MC 드롭아웃을 쓸 수 있습니다.

간단한 RNN도 시계열을 꽤 잘 다루지만, 시퀀스가 길어지면 잘 작동하지 않습니다. 이 문제는 다음 강의(LSTM, GRU)로 이어집니다.
