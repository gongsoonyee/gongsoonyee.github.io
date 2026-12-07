---
layout: post
title: "[대회·수상] Hugging Face KREW 해커톤 2023: AI 용어를 설명해 주는 AIBERT"
date: 2023-11-10 12:00:00 +0900
description: "Hugging Face KREW 해커톤 2023 Everyday AI에서 AI 키워드를 입력하면 정의를 돌려주는 웹 애플리케이션 AIBERT를 만든 기록."
categories: [ AI ]
tags: [ Hugging Face, 자연어 처리, 대회·행사, Python ]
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

## QA 미세 조정 설정

질의응답 모델은 추출형 QA 방식으로 학습했습니다. 지문과 질문을 넣으면 지문 안에서 답이 시작하는 토큰과 끝나는 토큰의 위치를 예측하는 구조입니다. Colab에서 SQuAD 2.0의 학습용 질문-지문 쌍 86,821개를 `BertTokenizerFast`로 토큰화하고, 문자 단위 답 위치를 토큰 위치로 바꾼 뒤 `bert-base-uncased` 기반 `BertForQuestionAnswering`을 배치 크기 16, AdamW(lr 5e-5)로 미세 조정했습니다. 한 에폭(5,427 스텝)에 2시간 14분 정도 걸렸습니다.
