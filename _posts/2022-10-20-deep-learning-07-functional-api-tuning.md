---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 7차_다층 인공 신경망 (3)"
date: 2022-10-20 12:00:00 +0900
description: "딥러닝의기초및응용 7차. 캘리포니아 주택 가격 회귀 MLP, 함수형 API로 만드는 와이드 & 딥 신경망과 다중 입력·보조 출력, 서브클래싱 API, 모델 저장과 콜백(ModelCheckpoint, EarlyStopping), RandomizedSearchCV 하이퍼파라미터 탐색과 은닉층·뉴런 수·학습률·배치 크기 선택 가이드라인을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 딥러닝, Python ]
math: true
---

2022년 10월 20일 · @gongsoonyee

7차는 케라스 활용을 넓힙니다. 회귀 모델을 만들고, 일렬로 쌓을 수 없는 구조를 위한 **함수형 API**와 **서브클래싱 API**를 본 뒤, 모델 저장과 콜백, 그리고 **하이퍼파라미터 튜닝**을 정리합니다.

## 1. 회귀용 MLP

캘리포니아 주택 가격 데이터(특성 8개)를 표준화해서 씁니다.

```python
housing = fetch_california_housing()
X_train_full, X_test, y_train_full, y_test = train_test_split(housing.data, housing.target, random_state=42)
X_train, X_valid, y_train, y_valid = train_test_split(X_train_full, y_train_full, random_state=42)
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_valid = scaler.transform(X_valid)
X_test = scaler.transform(X_test)

model = keras.models.Sequential([
    keras.layers.Dense(30, activation="relu", input_shape=X_train.shape[1:]),
    keras.layers.Dense(1),
])
model.compile(loss="mean_squared_error", optimizer=keras.optimizers.SGD(learning_rate=1e-3))
history = model.fit(X_train, y_train, epochs=20, validation_data=(X_valid, y_valid))
```

- 출력층은 **활성화 함수 없는 뉴런 하나**이고, 손실은 MSE입니다.
- 데이터에 잡음이 많아서, 과대적합을 막으려고 뉴런이 적은 은닉층 하나만 씁니다. 파라미터는 $$270+31=301$$개입니다.
- 스케일러는 훈련 세트에만 `fit`하고 검증·테스트 세트에는 `transform`만 합니다(4차 내용).

## 2. 함수형 API: 와이드 & 딥

일반 MLP는 모든 데이터가 층을 차례로 통과하므로, 간단한 패턴이 여러 번 변환되며 흐려질 수 있습니다. **와이드 & 딥** 신경망(Cheng 외 2016)은 입력의 일부 또는 전부를 출력층에 바로 연결해, 깊은 경로로는 복잡한 패턴을, 짧은 경로로는 간단한 규칙을 함께 배웁니다.

```python
input_ = keras.layers.Input(shape=X_train.shape[1:])
hidden1 = keras.layers.Dense(30, activation="relu")(input_)
hidden2 = keras.layers.Dense(30, activation="relu")(hidden1)
concat = keras.layers.concatenate([input_, hidden2])
output = keras.layers.Dense(1)(concat)
model = keras.models.Model(inputs=[input_], outputs=[output])
```

층을 **함수처럼 호출**해서 연결한다는 점이 시퀀셜 API와 다릅니다. Concatenate 층에서 입력 8개와 은닉층 30개가 합쳐져 38차원이 됩니다.

### 다중 입력

특성 0~4는 짧은 경로로, 특성 2~7은 깊은 경로로 보낼 수도 있습니다.

```python
input_A = keras.layers.Input(shape=[5], name="wide_input")
input_B = keras.layers.Input(shape=[6], name="deep_input")
# ... input_B는 은닉층 두 개를 거치고, input_A와 concatenate
model = keras.models.Model(inputs=[input_A, input_B], outputs=[output])

X_train_A, X_train_B = X_train[:, :5], X_train[:, 2:]
history = model.fit((X_train_A, X_train_B), y_train, epochs=20,
                    validation_data=((X_valid_A, X_valid_B), y_valid))
```

### 다중 출력

출력이 여러 개 필요한 경우도 있습니다.

- 사진 속 물체를 분류하면서 위치(좌표, 너비, 높이)도 회귀할 때
- 같은 데이터로 독립된 작업 여러 개(표정 분류 + 안경 착용 여부)를 할 때
- 규제 목적: 중간에 **보조 출력**을 달아, 하위 네트워크가 혼자서도 쓸모 있는 패턴을 배우는지 확인할 때

```python
output = keras.layers.Dense(1, name="main_output")(concat)
aux_output = keras.layers.Dense(1, name="aux_output")(hidden2)
model = keras.models.Model(inputs=[input_A, input_B], outputs=[output, aux_output])
model.compile(loss=["mse", "mse"], loss_weights=[0.9, 0.1],
              optimizer=keras.optimizers.SGD(learning_rate=1e-3))
history = model.fit([X_train_A, X_train_B], [y_train, y_train], epochs=20, ...)
```

출력마다 손실이 필요하고, 케라스는 이를 가중합해 최종 손실로 씁니다. 보조 출력은 규제용이라 가중치를 작게(0.1) 줍니다. 테스트 결과는 전체 0.494, 주 출력 0.445, 보조 출력 0.930이었습니다.

## 3. 서브클래싱 API

시퀀셜·함수형 API는 **선언적**입니다. 구조가 미리 정해져 있어 저장·복사·공유가 쉽고, 오류를 일찍 발견하며 디버깅도 쉽습니다. 대신 반복문이나 조건문 같은 동적인 구조는 만들 수 없습니다.

서브클래싱 API는 `Model`을 상속해서 생성자에 층을 만들고, `call()`에 계산을 적습니다.

```python
class WideAndDeepModel(keras.models.Model):
    def __init__(self, units=30, activation="relu", **kwargs):
        super().__init__(**kwargs)
        self.hidden1 = keras.layers.Dense(units, activation=activation)
        self.hidden2 = keras.layers.Dense(units, activation=activation)
        self.main_output = keras.layers.Dense(1)
        self.aux_output = keras.layers.Dense(1)

    def call(self, inputs):
        input_A, input_B = inputs
        hidden2 = self.hidden2(self.hidden1(input_B))
        concat = keras.layers.concatenate([input_A, hidden2])
        return self.main_output(concat), self.aux_output(hidden2)
```

`call()` 안에서는 어떤 계산이든 할 수 있어 가장 유연합니다. 하지만 구조가 `call()` 안에 숨어 있어서 케라스가 분석할 수 없고, 저장·복사가 어렵고, `summary()`로 층 연결을 볼 수도 없습니다.

## 4. 저장과 콜백

```python
model.save("keras_model.h5")                     # 구조, 가중치, 옵티마이저 상태까지
model = keras.models.load_model("keras_model.h5")
```

훈련이 오래 걸리면 중간에 저장해 두는 게 안전합니다. `fit()`에 **콜백**을 넘기면 에포크나 배치의 시작·끝마다 호출됩니다.

```python
checkpoint_cb = keras.callbacks.ModelCheckpoint("keras_model.h5", save_best_only=True)
early_stopping_cb = keras.callbacks.EarlyStopping(patience=10, restore_best_weights=True)
history = model.fit(X_train, y_train, epochs=100, validation_data=(X_valid, y_valid),
                    callbacks=[checkpoint_cb, early_stopping_cb])
```

- `save_best_only=True`: 검증 점수가 가장 좋을 때만 저장합니다.
- `EarlyStopping`: `patience` 에포크 동안 나아지지 않으면 멈추고, 가장 좋았던 가중치로 되돌립니다. 그래서 에포크를 넉넉히 줘도 됩니다.

## 5. 하이퍼파라미터 튜닝

신경망은 유연한 만큼 조정할 게 많습니다. 여러 조합을 시도해 검증 점수를 비교하는 방법으로, 케라스 모델을 사이킷런 추정기로 감싸서 `RandomizedSearchCV`를 쓸 수 있습니다.

```python
def build_model(n_hidden=1, n_neurons=30, learning_rate=3e-3, input_shape=[8]):
    model = keras.models.Sequential()
    model.add(keras.layers.InputLayer(input_shape=input_shape))
    for layer in range(n_hidden):
        model.add(keras.layers.Dense(n_neurons, activation="relu"))
    model.add(keras.layers.Dense(1))
    model.compile(loss="mse", optimizer=keras.optimizers.SGD(learning_rate=learning_rate))
    return model

keras_reg = keras.wrappers.scikit_learn.KerasRegressor(build_model)
param_distribs = {"n_hidden": [0, 1, 2, 3],
                  "n_neurons": np.arange(1, 100).tolist(),
                  "learning_rate": reciprocal(3e-4, 3e-2).rvs(1000).tolist()}
rnd_search_cv = RandomizedSearchCV(keras_reg, param_distribs, n_iter=10, cv=3, verbose=2)
rnd_search_cv.fit(X_train, y_train, epochs=100, validation_data=(X_valid, y_valid),
                  callbacks=[keras.callbacks.EarlyStopping(patience=10)])
```

결과는 학습률 약 0.0058, 은닉층 3개, 뉴런 74개였고, 테스트 손실은 0.302였습니다. 사이킷런은 "점수"를 쓰므로 `best_score_`는 음수 MSE(약 −0.319)로 나옵니다.

하이퍼파라미터가 많으면 그리드 탐색보다 랜덤 탐색이 낫고, 좋은 영역을 찾으면 그 주변을 더 촘촘히 보는 게 효율적입니다. Keras Tuner, Hyperopt, Scikit-Optimize 같은 라이브러리도 있습니다.

## 6. 하이퍼파라미터 고르는 법

### 은닉층 수

- 은닉층 하나로도 많은 문제에서 괜찮은 결과가 나옵니다. 뉴런이 충분하면 은닉층 하나짜리 MLP도 복잡한 함수를 근사할 수 있습니다(Cybenko 1989).
- 하지만 복잡한 문제에서는 깊은 신경망이 **파라미터 효율**이 훨씬 좋습니다. 아래층은 저수준 구조, 위층은 고수준 구조를 맡는 계층 구조 덕분에 적은 뉴런으로 더 잘하고, 수렴도 빠릅니다.
- 이 계층 구조 덕분에 다른 네트워크의 하위층을 가져다 쓰는 **전이 학습**도 가능합니다.
- 보통 1~2개로 시작해, 과대적합 직전까지 늘려 봅니다. 대규모 이미지·음성은 사전훈련된 네트워크를 재사용합니다.

### 뉴런 수

- 입력층과 출력층의 뉴런 수는 작업이 정합니다.
- 층마다 점점 줄어드는 깔때기 모양이 흔하지만, 같은 크기로 둬도 성능 차이가 없는 경우가 많고 첫 은닉층을 크게 두는 게 도움이 됩니다.
- **스트레치 팬츠 방식**: 필요보다 큰 모델을 고르고 조기 종료와 규제로 과대적합을 막습니다. 너무 작은 층이 정보를 잃는 병목이 되는 걸 피할 수 있습니다.
- 대체로 뉴런 수보다 층 수를 늘리는 쪽이 효과적입니다.

### 학습률, 배치 크기, 그 밖의 것

- **학습률**이 가장 중요합니다. $$10^{-5}$$에서 10까지 조금씩 키우며 손실을 그려 보고, 손실이 다시 오르기 시작하는 지점보다 조금 작은 값을 고릅니다.
- **옵티마이저**: 모멘텀, 네스테로프, AdaGrad, RMSProp, Adam, Nadam 등(9차에서 다룸).
- **배치 크기**: 작은 배치(2~32)를 권하는 의견과, 학습률 예열로 아주 큰 배치(8,192)도 쓸 수 있다는 의견이 있습니다. 큰 배치를 먼저 시도하고 불안정하면 줄이는 방법이 있습니다.
- **활성화 함수**: 은닉층은 ReLU가 좋은 기본값이고, 출력층은 분류면 소프트맥스, 회귀면 없음입니다.
- **반복 횟수**는 튜닝하지 말고 조기 종료에 맡깁니다.
- 최적 학습률은 배치 크기 등 다른 값에 따라 달라지므로, 다른 하이퍼파라미터를 바꾸면 학습률도 다시 맞춰야 합니다.
