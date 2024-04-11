---
layout: post
title: "[스터디] HF KREW NLP Course 3장_사전학습 모델 파인튜닝"
date: 2024-04-11 12:00:00 +0900
description: "가짜연구소 Hugging Face KREW NLP Course 스터디 3주차. GLUE MRPC 데이터셋을 Dataset.map()으로 토큰화하고 DataCollatorWithPadding으로 동적 패딩한 뒤, Trainer API와 직접 짠 학습 루프, Accelerate로 BERT를 파인튜닝하는 과정을 정리했습니다."
categories: [ AI ]
tags: [ Hugging Face, 자연어 처리, Python ]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.webp
---

2024년 4월 11일 · @gongsoonyee

3주차는 처음으로 모델을 직접 학습시키는 장입니다. 두 문장이 같은 뜻인지 맞히는 **GLUE MRPC** 데이터셋으로 `bert-base-uncased`를 파인튜닝하는데, 같은 일을 **Trainer API**, **직접 짠 PyTorch 학습 루프**, **Accelerate** 세 가지 방식으로 해 봅니다.

## 1. 데이터 준비

### 데이터셋 불러오기

```python
from datasets import load_dataset

raw_datasets = load_dataset("glue", "mrpc")
# train 3,668 / validation 408 / test 1,725
# 컬럼: sentence1, sentence2, label (1 = 같은 뜻), idx
```

MRPC(Microsoft Research Paraphrase Corpus)는 문장 쌍 5,801개에 "같은 뜻인지" 라벨을 붙인 작은 데이터셋이라 실습에 적당합니다.

### 문장 쌍 토큰화

```python
from transformers import AutoTokenizer

checkpoint = "bert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(checkpoint)
tokenizer("This is the first sentence.", "This is the second one.")
# input_ids: [CLS] 문장1 [SEP] 문장2 [SEP]
# token_type_ids: 문장1 구간은 0, 문장2 구간은 1
```

토크나이저에 두 문장을 넘기면 BERT가 사전학습(다음 문장 예측) 때 본 형식대로 이어 붙이고, 어느 문장인지 `token_type_ids`로 표시합니다.

### Dataset.map()과 동적 패딩

```python
def tokenize_function(example):
    return tokenizer(example["sentence1"], example["sentence2"], truncation=True)

tokenized_datasets = raw_datasets.map(tokenize_function, batched=True)
```

`batched=True`로 여러 예시를 한 번에 처리하면 fast 토크나이저의 장점을 살려 훨씬 빠릅니다. 결과는 Apache Arrow 형식으로 디스크에 캐시되므로 메모리에 다 올리지 않아도 됩니다.

여기서 일부러 **패딩을 하지 않습니다**. 전체 데이터셋의 최대 길이에 맞춰 패딩하면 낭비가 크기 때문에, 배치를 만들 때 그 배치 안에서 가장 긴 문장에 맞추는 **동적 패딩**을 씁니다.

```python
from transformers import DataCollatorWithPadding
data_collator = DataCollatorWithPadding(tokenizer=tokenizer)
```

## 2. Trainer API로 학습

```python
from transformers import TrainingArguments, AutoModelForSequenceClassification, Trainer
import evaluate, numpy as np

model = AutoModelForSequenceClassification.from_pretrained(checkpoint, num_labels=2)
training_args = TrainingArguments("test-trainer", evaluation_strategy="epoch")

def compute_metrics(eval_preds):
    metric = evaluate.load("glue", "mrpc")
    logits, labels = eval_preds
    predictions = np.argmax(logits, axis=-1)
    return metric.compute(predictions=predictions, references=labels)

trainer = Trainer(
    model, training_args,
    train_dataset=tokenized_datasets["train"],
    eval_dataset=tokenized_datasets["validation"],
    data_collator=data_collator, tokenizer=tokenizer,
    compute_metrics=compute_metrics,
)
trainer.train()
```

- 모델을 불러올 때 "일부 가중치가 초기화되지 않았다"는 경고가 나옵니다. 사전학습 때의 헤드를 버리고 분류용 헤드를 새로 붙였기 때문이라 정상입니다.
- `compute_metrics`를 넘기지 않으면 학습 loss만 출력됩니다. MRPC는 accuracy와 F1을 함께 봅니다.
- 코스 기준으로 3 epoch 학습하면 validation accuracy 약 85~86%, F1 약 89~90%가 나옵니다. BERT 논문의 base 모델 결과(F1 88.9)와 비슷한 수준입니다.

## 3. 학습 루프를 직접 짜기

Trainer가 해 주던 일을 PyTorch로 풀어 쓰면 다음과 같습니다.

```python
from torch.utils.data import DataLoader
from transformers import AdamW, get_scheduler

tokenized_datasets = tokenized_datasets.remove_columns(["sentence1", "sentence2", "idx"])
tokenized_datasets = tokenized_datasets.rename_column("label", "labels")
tokenized_datasets.set_format("torch")

train_dataloader = DataLoader(tokenized_datasets["train"], shuffle=True,
                              batch_size=8, collate_fn=data_collator)
optimizer = AdamW(model.parameters(), lr=5e-5)
num_training_steps = 3 * len(train_dataloader)
lr_scheduler = get_scheduler("linear", optimizer=optimizer,
                             num_warmup_steps=0, num_training_steps=num_training_steps)

model.train()
for epoch in range(3):
    for batch in train_dataloader:
        batch = {k: v.to(device) for k, v in batch.items()}
        loss = model(**batch).loss      # labels를 넣으면 loss를 같이 돌려준다
        loss.backward()
        optimizer.step()
        lr_scheduler.step()
        optimizer.zero_grad()
```

모델이 기대하지 않는 컬럼을 지우고, 라벨 컬럼 이름을 모델 인자 이름인 `labels`로 바꿔야 한다는 점이 Trainer를 쓸 때는 보이지 않던 부분입니다. 평가 루프에서는 `model.eval()`과 `torch.no_grad()`로 감싸고 `metric.add_batch()`로 배치별 예측을 모은 뒤 마지막에 `compute()`합니다.

## 4. Accelerate로 분산 학습

같은 루프를 여러 GPU나 TPU에서 돌리려면 몇 줄만 바꾸면 됩니다.

```python
from accelerate import Accelerator
accelerator = Accelerator()

train_dl, eval_dl, model, optimizer = accelerator.prepare(
    train_dataloader, eval_dataloader, model, optimizer
)
# 루프 안에서 loss.backward() 대신
accelerator.backward(loss)
```

`batch.to(device)`도 필요 없어집니다. 스크립트를 `accelerate config`로 환경을 설정한 뒤 `accelerate launch train.py`로 실행합니다.

## 정리

- 데이터 전처리는 `Dataset.map(batched=True)`로 하고, 패딩은 `DataCollatorWithPadding`에 맡겨 배치마다 동적으로 합니다.
- 빠르게 결과를 보려면 Trainer, 학습 과정을 세밀하게 바꾸려면 직접 짠 루프, 여러 장비로 확장하려면 Accelerate를 씁니다.
- 7주차 QA 실습도 같은 틀(전처리 → Trainer → 평가)이고, 전처리만 훨씬 복잡해집니다.

**참고**: [Hugging Face NLP Course 3장](https://huggingface.co/learn/nlp-course/chapter3/1)
