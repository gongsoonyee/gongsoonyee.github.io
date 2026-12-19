---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 9차 심층 신경망 훈련 (2)"
date: 2022-11-03 12:00:00 +0900
description: "딥러닝의기초및응용 9차. 전이 학습과 층 동결, 비지도·보조 작업 사전훈련, 모멘텀·NAG·Adam 옵티마이저, 다섯 가지 학습률 스케줄링, l1·l2 규제·드롭아웃·MC 드롭아웃·맥스-노름, 실용 가이드라인을 정리하고, 깊은 DNN에 배치 정규화와 드롭아웃을 적용한 개인 프로젝트 2를 풀었습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
image: assets/images/2022-11-03-deep-learning-09-training-deep-networks-2/project2-learning-curves.png
math: true
---

2022년 11월 3일

8차에 이어 깊은 신경망을 잘 훈련하는 방법입니다. 9차는 **전이 학습**으로 데이터 부족을, **고속 옵티마이저와 학습률 스케줄링**으로 느린 훈련을, **규제**로 과대적합을 다룹니다. 마지막에는 8~9차 내용을 직접 적용해 본 개인 프로젝트 2를 적습니다.

## 1. 전이 학습

큰 DNN을 처음부터 훈련하는 대신, 비슷한 문제를 이미 푼 신경망의 **하위층을 재사용**하면 훈련이 빨라지고 필요한 데이터도 줄어듭니다.

1. 원래 모델의 출력층은 새 작업과 맞지 않으니 바꿉니다.
2. 상위 은닉층은 작업마다 다른 고수준 특성을 담고 있어 하위층보다 덜 유용합니다.
3. 작업이 비슷할수록 더 많은 층을 재사용합니다. 아주 비슷하면 출력층만 바꿔도 됩니다.
4. 입력 크기가 다르면 전처리로 맞춥니다. 저수준 특성이 비슷한 입력일 때 잘 작동합니다.

절차는 이렇습니다. 재사용한 층을 모두 **동결**한 채 훈련·평가하고, 상위 한두 층의 동결을 풀어 학습률을 낮춰 미세 조정합니다. 데이터가 많을수록 더 많은 층을 풀어도 됩니다.

### 케라스 예제

Fashion MNIST에서 샌들과 셔츠를 뺀 8클래스로 훈련한 모델 A(정확도 90% 이상)를, 셔츠 vs 샌들 이진 분류(레이블 이미지 200개뿐)인 작업 B에 재사용합니다.

```python
model_A = keras.models.load_model("my_model_A.h5")
model_A_clone = keras.models.clone_model(model_A)   # 원본과 층을 공유하지 않도록 복제
model_A_clone.set_weights(model_A.get_weights())
model_B_on_A = keras.models.Sequential(model_A_clone.layers[:-1])
model_B_on_A.add(keras.layers.Dense(1, activation="sigmoid"))

for layer in model_B_on_A.layers[:-1]:
    layer.trainable = False      # 1단계: 재사용 층 동결, 4 에포크
model_B_on_A.compile(loss="binary_crossentropy",
                     optimizer=keras.optimizers.SGD(learning_rate=1e-3), metrics=["accuracy"])
history = model_B_on_A.fit(X_train_B, y_train_B, epochs=4, validation_data=(X_valid_B, y_valid_B))

for layer in model_B_on_A.layers[:-1]:
    layer.trainable = True       # 2단계: 동결 해제 후 다시 컴파일, 16 에포크
```

처음에 동결하는 이유는, 무작위로 초기화된 새 출력층의 큰 오차 그래디언트가 잘 학습된 가중치를 망가뜨릴 수 있기 때문입니다.

결과는 처음부터 학습한 모델 B가 97.04%, 전이 학습한 모델이 99.4%로 오차율이 약 5분의 1로 줄었습니다. 다만 여러 번 시도해 얻은 좋은 경우입니다. 작은 완전 연결 네트워크에서는 잘 안 되고, 일반적인 특성을 감지하는 **깊은 CNN**에서 잘 작동합니다. Dense 층은 같은 위치에 나타나는 패턴만 재사용할 수 있기 때문입니다.

### 비지도 사전훈련과 보조 작업

비슷한 모델도 없고 레이블도 적다면, 레이블 없는 데이터로 오토인코더나 GAN을 먼저 훈련하고 그 하위층(GAN은 판별자)을 재사용한 뒤 지도 학습으로 미세 조정합니다. 2006년 힌턴 팀이 이 방법으로 딥러닝의 부활을 이끌었습니다.

레이블을 쉽게 얻을 수 있는 **보조 작업**으로 먼저 훈련하는 방법도 있습니다.

- 얼굴 인식: 두 사진이 같은 사람인지 판별하는 모델을 먼저 훈련
- 자연어 처리: 문장에서 단어를 지우고 맞히는 모델을 먼저 훈련

데이터에서 레이블을 스스로 만들어 내는 이런 방식을 **자기 지도 학습**이라고 합니다.

## 2. 고속 옵티마이저

표준 경사 하강법 $$\theta\leftarrow\theta-\eta\nabla_\theta J(\theta)$$는 그래디언트가 작은 곳에서 아주 느립니다.

### 모멘텀

$$m\leftarrow\beta m-\eta\nabla_\theta J(\theta),\qquad \theta\leftarrow\theta+m$$

그래디언트를 속도가 아니라 **가속도**로 씁니다. 공이 비탈을 굴러 내려가듯 속도가 붙습니다. β는 마찰 역할로 보통 0.9이고, 이때 최종 속도는 그래디언트의 $$1/(1-\beta)=10$$배라 일반 경사 하강법보다 약 10배 빠릅니다. 작은 지역 최솟값을 건너뛰고, 진동하며 수렴하는 것도 줄어듭니다.

```python
optimizer = keras.optimizers.SGD(lr=0.001, momentum=0.9)
```

### 네스테로프 가속 경사 (NAG)

$$m\leftarrow\beta m-\eta\nabla_\theta J(\theta+\beta m),\qquad \theta\leftarrow\theta+m$$

현재 위치가 아니라 **모멘텀 방향으로 조금 앞선 위치**에서 그래디언트를 잽니다. 미리 내다보고 방향을 고치는 셈이라 진동이 줄고, 대개 모멘텀보다 빠릅니다.

```python
optimizer = keras.optimizers.SGD(lr=0.001, momentum=0.9, nesterov=True)
```

### Adam

모멘텀과 RMSProp을 합친 방법입니다. 그래디언트의 평균(1차 모멘트)과 제곱의 평균(2차 모멘트)을 함께 추적해 학습률을 **파라미터마다 적응적으로** 조정합니다.

1. $$m\leftarrow\beta_1m-(1-\beta_1)\nabla_\theta J(\theta)$$
2. $$s\leftarrow\beta_2s+(1-\beta_2)\nabla_\theta J(\theta)\otimes\nabla_\theta J(\theta)$$
3. $$\hat m\leftarrow m/(1-\beta_1^t)$$
4. $$\hat s\leftarrow s/(1-\beta_2^t)$$
5. $$\theta\leftarrow\theta+\eta\,\hat m\oslash\sqrt{\hat s+\varepsilon}$$

보통 $$\beta_1=0.9$$, $$\beta_2=0.999$$입니다. m과 s를 0으로 시작해서 초반에 값이 0 쪽으로 치우치는 것을 3·4단계에서 보정합니다. 수업에서도 공식을 외우기보다 특징과 쓰임새를 기억하라고 강조했습니다.

| 옵티마이저 | 핵심 아이디어                    | 수렴 속도 | 수렴 품질 |
| ---------- | -------------------------------- | --------- | --------- |
| SGD        | 일부 데이터로 자주 업데이트      | 보통      | 나쁨      |
| 모멘텀     | 관성으로 진동 감소               | 보통      | 좋음      |
| NAG        | 앞선 위치에서 그래디언트 계산    | 보통      | 좋음      |
| Adam       | 모멘텀 + RMSProp의 적응적 학습률 | 좋음      | 보통~좋음 |

이 밖에 AdaGrad, AdaDelta, RMSProp, AdaMax, Nadam이 있습니다.

## 3. 학습률 스케줄링

학습률이 크면 발산하고 작으면 느립니다. 고정값보다는 **크게 시작해 점점 줄이는** 편이 낫습니다.

| 방식        | 규칙                                                                          |
| ----------- | ----------------------------------------------------------------------------- |
| 거듭제곱    | $$\eta(t)=\eta_0/(1+t/s)^c$$                                                  |
| 지수        | $$\eta(t)=\eta_0\cdot0.1^{t/s}$$ (s 스텝마다 1/10)                            |
| 성능 기반   | N 스텝마다 검증 오차를 보고, 나아지지 않으면 λ배로 줄임                       |
| 구간별 고정 | 예: 0.1로 50 에포크, 그다음 0.001                                             |
| 1사이클     | 전반부에 선형으로 키웠다가 후반부에 다시 줄이고, 마지막 몇 에포크는 크게 줄임 |

성능 기반과 지수 기반이 잘 작동하고, 그중 튜닝이 쉬운 지수 스케줄링이 많이 쓰입니다.

```python
def exponential_decay(lr0, s):
    def exponential_decay_fn(epoch):
        return lr0 * 0.1 ** (epoch / s)
    return exponential_decay_fn

lr_scheduler = keras.callbacks.LearningRateScheduler(exponential_decay(0.01, 20))
lr_scheduler = keras.callbacks.ReduceLROnPlateau(factor=0.5, patience=5)   # 성능 기반
history = model.fit(X_train_scaled, y_train, ..., callbacks=[lr_scheduler])
```

## 4. 과대적합 규제

조기 종료와 배치 정규화도 규제 효과가 있지만, 여기서는 나머지 방법을 봅니다.

### l1, l2 규제

$$\ell_2$$는 가중치가 커지지 않게 막고, $$\ell_1$$은 많은 가중치를 0으로 만들어 희소한 모델을 만듭니다.

```python
keras.layers.Dense(100, activation="elu", kernel_initializer="he_normal",
                   kernel_regularizer=keras.regularizers.l2(0.01))
```

### 드롭아웃

훈련할 때 매 스텝마다 각 뉴런(출력 뉴런 제외)을 확률 p로 잠시 **꺼 버립니다**. 아주 단순하지만, 최고 성능의 신경망도 정확도가 1~2% 오를 만큼 효과적입니다.

- 왜 효과가 있을까요? 뉴런이 특정 이웃에 기대지 못하고 스스로 쓸모 있는 특성을 배워야 합니다. 또 매 스텝 $$2^N$$가지 서로 다른 네트워크 중 하나를 훈련하는 셈이라, 결과적으로 앙상블 효과가 납니다.
- p는 보통 10~50%입니다(RNN은 20~30%, CNN은 40~50%).
- 훈련이 끝나면 드롭아웃을 끕니다. 대신 훈련 중 출력을 보존 확률 $$1-p$$로 나눠서 크기를 맞춥니다.
- 훈련 손실에는 드롭아웃이 걸려 있으므로 검증 손실과 비교할 때는 드롭아웃 없이 다시 재야 합니다. 과대적합이면 p를 올리고, 과소적합이면 내립니다.

```python
keras.layers.Dropout(rate=0.2)
```

### MC 드롭아웃

드롭아웃으로 훈련한 네트워크는 근사적인 베이즈 추론과 같다는 결과(Gal & Ghahramani 2016)에서 나온 방법입니다. **예측할 때도 드롭아웃을 켠 채** 여러 번 예측해 평균을 내면, 다시 훈련하지 않고도 성능이 오르고 예측의 불확실성도 알 수 있습니다.

```python
y_probas = np.stack([model.predict(X_test_scaled, training=True) for sample in range(100)])
y_proba = y_probas.mean(axis=0)
```

### 맥스-노름

각 뉴런으로 들어오는 가중치 벡터의 길이가 r을 넘지 않게 제한합니다. 손실에 항을 더하지 않고, 매 스텝 뒤에 넘친 만큼 줄입니다. r이 작을수록 규제가 강하고, 그래디언트 소실·폭주도 덜합니다.

```python
keras.layers.Dense(100, activation="elu", kernel_initializer="he_normal",
                   kernel_constraint=keras.constraints.max_norm(1.))
```

## 5. 실용 가이드라인

|               | 기본 DNN                        | 자기 정규화 DNN        |
| ------------- | ------------------------------- | ---------------------- |
| 커널 초기화   | He                              | LeCun                  |
| 활성화 함수   | ELU                             | SELU                   |
| 정규화        | 얕으면 없음, 깊으면 배치 정규화 | 없음 (자기 정규화)     |
| 규제          | 조기 종료 (필요하면 $$\ell_2$$) | 필요하면 알파 드롭아웃 |
| 옵티마이저    | 모멘텀 (또는 Nadam)             | 모멘텀 (또는 Nadam)    |
| 학습률 스케줄 | 1사이클                         | 1사이클                |

자기 정규화 설정에서는 입력 표준화가 필수입니다. 희소 모델이 필요하면 $$\ell_1$$을, 빠른 응답이 필요하면 층을 줄이고 ReLU 계열을, 위험에 민감한 작업이면 MC 드롭아웃을 고려합니다.

## 6. 개인 프로젝트 2

8~9차 내용을 정리하는 서술형 문제와, 직접 깊은 DNN을 훈련하는 프로그래밍 문제로 이루어진 과제였습니다.

### Part 1: 서술형

교차 검증의 의미, 차원 축소의 장단점, 검증 오차가 다시 오를 때의 원인과 대처, MNIST용 DNN의 입출력 뉴런 수와 출력층 활성화 함수, DNN의 하이퍼파라미터, 활성화 함수별 쓰임새, 케라스 API의 종류, 역전파와 그 문제점, 규제 방법을 묻는 9문제였습니다. 예를 들어 MNIST 분류라면 입력 784개, 출력 10개에 다중 클래스이므로 소프트맥스를 쓴다고 답했습니다.

> 아쉬운 답이 몇 개 있습니다. "tanh는 이진 분류에 쓴다"고 적었는데, 강의에서 tanh는 평균이 0이라 은닉층에 쓰기 좋은 함수로 소개됐습니다. 역전파의 문제점(그래디언트 소실·폭주)에 대한 대책도 초기화만 적었는데, 8차에서 배운 수렴하지 않는 활성화 함수, 배치 정규화, 그래디언트 클리핑까지 함께 적었으면 더 좋았을 것입니다.

### Part 2: 깊은 DNN 훈련

**문제 1**: Fashion MNIST 분류기를 뉴런 100개짜리 은닉층 **20개**로 만듭니다. He 초기화와 ELU를 쓰고, 출력층은 소프트맥스 10개, 옵티마이저는 Adam, 100 에포크 이상 훈련합니다.

```python
model = keras.models.Sequential()
model.add(keras.layers.Flatten(input_shape=[28, 28]))
for _ in range(20):
    model.add(keras.layers.Dense(100, activation="elu", kernel_initializer="he_normal"))
model.add(keras.layers.Dense(10, activation="softmax"))
model.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
history = model.fit(X_train, y_train, epochs=100, validation_data=(X_valid, y_valid))
```

실제 제출본에서는 Dense 줄을 20번 그대로 반복해 적었는데, 여기서는 반복문으로 줄여 옮겼습니다.

**문제 2**: 같은 모델에 (1) 배치 정규화를 넣고, (2) 거기에 드롭아웃 p = 0.2를 더해 비교합니다. 배치 정규화는 `Flatten` 뒤와 각 Dense 앞에, 드롭아웃은 각 배치 정규화 뒤에 넣었습니다.

| 모델                          | 훈련 정확도 | 검증 정확도 | 검증 손실 |
| ----------------------------- | ----------- | ----------- | --------- |
| 기본 (20층, He + ELU, Adam)   | 0.9028      | 0.8768      | 0.3714    |
| + 배치 정규화                 | 0.9591      | 0.8928      | 0.3902    |
| + 배치 정규화 + 드롭아웃(0.2) | 0.8569      | 0.8868      | 0.3275    |

![왼쪽부터 기본 모델, 배치 정규화, 배치 정규화 + 드롭아웃의 100 에포크 학습 곡선(세로축 0~1)]({{ '/assets/images/2022-11-03-deep-learning-09-training-deep-networks-2/project2-learning-curves.png' | relative_url }})

기본 모델은 훈련 손실이 여섯 번이나 1을 넘게(가장 클 때 7.73) 튀어 오를 만큼 학습이 불안정했습니다. 배치 정규화를 넣자 곡선이 매끈해졌지만, 훈련 손실은 0.1 근처까지 계속 내려가는 동안 검증 손실은 0.3 언저리에서 더 내려가지 않다가 끝에는 0.39까지 올라갔습니다. 드롭아웃까지 넣은 모델은 검증 정확도가 훈련 정확도보다 높게 유지됐습니다.

- **배치 정규화**를 넣자 훈련 정확도가 크게 오르고 검증 정확도도 올랐습니다. 하지만 검증 손실은 기본 모델보다 높아, 훈련 데이터에 더 과하게 맞춰지는 경향이 보였습니다.
- **드롭아웃**을 더하자 훈련 정확도는 떨어졌지만 검증 손실이 세 모델 중 가장 낮아졌습니다. 훈련과 검증의 격차가 줄어든 것이 규제 효과입니다.

> 문제는 테스트 세트 성능도 평가하라고 했는데, `model.evaluate(X_test, y_test)` 셀을 넣지 못했습니다.
