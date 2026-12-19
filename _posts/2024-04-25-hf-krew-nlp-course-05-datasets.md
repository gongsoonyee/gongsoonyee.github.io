---
layout: post
title: "[스터디] HF KREW NLP Course 5장 Datasets 라이브러리"
date: 2024-04-25 12:00:00 +0900
description: "가짜연구소 Hugging Face KREW NLP Course 스터디 5주차. 로컬·원격 파일 불러오기, filter·map·shuffle로 데이터 다듬기, Apache Arrow 메모리 매핑과 스트리밍으로 대용량 데이터 다루기, GitHub 이슈 데이터셋 만들기, FAISS 의미 검색을 정리했습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 4월 25일

5주차는 코스 2부의 시작인 **Datasets** 장입니다. 3장에서 `load_dataset("glue", "mrpc")` 한 줄로 끝냈던 데이터 준비를, Hub에 없는 데이터를 불러오고, 다듬고, 수십 GB짜리 데이터를 다루고, 직접 만들어 공유하는 데까지 넓힙니다.

## 1. Hub에 없는 데이터 불러오기

`load_dataset`은 파일 형식만 알려 주면 로컬 파일도, URL도 불러옵니다.

| 형식             | 로딩 스크립트 | 예                                                 |
| ---------------- | ------------- | -------------------------------------------------- |
| CSV/TSV          | `"csv"`       | `load_dataset("csv", data_files="my_file.csv")`    |
| JSON/JSON Lines  | `"json"`      | `load_dataset("json", data_files="my_file.jsonl")` |
| 텍스트           | `"text"`      | 한 줄이 한 예시                                    |
| Pickle DataFrame | `"pandas"`    |                                                    |

코스는 이탈리아어 QA 데이터셋 **SQuAD-it**를 예로 듭니다. `data_files`에 `{"train": ..., "test": ...}`처럼 split별 경로나 URL을 넘기면 압축(gzip 등)도 알아서 풀어 줍니다. `field="data"`로 JSON 안의 특정 필드만 읽을 수도 있습니다.

## 2. 데이터 다듬기

예제는 약물 리뷰 데이터셋(Drug Review Dataset, TSV)입니다.

```python
drug_dataset = load_dataset("csv", data_files=data_files, delimiter="\t")
drug_sample = drug_dataset["train"].shuffle(seed=42).select(range(1000))  # 일부만 먼저 보기

drug_dataset = drug_dataset.rename_column("Unnamed: 0", "patient_id")
drug_dataset = drug_dataset.filter(lambda x: x["condition"] is not None)
drug_dataset = drug_dataset.map(lambda x: {"condition": x["condition"].lower()})
drug_dataset = drug_dataset.map(lambda x: {"review_length": len(x["review"].split())})
drug_dataset = drug_dataset.filter(lambda x: x["review_length"] > 30)
```

- `shuffle().select()`로 일부를 뽑아 먼저 훑어보고, 이상한 값(빈 condition, 너무 짧은 리뷰, HTML 문자 코드)을 찾아 정리합니다. HTML 문자 코드는 `html.unescape`로 되돌립니다.
- `map(batched=True)`는 예시 묶음을 한 번에 처리해서 훨씬 빠르고, `num_proc`으로 여러 프로세스를 쓸 수 있습니다.
- `map`은 입력과 다른 개수의 행을 돌려줄 수도 있습니다. 긴 리뷰를 `return_overflowing_tokens=True`로 여러 청크로 자르면 행 수가 늘어나는데, 이때는 기존 컬럼을 지우거나(`remove_columns`) `overflow_to_sample_mapping`으로 원래 컬럼을 늘려 맞춰야 합니다. 7주차 QA 전처리의 슬라이딩 윈도우가 바로 이 기법입니다.
- `set_format("pandas")`로 잠시 pandas로 바꿔 분석하고 `reset_format()`으로 되돌릴 수 있습니다.
- validation split은 `train_test_split(train_size=0.8, seed=42)`로 만들고, `save_to_disk()`나 `to_csv()`, `to_json()`으로 저장합니다.

## 3. 대용량 데이터: Arrow와 스트리밍

코스는 PubMed 초록 약 1,500만 건이 든 **Pile PubMed Abstracts**(압축 상태로도 약 20GB)를 불러옵니다.

- **메모리 매핑**: Datasets는 데이터를 Apache Arrow 형식으로 디스크에 두고 메모리에 매핑합니다. 그래서 데이터셋 전체를 RAM에 올리지 않아도 되고, 데이터셋 크기에 비해 실제 메모리 사용량은 훨씬 작게 유지됩니다. 코스의 예시에서는 전체 데이터를 한 번 훑는 데 1분 남짓, 초당 약 0.3GB 속도가 나왔습니다.
- **스트리밍**: 아예 내려받지 않고 쓰려면 `streaming=True`를 줍니다. 결과는 `IterableDataset`이라 `next(iter(...))`로 하나씩 꺼내고, `map`, `shuffle(buffer_size=...)`, `take`, `skip`을 지원합니다. 여러 스트리밍 데이터셋을 `interleave_datasets`로 섞을 수도 있습니다.

## 4. 데이터셋 직접 만들기

GitHub REST API로 Datasets 저장소의 이슈를 모아 데이터셋을 만드는 예제입니다.

1. `requests`로 이슈 목록을 페이지 단위로 받아 JSON Lines로 저장합니다. 인증 토큰 없이 요청하면 시간당 요청 수 제한에 금방 걸리므로 개인 액세스 토큰을 씁니다.
2. GitHub API는 Pull Request도 이슈로 돌려주므로 `pull_request` 필드로 구분하는 컬럼을 만듭니다.
3. 이슈마다 댓글 API를 한 번 더 불러 `comments` 컬럼을 채웁니다.
4. `push_to_hub()`로 Hub에 올리고, 데이터셋 카드(README)에 출처와 용도를 적습니다.

## 5. FAISS로 의미 검색

만든 이슈 데이터셋으로 질문과 비슷한 이슈를 찾는 **의미 검색**을 해 봅니다.

```python
from transformers import AutoTokenizer, AutoModel

model_ckpt = "sentence-transformers/multi-qa-mpnet-base-dot-v1"
tokenizer = AutoTokenizer.from_pretrained(model_ckpt)
model = AutoModel.from_pretrained(model_ckpt)

def get_embeddings(text_list):
    encoded = tokenizer(text_list, padding=True, truncation=True, return_tensors="pt")
    return model(**encoded).last_hidden_state[:, 0]     # CLS 풀링

embeddings_dataset = comments_dataset.map(
    lambda x: {"embeddings": get_embeddings(x["text"]).detach().numpy()[0]}
)
embeddings_dataset.add_faiss_index(column="embeddings")
scores, samples = embeddings_dataset.get_nearest_examples("embeddings", q_emb, k=5)
```

- 이슈 제목, 본문, 댓글을 이어 붙여 하나의 텍스트로 만들고, 댓글이 여러 개인 행은 `explode`로 펼칩니다.
- 비대칭 검색(짧은 질문 → 긴 문서)에 맞게 학습된 `multi-qa-mpnet-base-dot-v1`으로 임베딩합니다.
- FAISS(Facebook AI Similarity Search) 인덱스를 붙이면 질문 임베딩과 가장 가까운 이슈를 바로 찾습니다.

7주차 발표에서 다룬 Open QA의 **Retriever** 단계가 바로 이 구조입니다.

## 정리

- `load_dataset`은 Hub뿐 아니라 로컬·원격의 CSV, JSON, 텍스트 파일도 같은 방식으로 불러옵니다.
- `filter`, `map(batched=True)`, `shuffle().select()`로 데이터를 다듬고, `map`은 행 수를 바꿀 수도 있습니다.
- Arrow 메모리 매핑과 스트리밍 덕분에 RAM보다 큰 데이터도 다룰 수 있고, FAISS 인덱스로 의미 검색까지 할 수 있습니다.

**참고**: [Hugging Face NLP Course 5장](https://huggingface.co/learn/nlp-course/chapter5/1)
