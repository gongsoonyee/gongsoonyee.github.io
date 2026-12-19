---
layout: post
title: "[스터디] HF KREW NLP Course 6장 Tokenizers 라이브러리"
date: 2024-05-02 12:00:00 +0900
description: "가짜연구소 Hugging Face KREW NLP Course 스터디 6주차. 기존 토크나이저로 새 토크나이저 학습하기, fast 토크나이저의 offset mapping과 word_ids, 정규화와 사전 토큰화, BPE·WordPiece·Unigram 알고리즘 비교, 블록 단위로 토크나이저 조립하기를 정리했습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 5월 2일

6주차는 **Tokenizers** 장입니다. 2장에서 토크나이저를 "문장을 숫자로 바꾸는 도구"로만 썼다면, 이번에는 토크나이저를 새로 학습하고, fast 토크나이저가 주는 정보를 활용하고, BPE·WordPiece·Unigram이 실제로 어떻게 어휘를 만드는지 들여다봅니다. 다음 주 QA 발표의 전처리를 이해하는 데 가장 직접적으로 필요한 장이기도 합니다.

## 1. 기존 토크나이저로 새 토크나이저 학습하기

모델 학습과 달리 토크나이저 학습은 확률적이지 않은 **결정적(deterministic)** 과정으로, 말뭉치에서 어떤 서브워드를 어휘로 고를지 통계로 정합니다. 사전학습 말뭉치와 도메인이나 언어가 크게 다르면(예: 코드, 다른 언어) 토크나이저부터 새로 만드는 편이 낫습니다.

코스는 CodeSearchNet의 파이썬 코드로 GPT-2 토크나이저를 다시 학습합니다.

```python
from transformers import AutoTokenizer

def get_training_corpus():
    dataset = raw_datasets["train"]
    for start_idx in range(0, len(dataset), 1000):
        yield dataset[start_idx : start_idx + 1000]["whole_func_string"]

old_tokenizer = AutoTokenizer.from_pretrained("gpt2")
tokenizer = old_tokenizer.train_new_from_iterator(get_training_corpus(), 52000)
```

- 말뭉치를 리스트로 한꺼번에 올리지 않고 **제너레이터**로 1,000개씩 넘겨 메모리를 아낍니다.
- 기존 토크나이저의 알고리즘과 설정(특수 토큰 등)은 그대로 두고 어휘만 새로 배웁니다.
- 새 토크나이저는 들여쓰기 공백, `self`, 따옴표 같은 파이썬 패턴을 토큰 하나로 묶어서, 같은 코드를 GPT-2 원본보다 훨씬 적은 토큰으로 표현합니다.
- `train_new_from_iterator`는 Rust로 구현된 **fast 토크나이저**에서만 쓸 수 있습니다.

## 2. Fast 토크나이저의 특별한 기능

Fast 토크나이저는 빠를 뿐 아니라, 토큰이 원문의 어디에서 왔는지를 기억합니다.

```python
encoding = tokenizer("My name is Sylvain and I work at Hugging Face in Brooklyn.",
                     return_offsets_mapping=True)
encoding.tokens()           # ['[CLS]', 'My', 'name', ..., 'S', '##yl', '##va', '##in', ...]
encoding.word_ids()         # 각 토큰이 몇 번째 단어에서 왔는지 (특수 토큰은 None)
encoding["offset_mapping"]  # 각 토큰의 원문 문자 범위 (시작, 끝)
```

- **word_ids**: 서브워드로 쪼개진 토큰을 원래 단어로 묶을 때 씁니다. 개체명 인식에서 단어 단위 라벨을 토큰에 맞출 때 필요합니다.
- **offset_mapping**: 토큰을 원문 문자열 위치로 되돌립니다. NER 파이프라인이 `Sylvain`처럼 쪼개진 토큰을 하나의 개체로 묶어 원문 그대로 보여 주는 원리이고, QA에서 모델이 예측한 시작·끝 토큰을 **원문의 답 구간**으로 바꾸는 데 씁니다.

QA 파이프라인 절에서는 이를 이용해 긴 context를 `stride`로 겹치게 자르고(`return_overflowing_tokens=True`), 청크마다 시작·끝 logit에서 context 밖 토큰을 마스킹한 뒤 점수가 가장 높은 (시작, 끝) 쌍을 고르는 과정을 보여 줍니다. 7주차 발표 코드의 핵심이 거의 그대로 여기 있습니다.

## 3. 토큰화 파이프라인: 정규화와 사전 토큰화

토크나이저는 다음 단계를 거칩니다.

| 단계                          | 하는 일                                           | 예                                            |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------- |
| 정규화(normalization)         | 공백 정리, 소문자화, 악센트 제거, 유니코드 정규화 | `bert-base-uncased`: "Héllò" → "hello"        |
| 사전 토큰화(pre-tokenization) | 공백·구두점 기준으로 단어 단위로 나누기           | BERT는 공백·구두점, GPT-2는 공백을 `Ġ`로 남김 |
| 모델                          | 단어를 서브워드 토큰으로 나누기                   | BPE, WordPiece, Unigram                       |
| 후처리(post-processing)       | 특수 토큰 추가, attention mask·token type ID 생성 | `[CLS] ... [SEP]`                             |

SentencePiece는 사전 토큰화 없이 원문 전체를 유니코드 문자열로 보고 공백을 `▁`로 바꿔 다루기 때문에, 띄어쓰기가 없는 언어에도 그대로 쓸 수 있습니다.

## 4. 세 가지 서브워드 알고리즘

|                | BPE                               | WordPiece                                           | Unigram                                                     |
| -------------- | --------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| 쓰는 모델      | GPT, GPT-2, RoBERTa, BART         | BERT, DistilBERT, ELECTRA                           | ALBERT, T5, mBART, XLNet (SentencePiece와 함께)             |
| 학습 방향      | 작은 어휘(문자)에서 병합하며 키움 | 작은 어휘에서 병합하며 키움                         | 큰 어휘에서 시작해 줄여 나감                                |
| 병합/제거 기준 | 가장 **자주** 나오는 쌍을 병합    | 점수 = 쌍 빈도 / (앞 빈도 × 뒤 빈도)가 큰 쌍을 병합 | 지웠을 때 말뭉치 전체 loss가 가장 적게 늘어나는 토큰을 제거 |
| 토큰화 방법    | 학습한 병합 규칙을 순서대로 적용  | 앞에서부터 어휘에 있는 **가장 긴** 서브워드를 찾음  | 가능한 분할 중 확률이 가장 높은 것(Viterbi)                 |
| 저장하는 것    | 어휘 + 병합 규칙                  | 어휘만                                              | 어휘 + 토큰별 확률                                          |

- **BPE**: GPT-2는 문자 대신 **바이트** 단위에서 시작(byte-level BPE)해서, 기본 어휘 256개만으로 어떤 문자도 `[UNK]` 없이 표현합니다.
- **WordPiece**: 단순 빈도 대신 "따로 나올 때보다 붙어서 나오는 경향"이 강한 쌍을 우선 병합합니다. 단어 안에서 어휘에 없는 조각을 만나면 단어 전체가 `[UNK]`가 됩니다.
- **Unigram**: 각 토큰이 독립적으로 나온다고 보고 분할의 확률을 토큰 확률의 곱으로 계산합니다. 한 번에 어휘의 일정 비율(예: 10~20%)씩 지우며 목표 크기까지 줄입니다.

코스는 세 알고리즘을 작은 말뭉치로 직접 파이썬 구현해 보는데, 병합 과정을 손으로 따라가 보면 "토크나이저도 학습된다"는 말이 실감 납니다.

## 5. 블록 단위로 토크나이저 만들기

Tokenizers에서는 위 단계를 부품처럼 골라 조립합니다. WordPiece 토크나이저를 처음부터 만드는 예입니다.

```python
from tokenizers import Tokenizer, models, normalizers, pre_tokenizers, processors, trainers, decoders

tokenizer = Tokenizer(models.WordPiece(unk_token="[UNK]"))
tokenizer.normalizer = normalizers.BertNormalizer(lowercase=True)
tokenizer.pre_tokenizer = pre_tokenizers.BertPreTokenizer()
trainer = trainers.WordPieceTrainer(
    vocab_size=25000, special_tokens=["[UNK]", "[PAD]", "[CLS]", "[SEP]", "[MASK]"]
)
tokenizer.train_from_iterator(get_training_corpus(), trainer=trainer)

cls_id, sep_id = tokenizer.token_to_id("[CLS]"), tokenizer.token_to_id("[SEP]")
tokenizer.post_processor = processors.TemplateProcessing(
    single="[CLS]:0 $A:0 [SEP]:0",
    pair="[CLS]:0 $A:0 [SEP]:0 $B:1 [SEP]:1",
    special_tokens=[("[CLS]", cls_id), ("[SEP]", sep_id)],
)
tokenizer.decoder = decoders.WordPiece(prefix="##")
```

같은 방식으로 BPE(GPT-2 스타일: `ByteLevel` 사전 토큰화·디코더)와 Unigram(XLNet 스타일: `Metaspace`, `Replace` 정규화) 토크나이저도 만듭니다. 완성한 토크나이저는 `PreTrainedTokenizerFast(tokenizer_object=tokenizer)`나 `BertTokenizerFast`로 감싸면 Transformers에서 그대로 쓸 수 있습니다.

## 정리

- 도메인이 다르면 `train_new_from_iterator`로 기존 토크나이저의 설정을 그대로 두고 어휘만 새로 배울 수 있습니다.
- Fast 토크나이저의 `word_ids`와 `offset_mapping`은 토큰과 원문을 잇는 다리이고, NER과 QA 후처리의 핵심입니다.
- BPE는 빈도, WordPiece는 결합 점수로 어휘를 키우고, Unigram은 큰 어휘에서 loss 기준으로 줄여 나갑니다.

다음 주차는 7장 주요 NLP 태스크이고, 그중 Question Answering을 맡아 발표합니다.

**참고**: [Hugging Face NLP Course 6장](https://huggingface.co/learn/nlp-course/chapter6/1)
