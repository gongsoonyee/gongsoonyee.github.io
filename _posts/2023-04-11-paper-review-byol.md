---
layout: post
title: "[논문리뷰] BYOL: Bootstrap Your Own Latent - A New Approach to Self-Supervised Learning"
date: 2023-04-11 12:00:00 +0900
description: "negative 쌍 없이 online 네트워크가 EMA target 네트워크의 표현을 예측하도록 학습하는 BYOL을 정리했습니다. predictor와 모멘텀 target이 붕괴를 막는 방식, 손실 함수, 배치 크기·augmentation에 대한 강건성, ImageNet 선형 평가 결과까지 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 딥러닝, 컴퓨터 비전 ]
image: assets/images/2023-04-11-paper-review-byol/byol-architecture.png
math: true
---

2023년 4월 11일 · @gongsoonyee

**BYOL(Bootstrap Your Own Latent)**은 **negative 쌍을 전혀 쓰지 않고** 자기지도 표현을 학습합니다. MoCo와 SimCLR는 "다른 이미지는 멀게" 밀어내는 negative가 있어야 모든 입력이 같은 점으로 모이는 붕괴(collapse)를 막을 수 있다고 봤습니다. BYOL은 한 네트워크가 다른 네트워크의 출력을 예측하게 하는 것만으로도 붕괴 없이 학습되며, 오히려 성능이 더 좋다는 것을 보였습니다.

| 항목 | 내용 |
|---|---|
| 학회 | NeurIPS 2020 |
| arXiv | [2006.07733](https://arxiv.org/abs/2006.07733) |
| 핵심 | online 네트워크 + predictor가 EMA target 네트워크의 projection을 예측 |

## 1. 출발점: 랜덤 네트워크의 표현도 타깃이 된다

저자들은 간단한 실험에서 출발합니다. 랜덤 초기화된 네트워크를 고정해 두고, 다른 네트워크가 그 출력을 예측하도록 학습시키면 어떻게 될까요? 랜덤 네트워크 자체의 ImageNet 선형 평가 성능은 1.4%에 불과하지만, 그 출력을 예측하도록 학습한 네트워크는 18.8%가 나옵니다. 붕괴 없이 타깃보다 나은 표현을 얻은 것입니다.

그렇다면 학습된 네트워크를 새 타깃으로 삼아 이 과정을 반복하면 점점 더 좋은 표현을 얻을 수 있습니다. 이것이 **bootstrap**이라는 이름의 의미이고, BYOL은 이 반복을 타깃을 EMA로 천천히 갱신하는 방식으로 매 스텝 연속적으로 수행합니다.

## 2. 구조

| | Online 네트워크 ($$\theta$$) | Target 네트워크 ($$\xi$$) |
|---|---|---|
| 구성 | encoder $$f_\theta$$ → projector $$g_\theta$$ → **predictor $$q_\theta$$** | encoder $$f_\xi$$ → projector $$g_\xi$$ |
| 학습 | 경사하강법 | 경사 없음, online의 EMA |

1. 이미지 $$x$$에 서로 다른 augmentation $$t, t'$$를 적용해 $$v, v'$$를 만듭니다.
2. online 쪽은 $$y_\theta = f_\theta(v)$$, $$z_\theta = g_\theta(y_\theta)$$, 예측값 $$q_\theta(z_\theta)$$를 계산합니다.
3. target 쪽은 $$z'_\xi = g_\xi(f_\xi(v'))$$를 계산합니다.
4. 예측값이 target projection과 같아지도록 학습합니다.

predictor는 online 쪽에만 있어서 두 네트워크가 **비대칭**입니다. 학습이 끝나면 online encoder $$f_\theta$$만 남겨 사용합니다.

![BYOL 구조. online 네트워크의 예측값이 target 네트워크의 projection을 맞히도록 학습하고, target 쪽은 stop-gradient(sg)로 경사를 끊는다 (출처: Grill et al., 2020, Fig. 2)]({{ '/assets/images/2023-04-11-paper-review-byol/byol-architecture.png' | relative_url }})

## 3. 손실 함수와 target 업데이트

두 출력을 $$\ell_2$$ 정규화한 뒤 MSE를 구합니다. 정규화된 벡터끼리의 MSE는 코사인 유사도로 바꿔 쓸 수 있습니다.

$$\mathcal{L}_{\theta,\xi} = \left\lVert \overline{q_\theta(z_\theta)} - \overline{z'_\xi} \right\rVert_2^2 = 2 - 2\cdot\frac{\langle q_\theta(z_\theta), z'_\xi\rangle}{\lVert q_\theta(z_\theta)\rVert_2\,\lVert z'_\xi\rVert_2}$$

$$v$$와 $$v'$$의 역할을 바꿔 같은 손실 $$\tilde{\mathcal{L}}$$을 구하고 더해 대칭으로 만듭니다. 경사는 online 파라미터 $$\theta$$에 대해서만 계산하고(target 쪽은 stop-gradient), target은 EMA로 갱신합니다.

$$\theta \leftarrow \mathrm{optimizer}(\theta, \nabla_\theta(\mathcal{L} + \tilde{\mathcal{L}}), \eta), \qquad \xi \leftarrow \tau\,\xi + (1-\tau)\,\theta$$

$$\tau$$는 0.996에서 시작해 학습이 진행될수록 1에 가깝게 cosine 스케줄로 올립니다. MoCo의 모멘텀 인코더와 같은 장치지만, MoCo는 negative 사전을 일관되게 유지하려고 쓴 반면 BYOL은 **예측 타깃을 천천히 바꾸려고** 씁니다.

## 4. 왜 붕괴하지 않는가

모든 입력에 같은 벡터를 내면 손실은 0이 됩니다. 그런데도 BYOL이 붕괴하지 않는 이유를 논문은 이렇게 설명합니다.

- target 파라미터 $$\xi$$는 손실을 최소화하는 방향으로 업데이트되지 않습니다. 즉 BYOL은 $$\mathcal{L}$$을 $$\theta$$와 $$\xi$$에 대해 함께 최소화하는 것이 아니므로, 붕괴 해가 학습 동역학의 끌개가 되지 않습니다.
- predictor가 최적이라면 online의 예측은 target 출력의 조건부 기댓값이 되고, 이때 online 표현에서 정보를 줄이는 방향(붕괴)은 오차를 키운다고 논증합니다.

ablation도 이를 뒷받침합니다. predictor를 없애거나 target을 online과 똑같이 두면($$\tau = 0$$) 성능이 크게 떨어지고, $$\tau = 1$$(target을 랜덤 초기값으로 고정)이면 처음 실험처럼 낮은 성능에 머뭅니다. 0.99 근처의 적당히 느린 업데이트가 좋았습니다.

> 이후 BatchNorm이 배치 안 샘플을 비교하는 암묵적 negative 역할을 한다는 가설이 나왔지만, 저자들은 후속 보고서에서 배치 통계를 쓰지 않는 GroupNorm + Weight Standardization으로도 BYOL이 잘 학습된다는 것을 보였습니다.

## 5. 실험 결과

- **ImageNet 선형 평가**: ResNet-50으로 top-1 74.3%를 기록해 SimCLR(69.3%), MoCo v2(71.1%)를 넘었습니다. 더 큰 ResNet-200(2×)은 79.6%로 지도학습 기준선과 격차를 크게 좁혔습니다.
- **배치 크기 강건성**: negative를 배치 안에서 구하지 않으므로, 배치를 4096에서 256으로 줄여도 성능 하락이 SimCLR보다 훨씬 작았습니다.
- **augmentation 강건성**: color distortion을 빼거나 crop만 남겨도 SimCLR보다 성능이 덜 떨어졌습니다. SimCLR는 negative와 구별하는 지름길(색 히스토그램)을 막으려고 color distortion이 필수였지만, BYOL은 negative가 없으니 그런 지름길에 덜 의존합니다.
- **전이 학습·준지도 학습**: 다양한 분류 데이터셋, 검출·분할·깊이 추정 과제와 ImageNet 1%/10% 레이블 준지도 설정에서도 SimCLR보다 좋거나 비슷했습니다.

## 6. 정리

- BYOL은 **negative 없이도 붕괴를 피할 수 있다**는 것을 보여 줘, 자기지도학습의 방향을 contrastive에서 non-contrastive로 넓혔습니다.
- 핵심 장치는 **비대칭 predictor**와 **천천히 움직이는 EMA target**입니다.
- 남은 질문은 "둘 중 무엇이 정말 필요한가"입니다. 다음에 정리할 SimSiam은 모멘텀 인코더마저 빼고, stop-gradient가 핵심이라는 답을 내놓습니다.
