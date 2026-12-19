---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 6차 다층 인공 신경망 (2)"
date: 2022-10-13 12:00:00 +0900
description: "딥러닝의기초및응용 6차. 케라스 시퀀셜 API로 Fashion MNIST 이미지 분류기를 만들며 데이터 적재와 전처리, 모델 구성과 파라미터 수, compile·fit·evaluate·predict, 학습 곡선 해석까지 MLP 구현의 기본 흐름을 정리했습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
math: true
image: assets/images/2022-10-13-deep-learning-06-keras-mlp/fashion-mnist-sample-coat.png
---

2022년 10월 13일

6차는 5차에서 배운 MLP를 **케라스**로 직접 구현합니다. 데이터는 Fashion MNIST(옷 이미지 10종, 28×28 흑백 70,000장)입니다. 모델 생성 → 컴파일 → 학습 → 평가 → 예측의 기본 흐름을 익히는 게 목표입니다.

## 1. 케라스

신경망을 쉽게 만들고 훈련·평가·실행할 수 있게 해 주는 고수준 API입니다. F. Chollet가 개발해 2015년 오픈소스로 공개했고, 텐서플로에 포함된 `tf.keras`를 쓰는 것을 권장합니다.

## 2. 데이터 적재와 전처리

```python
import tensorflow as tf
from tensorflow import keras

fashion_mnist = keras.datasets.fashion_mnist
(X_train_full, y_train_full), (X_test, y_test) = fashion_mnist.load_data()
# X_train_full.shape -> (60000, 28, 28), 픽셀은 0~255 정수

X_valid, X_train = X_train_full[:5000] / 255., X_train_full[5000:] / 255.
y_valid, y_train = y_train_full[:5000], y_train_full[5000:]
X_test = X_test / 255.

class_names = ["T-shirt/top", "Trouser", "Pullover", "Dress", "Coat",
               "Sandal", "Shirt", "Sneaker", "Bag", "Ankle boot"]
```

- 앞의 5,000장을 검증 세트로 떼어 둡니다.
- 픽셀을 255로 나눠 0~1 사이 실수로 맞춥니다. 경사 하강법은 입력 스케일이 고르면 더 잘 작동합니다.
- 레이블은 0~9 정수이고, `class_names`로 이름을 붙입니다.

![훈련 세트 첫 이미지 X_train[0]. class_names로 보면 Coat입니다]({{ '/assets/images/2022-10-13-deep-learning-06-keras-mlp/fashion-mnist-sample-coat.png' | relative_url }})

## 3. 시퀀셜 API로 모델 만들기

```python
model = keras.models.Sequential([
    keras.layers.Flatten(input_shape=[28, 28]),    # 28x28 이미지를 784 벡터로
    keras.layers.Dense(300, activation="relu"),     # 은닉층 1
    keras.layers.Dense(100, activation="relu"),     # 은닉층 2
    keras.layers.Dense(10, activation="softmax"),   # 출력층: 배타적인 10클래스
])
```

`Sequential`은 층을 순서대로 일렬로 쌓는 가장 간단한 모델입니다. 첫 층에는 `input_shape`를 알려 줘야 합니다.

`model.summary()`로 구조를 보면 다음과 같습니다.

| 층      | 출력 형태   | 파라미터 |
| ------- | ----------- | -------- |
| Flatten | (None, 784) | 0        |
| Dense   | (None, 300) | 235,500  |
| Dense   | (None, 100) | 30,100   |
| Dense   | (None, 10)  | 1,010    |
| 합계    |             | 266,610  |

첫 은닉층은 가중치 $$784\times300$$에 편향 300을 더해 235,500개입니다. 층 하나에 이렇게 파라미터가 많아서 모델이 유연한 대신 과대적합 위험도 있습니다.

`model.layers[1].get_weights()`로 가중치(784, 300)와 편향(300,)을 꺼내 볼 수 있습니다. Dense 층은 가중치를 무작위로, 편향을 0으로 초기화합니다.

## 4. 컴파일

학습 방법을 정하는 단계입니다.

```python
model.compile(loss="sparse_categorical_crossentropy",
              optimizer="sgd",
              metrics=["accuracy"])
```

- **손실 함수**: 레이블이 원-핫 벡터가 아니라 정수 하나라서 `sparse_categorical_crossentropy`를 씁니다.
- **옵티마이저**: `sgd`는 확률적 경사 하강법이고 기본 학습률은 0.01입니다.
- **지표**: 훈련 중 정확도를 함께 봅니다.

## 5. 훈련과 학습 곡선

```python
history = model.fit(X_train, y_train, epochs=30,
                    validation_data=(X_valid, y_valid))
```

55,000장으로 훈련하고 5,000장으로 검증합니다.

| 에포크 | 훈련 손실 | 훈련 정확도 | 검증 손실 | 검증 정확도 |
| ------ | --------- | ----------- | --------- | ----------- |
| 1      | 0.7237    | 0.7644      |           | 0.8234      |
| 30     | 0.2253    | 0.9190      | 0.3041    | 0.8932      |

`fit()`이 돌려주는 `History` 객체의 `history.history`에 에포크별 손실과 정확도가 들어 있어, `pd.DataFrame(history.history).plot()`으로 학습 곡선을 그릴 수 있습니다.

- 훈련 손실과 검증 손실이 함께 내려가고 정확도 차이도 크지 않아, 과대적합이 심하지 않다고 볼 수 있습니다.
- 훈련 손실은 에포크 **도중**의 평균이고 검증 손실은 에포크 **끝**에 계산하므로, 훈련 곡선을 반 에포크 왼쪽으로 옮겨서 비교해야 공정합니다.
- 검증 손실이 아직 내려가는 중이면 덜 수렴한 것이니 `fit()`을 다시 호출해 이어서 훈련하면 됩니다.
- 성능이 아쉬우면 학습률, 옵티마이저, 층과 뉴런 수, 활성화 함수, 배치 크기 순으로 조정해 봅니다.

## 6. 평가와 예측

배포 전에는 테스트 세트로 일반화 성능을 확인합니다.

```python
model.evaluate(X_test, y_test)    # loss 0.3386, accuracy 0.8823
```

검증 정확도(89.3%)보다 조금 낮은데, 검증 세트를 보며 하이퍼파라미터를 골랐기 때문에 흔히 생기는 일입니다.

```python
X_new = X_test[:3]
y_proba = model.predict(X_new)                    # 클래스별 확률
y_pred = np.argmax(model.predict(X_new), axis=-1) # array([9, 2, 1])
```

첫 이미지는 앵글부츠일 확률 96%, 스니커즈 3%, 샌들 1%로 예측했습니다.

## 7. 정리: 케라스 기본 3단계

1. **모델 생성**: `Sequential`로 틀을 만듭니다.
2. **모델 컴파일**: `compile()`로 손실·옵티마이저·지표를 정합니다.
3. **모델 학습**: `fit()`으로 데이터를 넣어 학습합니다.

그다음 `evaluate()`로 평가하고 `predict()`로 예측합니다.
