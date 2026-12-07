---
image: assets/images/2023-08-21-paper-review-lora/lora-reparametrization.png
layout: post
title: "[논문리뷰] LoRA: Low-Rank Adaptation of Large Language Models"
date: 2023-08-21 12:00:00 +0900
description: "사전학습 가중치는 고정하고 가중치 변화량을 저랭크 행렬 곱으로만 학습하는 PEFT 기법 LoRA를 정리했습니다. 기존 Adapter·Prefix-Tuning의 한계, 저랭크 업데이트 구조, Transformer 적용 방식, 실험과 부분공간 분석까지 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
math: true
---

2023년 8월 21일 · @gongsoonyee

**LoRA(Low-Rank Adaptation)**는 사전학습 가중치 $$W_0$$는 그대로 두고, 가중치 변화량을 저랭크 행렬 곱 $$\Delta W = BA$$로만 학습하는 PEFT 기법입니다. 추론 지연을 늘리지 않으면서 학습 파라미터와 메모리를 크게 줄일 수 있다는 점이 핵심입니다. 발표했던 내용을 블로그용으로 정리했습니다.

## 1. 왜 LoRA가 필요한가

일반적인 fine-tuning은 모델의 전체 파라미터를 갱신합니다. 계산 비용도 크지만, 작업마다 원래 모델과 같은 크기의 모델이 하나씩 생긴다는 점이 더 큰 문제입니다. GPT-3(175B)급 모델이라면 배포 자체가 부담이 됩니다.

그래서 등장한 것이 **PEFT(Parameter Efficient Fine-Tuning)**, 즉 모델 파라미터를 최소한만 바꿔 새 작업에 적응시키는 기법들입니다. LoRA 이전의 대표 방법에는 한계가 있었습니다.

1. **Prefix-Tuning**: 입력 앞에 붙는 학습 가능한 prefix 벡터만 학습합니다. 최적화가 어렵고(학습 파라미터 수에 따라 성능이 단조롭게 변하지 않음), prefix가 자리를 차지하는 만큼 모델이 쓸 수 있는 시퀀스 길이가 줄어듭니다.
2. **Adapter Layer**: 레이어 사이에 작은 어댑터 모듈을 넣고 그 파라미터만 학습합니다. 모델이 깊어지고 어댑터를 순차적으로 거쳐야 하므로 **추론 시간이 늘어납니다**. 논문 Table 1은 GPT-2의 단일 forward pass 지연을 Quadro RTX8000에서 100회 측정해 이를 보여 줍니다.

결국 효율과 모델 품질 사이에서 하나를 양보해야 하는 상황이었습니다.

## 2. 핵심 아이디어: 변화량의 rank는 낮다

LoRA는 "과매개변수화된 모델은 실제로는 낮은 고유 차원(intrinsic dimension)에 놓여 있다"는 연구에서 출발합니다.

- *Measuring the Intrinsic Dimension of Objective Landscapes* (arXiv 1804.08838)
- *Intrinsic Dimensionality Explains the Effectiveness of Language Model Fine-Tuning* (arXiv 2012.13255): RoBERTa는 파라미터 약 200개만 조정해도 문장 유사도 과제에서 90% 성능을 냅니다.

그렇다면 적응 과정에서 생기는 가중치 변화 $$\Delta W$$도 **intrinsic rank가 낮을 것**이라는 가설을 세울 수 있습니다. 실제로 논문은 GPT-3 175B에서 행렬의 전체 rank가 12,288이어도 rank 1~2 정도로 충분하다고 보고합니다.

### 문제 정의

파라미터 $$\Phi$$를 가진 autoregressive 언어모델 $$P_\Phi(y \mid x)$$와 context-target 쌍 데이터셋 $$\mathcal{Z}=\{(x_i,y_i)\}$$가 있다고 합시다. full fine-tuning은 $$\Phi_0$$에서 시작해 다음 목적함수를 최대화하며 $$\Phi_0+\Delta\Phi$$로 갱신합니다.

$$\max_{\Phi}\sum_{(x,y)\in\mathcal{Z}}\sum_{t=1}^{\lvert y\rvert}\log P_\Phi(y_t\mid x, y_{<t})$$

문제는 $$\lvert\Delta\Phi\rvert = \lvert\Phi_0\rvert$$라는 점입니다. LoRA는 훨씬 작은 파라미터 $$\Theta$$($$\lvert\Theta\rvert \ll \lvert\Phi_0\rvert$$)로 $$\Delta\Phi=\Delta\Phi(\Theta)$$를 표현합니다.

$$\max_{\Theta}\sum_{(x,y)\in\mathcal{Z}}\sum_{t=1}^{\lvert y\rvert}\log P_{\Phi_0+\Delta\Phi(\Theta)}(y_t\mid x, y_{<t})$$

## 3. Low-Rank Parametrized Update

$$W = W_0 + \Delta W = W_0 + BA,\quad B\in\mathbb{R}^{d\times r},\ A\in\mathbb{R}^{r\times k},\ r\ll\min(d,k)$$

![LoRA의 재매개변수화: 사전학습 가중치는 고정하고 A, B만 학습 (출처: Hu et al., 2021, Fig. 1)]({{ '/assets/images/2023-08-21-paper-review-lora/lora-reparametrization.png' | relative_url }})

- 순전파는 $$h = W_0x + \Delta Wx = W_0x + BAx$$로, 두 출력 벡터를 좌표별로 더합니다.
- 학습 중에는 $$W_0$$를 고정하고 $$A$$와 $$B$$만 학습합니다. $$r$$로 학습 파라미터 수를 조절합니다.
- 초기화는 $$A$$를 랜덤 가우시안, $$B$$를 0으로 두어 학습 시작 시점에 $$BA=0$$이 되게 합니다.
- $$\Delta Wx$$는 $$\alpha/r$$로 스케일합니다. 학습률과 비슷한 역할을 하며, $$\alpha$$는 처음 시도한 $$r$$ 값으로 정하고 따로 튜닝하지 않습니다.

> 논문은 $$A$$를 랜덤 가우시안으로 초기화한다고 썼지만, 공식 코드(`loralib/layers.py`)를 확인해 보면 **Kaiming(He) uniform** 초기화를 사용합니다.

### Transformer에 적용하기

Transformer에는 self-attention의 $$W_q, W_k, W_v, W_o$$와 MLP의 행렬 2개가 있습니다. 논문은 단순화를 위해 MLP는 고정하고 **attention 가중치에만** LoRA를 적용하며, 각 행렬을 $$d_{model}\times d_{model}$$ 크기의 단일 행렬로 취급합니다.

## 4. LoRA의 장점

1. **Full fine-tuning의 일반화**: 모든 가중치 행렬에 적용하고 $$r$$을 원래 rank로 두면 full fine-tuning의 표현력을 대략 회복합니다. Adapter는 결국 MLP로, Prefix 방식은 긴 입력을 받지 못하는 모델로 수렴하는 것과 대비됩니다.
2. **추가 추론 지연 없음**: 배포할 때 $$W_0+BA$$를 미리 합쳐 저장하면 됩니다. 다른 작업으로 바꿀 때는 $$BA$$를 빼고 새 $$B'A'$$를 더합니다.
3. **메모리·스토리지 절감**: 고정된 파라미터는 optimizer 상태가 필요 없으므로 $$r\ll d_{model}$$이면 VRAM을 최대 2/3까지 줄입니다. GPT-3 175B 학습 VRAM이 1.2TB에서 350GB로 줄었습니다.
4. **빠른 작업 전환과 학습 가속**: LoRA 가중치만 교체하면 작업을 바꿀 수 있고, 대부분의 파라미터에 대해 기울기를 계산하지 않아 GPT-3 175B에서 full fine-tuning보다 학습이 25% 빨랐습니다.

## 5. 실험

**비교 대상(Baseline)**

- FT(전체 fine-tuning), FTTop2(마지막 두 레이어만)
- BitFit(bias만 학습)
- PreEmbed(입력 앞 prefix 임베딩), PreLayer(각 레이어 앞 prefix)
- Adapter 변형: AdapH(원래 설계), AdapL(MLP·LayerNorm 뒤에만), AdapP(AdapterFusion), AdapD(AdapterDrop)

**벤치마크와 모델**

- **NLU**: GLUE(단일 문장, 유사도·패러프레이즈, 추론 과제)에서 RoBERTa-base/large, DeBERTa-XXL
- **NLG**: E2E NLG(BLEU, NIST, METEOR, ROUGE-L, CIDEr)에서 GPT-2 Medium/Large, Prefix-tuning 논문의 설정 기준
- **GPT-3 175B**: WikiSQL(자연어→SQL), MNLI-m(전제·가설 관계), SAMSum(대화 요약)

![GLUE에서 RoBERTa·DeBERTa에 적용한 LoRA와 다른 적응 방법 비교 (출처: Hu et al., 2021, Table 2)]({{ '/assets/images/2023-08-21-paper-review-lora/glue-results-table.png' | relative_url }})

## 6. 분석

- **어떤 행렬에 적용할까**: 학습 파라미터를 18M으로 고정했을 때, 한 행렬에 몰아주기보다 여러 행렬에 나눠 적용하는 편이 가장 좋았습니다. $$W_q, W_v$$를 함께 쓰면 작은 rank로도 충분하지만 $$W_q$$만 쓰면 더 큰 $$r$$이 필요합니다.

  ![학습 파라미터 18M 고정 시 LoRA를 적용한 가중치 종류별 성능 (출처: Hu et al., 2021, Table 5)]({{ '/assets/images/2023-08-21-paper-review-lora/weight-type-comparison.png' | relative_url }})
- **r을 키우면 좋아질까**: $$r$$을 키운다고 더 의미 있는 부분공간을 학습하지는 않습니다.
- **부분공간 비교**: 같은 사전학습 모델에서 학습한 $$r=8$$과 $$r=64$$의 부분공간을 Grassmann distance 기반 유사도로 비교하면, 상위 singular vector 방향은 크게 겹치고(정규화 유사도 0.5 초과) 나머지 방향은 학습 중 쌓인 랜덤 노이즈에 가깝습니다.

  ![r=8과 r=64로 학습한 부분공간의 정규화 유사도 (출처: Hu et al., 2021, Fig. 3)]({{ '/assets/images/2023-08-21-paper-review-lora/subspace-similarity-r8-r64.png' | relative_url }})

> **Grassmann distance**: 유클리드 거리가 개별 벡터 사이의 직선 거리라면, Grassmann 거리는 두 부분공간 전체의 구조 차이를 잽니다.

## 정리

- Adapter와 달리 **추론 지연이 없고**, Prefix-tuning과 달리 **사용 가능한 시퀀스 길이를 줄이지 않습니다**.
- "가중치 업데이트는 낮은 intrinsic rank를 가진다"는 가정에 기반하며, 이론적으로는 모든 dense layer에 적용할 수 있습니다.
- 논문과 공식 구현의 초기화 방식(가우시안 vs Kaiming uniform)이 다르다는 점은 직접 코드를 보며 확인한 부분입니다.

**키워드**: LoRA, PEFT, Low-Rank Adaptation, intrinsic rank, Adapter, Prefix-Tuning, BitFit, GLUE, E2E NLG, GPT-3, Grassmann distance
