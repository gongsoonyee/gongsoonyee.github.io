---
title: "Transformer 3종 비교: Encoder · Decoder · Seq2Seq"
date: 2022-06-17
categories: [AI/ML]
tags: [Transformer, Encoder, Decoder, Seq2Seq, BERT, Llama, T5]
---

Transformer 기반 모델들은 크게 **Encoder**, **Decoder**, **Seq2Seq(Encoder–Decoder)** 세 가지 아키텍처로 나뉩니다. 각 유형이 어떤 방식으로 텍스트를 처리하고 어떤 태스크에 강한지 한눈에 비교해 둡니다.

## 한눈에 보는 비교
| 구분 | Attention 방향 | 대표 모델 | 주요 활용 | 일반적 크기 |
|---|---|---|---|---|
| **Encoder** | 양방향 (Bidirectional) | BERT, RoBERTa | 텍스트 분류, 시맨틱 검색(임베딩), 개체명 인식(NER) | 수백만~수억 (Millions) |
| **Decoder** | 단방향 (Causal / Masked) | Llama, GPT 계열 | 텍스트 생성, 챗봇, 코드 생성 | 수십억~수천억 (Billions, $10^9$) |
| **Seq2Seq (Encoder–Decoder)** | Encoder 양방향 + Decoder 단방향 | T5, BART | 번역, 요약, 패러프레이징 | 수백만~수십억 |

---

## 1. Encoder-based Transformer
텍스트(또는 기타 데이터)를 입력받아 그 의미를 압축한 **밀집 표현(Dense Representation / Embedding)**을 출력합니다.
- 문장 전체의 앞뒤 문맥을 동시에 참조(양방향 Attention)할 수 있어 **이해(Understanding)** 태스크에 강합니다.
- **대표 모델:** BERT (Google)
- **주요 용도:** 텍스트 분류, 시맨틱 검색(RAG 임베딩), 개체명 인식(NER)

## 2. Decoder-based Transformer
이전 토큰들을 바탕으로 **다음 토큰을 하나씩 순차적으로 생성**하는 데 특화된 구조입니다.
- 미래 토큰을 보지 못하도록 Causal Masking을 적용하며, 스케일링 법칙에 따라 파라미터 크기를 키웠을 때 강력한 범용 생성·추론 능력을 발휘합니다.
- **대표 모델:** Llama (Meta), GPT 계열
- **주요 용도:** 텍스트 생성, 대화형 챗봇, 코드 생성, 에이전트 추론

## 3. Seq2Seq (Encoder–Decoder) Transformer
Encoder와 Decoder를 모두 결합한 구조다. Encoder가 먼저 입력 시퀀스를 문맥 표현으로 압축하고, Decoder가 그 표현을 Cross-Attention으로 참조하면서 출력 시퀀스를 생성합니다.
- 입력과 출력의 길이나 형식이 서로 다른 **변환(Sequence-to-Sequence)** 작업에 자연스럽게 맞습니다.
- **대표 모델:** T5, BART
- **주요 용도:** 기계 번역, 문서 요약, 문장 바꿔쓰기(Paraphrasing)
