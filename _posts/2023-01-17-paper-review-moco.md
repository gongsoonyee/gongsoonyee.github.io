---
layout: post
title: "[논문리뷰] MoCo: Momentum Contrast for Unsupervised Visual Representation Learning"
date: 2023-01-17 12:00:00 +0900
description: "대조학습을 '사전 찾기(dictionary look-up)' 문제로 보고, 큐(queue)와 모멘텀 인코더로 크고 일관된 negative 사전을 만든 MoCo를 정리했습니다. end-to-end·memory bank 방식과의 비교, InfoNCE 손실, Shuffling BN, ImageNet 선형 평가와 검출 전이 결과까지 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 딥러닝, 컴퓨터 비전 ]
image: assets/images/2023-01-17-paper-review-moco/moco-overview.png
math: true
---

2023년 1월 17일 · @gongsoonyee

**MoCo(Momentum Contrast)**는 레이블 없이 이미지 표현을 학습하는 대조학습(contrastive learning) 방법입니다. 대조학습을 "쿼리와 맞는 키를 사전에서 찾는 문제"로 다시 정의하고, 이 사전을 **크고(large)** **일관되게(consistent)** 유지하는 장치로 큐와 모멘텀 인코더를 제안했습니다. 자기지도학습(self-supervised learning) 논문을 순서대로 읽으면서 첫 번째로 정리한 글입니다.

| 항목 | 내용 |
|---|---|
| 학회 | CVPR 2020 |
| arXiv | [1911.05722](https://arxiv.org/abs/1911.05722) |
| 핵심 | 큐로 negative 사전을 크게, 모멘텀 인코더로 사전을 일관되게 |

## 1. 대조학습을 사전 찾기로 보기

대조학습은 같은 이미지에서 나온 두 view는 가깝게, 다른 이미지의 view는 멀게 배치하도록 인코더를 학습합니다. MoCo는 이를 사전 찾기로 해석합니다.

- **쿼리(query) $$q$$**: 한 이미지를 augmentation한 view를 쿼리 인코더 $$f_q$$에 넣은 표현
- **키(key) $$\{k_0, k_1, \dots\}$$**: 사전에 들어 있는 표현들. 이 중 같은 이미지의 다른 view에서 나온 키 하나가 positive $$k_+$$이고 나머지는 negative입니다.

![MoCo 개요. 쿼리 q를 큐에 쌓인 키 사전과 대조 손실로 비교하고, 키는 모멘텀 인코더로 만든다 (출처: He et al., 2019, Fig. 1)]({{ '/assets/images/2023-01-17-paper-review-moco/moco-overview.png' | relative_url }})

학습 목표는 쿼리가 사전에서 자기 짝 $$k_+$$를 찾게 하는 것입니다. 손실은 InfoNCE로, $$K$$개의 negative와 1개의 positive 중 positive를 맞히는 $$(K+1)$$-way softmax 분류와 같습니다.

$$\mathcal{L}_q = -\log \frac{\exp(q\cdot k_+/\tau)}{\sum_{i=0}^{K}\exp(q\cdot k_i/\tau)}$$

$$\tau$$는 temperature이고 논문은 0.07을 씁니다. 저자들의 가설은 좋은 사전의 조건이 두 가지라는 것입니다.

1. **커야 한다**: negative가 많을수록 연속적인 고차원 시각 공간을 더 잘 샘플링합니다.
2. **일관돼야 한다**: 사전 안의 키들이 비슷한(가급적 같은) 인코더로 만들어져야 쿼리와의 비교가 공정합니다.

## 2. 기존 방식의 한계

| 방식 | 사전 크기 | 일관성 | 문제 |
|---|---|---|---|
| End-to-end | 미니배치 크기 | 높음 (매 스텝 같은 인코더) | 사전 크기가 GPU 메모리에 묶임 |
| Memory bank | 데이터셋 전체 | 낮음 | 키가 서로 다른 시점의 인코더로 계산돼 있음 |
| **MoCo** | 큐 크기 $$K$$ (배치와 무관) | 높음 (모멘텀 인코더) | — |

- **End-to-end**는 키 인코더도 역전파로 함께 업데이트합니다. 키가 모두 현재 인코더에서 나오니 일관되지만, 사전이 곧 미니배치라 크기를 키우려면 배치를 키워야 합니다.
- **Memory bank**는 데이터셋 전체 표현을 저장해 두고 negative를 샘플링합니다. 사전은 크지만, 각 표현이 마지막으로 계산된 시점이 제각각이라 일관성이 떨어집니다.

![세 가지 대조 손실 방식의 개념 비교. (a) end-to-end, (b) memory bank, (c) MoCo (출처: He et al., 2019, Fig. 2)]({{ '/assets/images/2023-01-17-paper-review-moco/contrastive-mechanisms.png' | relative_url }})

## 3. MoCo의 두 장치

### 큐(queue)로 사전 크기와 배치 크기 분리하기

사전을 데이터 샘플의 큐로 관리합니다. 매 스텝 현재 미니배치의 키를 큐에 넣고(enqueue) 가장 오래된 미니배치의 키를 뺍니다(dequeue). 사전 크기 $$K$$를 배치 크기와 상관없이 크게 잡을 수 있고(기본 65,536), 가장 오래된 키는 가장 낡은 인코더로 만든 것이므로 먼저 빼는 것이 일관성에도 유리합니다.

### 모멘텀 인코더로 사전 일관성 유지하기

큐에 쌓인 키 전체로 역전파할 수는 없으므로 키 인코더 $$f_k$$는 경사로 학습하지 않습니다. 대신 쿼리 인코더 파라미터 $$\theta_q$$를 천천히 따라가게 합니다.

$$\theta_k \leftarrow m\,\theta_k + (1-m)\,\theta_q$$

$$m$$은 0.999처럼 1에 가깝게 둡니다. 키 인코더가 천천히 변하니 큐 안의 키들이 서로 다른 스텝에서 만들어졌어도 인코더 차이가 작습니다. 논문 ablation에서 $$m=0$$(쿼리 인코더를 그대로 복사)이면 학습 손실이 진동하며 실패했고, 0.99~0.9999처럼 큰 값에서 성능이 좋았습니다. **천천히 변하는 인코더가 핵심**이라는 결론입니다.

### Shuffling BN

BatchNorm을 그대로 쓰면 미니배치 안 샘플들이 통계를 통해 정보를 주고받아, 모델이 표현을 잘 배우지 않고도 positive를 맞히는 "치팅"을 합니다. MoCo는 여러 GPU로 학습할 때 키 인코더에 들어가는 샘플 순서를 GPU 간에 섞었다가 인코딩 후 되돌려, 쿼리와 positive 키가 서로 다른 배치 통계를 쓰게 만듭니다.

## 4. 학습 과정 요약

1. 미니배치 이미지 $$x$$에 augmentation을 두 번 적용해 $$x^q, x^k$$를 만듭니다.
2. $$q = f_q(x^q)$$, $$k = f_k(x^k)$$를 계산하고 $$k$$는 stop-gradient 처리합니다.
3. positive logit $$q\cdot k$$와 큐에 있는 키들과의 negative logit을 계산해 InfoNCE 손실을 구합니다.
4. 역전파로 $$f_q$$를 업데이트하고, 모멘텀 업데이트로 $$f_k$$를 갱신합니다.
5. 현재 배치의 $$k$$를 큐에 넣고 가장 오래된 배치를 뺍니다.

## 5. 실험 결과

- **ImageNet 선형 평가**: 인코더를 고정하고 선형 분류기만 학습하는 프로토콜에서 ResNet-50으로 top-1 60.6%, 폭을 4배 늘린 ResNet-50(4×)으로 68.6%를 기록했습니다.
- **세 방식 비교**: 같은 조건에서 사전 크기를 늘릴수록 세 방식 모두 성능이 오르지만, end-to-end는 메모리 한계로 더 키울 수 없고 memory bank는 일관성 문제로 MoCo보다 낮았습니다.
- **다운스트림 전이**: PASCAL VOC, COCO 등의 검출·분할 과제 7개에서 ImageNet 지도학습 사전학습과 비슷하거나 더 좋은 성능을 냈습니다. 10억 장 규모의 Instagram 이미지로 사전학습하면 더 좋아져, 비지도 표현이 지도 표현과의 격차를 크게 줄였다는 점을 보여 줍니다.

## 6. 정리

- MoCo의 기여는 손실 함수보다 **negative 사전을 어떻게 만들고 유지할지**에 있습니다. 큐는 크기를, 모멘텀 인코더는 일관성을 맡습니다.
- 선형 평가 수치 자체는 이후 SimCLR에 추월당하지만, SimCLR의 MLP projection head와 강한 augmentation을 받아들인 **MoCo v2**는 작은 배치로도 SimCLR보다 높은 성능을 냅니다.
- 모멘텀(EMA) 인코더라는 아이디어는 negative 없이 학습하는 BYOL로 이어집니다.
