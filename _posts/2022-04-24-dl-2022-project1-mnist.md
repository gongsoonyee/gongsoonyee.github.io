---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 프로젝트1 MNIST 숫자 분류"
date: 2022-04-24 12:00:00 +0900
description: "딥러닝 텀 프로젝트 1. 다양한 폰트와 실사 숫자로 된 테스트 이미지에서도 잘 맞히는 숫자 분류 모델을 목표로, MNIST에 SVHN을 더해 학습 데이터를 늘리고, CNN 모델과 epoch·학습률 실험, 추론 전처리(가우시안 블러, 대비 조정)를 거친 과정을 정리했습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
image: assets/images/2022-04-24-dl-2022-project1-mnist/mnist-vs-test-examples.png
---

2022년 4월 24일

첫 번째 텀 프로젝트는 **일반화 성능이 좋은 숫자 분류 모델**을 만드는 것이었습니다. 보고서 제목은 "MNIST: Training a neural network with a great generalization performance"였습니다.

## 1. 과제

- 제공된 스켈레톤 코드(`RobustModel`, `run.py`)를 바탕으로 28×28×3 입력 숫자 이미지를 분류하는 모델을 학습합니다.
- `run.py`로 `test/` 폴더의 이미지를 추론해 `result.txt`를 만듭니다.
- 테스트 이미지는 MNIST 같은 손글씨가 아니라 **다양한 폰트와 실사 숫자**로 이루어져 있습니다. MNIST만으로 학습하면 잘 안 맞을 수밖에 없는 구성입니다.

![MNIST 손글씨 5(왼쪽)와 테스트 이미지의 5 예시(오른쪽)]({{ '/assets/images/2022-04-24-dl-2022-project1-mnist/mnist-vs-test-examples.png' | relative_url }})

- 조건: 모델 파일 5MB 이하, 추론 시간 이미지당 1초 이하.

## 2. 학습 데이터: MNIST + SVHN

폰트와 실사 숫자에 대응하려고, MNIST에 **SVHN**(구글 Street View 집 번호 이미지)을 더했습니다.

- `Resize((28, 28))` → `Grayscale(num_output_channels=3)` → `ToTensor()`로 변환합니다. SVHN의 32×32 컬러 이미지를 28×28 회색조 3채널로 맞추는 과정입니다.
- 두 데이터셋을 `ConcatDataset([MNIST, SVHN])`으로 합쳤습니다.

## 3. 모델

LeNet과 비슷한 작은 CNN을 썼습니다. 입력이 (28, 28, 3)이므로 첫 `Conv2d`의 입력 채널을 3으로 두었습니다.

```python
self.layer1 = nn.Sequential(nn.Conv2d(3, 6, kernel_size=3, stride=1),
                            nn.ReLU(), nn.MaxPool2d(2, 2))   # 28 -> 26 -> 13
self.layer2 = nn.Sequential(nn.Conv2d(6, 16, kernel_size=5, stride=1),
                            nn.ReLU(), nn.MaxPool2d(2, 2))   # 13 -> 9 -> 4
self.fc3 = nn.Linear(4*4*16, 120)   # Xavier 초기화, ReLU, Dropout 0.5
self.fc4 = nn.Linear(120, 80)       # Xavier 초기화, ReLU, Dropout 0.5
self.fc5 = nn.Linear(80, 10)
```

먼저 같은 구조를 입력 채널 1로 두고 MNIST만 50000/10000으로 나눠 5 epoch 학습해 봤는데, 검증 정확도가 0.984까지 나왔습니다. 최종 모델은 이 구조에서 입력 채널만 3으로 바꾼 것이고, `CrossEntropyLoss`와 Adam으로 MNIST + SVHN을 학습했습니다.

## 4. 하이퍼파라미터 실험

정확도는 MNIST 테스트 10,000장과 SVHN 테스트 26,032장을 합친 36,032장으로 쟀습니다.

**Epoch**: batch 16, 학습률 0.001에서 정확도는 epoch 1에 0.8478, 10에 0.8863, 19에 0.8957(최고), 20에 0.8948이었습니다. epoch 20을 골랐습니다.

**학습률**: batch 16, epoch 20에서

| 학습률    | 0.1    | 0.01   | 0.001  | 0.0001 |
| --------- | ------ | ------ | ------ | ------ |
| 최종 cost | 2.297  | 2.281  | 0.348  | 0.384  |
| 정확도    | 0.0815 | 0.1730 | 0.8878 | 0.8908 |

![epoch별 정확도(왼쪽, 가로축 0이 epoch 1)와 학습률별 cost 곡선(오른쪽)]({{ '/assets/images/2022-04-24-dl-2022-project1-mnist/epoch-accuracy-and-lr-cost.png' | relative_url }})

0.1과 0.01은 아예 학습이 되지 않았습니다(10클래스 찍기 수준). 0.0001이 정확도는 가장 높았지만 학습이 느리고 과적합 우려가 있어 0.001을 택했습니다.

## 5. 추론 전처리

테스트 이미지를 학습 데이터와 비슷하게 만들려고 전처리를 넣었습니다.

1. 회색조로 불러옵니다.
2. 3×3 가우시안 블러로 노이즈를 줄입니다.
3. `np.stack`으로 28×28×3을 만듭니다.
4. `cv2.normalize`로 대비를 조정합니다.
5. `permute`로 [28, 28, 3]을 [3, 28, 28]로 바꿉니다.

![노이즈가 낀 테스트 이미지 하나에 전처리를 차례로 적용한 모습]({{ '/assets/images/2022-04-24-dl-2022-project1-mnist/inference-preprocessing-steps.png' | relative_url }})

이진화(threshold)도 시도했지만 획이 끊기는 픽셀이 많아져 정확도가 떨어져서 뺐습니다.

## 6. 결과와 돌아보기

테스트 이미지 36장 중 스켈레톤(Linear) 모델은 7장, CNN 모델은 5장을 틀렸습니다. SVHN을 더한 덕분에 실사 숫자 이미지를 더 잘 맞혔습니다.

가운데가 비어 있는 윤곽선(inline) 폰트는 여전히 잘 못 맞혔습니다. 학습 데이터에 그런 모양이 없었기 때문이라, 다양한 폰트 이미지를 더 넣어야 한다는 것이 보완점이었습니다. 일반화는 결국 **테스트와 비슷한 데이터를 얼마나 보여 주느냐**의 문제라는 걸 체감한 프로젝트였습니다.
