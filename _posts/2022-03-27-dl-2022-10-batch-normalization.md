---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 10차 Batch Normalization"
date: 2022-03-27 12:00:00 +0900
description: "딥러닝 10차. 은닉층 활성값을 배치 단위로 정규화하는 Batch Normalization과 학습·테스트 시의 차이, 하이퍼파라미터 튜닝(grid search와 random search), TensorBoard 사용법을 정리하고, PyTorch로 층 수가 다른 MLP를 MNIST에 학습해 비교한 과제 3-2를 풀었습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
image: assets/images/2022-03-27-dl-2022-10-batch-normalization/mlp-depth-accuracy-loss.png
math: true
---

2022년 3월 27일

10차는 깊은 신경망을 잘 학습시키는 도구인 **Batch Normalization**과, 하이퍼파라미터를 고르는 방법을 다룹니다. 이어서 PyTorch로 MLP의 층 수를 바꿔 가며 MNIST를 학습한 과제 3-2를 적습니다.

## 1. 입력 정규화에서 Batch Normalization으로

입력 특성의 스케일이 제각각이면 학습이 느려지므로, 입력을 평균 0, 분산 1로 맞추는 **정규화**를 합니다.

$$X'=\frac{X-\mu}{\sigma}$$

Batch Normalization(Ioffe & Szegedy, 2015)은 같은 일을 **은닉층의 활성값**에도 하자는 아이디어입니다.

## 2. Batch Normalization의 계산

배치 크기가 B이고 활성값이 d차원일 때, **차원별로** 배치 안에서의 평균 $$\mu_B$$와 분산 $$\sigma_B^2$$을 구해 정규화합니다.

$$\hat x=\frac{x-\mu_B}{\sqrt{\sigma_B^2+\epsilon}}$$

그다음 학습 가능한 파라미터 γ, β로 크기를 조정하고 이동합니다.

$$y=\gamma\hat x+\beta$$

γ와 β는 모든 배치가 공유하는 파라미터입니다. 항상 평균 0, 분산 1로 묶어 두는 게 최선은 아닐 수 있으니, 필요하면 네트워크가 스스로 분포를 바꿀 수 있게 열어 둔 것입니다.

- 보통 **Linear → BN → ReLU** 순서로, 비선형 함수 앞에 넣습니다.
- **테스트 때**는 배치가 없거나 작을 수 있으므로, 학습 중 미니배치들의 평균·분산을 **지수가중이동평균**으로 모아 둔 값을 씁니다.
- 그래서 PyTorch에서는 `model.train()`과 `model.eval()`로 모드를 구분해야 합니다.

### 효과

- 학습이 빨라지고, 큰 학습률을 쓸 수 있습니다.
- 초기값에 덜 민감해집니다.
- 약간의 정규화(regularization) 효과가 있습니다.
- 전반적으로 성능이 좋아집니다.

잘 되는 이유로는 BN이 **최적화 지형(loss landscape)을 훨씬 매끄럽게** 만든다는 설명이 소개됐습니다.

## 3. 하이퍼파라미터 튜닝

튜닝 대상은 층 수, 은닉 유닛 수, 학습률 η, 미니배치 크기, 정규화 강도 λ, Adam의 $$\beta_1,\beta_2$$ 등입니다.

- **Grid search**와 **Random search**(Bergstra & Bengio, 2012)를 비교했습니다. 격자로 촘촘히 보는 것보다 무작위로 뽑는 편이, 중요한 하이퍼파라미터의 값을 더 다양하게 시도할 수 있습니다.
- **학습률**은 loss를 시각화하며 모니터링하고 조정합니다.

조언은 "**일단 빨리 첫 시스템을 만들고, 그다음 반복해서 개선하라**"였습니다.

## 4. TensorBoard

PyTorch에서도 TensorBoard로 학습 곡선을 볼 수 있습니다.

```bash
pip install tensorboard
tensorboard --logdir=<DIR_FOR_LOGGING>   # http://localhost:6006/
```

코드에서는 `SummaryWriter(<log_dir>)`(기본 `./runs/`)를 만들고, train/dev의 loss와 accuracy를 scalar로 기록한 뒤, 끝나면 `writer.close()`를 호출합니다.

## 5. 과제 3-2: 층 수에 따른 MLP 비교 (MNIST)

PyTorch로 MNIST를 분류하는 MLP를 만들고, 층 수를 바꿔 loss와 정확도를 비교하는 과제였습니다.

**데이터**: `torchvision.datasets.MNIST`에 `ToTensor`, batch size 12, 학습 데이터는 섞었습니다.

**모델**: 은닉층은 ReLU, 출력은 logit 그대로 두고 손실은 `nn.CrossEntropyLoss`로 계산했습니다.

| 모델 | 구조                            |
| ---- | ------------------------------- |
| MLP2 | 784 → 512 → 10                  |
| MLP3 | 784 → 512 → 256 → 10            |
| MLP4 | 784 → 512 → 256 → 128 → 10      |
| MLP5 | 784 → 512 → 256 → 128 → 64 → 10 |

**학습**: 조건을 SGD, 학습률 0.01, 10 epoch로 통일하고 2000 미니배치마다 평균 loss를 출력했습니다.

```python
outputs = model(inputs)
loss = criterion(outputs, labels)
loss.backward()
optimizer.step()
```

**결과**

| 층 수           | 2     | 3     | 4     | 5     |
| --------------- | ----- | ----- | ----- | ----- |
| 최종 train loss | 0.089 | 0.052 | 0.035 | 0.025 |
| Test accuracy   | 0.971 | 0.977 | 0.978 | 0.978 |

![층 수에 따른 테스트 정확도(왼쪽)와 최종 train loss(오른쪽)]({{ '/assets/images/2022-03-27-dl-2022-10-batch-normalization/mlp-depth-accuracy-loss.png' | relative_url }})

층이 많을수록 loss가 더 낮아지고 정확도도 올라갔습니다. 다만 첫 epoch에서는 깊은 모델의 loss가 오히려 더 컸습니다(0.817 vs 2.217). 깊은 모델은 처음엔 느리게 출발하지만 곧 따라잡아 앞서 나간 셈입니다. 4층과 5층의 정확도는 같아서, 이 정도 문제에서는 층을 더 늘리는 효과가 줄어드는 것도 보였습니다.

제출 전에 5층 모델 하나만 먼저 돌려 본 초안 노트북도 있었습니다. loss는 첫 epoch 2.213에서 10 epoch 0.027까지 줄었고, 테스트 정확도는 0.974(9736/10000)로 보고서의 5층 결과 0.978과 비슷했습니다. 첫 배치 12장 중에서는 9를 3으로 잘못 본 것 하나만 틀렸습니다.

![테스트 첫 배치 12장. 정답은 7 2 1 0 4 1 4 9 5 9 0 6이고, 여덟 번째 9를 3으로 예측했습니다]({{ '/assets/images/2022-03-27-dl-2022-10-batch-normalization/mnist-first-test-batch.png' | relative_url }})

> 보고서 표에는 모델 이름이 Layer1~4로 적혀 있는데, 코드상 층 수는 2~5입니다.
