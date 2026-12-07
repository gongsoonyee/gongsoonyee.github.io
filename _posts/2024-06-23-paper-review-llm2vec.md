---
image: assets/images/2024-06-23-paper-review-llm2vec/llm2vec-three-steps.png
layout: post
title: "[논문리뷰] LLM2Vec: Large Language Models Are Secretly Powerful Text Encoders"
date: 2024-06-23 12:00:00 +0900
description: "decoder-only LLM에 양방향 어텐션, Masked Next Token Prediction, 비지도 대조학습(SimCSE) 세 단계를 적용해 텍스트 임베딩 모델로 바꾸는 LLM2Vec을 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
math: true
---

2024년 6월 23일 · @gongsoonyee

**LLM2Vec**은 decoder-only LLM을 텍스트 임베딩 모델로 바꾸는 간단한 비지도 방법입니다. ① 양방향 attention ② Masked Next Token Prediction(MNTP) ③ 비지도 대조학습(SimCSE), 이 세 단계만으로 강력한 텍스트 인코더를 얻습니다.

![LLM2Vec의 세 단계: 양방향 attention, MNTP, 비지도 대조학습 (출처: BehnamGhader et al., 2024, Fig. 1)]({{ '/assets/images/2024-06-23-paper-review-llm2vec/llm2vec-three-steps.png' | relative_url }})

## 1. 문제 의식

GPT 같은 대규모 decoder-only LLM은 많은 NLP 과제에서 최고 성능을 내지만, **텍스트 인코딩(임베딩)** 과제에서는 여전히 BERT 같은 encoder 기반 모델을 써야 했습니다. 다음 토큰을 예측하도록 학습된 causal attention은 각 토큰이 앞쪽 문맥만 보기 때문에, 문장 전체를 표현하는 벡터를 만들기에는 불리합니다.

LLM2Vec은 이 decoder-only LLM을 별도의 라벨 없이 텍스트 임베딩 모델로 바꾸는 방법을 제안합니다.

## 2. 세 단계

### ① Bidirectional Attention

decoder의 causal attention mask를 모두 1인 행렬로 바꿔, 각 토큰이 앞뒤 토큰 모두에 attention하도록 합니다. 다만 모델은 이런 방식으로 학습된 적이 없으므로, 마스크만 바꾸면 오히려 성능이 떨어질 수 있습니다. 그래서 다음 단계가 필요합니다.

### ② Masked Next Token Prediction (MNTP)

next token prediction과 masked language modeling을 결합한 학습입니다.

- 입력 시퀀스의 일부 토큰을 랜덤하게 마스킹하고, 마스크 위치 **바로 이전 토큰의 표현**으로 마스크된 토큰을 예측합니다. decoder가 원래 "다음 토큰"을 예측하던 방식을 그대로 살린 것입니다.
- LoRA로 학습하며, Wikitext-103에서 1,000 step, 배치 32로 학습합니다. 7B 모델 기준 80GB A100 한 장에서 90분이면 됩니다.
- 이 단계를 거치면 decoder-only LLM이 양방향 문맥을 쓰는 **단어 수준 인코더**가 됩니다.

### ③ Unsupervised Contrastive Learning (SimCSE)

같은 시퀀스에 서로 다른 dropout mask를 두 번 적용해 두 임베딩을 만들고, 둘의 유사도는 최대화하고 배치 안 다른 시퀀스(in-batch negatives)와의 유사도는 최소화합니다.

$$\mathcal{L} = -\log\frac{e^{s(q,d^{+})/\lambda}}{e^{s(q,d^{+})/\lambda} + \sum_{d^{-}\in N} e^{s(q,d^{-})/\lambda}}$$

$$s$$는 유사도, $$\lambda$$는 temperature, $$N$$은 질의 $$q$$에 대한 negative 집합입니다.

- MNTP 단계의 LoRA 가중치를 모델에 병합한 뒤 새 LoRA 파라미터를 초기화해 학습합니다.
- SimCSE 저자(Gao et al.)가 공개한 위키피디아 문장으로 1,000 step, 배치 128로 학습하며, 7B 기준 80GB A100에서 2.5시간 걸립니다.
- 이 단계로 시퀀스 전체를 하나의 벡터로 잘 표현하게 됩니다.

## 3. 사용한 모델

- **LLaMA-2-7B**: decoder-only 오픈소스 모델. RMSNorm(GPT-3), SwiGLU 활성화(PaLM, $$\mathrm{GLU}(x,W,V,b,c)=\sigma(xW+b)\otimes(xV+c)$$), RoPE(GPT-Neo)를 가져왔고, 크기를 줄이는 대신 더 오래 학습해 성능을 끌어올렸습니다.
- **Sheared-LLaMA-1.3B**: 미리 정한 타깃 구조로 가지치기하는 targeted structured pruning과, 성능 회복이 느린 도메인의 데이터를 더 많이 불러오는 dynamic batch loading으로 만든 작은 모델입니다.
- **Mistral-7B-Instruct-v0.2**: GQA(Grouped-Query Attention)와 SWA(Sliding Window Attention)를 씁니다. MoE를 쓰는 것은 Mistral이 아니라 Mixtral입니다.

**비교 대상**: BERT, DeBERTa-v3-large, Echo Embedding(입력 문장을 두 번 반복해 넣고 두 번째 등장의 토큰 표현을 쓰는 LLM 임베딩 방법), Gecko(Google의 텍스트 임베딩 모델, LLM으로 생성한 학습 데이터셋 FRet 사용)

## 4. 실험 결과

평가는 종합 텍스트 임베딩 벤치마크인 **MTEB(Massive Text Embedding Benchmark)**를 중심으로 합니다.

### 단어 수준 과제 (chunking, NER, POS)

DeBERTa-v3-large를 기준선으로, Bi attention만 적용 / Bi + MNTP / Bi + MNTP + SimCSE를 비교했습니다.

![단어 수준 과제(chunking, NER, POS) 정확도, 빨간 점선은 DeBERTa-v3-large (출처: 원 논문)]({{ '/assets/images/2024-06-23-paper-review-llm2vec/word-level-results.png' | relative_url }})

- Bi + MNTP는 chunking에서 S-LLaMA +5%, LLaMA-2-7B +4%, Mistral-7B +4% 향상했습니다.
- SimCSE까지 더하면 단어 수준 성능은 오히려 떨어집니다. SimCSE가 표현을 시퀀스 수준 과제에 맞게 바꾸기 때문으로 해석합니다.

### 풀링과 시퀀스 수준 과제

- EOS 토큰, mean pooling, weighted mean pooling을 비교했습니다.

  ![풀링 방식별 MTEB 부분집합 점수 (출처: 원 논문)]({{ '/assets/images/2024-06-23-paper-review-llm2vec/pooling-mteb-subset.png' | relative_url }})
- Echo 임베딩은 입력을 반복해 시퀀스 길이가 두 배가 되므로 추론이 상당히 느립니다. LLM2Vec은 이런 추가 비용이 없습니다.

  ![비지도 설정의 MTEB 결과: LLM2Vec과 Echo 임베딩 비교 (출처: 원 논문)]({{ '/assets/images/2024-06-23-paper-review-llm2vec/unsupervised-mteb-table.png' | relative_url }})
- 공개 데이터셋으로 **지도 대조학습**까지 하면 성능이 더 좋아져 Gecko에 근접합니다.

## 정리

- 세 단계 모두 단일 A100에서 90분, 2.5시간이면 끝날 만큼 **학습 비용이 작습니다**.
- SimCSE 단계는 문장 수준 성능에는 도움이 되지만 단어 수준 성능에는 손해라는 **trade-off**가 있습니다.
- 라벨 없이도 decoder-only LLM을 강력한 텍스트 인코더로 바꿀 수 있다는 점에서, 제목 그대로 LLM은 "몰래 강력한 텍스트 인코더"였습니다.

**키워드**: LLM2Vec, Text Embedding, Decoder-only LLM, Bidirectional Attention, MNTP, SimCSE, LoRA, MTEB, LLaMA-2, Sheared-LLaMA, Mistral, Echo Embedding, Gecko
