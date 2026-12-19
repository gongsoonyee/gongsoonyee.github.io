---
layout: post
title: "[스터디] HF KREW NLP Course 1장 Transformer 모델"
date: 2024-03-28 12:00:00 +0900
description: "가짜연구소 Hugging Face KREW NLP Course 스터디 1주차. pipeline()으로 해 보는 NLP 태스크, Transformer의 사전학습과 전이학습, 인코더·디코더·인코더-디코더 세 가지 구조와 대표 모델, 사전학습 데이터에서 오는 편향을 정리했습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 3월 28일

| 주차  | 범위 | 주제                                      |
| ----- | ---- | ----------------------------------------- |
| 1주차 | 1장  | Transformer 모델                          |
| 2주차 | 2장  | Transformers 사용하기                     |
| 3주차 | 3장  | 사전학습 모델 파인튜닝                    |
| 4주차 | 4장  | 모델과 토크나이저 공유하기                |
| 5주차 | 5장  | Datasets 라이브러리                       |
| 6주차 | 6장  | Tokenizers 라이브러리                     |
| 7주차 | 7장  | 주요 NLP 태스크 (Question Answering 발표) |

가짜연구소 Hugging Face KREW에서 [Hugging Face NLP Course](https://huggingface.co/learn/nlp-course)를 한 주에 한 장씩 읽는 스터디를 시작했습니다. 1장은 코드를 거의 쓰지 않고 Transformer가 무엇이고 어떻게 나뉘는지 큰 그림을 잡는 장입니다.

## 1. pipeline()으로 먼저 써 보기

코스는 설명보다 실행을 먼저 보여 줍니다. `pipeline()`은 전처리, 모델, 후처리를 한 번에 묶어 주는 가장 높은 수준의 API입니다.

```python
from transformers import pipeline

classifier = pipeline("sentiment-analysis")
classifier("I've been waiting for a HuggingFace course my whole life.")
# [{'label': 'POSITIVE', 'score': 0.9598}]
```

모델을 지정하지 않으면 태스크별 기본 모델을 내려받습니다. 문장 하나 대신 리스트를 넣으면 여러 문장을 한 번에 처리합니다.

1장에서 써 본 파이프라인은 다음과 같습니다.

| 파이프라인                 | 하는 일                                                               |
| -------------------------- | --------------------------------------------------------------------- |
| `sentiment-analysis`       | 문장의 긍정·부정 분류                                                 |
| `zero-shot-classification` | 학습하지 않은 라벨 후보(`candidate_labels`) 중에서 분류               |
| `text-generation`          | 프롬프트 뒤를 이어서 생성                                             |
| `fill-mask`                | `<mask>` 자리에 들어갈 단어 예측                                      |
| `ner`                      | 사람·조직·장소 같은 개체명 인식 (`grouped_entities=True`로 토큰 묶기) |
| `question-answering`       | 주어진 context에서 답이 되는 구간 추출                                |
| `summarization`            | 긴 글 요약                                                            |
| `translation`              | 번역 (예: `Helsinki-NLP/opus-mt-fr-en`)                               |

`model="distilgpt2"`처럼 Hub의 아무 모델이나 지정할 수 있습니다. 7주차에 발표할 QA도 여기서 처음 나옵니다.

## 2. Transformer는 어떻게 학습되나

### 사전학습과 전이학습

GPT, BERT, BART, T5 같은 Transformer 모델은 모두 **언어 모델**로, 사람이 라벨을 달지 않은 대량의 텍스트로 자기지도학습(self-supervised learning)을 합니다. 대표적인 목표는 두 가지입니다.

- **Causal language modeling**: 앞 단어들을 보고 다음 단어를 예측
- **Masked language modeling**: 문장 중간을 가리고 가려진 단어를 예측

이렇게 사전학습한 모델은 언어에 대한 통계적 이해는 있지만 특정 태스크에 바로 쓰기는 어렵습니다. 그래서 라벨이 있는 데이터로 다시 학습하는 **파인튜닝(전이학습)**을 합니다. 사전학습은 처음부터 하면 데이터·시간·비용이 엄청나게 들고 탄소 배출도 크기 때문에, 공개된 사전학습 모델을 가져와 파인튜닝하는 것이 기본 전략이라는 점을 코스가 여러 번 강조합니다.

### 구조: 인코더와 디코더

원래 Transformer(“Attention Is All You Need”)는 번역을 위해 만들어졌고 두 부분으로 되어 있습니다.

- **인코더**: 입력 전체를 받아 표현(feature)을 만듭니다. 각 단어가 문장 전체를 볼 수 있습니다.
- **디코더**: 인코더의 표현과 지금까지 생성한 출력을 받아 다음 토큰을 만듭니다. 미래 단어는 볼 수 없도록 가립니다.

핵심은 **attention layer**로, 각 단어의 표현을 만들 때 문장 안의 어떤 단어에 주목할지 학습합니다. 코스에서는 이를 아키텍처(architecture), 체크포인트(checkpoint, 학습된 가중치), 모델(둘을 함께 부르는 말)이라는 용어로 구분해 둡니다.

## 3. 세 가지 모델 계열

| 계열                     | attention                   | 사전학습 방식       | 잘하는 태스크                     | 대표 모델                                  |
| ------------------------ | --------------------------- | ------------------- | --------------------------------- | ------------------------------------------ |
| 인코더 (auto-encoding)   | 양방향                      | 마스킹된 단어 복원  | 문장 분류, 개체명 인식, 추출형 QA | BERT, ALBERT, DistilBERT, ELECTRA, RoBERTa |
| 디코더 (auto-regressive) | 앞쪽만                      | 다음 단어 예측      | 텍스트 생성                       | GPT, GPT-2, CTRL, Transformer XL           |
| 인코더-디코더 (seq2seq)  | 인코더 양방향 + 디코더 앞쪽 | 구간 마스킹 복원 등 | 요약, 번역, 생성형 QA             | BART, mBART, Marian, T5                    |

예를 들어 T5는 텍스트의 임의 구간을 하나의 마스크 토큰으로 바꾸고, 그 구간을 생성하도록 사전학습합니다. 이 표가 이후 장에서 태스크마다 어떤 모델을 쓸지 고르는 기준이 됩니다. 7장의 추출형 QA에 BERT 계열을 쓰는 이유도 여기에 있습니다.

## 4. 편향과 한계

사전학습 데이터는 인터넷에서 모은 텍스트라서 좋은 것과 나쁜 것을 함께 배웁니다. 코스는 BERT에 성별만 바꾼 문장을 넣어 보여 줍니다.

```python
unmasker = pipeline("fill-mask", model="bert-base-uncased")
unmasker("This man works as a [MASK].")
unmasker("This woman works as a [MASK].")
```

남성 문장에는 carpenter, lawyer 같은 직업이, 여성 문장에는 nurse, waitress 같은 직업이 상위에 나옵니다. BERT는 위키피디아와 BookCorpus처럼 비교적 중립적인 데이터로 학습했는데도 이런 결과가 나옵니다. 파인튜닝을 해도 이 편향은 사라지지 않으니, 실제 서비스에 쓸 때는 이 점을 염두에 둬야 합니다.

## 정리

- `pipeline()` 한 줄이면 분류, 생성, 개체명 인식, QA, 요약, 번역을 바로 해 볼 수 있습니다.
- 사전학습은 비싸므로 공개 모델을 가져와 파인튜닝하는 것이 기본입니다.
- 인코더(이해), 디코더(생성), 인코더-디코더(입력을 다른 시퀀스로 변환)의 구분이 이후 모든 장의 모델 선택 기준입니다.

다음 주차에는 `pipeline()` 안에서 실제로 무슨 일이 일어나는지 뜯어봅니다.

**참고**: [Hugging Face NLP Course 1장](https://huggingface.co/learn/nlp-course/chapter1/1), [huggingface/course](https://github.com/huggingface/course)
