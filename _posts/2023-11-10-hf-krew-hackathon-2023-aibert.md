---
layout: post
title: "[대회·수상] Hugging Face KREW 해커톤 2023: AI 용어를 설명해 주는 AIBERT"
date: 2023-11-10 12:00:00 +0900
description: "Hugging Face KREW 해커톤 2023 Everyday AI에서 AI 키워드를 입력하면 정의를 돌려주는 웹 애플리케이션 AIBERT를 만든 과정과 용어 데이터 수집, SQuAD 2.0 QA 미세 조정 설정을 정리했습니다."
categories: [ AI ]
tags: [ Hugging Face, 자연어 처리, 대회·행사, Python ]
image: assets/images/2023-11-10-hf-krew-hackathon-2023-aibert/certificate.jpg
---

2023년 11월 10일 · @gongsoonyee

**Hugging Face KREW 해커톤 2023 : Everyday AI**에 참가해 웹 애플리케이션 **AIBERT** 프로젝트를 완성했습니다. AI 관련 키워드를 입력하면 그 정의를 돌려주는 서비스입니다.

| 항목 | 내용 |
|---|---|
| 행사 | Hugging Face KREW 해커톤 2023 : Everyday AI |
| 결과물 | 웹 애플리케이션 AIBERT |
| 기간 | 2023년 10월 20일 ~ 11월 10일 |
| 모델 | [CountingMstar/ai-tutor-bert-model ↗](https://huggingface.co/CountingMstar/ai-tutor-bert-model) |

## 한 일

- 데이터 수집과 전처리
- `BertForQuestionAnswering` 모델 미세 조정(fine-tuning)
- Gradio와 PyTorch로 키워드를 입력하면 정의를 반환하는 웹 앱 구현

## 용어 데이터 수집

정의를 찾아 줄 지문이 있어야 해서, 먼저 AI·머신러닝 용어집 페이지를 긁어 왔습니다. [Activeloop의 ML 용어집](https://www.activeloop.ai/resources/glossary/)(Top 1000 ML terms)을 시작 주소로 두고, `requests`로 페이지를 받아 `BeautifulSoup`의 `get_text()`로 본문 텍스트만 뽑아 파일로 저장했습니다. 링크를 따라 한 단계 더 들어가는 `follow_links(url, depth=2)` 함수도 만들었습니다. 한 페이지에서 나온 텍스트만 10만 자가 넘었는데, 메뉴·사례 소개 같은 내비게이션 문구가 많이 섞여 있어서 용어와 정의 부분만 골라내는 전처리가 필요했습니다.

## QA 미세 조정 설정

질의응답 모델은 추출형 QA 방식으로 학습했습니다. 지문과 질문을 넣으면 지문 안에서 답이 시작하는 토큰과 끝나는 토큰의 위치를 예측하는 구조입니다. Colab에서 SQuAD 2.0의 학습용 질문-지문 쌍 86,821개를 `BertTokenizerFast`로 토큰화하고, 문자 단위 답 위치를 토큰 위치로 바꾼 뒤 `bert-base-uncased` 기반 `BertForQuestionAnswering`을 배치 크기 16, AdamW(lr 5e-5)로 미세 조정했습니다. 한 에폭(5,427 스텝)에 2시간 14분 정도 걸렸습니다.

| 에폭 | 진행 | 마지막 배치 loss |
|---|---|---|
| 1 | 5,427 / 5,427 스텝 (2:14:06) | 1.06 |
| 2 | 3,602 / 5,427 스텝에서 중단 (1:29:06) | 0.957 |

두 번째 에폭은 3,602 스텝에서 학습을 멈췄습니다. 검증은 검증 세트에서 예측한 시작·끝 위치가 정답 위치와 맞는 비율로 보고, SQuAD 공식 평가 스크립트 방식대로 관사·문장부호를 정규화한 뒤 Exact Match와 F1을 계산하는 함수도 준비했습니다. 학습한 모델은 `.pth`로 Google Drive에 저장해 두고, 웹 앱 쪽 노트북에서 `torch.load`로 불러와 추론에 썼습니다.

## 수료증

해커톤을 마치고 가짜연구소(Pseudo Lab)에서 11월 11일자로 수료증을 받았습니다.

![가짜연구소 × Hugging Face KREW Hackathon 2023: Everyday AI 수료증, 2023.10.20-2023.11.10]({{ '/assets/images/2023-11-10-hf-krew-hackathon-2023-aibert/certificate.jpg' | relative_url }})
