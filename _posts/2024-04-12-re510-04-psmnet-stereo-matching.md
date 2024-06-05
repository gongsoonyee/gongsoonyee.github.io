---
cover: "[RE510] 지능 로봇 설계 공학 실험"
layout: post
title: "[RE510 지능 로봇 설계 공학 실험] 4차_PSMNet 스테레오 매칭"
date: 2024-04-12 12:00:00 +0900
description: "RE510 지능 로봇 설계 공학 실험 4차. 스테레오 매칭과 disparity, PSMNet의 Spatial Pyramid Pooling과 stacked hourglass 3D CNN을 정리하고, Colab에서 PSMNet을 구현해 KITTI 2015로 학습한 과제를 풀었습니다."
categories: [ Study ]
tags: [ 대학원, 로보틱스, Python ]
image: assets/images/2024-04-12-re510-04-psmnet-stereo-matching/psmnet-architecture.png
math: true
---

2024년 4월 12일 · @gongsoonyee

![4차_PSMNet 스테레오 매칭]({{ '/assets/images/2024-04-12-re510-04-psmnet-stereo-matching/psmnet-architecture.png' | relative_url }})

RE510 지능 로봇 설계 공학 실험 4차는 로봇의 눈에 해당하는 **딥러닝 기반 스테레오 매칭**입니다. 2018년 CVPR 논문 **PSMNet(Pyramid Stereo Matching Network)** 을 직접 구현하고 KITTI 2015 데이터로 학습했습니다. 실습은 Google Colab에서 진행했습니다.

## 1. 스테레오 매칭과 disparity

사람이 두 눈으로 거리를 느끼듯, 나란히 놓인 두 카메라의 영상으로 깊이를 구할 수 있습니다. 왼쪽 영상의 한 점이 오른쪽 영상에서 x축으로 얼마나 옮겨져 있는지가 **disparity** $$d$$이고, 카메라 사이 거리(baseline) $$B$$와 초점거리 $$f$$를 알면 깊이는 다음과 같습니다.

$$Z = \frac{f\,B}{d}$$

모든 픽셀의 disparity를 구한 영상을 disparity map이라고 합니다. 결국 문제는 **좌·우 영상에서 대응점을 정확히 찾는 것**입니다.

## 2. 왜 전역 문맥이 필요한가

기존 CNN 기반 방법은 가림(occlusion), 반복 패턴, 무늬 없는 면(texture-less), 반사면 같은 **ill-posed 영역**에서 대응점을 잘 찾지 못합니다. 작은 패치의 밝기만 비교해서는 벽 한가운데의 점이 오른쪽 영상의 어느 점인지 알 수 없기 때문입니다. 이런 곳에서는 "이 점은 자동차의 일부다" 같은 **넓은 문맥**이 필요합니다.

PSMNet은 이를 위해 두 모듈을 씁니다.

- **SPP(Spatial Pyramid Pooling) 모듈**: 여러 크기로 pooling해 픽셀 수준 특징을 영역 수준 특징으로 넓힙니다. 전역·지역 단서를 함께 cost volume에 담습니다.
- **Stacked hourglass 3D CNN**: cost volume을 정규화합니다. top-down/bottom-up을 반복하며 문맥을 더 넓게 활용합니다.

맨 위 그림이 PSMNet의 구조입니다(출처: Chang & Chen, "Pyramid Stereo Matching Network", CVPR 2018). 그림 위쪽이 전체 흐름입니다. 좌·우 영상은 **가중치를 공유하는** CNN과 SPP 모듈을 똑같이 거쳐 특징 맵이 되고, 두 특징 맵으로 cost volume을 만든 뒤 3D CNN → upsampling → regression으로 disparity를 예측합니다. 왼쪽 아래 빨간 상자가 SPP 모듈로, `conv4_3` 출력을 64, 32, 16, 8 크기로 pooling해 upsample한 뒤 앞단 특징(`conv2_16`, `conv4_3`)과 이어 붙입니다. 오른쪽 아래 노란 상자는 3D CNN의 두 가지 버전입니다. Basic은 residual 3D conv를 쌓은 단순한 형태이고, Stacked hourglass는 stride 2 conv(빨강)로 줄였다가 deconv(주황)로 키우는 hourglass 세 개를 이어 붙여 각각에서 disparity를 예측합니다.

**Dilated convolution**도 수용영역을 넓히는 데 쓰입니다. dilation 2인 3×3 커널은 파라미터 9개로 5×5와 같은 범위를 봅니다.

## 3. 과제 구성

1. SPP 모듈 기반 feature extraction 구현
2. hourglass 모듈 구현
3. 학습·평가 코드 실행과 checkpoint 저장
4. 하이퍼파라미터를 튜닝해 **test loss(end-point error) 13.0 미만** 달성, 향상 요인 기술
5. PSMNet의 장점과 한계 기술

평가 지표 EPE는 유효 픽셀(disparity < 192)에서 예측과 정답 disparity 차이의 평균입니다.

$$\mathrm{EPE} = \frac{1}{N}\sum_{i}\left|\hat d_i - d_i\right|$$

데이터는 KITTI 2015의 학습 영상 중 앞 160장을 train, 나머지를 validation으로 썼습니다.

## 4. 구현

### Feature extraction

- `firstconv`: 3×3 conv 세 개(첫 번째만 stride 2)로 해상도를 1/2로 줄입니다.
- `layer1~4`: residual block(`BasicBlock`)을 쌓습니다. 32채널 3블록, 64채널 16블록(stride 2), 128채널 3블록, 128채널 3블록(dilation 2). 채널이나 stride가 바뀌면 1×1 conv로 skip 연결을 맞춥니다.

### SPP 모듈

`layer4` 출력에 크기 64, 32, 16, 8의 average pooling 네 갈래를 적용하고, 각각 1×1 conv로 32채널로 줄인 뒤 원래 크기로 bilinear upsample합니다. 이를 앞단 특징과 이어 붙여 320채널로 만들고, 다시 32채널로 줄입니다.

```python
output_feature = torch.cat((output_raw, output_skip, output_branch4,
                            output_branch3, output_branch2, output_branch1), 1)  # 64+128+32*4 = 320ch
output_feature = self.lastconv(output_feature)  # 320 → 128 → 32ch
```

### Cost volume과 hourglass

좌·우 특징을 disparity 후보(`maxdisp // 4`개)만큼 옆으로 밀면서 이어 붙이면 **4D cost volume**(채널 × disparity × 높이 × 너비)이 됩니다. 이 위에서 3D conv를 돌립니다.

hourglass 하나는 stride 2 conv 두 번으로 1/4 → 1/16까지 줄였다가 `ConvTranspose3d` 두 번으로 다시 1/4로 키웁니다. 이전 hourglass의 특징을 skip으로 받아 세 개를 쌓고, 각 출력에서 disparity를 예측합니다.

### Disparity regression

마지막 cost를 원래 해상도로 trilinear upsample하고 softmax로 확률을 만든 뒤, disparity 후보에 확률을 곱해 더합니다. argmax 대신 기댓값을 써서 미분 가능하고 sub-pixel 정밀도도 얻습니다.

$$\hat d = \sum_{d=0}^{D_{max}} d \cdot \sigma(-c_d)$$

### 학습

손실은 세 hourglass 출력에 가중치를 다르게 준 Smooth L1입니다.

$$\mathcal{L} = 0.2\,\mathrm{SL1}(\hat d_1) + 0.3\,\mathrm{SL1}(\hat d_2) + 0.5\,\mathrm{SL1}(\hat d_3)$$

하이퍼파라미터는 기본 설정에서 epoch를 1에서 35로, learning rate를 0.001에서 0.002로 늘리고, optimizer는 RMSprop(alpha 0.99)을 썼습니다. epoch마다 checkpoint를 저장했습니다. 여기에 validation loss가 5 epoch 연속 좋아지지 않으면 멈추는 **early stopping**을 추가했습니다. Colab 사용 시간 제한 때문에 코드는 로컬에서 작성하고, 최종 실행은 Colab에서 했습니다.

![제출용 학습 설정: epoch 35, RMSprop(lr 0.002, alpha 0.99)]({{ '/assets/images/2024-04-12-re510-04-psmnet-stereo-matching/final-training-config-code.png' | relative_url }})

## 5. 결과

32번째 epoch에서 total test loss는 **14.055**였습니다. 목표인 13.0에는 조금 못 미쳤습니다.

![32번째 epoch의 iteration별 test loss와 total test loss 14.055]({{ '/assets/images/2024-04-12-re510-04-psmnet-stereo-matching/final-test-loss-result.png' | relative_url }})

## 6. PSMNet의 장점과 한계

- **장점**: SPP로 전역 문맥을 모아 어려운 영역에서도 깊이를 더 정확하게 추정하고, 여러 스케일을 다루며, 3D conv로 disparity 축까지 함께 학습합니다.
- **한계**: 3D conv와 SPP 때문에 연산량과 메모리 사용량이 크고, 실시간 처리가 어렵습니다. 조명 변화나 가림처럼 학습하지 않은 환경에서는 일반화에 한계가 있습니다.
