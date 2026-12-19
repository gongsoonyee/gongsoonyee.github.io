---
layout: post
title: "[스터디] HF KREW NLP Course 7장 Question Answering 발표"
date: 2024-05-09 12:00:00 +0900
description: "Hugging Face KREW NLP Course 스터디에서 맡은 7장 Question Answering 발표 정리. QA에 Context가 필요한 이유, 태스크 분류, Retriever·Reader·Generator 구조, EM·F1 평가 지표를 먼저 짚고, SQuAD로 BERT를 파인튜닝하는 추출형 QA 코드를 단계별로 살펴봤습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python]
math: true
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 5월 9일

Hugging Face KREW의 NLP Course 스터디에서 **7장 Question Answering**을 맡아 발표했습니다. 코스 예제가 간단해서 발표를 두 부분으로 나눴습니다. 앞부분에서는 코스가 다루지 않는 **QA 태스크의 배경**(Context가 필요한 이유, 태스크 종류, 모델 구조, 평가 지표)을 정리하고, 뒷부분에서는 **SQuAD로 BERT를 파인튜닝하는 추출형 QA 코드**를 단계별로 뜯어봤습니다.

| 항목   | 내용                                                                                            |
| ------ | ----------------------------------------------------------------------------------------------- |
| 스터디 | Hugging Face KREW NLP Course 스터디                                                             |
| 범위   | [NLP Course 7-7 Question answering ↗](https://huggingface.co/learn/nlp-course/chapter7/7?fw=pt) |
| 실습   | `bert-base-cased` + SQuAD 1.1, 3 epoch 파인튜닝                                                 |
| 결과   | Exact Match 81.18 / F1 88.56                                                                    |

핵심 메시지는 세 가지입니다.

- 맞춤형 LLM을 만드는 가장 현실적인 방법은 **사전학습 모델에 관련 맥락을 함께 주는 것**이고, 그래서 QA 모델은 Context를 입력으로 받습니다.
- QA는 Open/Closed-book × Extractive/Generative로 나뉘며, 최근 논문과 실무에서는 **Open Generative QA(Retriever-Generator)**가 주류입니다.
- 실습은 시간 관계상 코스의 **추출형 예제**, 즉 Retriever-Reader 구조에서 Reader를 학습하는 예제를 따라갔습니다.

## 1. Question Answering이란

### QA 태스크

주어진 **질문(Question)**에 대한 **답(Answer)**을 내는 태스크입니다. 입력에 **맥락(Context)**이 함께 들어가는 경우가 많습니다.

| 입력     | 예                                                                                 |
| -------- | ---------------------------------------------------------------------------------- |
| Question | _Which name is also used to describe the Amazon rainforest in English?_            |
| Context  | _The Amazon rainforest, also known in English as Amazonia or the Amazon Jungle, …_ |
| → Answer | **Amazonia**                                                                       |

Question과 Answer만 있으면 될 것 같은데 Context는 왜 필요할까요? 이걸 이해하려면 맞춤형 LLM을 만드는 방법부터 봐야 합니다.

### 왜 Context를 주는가: 맞춤형 LLM을 만드는 세 가지 방법

MS Build 2023에서 소개된 내용으로, 기술·법률·금융처럼 특정 분야에 맞춘 LLM을 만드는 방법은 크게 세 가지입니다.

| 방법                                      | 필요한 것 / 장점                                                                                                           | 한계                                                                                                      |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1. 처음부터 직접 개발                     | 숙련된 ML 엔지니어, 대량의 도메인 데이터, 학습 인프라                                                                      | 개인은 사실상 불가능하고 Google, Meta, 네이버, LG 같은 곳만 가능                                          |
| 2. 사전학습 모델 + 도메인 데이터 파인튜닝 | 가장 흔히 쓰는 방법                                                                                                        | 다른 도메인에 재사용할 수 없고(다시 학습해야 함), 배포 후 정보가 바뀌면 성능이 떨어지는 **모델 드리프트** |
| 3. 사전학습 모델 + **관련 맥락 제공**     | 외부 DB에서 질문과 관련된 임베딩을 찾아 모델에 함께 제공. **데이터 최신성**을 유지하고, 매번 학습하지 않아 **비용이 저렴** | –                                                                                                         |

QA 모델이 Question과 함께 **Context**를 입력으로 받는 이유가 3번 방식입니다. 흔히 말하는 RAG(Retrieval-Augmented Generation)가 이 방식입니다.

### QA 태스크 종류

두 가지 기준으로 나눕니다.

- **Open-book / Closed-book**: Context를 쓰는가, 안 쓰는가
- **Extractive / Generative**: Context에서 답을 *추출*하는가, 답을 *생성*하는가

|                             | Extractive (추출형)                                                | Generative (생성형)                                                      |
| --------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| **Open-book** (Context O)   | ① **Open Extractive QA**: Context에서 답 추출 (_Retriever-Reader_) | ② **Open Generative QA**: Context를 보고 답 생성 (_Retriever-Generator_) |
| **Closed-book** (Context X) | –                                                                  | ③ **Closed Generative QA**: Context 없이 답 생성 (_Generator_)           |

### 전체 모델 구조

코스 본문은 Question·Context·Answer 데이터셋이 이미 있다고 가정하고 학습만 다룹니다. 하지만 개인이나 회사 데이터에 실제로 적용하려면 전체 구조를 알아야 해서 따로 정리했습니다.

| 구성 요소     | 역할                                         | 사용 모델                                                                                                 |
| ------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Retriever** | 질문과 관련된 자료를 DB에서 찾음             | 과거에는 **BM25**(쿼리와 문서의 연관성을 점수화하는 키워드 기반 랭킹 함수), 현재는 BERT 같은 Encoder 구조 |
| **Reader**    | Retriever가 준 자료에서 **답 후보를 추출**   | Encoder 구조(BERT)                                                                                        |
| **Generator** | Retriever가 준 자료와 질문으로 **답을 생성** | Encoder-Decoder(BART, T5) 또는 GPT                                                                        |

Reader와 Generator 중 **하나를 골라** 정답을 냅니다. BART는 지난 발표에서 다룬 sequence-to-sequence 모델이고, 2021년 이후 논문과 실무에서는 Generator 쪽이 더 많이 쓰입니다.

### 방식별 한계

| ① Extractive QA (Retriever-Reader)                                                   | ③ Closed Generative QA (Generator)                                |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| 답이 문서 안에 **명확히 존재해야** 함                                                | 학습 데이터의 **편향**이 답에 반영될 수 있음                      |
| 간접적으로만 언급되거나 **추론이 필요한** 질문에는 쓸 수 없음                        | 원래 문서 내용을 **잘못 해석**할 수 있음                          |
| 추출된 답이 전체 문맥이나 질문 의도를 다 반영하지 못하고, 새로운 정보를 만들 수 없음 | **Hallucination**이 생기고, 사용자가 틀린 답을 과신할 위험이 있음 |

그래서 두 방식의 단점을 보완하는 **② Open Generative QA**가 주로 쓰이는 추세입니다.

### 평가 지표

정답이 *Amazonia or the Amazon Jungle*인 경우를 예로 듭니다.

**Exact Match (EM)**: 예측이 정답과 완전히 같으면 1, 아니면 0입니다.

| 예측                          | EM  |
| ----------------------------- | --- |
| Amazonia or the Amazon Jungle | 1   |
| Amazonia                      | 0   |

**F1-score**: 토큰 단위로 부분 점수를 줍니다. TP는 예측과 정답이 공유하는 토큰 수, FP는 예측에만 있는 토큰 수, FN은 정답에만 있는 토큰 수입니다.

예측이 \*Amazonia or the Amazon **Basin\***이라면 TP는 `Amazonia or the Amazon`으로 4, FP는 `Basin`으로 1, FN은 `Jungle`로 1입니다.

$$\text{Precision} = \frac{TP}{TP+FP} = \frac{4}{5} = 0.8, \quad \text{Recall} = \frac{TP}{TP+FN} = \frac{4}{5} = 0.8$$

$$F1 = \frac{2 \cdot P \cdot R}{P + R} = \frac{2 \cdot 0.8 \cdot 0.8}{0.8 + 0.8} = 0.8$$

질문이 여러 개면 질문별 F1을 **macro average**합니다. SQuAD 평가에서는 비교 전에 구두점과 관사(a, an, the)를 지우고, 정답이 3개라서 각 정답과 비교한 점수 중 **최댓값**을 그 질문의 점수로 씁니다.

### 실습 범위

원래는 Generative 모델로 실습하고 싶었지만 시간이 부족해 코스 예제를 가져왔습니다. Retriever-Reader 구조에서 **Reader를 학습**시키는 추출형 예제입니다.

## 2. Open Extractive QA: SQuAD + BERT (PyTorch)

### 데이터셋: SQuAD

**Stanford Question Answering Dataset**은 추출형 QA의 대표 벤치마크로, Wikipedia 문단으로 만들었습니다.

|      | SQuAD 1.1                              | SQuAD 2.0                                             |
| ---- | -------------------------------------- | ----------------------------------------------------- |
| 규모 | 500개 이상 문서, 10만 개 이상 Q&A 쌍   | 1.1 + **답할 수 없는 질문** 5만 개 이상               |
| 분할 | Train 87,599 / Dev 10,570 / Test 9,533 | Train 130,319 / Dev 11,873 / Test 8,862               |
| 구성 | Question, Context, **Gold Answer 3개** | Question, Context, Gold Answer 3개 또는 **No Answer** |
| 목표 | 답의 **시작·끝 토큰 위치** 찾기        | 답이 없으면 "없다"고 말하는 능력까지 평가             |

- 정답이 3개인 이유는 답 표현이 조금 달라도 모델을 견고하게 평가하려고 **세 사람에게 답을 받았기** 때문입니다.
- 1.1은 모든 질문에 답이 있어서, 모델이 문맥을 이해하지 않고 단순한 랭킹 태스크처럼 동작하는 문제가 있었습니다. 2.0에서는 답이 없으면 no answer라고 해야 정답이고, 모델은 답 선택과 함께 *답할 수 없을 확률*도 학습해 threshold를 넘으면 no answer를 출력합니다.
- BART 논문에서도 SQuAD는 질문과 Context를 이어 붙여 인코더에 넣고, 시작·끝 토큰 위치를 예측하는 분류기 2개로 text span을 찾는 방식으로 다룹니다.

![SQuAD 1.1 dev set을 구성하는 Wikipedia 문서 제목 목록]({{ '/assets/images/2024-05-09-hf-krew-nlp-course-question-answering/squad-dev-articles.png' | relative_url }})

![SQuAD 예제: teaching 문단에서 질문 What is another name for teaching within the family?의 정답 homeschooling 3개와 모델 예측]({{ '/assets/images/2024-05-09-hf-krew-nlp-course-question-answering/squad-example.png' | relative_url }})

위 예시처럼 정답 3개가 모두 같을 수도 있고, 표현이 조금씩 다를 수도 있습니다.

코스 코드는 `load_dataset("squad")`로 데이터를 불러옵니다. train 87,599개, validation 10,570개이고, 각 예제는 `id, title, context, question, answers` 필드를 가집니다.

![load_dataset으로 불러온 SQuAD DatasetDict 출력: train 87,599행, validation 10,570행]({{ '/assets/images/2024-05-09-hf-krew-nlp-course-question-answering/squad-datasetdict.png' | relative_url }})

첫 번째 train 예제를 출력하면 Context, Question, Answer가 나오고, 답은 `text`와 Context 안의 시작 문자 위치 `answer_start`로 저장돼 있습니다.

![SQuAD 첫 번째 train 예제 출력: Virgin Mary 질문과 정답 Saint Bernadette Soubirous, answer_start 515]({{ '/assets/images/2024-05-09-hf-krew-nlp-course-question-answering/squad-train-sample.png' | relative_url }})

### 전처리 ① 토크나이즈

```python
from transformers import AutoTokenizer

model_checkpoint = "bert-base-cased"
tokenizer = AutoTokenizer.from_pretrained(model_checkpoint)

inputs = tokenizer(question, context)
tokenizer.decode(inputs["input_ids"])
```

질문과 Context를 모델이 이해하는 ID로 바꾸고 special token으로 묶어 `[CLS] question [SEP] context [SEP]` 형태를 만듭니다. 디코딩하면 다음처럼 나옵니다.

```text
[CLS] To whom did the Virgin Mary allegedly appear in 1858 in Lourdes France? [SEP] Architecturally,
the school has a Catholic character. … It is a replica of the grotto at Lourdes, France where the
Virgin Mary reputedly appeared to Saint Bernadette Soubirous in 1858. … [SEP]
```

### 전처리 ② 긴 문맥은 슬라이딩 윈도우로 분할

BERT가 한 번에 처리할 수 있는 토큰은 최대 **512개**입니다. Context가 길면 여러 청크로 나눕니다.

```python
inputs = tokenizer(
    question,
    context,
    max_length=100,
    truncation="only_second",
    stride=50,
    return_overflowing_tokens=True,
    padding="max_length",
)
```

| 인자                             | 의미                                                                |
| -------------------------------- | ------------------------------------------------------------------- |
| `max_length=100`                 | 한 청크의 최대 길이 (설명용 값)                                     |
| `truncation="only_second"`       | 너무 길면 **두 번째 입력(Context)만** 자름. 질문은 중요하니 보존    |
| `stride=50`                      | 연속된 두 청크가 **겹치는 토큰 수**. 답이 경계에서 잘리는 것을 줄임 |
| `return_overflowing_tokens=True` | 최대 길이를 넘는 부분도 버리지 않고 추가 청크로 반환                |
| `padding="max_length"`           | 짧은 청크는 최대 길이까지 패딩                                      |

결과는 같은 질문에 서로 겹치는 Context 조각이 붙은 청크들입니다.

- 청크 1: Question + _Architecturally, the school has … in front of the Main Building and facing it, … Next to the … behind the_
- 청크 2: Question + _the Main Building and facing it, … Next to the … grotto at Lourdes, France where the Virgin_
- 청크 3: Question + _Next to the … grotto at Lourdes, France where the Virgin Mary reputedly appeared to … through 3_

### 전처리 ③ 답의 토큰 위치 라벨 만들기

청크마다 답의 (시작 토큰 index, 끝 토큰 index)를 찾습니다. training과 validation 데이터 모두 같은 방식입니다.

```python
start_char = answer["answer_start"][0]
end_char = answer["answer_start"][0] + len(answer["text"][0])
sequence_ids = inputs.sequence_ids(i)

# Context가 시작·끝나는 토큰 위치 찾기 (sequence_id == 1 인 구간)
idx = 0
while sequence_ids[idx] != 1:
    idx += 1
context_start = idx
while sequence_ids[idx] == 1:
    idx += 1
context_end = idx - 1

# 답이 이 청크의 Context 안에 통째로 들어 있으면 (시작, 끝) 토큰 index 저장
idx = context_start
while idx <= context_end and offset[idx][0] <= start_char:
    idx += 1
start_positions.append(idx - 1)

idx = context_end
while idx >= context_start and offset[idx][1] >= end_char:
    idx -= 1
end_positions.append(idx + 1)
```

- `sequence_ids`는 각 토큰이 질문(0)인지 Context(1)인지, special token(None)인지 알려 줍니다. 이걸로 Context 구간 `[context_start, context_end]`를 구합니다.
- `offset`(offset mapping)은 각 토큰이 원문의 몇 번째 글자부터 몇 번째 글자까지인지 알려 줍니다. 이걸로 문자 위치(`start_char`, `end_char`)를 토큰 위치로 바꿉니다.
- 답이 잘린 Context 안에 통째로 들어 있지 않은 청크는 라벨을 `(0, 0)`, 즉 `[CLS]` 위치로 두어 "이 청크에는 답이 없다"를 학습시킵니다.

### 모델 파인튜닝

```python
from transformers import AutoModelForQuestionAnswering, TrainingArguments, Trainer

model = AutoModelForQuestionAnswering.from_pretrained("bert-base-cased")

args = TrainingArguments(
    "bert-finetuned-squad",
    evaluation_strategy="no",
    save_strategy="epoch",
    learning_rate=2e-5,
    num_train_epochs=3,
    weight_decay=0.01,
    fp16=True,
    push_to_hub=True,
)

trainer = Trainer(
    model=model,
    args=args,
    train_dataset=train_dataset,
    eval_dataset=validation_dataset,
    tokenizer=tokenizer,
)
trainer.train()
```

| 설정                                 | 값                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------- |
| 베이스 모델                          | `bert-base-cased` + QA 헤드(`AutoModelForQuestionAnswering`)                |
| learning rate / epoch / weight decay | 2e-5 / 3 / 0.01                                                             |
| 기타                                 | `fp16=True`(혼합 정밀도), epoch마다 저장, 학습 중 평가 없음, Hub에 push     |
| 학습 시간                            | 코스 안내는 Titan RTX로 약 1시간, 실제로는 RTX 3060 데스크톱에서 2시간 이상 |

QA 헤드는 각 토큰마다 *시작일 점수(start logit)*와 *끝일 점수(end logit)*를 출력하는 선형층입니다.

### 평가

```python
import evaluate
metric = evaluate.load("squad")

for start_index in start_indexes:
    for end_index in end_indexes:
        # answer가 context 안에 완전히 포함되지 않으면 스킵
        if offsets[start_index] is None or offsets[end_index] is None:
            continue
        # answer 길이가 음수이거나 max_answer_length보다 길면 스킵
        if end_index < start_index or end_index - start_index + 1 > max_answer_length:
            continue
        answers.append({
            "text": context[offsets[start_index][0] : offsets[end_index][1]],
            "logit_score": start_logit[start_index] + end_logit[end_index],
        })
```

logit 상위 위치(코스 코드는 `n_best=20`)로 시작·끝 후보 조합을 만들고, Context 밖이거나 길이가 맞지 않는(`max_answer_length=30` 초과, 끝이 시작보다 앞섬) span은 버립니다. 남은 것 중 **start logit + end logit이 가장 큰 span**을 답으로 고르고, 질문별 EM과 F1을 평균해 최종 점수를 냅니다.

|                  | Exact Match | F1        |
| ---------------- | ----------- | --------- |
| 코스 본문 수치   | 83.0        | 88.25     |
| 직접 학습한 모델 | 81.18       | **88.56** |

### 학습하지 않은 문장으로 추론

Hub에 올려 둔 모델을 `pipeline`으로 바로 불러와, 학습에 없던 문장으로 확인했습니다.

```python
from transformers import pipeline

model_checkpoint = "<Hub 계정>/bert-finetuned-squad"
question_answerer = pipeline("question-answering", model=model_checkpoint)

context = """Transformers is backed by the three most popular deep learning libraries — Jax, PyTorch and TensorFlow — with a seamless integration
between them. It's straightforward to train your models with one before loading them for inference with the other."""
question = "Which deep learning libraries back Transformers?"
question_answerer(question=question, context=context)
```

```python
{'score': 0.9998948574066162, 'start': 78, 'end': 105, 'answer': 'Jax, PyTorch and TensorFlow'}
```

정답 span을 정확히 찾았고 score도 1에 가깝습니다. 코스에서 제공하는 `huggingface-course/bert-finetuned-squad` 체크포인트로 돌렸을 때는 score가 0.9979였습니다.

## 정리

- 코스 범위 밖의 배경(Context가 필요한 이유, QA 유형 분류, Retriever·Reader·Generator 구조, 방식별 한계)을 직접 조사해 발표에 더했습니다.
- 코스 예제를 RTX 3060에서 직접 파인튜닝해 Hub에 올리고, 지표와 추론 결과를 확인했습니다.
- Generative QA 실습까지 하고 싶었지만 시간이 부족해 추출형 예제로 대신한 점이 아쉽습니다. 다음에는 Trainer 대신 Accelerator, linear scheduler, Adam optimizer로 직접 학습 루프를 짜는 custom training도 해 볼 생각입니다.

참고: [위키독스 ↗](https://wikidocs.net/166845) [Hugging Face Tasks: Question Answering ↗](https://huggingface.co/tasks/question-answering) [NLP Course 7-7 ↗](https://huggingface.co/learn/nlp-course/chapter7/7?fw=pt) [Medium: Q&A model ↗](https://iprathore71.medium.com/q-a-model-76957da40e07)

**키워드**: Question Answering, Context, RAG, Model drift, Open-book, Closed-book, Extractive QA, Generative QA, Retriever, Reader, Generator, BM25, BERT, BART, T5, Exact Match, F1-score, SQuAD 1.1, SQuAD 2.0, sliding window, stride, offset mapping, AutoModelForQuestionAnswering, Trainer, pipeline
