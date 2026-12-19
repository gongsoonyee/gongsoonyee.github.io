---
layout: post
title: "[스터디] HF KREW NLP Course 4장 모델과 토크나이저 공유하기"
date: 2024-04-18 12:00:00 +0900
description: "가짜연구소 Hugging Face KREW NLP Course 스터디 4주차. Hugging Face Hub의 모델 저장소 구조, 사전학습 모델을 고르고 불러오는 방법, push_to_hub·huggingface_hub·git으로 모델을 올리는 세 가지 방법, 좋은 모델 카드에 들어갈 내용을 정리했습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 4월 18일

4주차는 코스 1부(1~4장)의 마지막 장으로, 지금까지 내려받기만 하던 **Hugging Face Hub**에 내 모델을 올리는 방법을 다룹니다. 분량은 짧지만, 지난주에 파인튜닝한 모델을 남과 공유하는 마지막 단계입니다.

## 1. Hugging Face Hub

[Hub](https://huggingface.co/)는 모델, 데이터셋, 데모(Spaces)를 올리고 찾는 플랫폼입니다.

- 모델 하나가 **git 저장소** 하나입니다. 버전 관리, 브랜치, 커밋 기록을 그대로 쓸 수 있습니다.
- 큰 가중치 파일은 **git-lfs**로 관리합니다.
- 모델 페이지에는 설명(모델 카드)과 브라우저에서 바로 돌려 볼 수 있는 **추론 위젯**이 붙습니다.
- Transformers 모델만이 아니라 다른 라이브러리의 모델도 올릴 수 있습니다.

## 2. 사전학습 모델 고르고 쓰기

Hub의 모델 목록은 태스크, 언어, 라이브러리로 거를 수 있습니다. 코스는 프랑스어 모델 `camembert-base`를 예로 듭니다.

```python
from transformers import pipeline

camembert_fill_mask = pipeline("fill-mask", model="camembert-base")
camembert_fill_mask("Le camembert est <mask> :)")
```

중요한 것은 **체크포인트가 그 태스크에 맞는지** 확인하는 일입니다. `camembert-base`는 마스크 언어 모델로 사전학습되어 있어 fill-mask에는 맞지만, 같은 체크포인트를 text-generation 파이프라인에 넣으면 의미 있는 결과가 나오지 않습니다. 모델 클래스로 직접 불러올 때는 `CamembertTokenizer`, `CamembertForMaskedLM`보다 `AutoTokenizer`, `AutoModelForMaskedLM`을 쓰면 다른 체크포인트로 바꾸기 쉽습니다.

## 3. 모델을 올리는 세 가지 방법

먼저 로그인합니다. 노트북에서는 `notebook_login()`, 터미널에서는 `huggingface-cli login`으로 액세스 토큰을 입력합니다.

### ① push_to_hub

가장 쉬운 방법입니다. Trainer로 학습했다면 `TrainingArguments`에 옵션만 켜면 됩니다.

```python
training_args = TrainingArguments(
    "bert-finetuned-mrpc", save_strategy="epoch", push_to_hub=True
)
# 학습이 끝나면
trainer.push_to_hub()
```

에폭마다 저장할 때 Hub에도 올라가고, 마지막에 `trainer.push_to_hub()`를 부르면 학습 설정과 평가 결과를 담은 모델 카드 초안까지 만들어 줍니다. 모델과 토크나이저 객체에도 각각 `push_to_hub()`가 있어서, 조직 계정으로 올리거나(`organization=`) 토큰을 지정할 수도 있습니다.

### ② huggingface_hub 라이브러리

```python
from huggingface_hub import create_repo, upload_file

create_repo("dummy-model")
upload_file(
    path_or_fileobj="<로컬 파일 경로>",
    path_in_repo="config.json",
    repo_id="<사용자>/dummy-model",
)
```

저장소를 만들고 지우거나, 파일 하나씩 올릴 때 씁니다. `Repository` 클래스를 쓰면 로컬 폴더를 git 저장소처럼 다루면서 `git_add`, `git_commit`, `git_push`를 파이썬에서 호출할 수도 있습니다.

### ③ git 직접 쓰기

```bash
git lfs install
git clone https://huggingface.co/<사용자>/dummy-model
# model.save_pretrained("dummy-model"), tokenizer.save_pretrained("dummy-model")
cd dummy-model
git lfs track "*.bin"   # 보통 큰 파일 패턴은 이미 .gitattributes에 있다
git add . && git commit -m "First model version" && git push
```

결국 Hub 저장소는 평범한 git 저장소라서, 이 블로그를 GitHub에 올리는 것과 같은 흐름으로 다룰 수 있습니다.

## 4. 모델 카드

모델 카드는 저장소의 `README.md`이고, 다른 사람이 모델을 **재현하고, 올바르게 쓰고, 한계를 알 수 있게** 하는 문서입니다. 코스가 권하는 항목은 다음과 같습니다.

| 항목             | 내용                                         |
| ---------------- | -------------------------------------------- |
| 모델 설명        | 구조, 버전, 만든 사람, 라이선스              |
| 사용 목적과 한계 | 어떤 용도로 만들었고, 어디에 쓰면 안 되는지  |
| 사용 방법        | 불러오고 추론하는 코드 예시                  |
| 학습 데이터      | 어떤 데이터셋으로 학습했는지                 |
| 학습 절차        | 전처리, 하이퍼파라미터 등 재현에 필요한 정보 |
| 평가 결과        | 지표와 평가 데이터                           |
| 변수와 지표      | 평가에 쓴 지표와 그 이유                     |

카드 맨 위의 YAML 메타데이터(`language`, `license`, `datasets`, `metrics`, `tags` 등)는 Hub에서 모델을 검색·필터링할 때 쓰입니다. 1주차에 본 편향 문제를 생각하면 "한계와 편향" 항목을 빼먹지 않는 것이 특히 중요합니다.

## 정리

- Hub의 모델은 git 저장소이고, 큰 파일은 git-lfs로 관리합니다.
- 모델을 올리는 방법은 `push_to_hub`(가장 간단), `huggingface_hub`(저장소·파일 단위 조작), git(완전한 제어) 세 가지입니다.
- 체크포인트를 고를 때는 태스크와 사전학습 방식이 맞는지 확인하고, 올릴 때는 모델 카드로 사용 목적과 한계를 남깁니다.

다음 주차부터는 2부로 넘어가 Datasets와 Tokenizers 라이브러리를 깊게 봅니다.

**참고**: [Hugging Face NLP Course 4장](https://huggingface.co/learn/nlp-course/chapter4/1)
