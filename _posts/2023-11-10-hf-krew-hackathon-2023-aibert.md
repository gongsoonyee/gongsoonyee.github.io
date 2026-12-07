---
layout: post
title: "[대회·수상] Hugging Face KREW 해커톤 2023: AI 용어를 설명해 주는 AIBERT"
date: 2023-11-10 12:00:00 +0900
description: "Hugging Face KREW 해커톤 2023 Everyday AI에서 AI 키워드를 입력하면 정의를 돌려주는 웹 애플리케이션 AIBERT를 만든 기록."
categories: [ AI ]
tags: [ Hugging Face, 자연어 처리, 대회·행사, Python ]
---

2023년 11월 10일 · @gongsoonyee

**Hugging Face KREW 해커톤 2023 : Everyday AI**에 참가해 웹 애플리케이션 **AIBERT** 프로젝트를 완성했습니다. AI 관련 키워드를 입력하면 그 정의를 돌려주는 서비스다.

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
