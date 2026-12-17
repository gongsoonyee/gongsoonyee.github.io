---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 15차_오토인코더와 GAN (1)"
date: 2022-12-08 12:00:00 +0900
description: "딥러닝의기초및응용 15차. 오토인코더와 GAN의 개요, 효율적인 데이터 표현과 과소완전 오토인코더, 선형 오토인코더와 PCA, 적층 오토인코더와 t-SNE 시각화·비지도 사전훈련, 가중치 묶기와 층별 훈련, 합성곱·순환·잡음 제거 오토인코더를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 딥러닝, Python ]
math: true
---

2022년 12월 8일 · @gongsoonyee

마지막 주제는 레이블 없이 데이터의 표현을 배우는 **오토인코더**와, 진짜 같은 가짜를 만들어 내는 **GAN**입니다. 15차는 오토인코더의 기본형과 여러 변형을 다룹니다.

## 1. 개요

**오토인코더(AE)**는 입력을 그대로 출력으로 복사하도록 배우는 신경망입니다. 그냥 복사하면 의미가 없으니 제약을 겁니다. 내부 표현의 크기를 줄이거나, 입력에 잡음을 섞어 원본을 복원하게 하는 식입니다. 그러면 네트워크는 데이터를 효율적으로 표현하는 방법을 스스로 배우게 되고, 그 내부 표현을 **잠재 표현** 또는 **코딩**이라고 합니다.

쓰임새는 크게 셋입니다.

- **차원 축소와 시각화**
- **비지도 사전훈련**: 9차에서 본 것처럼, 레이블 없는 데이터로 하위층을 미리 훈련합니다.
- **생성 모델**: 훈련 데이터와 비슷한 새 데이터를 만듭니다.

**GAN**(생성적 적대 신경망)은 두 신경망이 경쟁합니다. **생성자**는 훈련 데이터와 비슷한 가짜를 만들고, **판별자**는 진짜와 가짜를 구별합니다. 이런 경쟁 방식을 **적대적 훈련**이라고 합니다.

## 2. 효율적인 데이터 표현

다음 두 수열 중 어느 쪽이 외우기 쉬울까요?

- 40, 27, 25, 36, 81, 57, 10, 73, 19, 68
- 50, 48, 46, 44, 42, 40, 38, 36, 34, 32, 30, 28, 26

두 번째가 더 길지만 "50에서 2씩 줄어 26까지"라는 **패턴**만 기억하면 됩니다. 체스 고수가 실제 경기 배치는 몇 초만 보고도 외우지만 무작위 배치는 못 외우는 것도 같은 이유입니다. 오토인코더도 입력에서 패턴을 찾아 효율적인 표현을 만듭니다.

오토인코더는 두 부분으로 이루어집니다.

- **인코더**(인지 네트워크): 입력을 내부 표현으로 바꿉니다.
- **디코더**(생성 네트워크): 내부 표현을 다시 출력으로 바꿉니다.

출력층의 뉴런 수가 입력 수와 같다는 점만 빼면 일반 MLP와 같은 구조입니다. 출력을 **재구성**이라고 하고, 재구성이 입력과 다른 만큼을 **재구성 손실**로 벌칙을 줍니다.

코딩이 입력보다 저차원이면(예: 3차원 → 2차원) **과소완전** 오토인코더라고 합니다. 입력을 그대로 복사할 수 없으니 가장 중요한 특성만 골라 담는 법을 배우게 됩니다.

## 3. 선형 오토인코더와 PCA

활성화 함수 없이 MSE 손실을 쓰는 과소완전 오토인코더는 결국 **PCA**와 같은 일을 합니다.

```python
encoder = keras.models.Sequential([keras.layers.Dense(2, input_shape=[3])])
decoder = keras.models.Sequential([keras.layers.Dense(3, input_shape=[2])])
autoencoder = keras.models.Sequential([encoder, decoder])
autoencoder.compile(loss="mse", optimizer=keras.optimizers.SGD(learning_rate=1.5))

history = autoencoder.fit(X_train, X_train, epochs=20)   # 입력과 타깃이 같음
codings = encoder.predict(X_train)                        # 3D 데이터를 2D로 투영
```

같은 데이터를 입력과 타깃으로 쓰므로, 레이블을 데이터에서 스스로 만드는 자기 지도 학습이라고도 볼 수 있습니다.

## 4. 적층 오토인코더

은닉층이 여러 개인 오토인코더입니다. 층이 많으면 더 복잡한 코딩을 배울 수 있지만, 인코더가 너무 강력하면 각 입력을 임의의 숫자 하나에 대응시켜 외워 버릴 수 있습니다. 그러면 유용한 표현을 배우지 못하고 새 데이터에도 일반화되지 않습니다. 구조는 보통 가운데 코딩 층을 기준으로 **대칭**입니다.

```python
stacked_encoder = keras.models.Sequential([
    keras.layers.Flatten(input_shape=[28, 28]),
    keras.layers.Dense(100, activation="selu"),
    keras.layers.Dense(30, activation="selu")])
stacked_decoder = keras.models.Sequential([
    keras.layers.Dense(100, activation="selu", input_shape=[30]),
    keras.layers.Dense(28 * 28, activation="sigmoid"),
    keras.layers.Reshape([28, 28])])
stacked_ae = keras.models.Sequential([stacked_encoder, stacked_decoder])
stacked_ae.compile(loss="binary_crossentropy", optimizer=keras.optimizers.SGD(learning_rate=1.5))
```

손실로 이진 크로스 엔트로피를 쓴 것은, 재구성을 픽셀마다의 이진 분류로 보기 때문입니다. 픽셀 강도를 그 픽셀이 검정일 확률로 해석하는 것입니다. 이렇게 하면 MSE보다 대개 빨리 수렴합니다.

패션 MNIST를 재구성해 보면 알아볼 수는 있지만 정보가 꽤 사라졌습니다. 더 오래 훈련하거나, 층을 늘리거나, 코딩 크기를 키워 볼 수 있습니다.

### 시각화

오토인코더는 시각화용 차원 축소로도 쓸 수 있습니다. 다른 차원 축소 알고리즘만큼 결과가 좋지는 않지만, 샘플과 특성이 많은 큰 데이터도 다룰 수 있습니다. 그래서 오토인코더로 적당히 줄인 다음 다른 알고리즘으로 마무리하는 방식이 좋습니다.

```python
X_valid_compressed = stacked_encoder.predict(X_valid)     # 784차원 → 30차원
X_valid_2D = TSNE().fit_transform(X_valid_compressed)     # 30차원 → 2차원
```

### 비지도 사전훈련

레이블이 적을 때, 레이블 유무와 상관없이 전체 데이터로 오토인코더를 먼저 훈련합니다. 그다음 인코더 층을 재사용해 새 신경망을 만들고, 레이블이 있는 데이터로 훈련합니다.

## 5. 가중치 묶기

대칭인 오토인코더에서는 디코더의 가중치를 인코더 가중치의 **전치**로 둘 수 있습니다. 층이 N개(입력층 제외)이고 $$\mathbf{W}_L$$이 L번째 층의 가중치라면

$$\mathbf{W}_{N-L+1}=\mathbf{W}_L^T,\qquad L=1,2,\dots,N/2$$

입니다. 가중치 수가 절반으로 줄어 훈련이 빨라지고 과대적합 위험도 줄어듭니다. 편향은 묶지 않습니다.

```python
class DenseTranspose(keras.layers.Layer):
    def __init__(self, dense, activation=None, **kwargs):
        self.dense = dense
        self.activation = keras.activations.get(activation)
        super().__init__(**kwargs)

    def build(self, batch_input_shape):
        self.biases = self.add_weight(name="bias", shape=[self.dense.input_shape[-1]],
                                      initializer="zeros")
        super().build(batch_input_shape)

    def call(self, inputs):
        z = tf.matmul(inputs, self.dense.weights[0], transpose_b=True)
        return self.activation(z + self.biases)
```

인코더의 Dense 층을 받아 그 가중치를 전치해서 씁니다. 디코더를 `DenseTranspose(dense_2, activation="selu")`, `DenseTranspose(dense_1, activation="sigmoid")`로 구성하면 파라미터가 82,414개로 거의 절반이 되고, 재구성 오차는 오히려 약간 낮아졌습니다.

## 6. 한 번에 하나씩 훈련하기

전체 오토인코더를 한 번에 훈련하는 대신, 얕은 오토인코더를 하나씩 훈련해서 쌓을 수도 있습니다.

1. 첫 번째 오토인코더가 입력을 재구성하도록 훈련합니다.
2. 첫 번째 오토인코더의 인코더로 훈련 세트 전체를 압축해 새 훈련 세트를 만들고, 이걸로 두 번째 오토인코더를 훈련합니다.
3. 은닉층들을 먼저 쌓고 출력층들을 역순으로 쌓아 최종 적층 오토인코더를 만듭니다.

2006년 힌턴 팀이 이 방식(당시에는 RBM 사용)으로 깊은 신경망을 비지도 방식으로 사전훈련할 수 있음을 보였고, 이것이 딥러닝 붐의 계기가 됐습니다. 8~9차에서 본 기법들이 나와 깊은 망을 한 번에 훈련할 수 있게 되기 전까지는 유일하게 효율적인 방법이었습니다.

## 7. 합성곱 오토인코더

이미지라면 Dense 층보다 합성곱 층이 낫습니다. 인코더는 합성곱과 풀링으로 공간 크기를 줄이고 깊이를 늘리는 일반 CNN이고, 디코더는 12차에서 본 **전치 합성곱**으로 그 반대를 합니다.

```python
conv_encoder = keras.models.Sequential([
    keras.layers.Reshape([28, 28, 1], input_shape=[28, 28]),
    keras.layers.Conv2D(16, kernel_size=3, padding="SAME", activation="selu"),
    keras.layers.MaxPool2D(pool_size=2),
    keras.layers.Conv2D(32, kernel_size=3, padding="SAME", activation="selu"),
    keras.layers.MaxPool2D(pool_size=2),
    keras.layers.Conv2D(64, kernel_size=3, padding="SAME", activation="selu"),
    keras.layers.MaxPool2D(pool_size=2)])                 # → 3×3×64
conv_decoder = keras.models.Sequential([
    keras.layers.Conv2DTranspose(32, kernel_size=3, strides=2, padding="VALID",
                                 activation="selu", input_shape=[3, 3, 64]),
    keras.layers.Conv2DTranspose(16, kernel_size=3, strides=2, padding="SAME", activation="selu"),
    keras.layers.Conv2DTranspose(1, kernel_size=3, strides=2, padding="SAME", activation="sigmoid"),
    keras.layers.Reshape([28, 28])])
```

인코더 파라미터 23,296개, 디코더 23,233개로, 밀집 오토인코더보다 재구성이 더 선명했습니다. 첫 전치 합성곱만 VALID 패딩인 것은 3 → 7로 키워야 14 → 28로 정확히 이어지기 때문입니다.

## 8. 순환 오토인코더

시계열이나 텍스트 같은 시퀀스에는 순환 오토인코더를 씁니다. 인코더는 13차에서 본 **시퀀스-투-벡터** RNN이고, 디코더는 **벡터-투-시퀀스** RNN입니다. 이미지도 28픽셀짜리 행 28개의 시퀀스로 보면 처리할 수 있습니다.

```python
recurrent_encoder = keras.models.Sequential([
    keras.layers.LSTM(100, return_sequences=True, input_shape=[28, 28]),
    keras.layers.LSTM(30)])
recurrent_decoder = keras.models.Sequential([
    keras.layers.RepeatVector(28, input_shape=[30]),     # 매 타임 스텝에 같은 코딩을 주입
    keras.layers.LSTM(100, return_sequences=True),
    keras.layers.TimeDistributed(keras.layers.Dense(28, activation="sigmoid"))])
```

## 9. 잡음 제거 오토인코더

입력에 잡음을 섞고 **원래의 깨끗한 입력**을 복원하도록 훈련하는 방법입니다(Vincent 외 2010). 잡음은 가우시안 잡음을 더하거나, 드롭아웃처럼 입력 일부를 무작위로 끄는 방식으로 넣습니다.

```python
keras.layers.GaussianNoise(0.2)    # 또는 keras.layers.Dropout(0.5), 인코더의 Flatten 바로 뒤에 넣음
```

두 층 모두 훈련할 때만 작동합니다. 드롭아웃 방식으로 훈련한 모델은 입력에서 지워진 부분, 예를 들어 셔츠의 목 부분처럼 실제로 보이지 않는 세부까지 그럴듯하게 채워 넣었습니다. 시각화나 사전훈련뿐 아니라 이미지의 잡음을 지우는 데도 바로 쓸 수 있습니다.

> 강의 목차에는 희소 오토인코더, 변이형 오토인코더, GAN이 이어지는데, 앞의 둘은 16차에서 다룹니다. GAN의 세부 내용은 받은 강의 자료에 없어 이 시리즈에서는 개요만 적었습니다.
