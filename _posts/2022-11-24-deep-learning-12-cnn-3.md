---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 12차 합성곱 신경망 (3)"
date: 2022-11-24 12:00:00 +0900
description: "딥러닝의기초및응용 12차. 케라스로 잔차 유닛과 ResNet-34 구현, 사전훈련된 ResNet-50으로 이미지 분류, 바운딩 박스 회귀와 IoU를 이용한 분류·위치 추정, 비최대 억제와 YOLO를 이용한 객체 탐지, 시맨틱·인스턴스 분할과 FCN·전치 합성곱·U-Net을 정리했습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
math: true
---

2022년 11월 24일

CNN 마지막 차시입니다. 11차에서 본 ResNet을 직접 구현해 보고, 사전훈련 모델을 가져다 쓴 뒤, 분류를 넘어 **위치 추정, 객체 탐지, 이미지 분할**로 넓혀 갑니다.

## 1. ResNet-34 구현

잔차 유닛을 케라스 사용자 정의 층으로 만듭니다.

```python
DefaultConv2D = partial(keras.layers.Conv2D, kernel_size=3, strides=1,
                        padding="SAME", use_bias=False)

class ResidualUnit(keras.layers.Layer):
    def __init__(self, filters, strides=1, activation="relu", **kwargs):
        super().__init__(**kwargs)
        self.activation = keras.activations.get(activation)
        self.main_layers = [
            DefaultConv2D(filters, strides=strides), keras.layers.BatchNormalization(),
            self.activation,
            DefaultConv2D(filters), keras.layers.BatchNormalization()]
        self.skip_layers = []
        if strides > 1:   # 크기가 바뀌면 스킵 경로도 1x1 합성곱으로 맞춤
            self.skip_layers = [DefaultConv2D(filters, kernel_size=1, strides=strides),
                                keras.layers.BatchNormalization()]

    def call(self, inputs):
        Z = inputs
        for layer in self.main_layers:
            Z = layer(Z)
        skip_Z = inputs
        for layer in self.skip_layers:
            skip_Z = layer(skip_Z)
        return self.activation(Z + skip_Z)
```

스트라이드가 2인 유닛은 출력 크기가 절반이 되고 채널이 두 배가 되므로, 입력을 그대로 더할 수 없습니다. 그래서 스킵 경로에도 1×1 합성곱(스트라이드 2)을 넣어 모양을 맞춥니다.

잔차 유닛을 하나의 층처럼 다룰 수 있어서, 전체 모델은 `Sequential`로 40줄 안에 만들어집니다.

```python
model = keras.models.Sequential()
model.add(DefaultConv2D(64, kernel_size=7, strides=2, input_shape=[224, 224, 3]))
model.add(keras.layers.BatchNormalization())
model.add(keras.layers.Activation("relu"))
model.add(keras.layers.MaxPool2D(pool_size=3, strides=2, padding="SAME"))
prev_filters = 64
for filters in [64] * 3 + [128] * 4 + [256] * 6 + [512] * 3:
    strides = 1 if filters == prev_filters else 2
    model.add(ResidualUnit(filters, strides=strides))
    prev_filters = filters
model.add(keras.layers.GlobalAvgPool2D())
model.add(keras.layers.Flatten())
model.add(keras.layers.Dense(10, activation="softmax"))
```

잔차 유닛 16개(3 + 4 + 6 + 3)에 각각 합성곱 층 2개, 여기에 첫 합성곱과 마지막 Dense를 더하면 34층입니다.

## 2. 사전훈련 모델 사용

`keras.applications`에는 ImageNet으로 훈련된 모델이 준비되어 있습니다.

```python
model = keras.applications.resnet50.ResNet50(weights="imagenet")
images_resized = tf.image.crop_and_resize(images, [china_box, flower_box], [0, 1], [224, 224])
inputs = keras.applications.resnet50.preprocess_input(images_resized * 255)
Y_proba = model.predict(inputs)
top_K = keras.applications.resnet50.decode_predictions(Y_proba, top=3)
```

ResNet-50은 224×224 입력을 기대하므로 크기를 맞추고, 모델마다 다른 전처리 함수(`preprocess_input`)를 거칩니다. 이 함수는 픽셀 값이 0~255라고 가정해서 255를 곱해 넣습니다.

| 이미지    | 1위           | 2위              | 3위              |
| --------- | ------------- | ---------------- | ---------------- |
| 중국 사원 | palace 43.39% | bell_cote 43.07% | monastery 11.70% |
| 꽃        | vase 53.96%   | cup 9.52%        | daisy 4.97%      |

두 정답(monastery, daisy) 모두 상위 3개 안에 들었습니다.

## 3. 분류와 위치 추정

물체의 위치를 **바운딩 박스**로 나타내면 중심의 가로·세로 좌표와 높이·너비, 즉 연속값 4개입니다. 그러니 위치 추정은 **회귀** 문제이고, 분류 모델에 유닛 4개짜리 출력을 하나 더 달면 됩니다.

```python
base_model = keras.applications.xception.Xception(weights="imagenet", include_top=False)
avg = keras.layers.GlobalAveragePooling2D()(base_model.output)
class_output = keras.layers.Dense(n_classes, activation="softmax")(avg)
loc_output = keras.layers.Dense(4)(avg)
model = keras.models.Model(inputs=base_model.input, outputs=[class_output, loc_output])
model.compile(loss=["sparse_categorical_crossentropy", "mse"],
              loss_weights=[0.8, 0.2], optimizer=optimizer, metrics=["accuracy"])
```

7차에서 배운 함수형 API의 다중 출력이 여기서 쓰입니다. 분류 손실과 위치 손실에 가중치를 다르게 줘서 더합니다.

- **레이블링 비용**: 바운딩 박스를 직접 그려야 해서 비쌉니다. VGG Image Annotator, LabelImg, OpenLabeler, ImgLab 같은 오픈소스 도구나 LabelBox, Supervisely, Amazon Mechanical Turk 같은 유료 서비스를 씁니다. 데이터셋 원소는 `(images, (class_labels, bounding_boxes))` 형태가 됩니다.
- **손실**: 중심 좌표는 그대로 MSE를 쓰고, 높이와 너비는 제곱근을 취한 뒤 MSE를 씁니다. 같은 10픽셀 오차라도 작은 박스에 더 큰 벌칙을 주기 위해서입니다.
- **평가 지표**: MSE보다는 **IoU**(Intersection over Union)를 많이 씁니다.

$$\text{IoU}=\frac{\text{예측 박스와 정답 박스가 겹치는 넓이}}{\text{두 박스를 합친 넓이}}$$

케라스에는 `tf.keras.metrics.MeanIoU`가 있습니다.

## 4. 객체 탐지

한 이미지 안의 **여러 물체**를 분류하고 위치를 찾는 작업입니다.

가장 단순한 방법은 이미지를 격자(예: 6×8)로 나누고, CNN을 3×3 영역씩 밀어 가며 모든 위치를 훑는 것입니다. 크기가 다른 물체는 영역 크기를 바꿔 다시 훑습니다. 이렇게 하면 같은 물체를 여러 번 찾게 되는데, 이를 정리하는 것이 **비최대 억제(NMS)**입니다.

1. **객관성(objectness) 점수** 출력을 추가합니다(시그모이드 + 이진 크로스 엔트로피). 이 영역에 물체가 있을 확률입니다. 점수가 임곗값보다 낮은 박스는 버립니다.
2. 점수가 가장 높은 박스를 고르고, 이 박스와 IoU가 큰(예: 50% 이상) 박스를 제거합니다.
3. 더 지울 박스가 없을 때까지 2단계를 반복합니다.
4. 다음으로 점수가 높은 박스로 옮겨 2~3단계를 반복합니다.

슬라이딩 방식은 CNN을 여러 번 돌려야 해서 느립니다. **YOLO**(You Only Look Once, Redmon 외 2015)는 이미지를 한 번만 보고 모든 박스를 예측해, 실시간 비디오에도 쓸 수 있을 만큼 빠르고 정확합니다. YOLOv2(2016), YOLOv3(2018)로 이어졌습니다.

## 5. 이미지 분할

박스가 아니라 물체의 **외곽선을 따라** 물체만 정확히 잘라 냅니다.

- **시맨틱 분할**: 픽셀마다 클래스를 분류합니다. 같은 클래스는 구별하지 않아서, 자전거가 여러 대면 한 덩어리로 칠해집니다.
- **인스턴스 분할**: 같은 클래스라도 물체 하나하나를 구분합니다.

제조 불량 위치 검출, 로봇 팔 작업 위치, 자율주행, 스마트폰 인물 사진 모드, 화상회의 배경 흐림, 항공·위성 사진 분석 등에 쓰입니다.

### 공간 정보가 사라지는 문제

일반 CNN으로 픽셀 단위 분류를 하기 어려운 이유가 있습니다. 스트라이드가 1보다 큰 층을 지날 때마다 해상도가 줄어 위치 정보가 점점 흐려지고, 맨 위 Dense 층은 고정된 크기의 입력만 받으며 위치 정보를 아예 없애 버립니다.

### FCN

**FCN**(Fully Convolutional Network, Long 외 2015)은 두 가지를 바꿨습니다.

1. **Dense 층을 합성곱 층으로 교체**합니다. 예를 들어 7×7×100 특성 맵 위의 `Dense(200)`을 7×7 필터 200개짜리 VALID 합성곱으로 바꾸면, 출력이 `[배치, 200]` 대신 `[배치, 1, 1, 200]`이 됩니다. 계산은 같지만 이제 어떤 크기의 이미지든 받을 수 있습니다.
2. **전치 합성곱**(transposed convolution)으로 업샘플링해 입력 크기로 되돌립니다. 입력 값 사이사이에 0으로 채운 행과 열을 넣고 합성곱을 하는 방식이라, 스트라이드가 클수록 출력이 커집니다. 케라스에서는 `Conv2DTranspose`입니다.

### U-Net

바이오메디컬 이미지 분할을 위해 제안된 구조로, FCN을 바탕으로 합니다.

- **수축 경로(인코더)**: 합성곱과 풀링으로 크기를 줄이며 맥락을 파악합니다.
- **확장 경로(디코더)**: 전치 합성곱으로 크기를 키우며 위치를 복원합니다.
- **복사·병합(스킵 연결)**: 수축 경로의 같은 해상도 특성 맵을 확장 경로에 이어 붙여, 줄이면서 잃어버린 세밀한 위치 정보를 되살립니다.

그림으로 그리면 U자 모양이라 U-Net입니다.
