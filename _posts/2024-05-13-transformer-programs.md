---
title: "Transformer Programs & Adaptive Transformer Programs 개념 정리"
date: 2024-05-13
categories: [AI/ML]
tags: [Transformer, TransformerPrograms, RASP, 해석가능성, 논문리뷰]
---

신경망(특히 Transformer)은 성능이 뛰어나지만 내부가 블랙박스라는 한계가 있습니다. 2024년 5월에 흥미롭게 살펴본 **Transformer Programs**와 그 확장 연구인 **Adaptive Transformer Programs**의 핵심 아이디어를 정리합니다.

## 1. 배경: RASP와 기계적 해석 가능성
- **RASP (Restricted Access Sequence Processing Language):** Transformer의 연산(Attention과 MLP)으로 표현 가능한 알고리즘을 사람이 읽을 수 있는 프로그램 언어로 추상화한 모델입니다.
- 기존에는 학습된 Transformer를 사후적으로 분석해 해석하려 했다면, **Transformer Programs(Friedman et al., 2023)**는 반대로 **"처음부터 사람이 읽을 수 있는 이산적(discrete) 프로그램으로 변환 가능한 Transformer를 학습하자"**는 접근을 취합니다.

## 2. Transformer Programs의 핵심 아이디어
- 표준 Transformer의 연속적인(continuous) Attention과 MLP 대신, **이산적인 변수와 규칙**에 대응하도록 제약을 둔 구조를 사용합니다.
- 학습 시에는 미분 가능한 완화(Gumbel-Softmax 등)를 통해 경사 하강법으로 학습하고, 학습이 끝난 뒤에는 각 Attention Head와 MLP를 **명시적인 Python 코드(RASP 형태)**로 그대로 번역해 낼 수 있습니다.
- 결과적으로 모델이 정렬, 카운팅, Dyck 언어 인식 같은 알고리즘 태스크를 어떤 논리로 푸는지 코드 수준에서 직접 검증할 수 있습니다.

## 3. Adaptive Transformer Programs에서의 확장
기본 Transformer Programs는 이산적 제약 때문에 표현력이나 학습 안정성이 떨어지는 문제가 있었습니다.
- **Adaptive Transformer Programs**는 고정된 제약이나 구조 대신, 태스크 복잡도에 맞게 더 유연하게 프로그램 구조를 학습·적응할 수 있도록 확장해 해석 가능성과 성능 사이의 간극을 줄이려는 방향을 탐구합니다.

## 느낀 점
LLM이 점점 에이전트와 코딩 영역으로 확장되면서, 모델 내부를 블랙박스로 두지 않고 **검증 가능한 심볼릭/프로그램 표현과 연결하려는 연구(Mechanistic Interpretability)**가 앞으로 신뢰성 확보 측면에서 더욱 중요해질 것 같습니다.
