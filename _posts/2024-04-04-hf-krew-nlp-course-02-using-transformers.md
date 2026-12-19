---
layout: post
title: "[스터디] HF KREW NLP Course 2장 Transformers 사용하기"
date: 2024-04-04 12:00:00 +0900
description: "가짜연구소 Hugging Face KREW NLP Course 스터디 2주차. pipeline() 내부를 토크나이저·모델·후처리 세 단계로 나눠 보고, AutoModel과 from_pretrained, 토큰화와 input ID, 여러 문장을 패딩·attention mask·truncation으로 묶는 방법을 정리했습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 4월 4일

2주차는 1장에서 한 줄로 끝냈던 `pipeline()`을 열어 보는 장입니다. 감정 분석 파이프라인을 **토크나이저 → 모델 → 후처리** 세 단계로 직접 재현하고, 여러 문장을 한 번에 넣을 때 생기는 문제를 해결합니다.

## 1. pipeline 뒤에서 일어나는 일

### ① 토크나이저: 문장을 숫자로

```python
from transformers import AutoTokenizer

checkpoint = "distilbert-base-uncased-finetuned-sst-2-english"
tokenizer = AutoTokenizer.from_pretrained(checkpoint)

raw_inputs = [
    "I've been waiting for a HuggingFace course my whole life.",
    "I hate this so much!",
]
inputs = tokenizer(raw_inputs, padding=True, truncation=True, return_tensors="pt")
# {'input_ids': tensor([[101, 1045, ...]]), 'attention_mask': tensor([[1, 1, ...]])}
```

모델이 사전학습될 때와 **똑같은 방식**으로 토큰화해야 하므로, 토크나이저도 같은 체크포인트에서 불러옵니다. `return_tensors="pt"`는 PyTorch 텐서로 돌려받겠다는 뜻입니다.

### ② 모델: 숫자를 logit으로

```python
from transformers import AutoModelForSequenceClassification

model = AutoModelForSequenceClassification.from_pretrained(checkpoint)
outputs = model(**inputs)
outputs.logits.shape  # torch.Size([2, 2])
```

`AutoModel`만 쓰면 헤드 없이 Transformer 본체의 **hidden state**(배치 크기 × 시퀀스 길이 × hidden size, 여기서는 768)가 나옵니다. 태스크에 맞는 **헤드**를 붙인 클래스(`*ForSequenceClassification`, `*ForTokenClassification`, `*ForQuestionAnswering` 등)를 쓰면 hidden state가 태스크 출력으로 바뀝니다.

### ③ 후처리: logit을 확률로

```python
import torch
predictions = torch.nn.functional.softmax(outputs.logits, dim=-1)
model.config.id2label  # {0: 'NEGATIVE', 1: 'POSITIVE'}
```

모델은 확률이 아니라 정규화되지 않은 점수(logit)를 내므로 softmax를 거쳐야 하고, 어떤 인덱스가 어떤 라벨인지는 `config.id2label`에 있습니다.

## 2. 모델 불러오기와 저장하기

```python
from transformers import BertConfig, BertModel

config = BertConfig()
model = BertModel(config)                       # 랜덤 초기화: 쓸모없음
model = BertModel.from_pretrained("bert-base-cased")  # 사전학습 가중치
model.save_pretrained("my-model")               # config.json + 가중치 파일
```

설정(config)만으로 만든 모델은 가중치가 랜덤이라 학습부터 다시 해야 합니다. `from_pretrained`는 Hub에서 가중치를 내려받아 캐시에 저장해 두고, `save_pretrained`는 구조를 담은 `config.json`과 가중치 파일을 함께 저장합니다. 특정 클래스 대신 `AutoModel`을 쓰면 체크포인트만 바꿔서 다른 구조의 모델로 갈아탈 수 있습니다.

## 3. 토크나이저 자세히 보기

| 방식          | 장점                                      | 단점                                        |
| ------------- | ----------------------------------------- | ------------------------------------------- |
| 단어 단위     | 직관적                                    | 어휘가 거대해지고, 처음 보는 단어는 `[UNK]` |
| 문자 단위     | 어휘가 작고 `[UNK]`가 거의 없음           | 시퀀스가 길어지고 글자 하나의 의미가 약함   |
| 서브워드 단위 | 자주 쓰는 단어는 통째로, 드문 단어는 쪼갬 | — (대부분의 모델이 사용)                    |

`bert-base-cased`의 토크나이저는 "Using a Transformer network is simple"을 `['Using', 'a', 'Trans', '##former', 'network', 'is', 'simple']`로 나눕니다. `##`은 앞 토큰에 이어지는 조각이라는 표시입니다.

```python
tokens = tokenizer.tokenize("Using a Transformer network is simple")
ids = tokenizer.convert_tokens_to_ids(tokens)
tokenizer.decode(ids)  # 'Using a Transformer network is simple'
```

`tokenizer(...)`를 직접 부르면 `tokenize` + `convert_tokens_to_ids`에 더해 `[CLS]`, `[SEP]` 같은 **특수 토큰**까지 붙여 줍니다. 모델이 사전학습 때 본 형식 그대로 넣어 주는 것이 중요합니다.

## 4. 여러 문장을 한 번에

모델은 항상 **배치** 형태(2차원 텐서)를 기대합니다. 문장 하나라도 `[ids]`처럼 한 겹 더 감싸야 하고, 길이가 다른 문장을 묶으려면 세 가지가 필요합니다.

- **Padding**: 짧은 문장 뒤에 패딩 토큰(`tokenizer.pad_token_id`)을 채워 길이를 맞춥니다.
- **Attention mask**: 패딩 위치를 0으로 표시해서 attention이 패딩을 보지 않게 합니다. 마스크 없이 패딩만 하면, 같은 문장이라도 혼자 넣었을 때와 logit이 달라집니다.
- **Truncation**: 모델의 최대 길이(대부분 512 또는 1024 토큰)를 넘으면 잘라 냅니다. 더 긴 문서가 필요하면 Longformer, LED처럼 긴 시퀀스용 모델을 씁니다.

```python
tokenizer(sequences, padding="longest")          # 배치에서 가장 긴 문장에 맞춤
tokenizer(sequences, padding="max_length", max_length=8)
tokenizer(sequences, truncation=True, max_length=8)
```

7주차 QA에서 긴 context를 슬라이딩 윈도우로 자르는 것도 이 truncation 옵션을 확장한 것입니다.

## 정리

- `pipeline()`은 토크나이저(문장 → input ID), 모델(input ID → logit), 후처리(logit → 확률·라벨) 세 단계를 묶은 것입니다.
- 토크나이저와 모델은 반드시 같은 체크포인트에서 불러오고, `Auto*` 클래스를 쓰면 체크포인트만 바꿔 다른 모델로 바꿀 수 있습니다.
- 여러 문장을 묶을 때는 padding과 attention mask를 함께 써야 결과가 달라지지 않습니다.

**참고**: [Hugging Face NLP Course 2장](https://huggingface.co/learn/nlp-course/chapter2/1)
