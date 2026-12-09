---
image: assets/images/2024-09-26-paper-review-diffcse/equivariant-ssl-framework.png
layout: post
title: "[논문리뷰] DiffCSE: Difference-based Contrastive Learning for Sentence Embeddings"
date: 2024-09-26 12:00:00 +0900
description: "SimCSE의 dropout 대조학습에 Replaced Token Detection 목적을 더해 문장 속 미묘한 의미 차이까지 구분하는 문장 임베딩을 학습하는 DiffCSE를, 배경인 SimCSE와 Equivariant SSL과 함께 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, 자연어 처리, 대학원 ]
math: true
---

2024년 9월 26일 · @gongsoonyee

DiffCSE란 SimCSE의 dropout 기반 대조학습(변환에 **둔감**)에 MLM 단어 치환 기반 Replaced Token Detection 목적(변환에 **민감**)을 더해, 문장 속 미묘한 의미 차이까지 구분하는 문장 임베딩을 학습하는 **equivariant contrastive learning** 방법입니다.

## 1. 배경

### Representation learning과 대조학습

**Representation learning**은 데이터에서 유용한 특징을 자동으로 학습하는 것입니다. NLP에서는 단어나 문장을 고차원 벡터(임베딩)로 바꾸는 일이고, 주로 대조학습으로 학습합니다.

**Contrastive learning**은 잠재 표현 공간에서 의미가 비슷한 view는 가깝게, 다른 view는 멀게 배치하도록 학습합니다. 비전에서는 SimCLR, MoCo, BYOL, DINO 등이 crop, flip, distortion, rotation 같은 augmentation으로 positive/negative 쌍을 만듭니다.

### SimCSE (2021)

텍스트는 이산적이라 이미지처럼 augmentation하기가 어렵습니다. EDA(단어 삭제·순서 변경·치환·동의어 대체)나 back translation은 문장의 의미를 크게 훼손합니다.

**SimCSE**는 **dropout을 최소한의 augmentation**으로 씁니다. 같은 문장을 dropout이 다른 두 번의 forward pass에 통과시켜 positive 쌍을 만들고, 배치 안의 다른 문장을 negative로 씁니다.

임베딩 품질은 두 지표로 봅니다. 둘 다 낮을수록 좋습니다.

- **Alignment**: positive 쌍이 얼마나 가까운가
- **Uniformity**: 표현이 공간 전체에 얼마나 고르게 퍼져 있는가

SimCSE는 지도·비지도 설정 모두에서 SBERT보다 두 지표가 좋았습니다.

### Equivariant SSL (2021)

E-SSL은 "모든 augmentation에 불변(invariant)하게 학습하는 것이 최선인가?"라는 질문을 던집니다. 예를 들어 이미지 회전은 대조학습에 넣으면 오히려 해롭고, 회전 각도를 **예측**하는 과제로 학습하면 더 좋은 표현을 얻습니다. 즉 augmentation마다 모델을 **민감하게**(prediction) 학습할지, **둔감하게**(contrastive) 학습할지 따로 정해야 합니다.

![Equivariant SSL 구조: 의미를 보존하는 view에는 invariant representation을, 회전처럼 구분해야 하는 변환에는 prediction representation을 학습한다]({{ '/assets/images/2024-09-26-paper-review-diffcse/equivariant-ssl-framework.png' | relative_url }})

*E-SSL은 모든 변환을 똑같이 취급하지 않고, 보존해야 할 정보와 예측해야 할 정보를 나눕니다. 출처: Dangovski et al. (2022).*

이 관점을 SimCSE에 적용하면, MLM으로 단어를 치환하는 augmentation은 이미지 회전과 같은 경우입니다. 단어 하나만 바뀌어도 문장 뜻이 달라질 수 있으므로, 이를 대조학습으로 둔감하게 학습하면 표현 학습에 해로울 수 있습니다. DiffCSE를 이해하는 열쇠가 이 지점입니다.

## 2. DiffCSE의 방법

DiffCSE는 두 가지 변환을 다르게 다룹니다.

- **둔감해야 할 변환 → 대조학습**: dropout 기반 augmentation(SimCSE 그대로). positive는 문장 $$x$$와 dropout을 거친 $$x'$$, negative는 in-batch negatives입니다.
- **민감해야 할 변환 → 예측**: MLM 기반 augmentation. 사전학습된 별도의 MLM이 generator로서 토큰을 마스킹하고 다른 토큰으로 치환하면, discriminator $$D$$가 각 토큰이 원래 토큰인지 치환된 토큰인지 맞히는 **RTD(Replaced Token Detection)** 과제를 풉니다.

구조를 보면 왼쪽은 표준 SimCSE 인코더, 오른쪽은 조건부 difference prediction 모델입니다. 인코더가 만든 문장 표현 $$h$$([CLS] + BatchNorm이 있는 MLP)가 discriminator에 **조건으로 들어가고**, RTD 손실이 인코더까지 역전파됩니다. 그래서 인코더는 "원래 문장과 무엇이 달라졌는지" 알아챌 수 있는 정보를 문장 표현에 담도록 학습됩니다.

![DiffCSE 구조: 왼쪽은 SimCSE 대조학습, 오른쪽은 조건부 RTD (출처: Chuang et al., 2022, Fig. 1)]({{ '/assets/images/2024-09-26-paper-review-diffcse/diffcse-architecture.png' | relative_url }})

대조 손실(SimCSE의 InfoNCE):

$$\mathcal{L}_{\text{contrast}} = -\log\frac{e^{\mathrm{sim}(h_i,h_i^{+})/\tau}}{\sum_{j=1}^{N} e^{\mathrm{sim}(h_i,h_j^{+})/\tau}}$$

RTD 손실(discriminator의 토큰별 이진 분류, $$x''$$는 치환된 문장):

$$\mathcal{L}_{\text{RTD}} = \sum_{t=1}^{T}\left[-\mathbb{1}(x''_t = x_t)\log D(x'', h, t) - \mathbb{1}(x''_t \neq x_t)\log\left(1-D(x'', h, t)\right)\right]$$

최종 손실은 둘의 가중합입니다.

$$\mathcal{L} = \mathcal{L}_{\text{contrast}} + \lambda\,\mathcal{L}_{\text{RTD}}$$

## 3. 실험 결과

학습 데이터는 영어 위키피디아에서 무작위로 뽑은 문장 $$10^6$$개입니다.

- **STS(Semantic Textual Similarity)**: 사람이 매긴 유사도와의 상관에서 이전 SOTA인 SimCSE를 넘었습니다. Spearman 평균이 BERT-base에서 76.25% → 78.49%, RoBERTa-base에서 76.57% → 78.21%입니다.

  ![STS 과제 Spearman 상관 비교 (출처: Chuang et al., 2022, Table 1)]({{ '/assets/images/2024-09-26-paper-review-diffcse/sts-results-table.png' | relative_url }})
- **Transfer tasks**: 여러 문장 분류 과제에서도 좋은 성능을 냈습니다.

### Ablation

- 대조 손실을 빼면 바로 성능이 떨어집니다(STS-B 약 30%, 평균 약 2% 하락). 대조 손실은 필수 요소입니다. 반대로 RTD 손실을 빼면 SimCSE와 같아지므로 따로 실험하지 않았습니다.
- discriminator에 같은 문장 대신 **다음 문장**의 표현을 조건으로 주면 equivariant 학습이 성립하지 않아 STS-B 성능이 크게 떨어집니다.

![대조 손실 제거와 조건 문장 변경에 따른 ablation 결과 (출처: 원 논문)]({{ '/assets/images/2024-09-26-paper-review-diffcse/ablation-table.png' | relative_url }})

### 임베딩 분포와 정성 분석

- DiffCSE는 SimCSE보다 cosine similarity 값이 전반적으로 높게 나옵니다. alignment·uniformity를 비교하면 DiffCSE는 alignment 값이, SimCSE는 uniformity 값이 더 높았는데, 논문은 SimCSE 임베딩이 압축(squeeze)되어 있기 때문이라고 설명합니다.

  ![BERT, SimCSE, DiffCSE의 alignment, uniformity, STS 비교]({{ '/assets/images/2024-09-26-paper-review-diffcse/alignment-uniformity-comparison.png' | relative_url }})

  *값이 작을수록 좋습니다. DiffCSE는 가장 좋은 alignment와 STS를, SimCSE는 가장 좋은 uniformity를 보입니다. 출처: Chuang et al. (2022).*
- **유사 문장 검색**: SimCSE는 "you can use it, too."처럼 단어는 비슷하지만 뜻이 조금 다른 문장을 Top-1로 돌려준 반면, DiffCSE는 "yes, you can do it."처럼 단어는 달라도 뜻이 같은 문장을 Top-1로 찾았습니다.

  ![STS-B 테스트셋에서 SimCSE와 DiffCSE가 찾은 Top-3 문장 (출처: Chuang et al., 2022, Table 9)]({{ '/assets/images/2024-09-26-paper-review-diffcse/retrieval-examples.png' | relative_url }})

## 정리

- E-SSL의 "augmentation별로 민감/둔감을 나눠 학습해야 한다"는 관점이 DiffCSE의 핵심이고, MLM 치환은 이미지 회전에 해당합니다.
- 문장 안 단어 하나의 변화가 만드는 **미묘한 의미 차이**를 학습할 수 있다는 점이 강점입니다.
- 한계로 논문은 SimCSE와 **같은 구조와 데이터셋**을 그대로 썼다는 점을 들었습니다.

**키워드**: DiffCSE, SimCSE, Sentence Embedding, Contrastive Learning, InfoNCE, Dropout augmentation, Replaced Token Detection, MLM, E-SSL, Equivariant, Alignment, Uniformity, STS
