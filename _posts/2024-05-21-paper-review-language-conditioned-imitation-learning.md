---
image: assets/images/2024-05-21-paper-review-language-conditioned-imitation-learning/model-architecture.png
layout: post
title: "[논문리뷰] Language-Conditioned Imitation Learning for Robot Manipulation Tasks"
date: 2024-05-21 12:00:00 +0900
description: "자연어 명령을 이해해 로봇 조작 작업을 수행하도록 모방학습한 NeurIPS 2020 논문을 정리했습니다. 언어 인코더로 쓰인 GloVe의 배경(LSA, Word2Vec)과 언어·비전·상태 임베딩을 정책으로 잇는 구조를 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 자연어 처리, 대학원 ]
math: true
---

2024년 5월 21일 · @gongsoonyee

논문 리뷰 세미나에서 발표한 **Language-Conditioned Imitation Learning for Robot Manipulation Tasks**(NeurIPS 2020)를 정리했습니다.

언어 모델(GloVe) 임베딩, 상태 임베딩, 정책 네트워크를 결합하고 인간 시범으로 모방학습해서, 로봇이 자연어 명령에 따라 조작 작업을 수행하고 처음 보는 작업·명령에도 일반화하도록 만든 연구입니다.

## 1. 문제 의식

목표는 로봇이 **자연어 명령을 이해하고 조작 작업을 실행**하도록 학습하는 것입니다. 여기에는 두 가지 어려움이 있습니다.

- 언어 이해와 물리적 작업 실행을 하나로 통합해야 합니다.
- 처음 보는 명령과 작업으로 일반화해야 합니다.

관련 연구들은 각각 한계가 있었습니다.

| 분야 | 한계 |
|---|---|
| Language & Robotics | NLP와 로봇을 결합했지만 새 작업으로의 일반화가 제한적 |
| Imitation Learning | 시범을 보고 배우는 데는 효과적이지만 다양한 언어 입력을 다루는 유연성이 부족 |
| Language-Conditioned Policies | 언어 이해와 정책 학습을 결합했지만 환경·지시가 바뀔 때 강건하지 못함 |

## 2. 배경: 단어 임베딩

이 모델은 언어 인코더로 GloVe를 씁니다. GloVe가 어떤 문제를 풀었는지 이해하려고 그 이전 방법부터 정리했습니다.

### LSA (통계 기반)

DTM(문서-단어 행렬)이나 TF-IDF 행렬에 Truncated SVD를 적용해 차원을 줄이고 잠재 의미를 뽑아냅니다.

$$\mathrm{TF\text{-}IDF} = \mathrm{TF}\times\mathrm{IDF},\quad \mathrm{IDF}(t) = \log\frac{n}{1+\mathrm{df}(t)}$$

문서 수 $$n$$이 커질 때 값이 폭증하지 않도록 log를 씌웁니다. 전체 통계는 잘 반영하지만 단어 유추 같은 과제에는 약합니다.

### Word2Vec (예측 기반)

예측 오차를 손실로 줄여 가며 학습하고, 비슷한 단어가 가까운 벡터가 되도록 매핑합니다.

- **CBOW**: 주변 단어(문맥)로 중심 단어를 예측
- **Skip-gram**: 중심 단어로 주변 단어를 예측

윈도우 안의 로컬 문맥은 잘 반영하지만 코퍼스 전체의 통계는 쓰지 못합니다.

### GloVe (2014)

카운트 기반 LSA와 예측 기반 Word2Vec의 단점을 서로 보완한 방법입니다. 윈도우 기반 동시 등장 행렬(co-occurrence matrix) $$X$$를 만들고, **두 단어 벡터의 내적이 동시 등장 확률의 로그값**이 되도록 학습합니다.

$$J=\sum_{i,j} f(X_{ij})\,\left(w_i^\top \tilde w_j + b_i + \tilde b_j - \log X_{ij}\right)^2$$

## 3. 제안 구조

- **Language Encoder (GloVe)**: 자연어 명령을 50차원 단어 임베딩으로 바꿉니다.
- **Vision**: Faster R-CNN으로 장면에서 객체 후보를 만듭니다.
- 텍스트 임베딩을 각 후보와 이어 붙여(concat) 후보별로 명령이 가리키는 대상일 가능성 $$a$$를 구하고, 이를 다시 임베딩과 합쳐 FC layer로 **task embedding** $$e$$를 만듭니다.
- **State Encoder**: 로봇의 현재 상태 $$r$$을 임베딩합니다.
- **Policy Network (policy translation module)**: task embedding $$e$$와 현재 상태 $$r$$을 받아 로봇의 행동을 출력합니다.
- **Imitation Learning**: 인간 시범 데이터로 학습해, 언어와 그에 맞는 행동을 함께 익힙니다.

![제안 모델 구조: Semantic Model과 Control Model(Policy Translation) (출처: Stepputtis et al., 2020, 원 논문)]({{ '/assets/images/2024-05-21-paper-review-language-conditioned-imitation-learning/model-architecture.png' | relative_url }})

## 4. 실험

- 시뮬레이션 환경과 실제 로봇 양쪽에서 평가했습니다.
- 평가 지표는 작업 성공률, 처음 보는 명령을 따르는 정확도, 작업 간 일반화 능력입니다.
- 논문은 제안 모델이 새로운 작업과 명령으로 잘 일반화하고, 복잡한 지시를 이해·실행하는 능력이 크게 좋아졌다고 보고합니다.
- 코드, 데이터셋, 사전학습 모델이 공개되어 있습니다: [ir-lab/LanguagePolicies](https://github.com/ir-lab/LanguagePolicies)

## 정리

- 언어(GloVe) + 비전(Faster R-CNN) + 로봇 상태를 하나의 task embedding과 정책으로 잇는 구조입니다.
- 발표에서는 언어 인코더로 쓰인 GloVe의 배경(LSA → Word2Vec → GloVe)에 시간을 많이 썼습니다. 정책 쪽, 특히 control 모듈(policy translation)은 더 깊이 읽어 볼 부분으로 남겨 두었습니다.

**키워드**: Language-Conditioned Policy, Imitation Learning, Robot Manipulation, GloVe, Word2Vec, LSA, TF-IDF, Faster R-CNN, Task Embedding, NeurIPS 2020
