---
layout: post
title: "[논문리뷰] SimCLR: A Simple Framework for Contrastive Learning of Visual Representations"
date: 2023-02-21 12:00:00 +0900
description: "메모리 뱅크나 특수 구조 없이 augmentation 조합, 비선형 projection head, NT-Xent 손실, 큰 배치만으로 대조학습 성능을 끌어올린 SimCLR를 정리했습니다. 각 구성 요소의 ablation과 ImageNet 선형 평가·준지도 결과까지 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 딥러닝, 컴퓨터 비전 ]
image: assets/images/2023-02-21-paper-review-simclr/simclr-framework.png
math: true
---

2023년 2월 21일 · @gongsoonyee

**SimCLR**는 이름 그대로 "단순한" 대조학습 프레임워크입니다. MoCo처럼 큐나 모멘텀 인코더를 두지 않고, 한 미니배치 안의 다른 샘플을 negative로 씁니다. 대신 어떤 요소가 좋은 표현을 만드는지 하나씩 실험해, **augmentation 조합**, **비선형 projection head**, **큰 배치와 긴 학습**이 중요하다는 것을 보였습니다. 앞서 정리한 MoCo와 비교하며 읽으면 좋습니다.

| 항목 | 내용 |
|---|---|
| 학회 | ICML 2020 |
| arXiv | [2002.05709](https://arxiv.org/abs/2002.05709) |
| 핵심 | 강한 augmentation 조합 + MLP projection head + NT-Xent + 큰 배치 |

## 1. 프레임워크 구조

SimCLR는 네 부분으로 이루어집니다.

1. **Augmentation $$t \sim \mathcal{T}$$**: 한 이미지 $$x$$에 서로 다른 augmentation을 적용해 두 view $$\tilde{x}_i, \tilde{x}_j$$를 만듭니다. 이 둘이 positive 쌍입니다.
2. **Base encoder $$f(\cdot)$$**: ResNet으로 표현 $$h = f(\tilde{x})$$를 뽑습니다(average pooling 이후 출력).
3. **Projection head $$g(\cdot)$$**: 은닉층 하나짜리 MLP로 $$z = g(h) = W^{(2)}\sigma(W^{(1)}h)$$를 만듭니다. 손실은 $$z$$에서 계산합니다.
4. **대조 손실**: 같은 이미지에서 나온 쌍을 배치 안의 다른 샘플들과 구별하게 합니다.

학습이 끝나면 projection head는 버리고 인코더 출력 $$h$$를 다운스트림 과제에 씁니다.

![SimCLR 프레임워크. 한 이미지에서 만든 두 view를 f와 g에 통과시켜 z의 일치도를 높인다 (출처: Chen et al., 2020, Fig. 2)]({{ '/assets/images/2023-02-21-paper-review-simclr/simclr-framework.png' | relative_url }})

## 2. NT-Xent 손실

배치 크기가 $$N$$이면 augmentation 후 $$2N$$개의 view가 생깁니다. 한 positive 쌍 $$(i, j)$$에 대해 나머지 $$2(N-1)$$개 view가 모두 negative입니다. 유사도는 코사인 유사도 $$\mathrm{sim}(u,v) = u^\top v / \lVert u\rVert\lVert v\rVert$$를 씁니다.

$$\ell_{i,j} = -\log \frac{\exp(\mathrm{sim}(z_i, z_j)/\tau)}{\sum_{k=1}^{2N}\mathbb{1}_{[k\neq i]}\exp(\mathrm{sim}(z_i, z_k)/\tau)}$$

모든 positive 쌍 $$(i,j)$$와 $$(j,i)$$에 대해 평균한 것이 최종 손실입니다. 논문은 이를 **NT-Xent**(normalized temperature-scaled cross entropy)라 부릅니다. $$\ell_2$$ 정규화와 적절한 temperature $$\tau$$가 없으면 성능이 크게 떨어진다는 점도 실험으로 확인했습니다.

## 3. 무엇이 성능을 결정하는가

### Augmentation 조합

crop, resize, flip, color distortion, rotation, cutout, Gaussian noise, Gaussian blur, Sobel filter 등을 두 개씩 조합해 실험했습니다.

![augmentation을 하나만 쓰거나 두 개를 조합했을 때의 linear evaluation top-1 정확도. 대각선이 단일 augmentation이고 마지막 열은 행 평균이다 (출처: Chen et al., 2020, Fig. 5)]({{ '/assets/images/2023-02-21-paper-review-simclr/augmentation-composition-heatmap.png' | relative_url }})

- 단일 augmentation만으로는 좋은 표현을 배우지 못합니다. 과제를 어렵게 만드는 **조합**이 필요합니다.
- 특히 **random crop + color distortion** 조합이 가장 효과적이었습니다. crop만 쓰면 같은 이미지의 패치들이 색 분포가 비슷해서, 모델이 색 히스토그램만 보고 positive를 맞히는 지름길을 찾기 때문입니다.
- 지도학습에서는 오히려 성능을 떨어뜨리는 강한 color distortion이 대조학습에서는 도움이 됩니다. **비지도 대조학습은 지도학습보다 강한 augmentation이 필요하다**는 결론입니다.

### 비선형 projection head

| head | 선형 평가 성능 |
|---|---|
| 없음 (identity) | 가장 낮음 |
| 선형 | 중간 |
| **비선형 (MLP)** | 가장 높음 |

비선형 head가 선형 head보다 3%p 이상, head가 없을 때보다 10%p 이상 좋았습니다. 또 head 뒤의 $$z$$보다 **head 앞의 $$h$$**가 훨씬 좋은 표현이었습니다. 대조 손실은 augmentation에 불변하도록 학습시키므로 $$z$$에서는 색이나 방향 같은 정보가 지워지는데, head가 이 손실을 흡수해 주면 $$h$$에는 다운스트림에 유용한 정보가 더 남는다는 해석입니다.

### 큰 배치와 긴 학습

negative가 배치 안에서만 나오므로 배치가 클수록 negative가 많아집니다. 배치 크기 256~8192, 학습 100~800 epoch를 비교했는데, 배치가 크고 오래 학습할수록 좋았고 그 효과는 지도학습보다 컸습니다. 큰 배치를 안정적으로 학습하려고 **LARS optimizer**를 쓰고, 기기별 BN 통계로 positive를 맞히는 치팅을 막기 위해 **모든 기기의 통계를 모으는 Global BN**을 썼습니다(MoCo의 Shuffling BN과 같은 문제의식입니다).

## 4. 실험 결과

- **ImageNet 선형 평가**: ResNet-50으로 top-1 69.3%를 기록해 MoCo(60.6%) 등 이전 자기지도 방법을 크게 앞섰습니다. 폭을 4배 늘린 ResNet-50(4×)은 76.5%로 지도학습 ResNet-50과 비슷한 수준입니다.
- **준지도 학습**: ImageNet 레이블의 1%만으로 fine-tuning해도 top-5 85.8%(ResNet-50 4×)를 기록했습니다.
- **전이 학습**: 12개 자연 이미지 분류 데이터셋 중 다수에서 지도학습 사전학습과 비슷하거나 더 좋은 성능을 냈습니다.

## 5. 정리

- SimCLR의 기여는 새 구조보다 **구성 요소별 효과를 체계적으로 밝힌 것**에 있습니다. augmentation 조합과 MLP projection head는 이후 거의 모든 자기지도 방법의 기본 설정이 됐습니다.
- 한계는 배치 크기입니다. 4096~8192 배치와 TPU 수십~수백 개가 필요합니다. MoCo v2는 SimCLR의 head와 augmentation을 가져오면서 큐 덕분에 작은 배치로도 더 높은 성능을 냈습니다.
- negative를 많이 모아야 한다는 부담 자체를 없앤 것이 다음에 정리할 BYOL입니다.
