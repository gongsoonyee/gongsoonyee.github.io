---
image: assets/images/2024-06-18-llm-model-roadmap/scaled-dot-product-multi-head-attention.png
layout: post
title: "[논문리뷰] LLM 모델 로드맵: Transformer 구조와 언어모델 계보"
date: 2024-06-18 12:00:00 +0900
description: "Seq2Seq의 한계에서 출발해 Transformer의 구성요소(임베딩, 위치 인코딩, 어텐션, FFN 등)를 하나씩 설명하고, 단어 임베딩부터 BERT·T5·GPT·LLaMA·PaLM 계열까지 언어모델의 계보를 정리했습니다."
categories: [ AI ]
tags: [ LLM, 자연어 처리, 대학원 ]
math: true
---

2024년 6월 18일 · @gongsoonyee

특정 논문 리뷰가 아니라, LLM을 이해하기 위한 큰 그림을 정리한 발표입니다. 앞부분에서는 **Transformer의 각 블록이 기존 Seq2Seq의 어떤 문제를 해결하는지**를, 뒷부분에서는 **단어 임베딩 → Encoder → Encoder-Decoder → Decoder 모델의 계보**를 다룹니다.

## 1. 출발점: Seq2Seq의 한계

RNN·LSTM 기반 Seq2Seq는 소스 문장의 정보를 토큰이 들어올 때마다 **context vector $$v$$ 하나**에 압축합니다.

- 하나의 벡터가 병목이 되어 성능이 떨어집니다.
- 글이 길어지면 앞쪽 문맥 정보가 사라집니다.
- 순차 처리라 연산이 느립니다.

Transformer는 **Attention**으로 이 문제를 풉니다. 긴 문맥이 소실되는 문제를 극복하고, 입력 문장을 한 번에 병렬로 처리합니다.

## 2. Transformer 구성요소

### Input Embedding

- **토크나이징**: BPE(GPT 계열, 자주 나오는 쌍을 반복해서 병합), WordPiece(BERT 계열, 쌍의 빈도를 각 부분 빈도로 나눈 값으로 우선순위를 정함)
- **단어 임베딩**: Word2Vec(주변 단어 고려, CBOW/Skip-gram), GloVe(전역 동시 등장 행렬), FastText(서브워드 단위), BERT(Transformer로 학습)

### Positional Encoding

단어의 위치는 주어와 목적어를 구분하는 등 중요한 정보이므로, 위치 인코딩을 입력 임베딩에 더해 줍니다. 위치를 표현하는 방법으로 몇 가지를 검토할 수 있습니다.

1. 정수 1, 2, …, n 부여 → 문장이 길면 값이 커져 일반화가 어렵습니다.
2. 0~1로 정규화 → 문장 길이에 따라 같은 위치의 값이 달라집니다.
3. **Sinusoidal**: 짝수 인덱스는 sine, 홀수 인덱스는 cosine을 씁니다.

$$PE_{(pos,2i)}=\sin\!\left(\frac{pos}{10000^{2i/d_{model}}}\right),\quad PE_{(pos,2i+1)}=\cos\!\left(\frac{pos}{10000^{2i/d_{model}}}\right)$$

값이 항상 $$[-1,1]$$ 안에 있고, 위치 차이가 작으면 주파수를 높여 가며 구분합니다. 임베딩에 더하는 대신 따로 이어 붙이면(concat) 정보가 섞이지 않지만 메모리와 파라미터 부담이 커집니다.

### Attention

**Self-Attention**은 문장 안의 단어끼리 attention score를 구해 연관도와 중요도를 계산합니다. 각 단어 벡터 $$X$$에 학습 가능한 가중치를 곱해 $$Q, K, V$$를 만듭니다.

> 유튜브에 비유하면, 검색창에 넣는 검색어가 **Q**, 관련 있을 만한 단어들이 **K**, 추천된 연관 동영상이 **V**입니다.

$$\mathrm{Attention}(Q,K,V)=\mathrm{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V$$

- **Multi-Head Attention**(Encoder): self-attention 여러 개를 병렬로 두고 문장 유형, 명사, 관계 등 서로 다른 정보를 맡게 한 뒤 합칩니다.
- **Masked Multi-Head Attention**(Decoder): 아직 생성하지 않은 미래 단어를 보지 못하게 가립니다(triangular masking, padding masking). 예: "Jane visits Africa __ __" → "Jane visits Africa in __"
- **Encoder-Decoder Attention**: Query는 Decoder에서, Key와 Value는 Encoder에서 받아 두 문장 사이의 관계를 파악합니다.

![Scaled Dot-Product Attention과 Multi-Head Attention (출처: Vaswani et al., 2017, Fig. 2)]({{ '/assets/images/2024-06-18-llm-model-roadmap/scaled-dot-product-multi-head-attention.png' | relative_url }})

### 나머지 블록

- **Feed Forward Network**: 받은 정보를 분석·계산하는 기본 신경망입니다. Mistral 계열의 Mixtral은 FFN을 여러 전문가로 두고 입력마다 골라 쓰는 MoE(Mixture of Experts)로 좋은 성능을 보였습니다.
- **Layer Normalization & Residual Connection**: 분포를 정규화하고, 레이어를 건너뛰는 연결로 차이(residual)만 학습하게 해 초기 수렴 속도를 높입니다.
- **Linear & Softmax**: Linear로 logits를 계산하고 softmax로 확률 분포를 만듭니다.

인코더 블록은 여러 개를 쌓고, 디코더는 EOS 토큰(또는 사용자가 정한 최대 토큰 수)이 나올 때까지 생성합니다.

### 평가 지표: BLEU

unigram precision → 중복을 제거한 modified unigram precision → modified n-gram precision → 너무 짧은 출력에 주는 brevity penalty 순서로 발전한 지표입니다.

## 3. 언어모델 계보

모델은 구조(Encoder / Encoder-Decoder / Decoder), 공개 여부(Open/Closed Source), 제공사(OpenAI, Meta, Google 등)로 나눠 볼 수 있습니다.

![LLM 계보도: Encoder-only, Encoder-Decoder, Decoder-only 갈래 (출처: Yang et al., 2023, Fig. 1)]({{ '/assets/images/2024-06-18-llm-model-roadmap/llm-evolutionary-tree.png' | relative_url }})

### 단어 임베딩

- **Word2Vec**: 주변 단어로 의미를 학습
- **GloVe**: 카운트와 예측을 결합, 내적이 동시 등장 확률의 로그와 선형 관계
- **FastText**: 단어를 문자 n-gram으로 분해해 희귀어와 형태 변화에 강함
- **ELMo**: bi-LSTM으로 문맥에 따라 달라지는 의미를 반영

### Encoder: BERT 계열

| 모델 | 특징 |
|---|---|
| BERT | MLM + NSP로 사전학습 |
| DistilBERT | 지식 증류로 크기 40%↓, 속도 60%↑, 성능은 97% 유지 |
| RoBERTa | 더 많은 데이터, 큰 배치, 동적 마스킹, NSP 제거 |
| XLM | 다국어 공유 임베딩, CLM/MLM/TLM |
| ALBERT | 임베딩 차원 분리, 층간 파라미터 공유, NSP 대신 문장 순서 예측 |
| ELECTRA | Replaced Token Detection으로 학습 효율 향상 |
| DeBERTa | disentangled attention으로 위치·내용 분리, softmax 직전 절대 위치 임베딩, SuperGLUE에서 처음으로 사람 성능 추월 |

### Encoder-Decoder

- **T5**: 모든 과제를 text-to-text로 통일
- **BART**: BERT와 GPT의 사전학습을 결합. 마스킹, 문장 섞기, 토큰 삭제, 문서 회전으로 망가뜨린 입력을 복원
- **M2M-100**: 영어를 거치지 않고 100개 언어끼리 직접 번역하는 모델, 언어 접두 토큰 사용
- **BigBird**: sparse attention으로 입력 길이를 512 → 4,096 토큰으로 확장

### Decoder: GPT 계열

- **GPT**: Transformer 디코더 + 전이학습
- **GPT-2**: 파라미터 약 10배, 데이터·배치·vocab 확대, LayerNorm 위치 변경, fine-tuning 없이 zero-shot으로 과제 수행
- **CTRL**: 제어 코드로 생성 스타일을 조절
- **GPT-3**: 1,750억 파라미터, GPT-2 대비 약 116배
- **GPT-3.5**: PPO 기반 RLHF 적용
- **GPT-Neo / GPT-J-6B**: EleutherAI의 오픈소스 GPT 유사 모델(13억·27억·60억 파라미터)
- **GPT-4**: 멀티모달 foundation model, hallucination 감소. 파라미터 수는 공개되지 않았습니다.

### Decoder: LLaMA 계열

- **LLaMA**: Meta의 오픈 모델
- **Alpaca**: Stanford가 LLaMA 7B를 instruction 데이터로 fine-tuning한 모델
- **EEVE**: Llama 2 구조에 Mistral 가중치를 결합한 SOLAR-10.7B를 바탕으로, 파라미터 동결·임베딩 초기화·다단계 학습으로 한국어 어휘를 확장한 모델

### Decoder: PaLM 계열

- **PaLM**: Pathways 시스템으로 학습한 5,400억 파라미터 모델
- **PaLM-E**: 로봇 센서 입력까지 받는 멀티모달 확장
- **PaLM 2**: 데이터를 확장하고 다국어·추론·코딩 능력을 강화

## 정리

Transformer의 각 블록은 Seq2Seq의 병목, 긴 문맥 소실, 느린 순차 처리라는 문제에 대한 답입니다. 그 위에서 언어모델은 Encoder(이해), Encoder-Decoder(변환), Decoder(생성) 세 갈래로 발전했고, 지금의 LLM은 대부분 Decoder 계열입니다.

**키워드**: Transformer, Seq2Seq, Self-Attention, Multi-Head Attention, Positional Encoding, BPE, WordPiece, BLEU, BERT, ELECTRA, DeBERTa, T5, BART, GPT, LLaMA, PaLM, MoE
