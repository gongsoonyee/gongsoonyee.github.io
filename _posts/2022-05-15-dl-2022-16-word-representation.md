---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 16차_Word Representation"
date: 2022-05-15 12:00:00 +0900
description: "딥러닝 16차. one-hot 표현의 한계와 특징 기반 word embedding, 임베딩이 담는 유추 관계와 t-SNE 시각화, Word2Vec(skip-gram, hierarchical softmax, negative sampling)과 GloVe의 학습 방법, 감성 분류 응용과 padding·masking·임베딩 fine-tuning 같은 실무 이슈를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 딥러닝 ]
math: true
---

2022년 5월 15일 · @gongsoonyee

15차에서 잠깐 나온 **word embedding**을 자세히 봅니다. 단어를 왜 밀집 벡터로 나타내는지, 그 벡터를 어떻게 학습하는지(Word2Vec, GloVe), 실제로 쓸 때 무엇을 신경 써야 하는지 정리합니다.

## 1. One-hot의 한계

어휘가 $$V=\{a, aaron, \dots, zulu, \text{UNK}\}$$일 때 one-hot은 단어마다 인덱스 하나만 1인 벡터입니다(예: Man 5391, Woman 9853, King 4914, Queen 7157, Apple 456, Orange 6257).

문제는 모든 단어 벡터가 서로 직교해서 **유사성을 전혀 담지 못한다**는 점입니다. "orange juice"를 배워도 "apple juice"로 일반화하지 못합니다.

## 2. 특징 기반 표현

단어를 성별(Gender), 왕족 여부(Royal), 나이(Age), 음식 여부(Food), 크기, 가격 같은 **특징 차원**으로 나타낸다고 생각해 봅니다. Man은 Gender가 −1, Woman은 1인 식입니다. 그러면 Apple과 Orange는 Food 차원에서 비슷한 값을 가져 벡터가 가까워집니다.

NER에서 "Sally Johnson is an orange farmer"를 배웠다면 "Robert Lin is an apple farmer"는 물론, 학습 데이터에 거의 없는 "a durian cultivator"까지 일반화할 수 있습니다. 실제 임베딩의 차원은 사람이 이름 붙인 특징이 아니라 학습으로 정해지지만, 직관은 같습니다.

## 3. 유추 관계

임베딩은 유추(analogy) 관계를 담습니다.

$$w_{man}-w_{woman}\approx[-2,0,0,0]^\top\approx w_{king}-w_{queen}$$

"man : woman = king : ?"에 queen을 답할 수 있다는 뜻입니다. 고차원 임베딩은 t-SNE로 2차원에 시각화해 볼 수 있지만, 이런 관계가 항상 깔끔하게 성립하지는 않습니다.

임베딩은 사람이 붙인 레이블 없이 **대량의 텍스트에서 자기지도 방식으로** 학습합니다.

## 4. Word2Vec

Word2Vec(Mikolov 외, 2013)은 문맥으로 단어를 예측하면서 임베딩을 배웁니다. 주변 단어로 가운데 단어를 맞히는 **CBOW**와, 한 단어로 주변 단어를 맞히는 **Skip-gram** 두 가지가 있습니다.

Skip-gram은 "I want a glass of orange juice to go along with my cereal"에서 context "orange"를 보고 target "juice", "of", "glass", "my" 등을 예측합니다. 어휘 10,000개, 임베딩 300차원이면 $$W\in\mathbb{R}^{300\times10000}$$이고

$$p(t\mid c)=\frac{e^{\theta_t^\top w_c}}{\sum_{j=1}^{10000}e^{\theta_j^\top w_c}},\qquad L(y,\hat y)=-\sum_i y_i\log\hat y_i$$

문제는 분모의 합이 어휘 전체를 돌아서 **너무 느리다**는 것입니다. 두 가지 해결책이 있습니다.

### Hierarchical softmax

단어들을 이진 트리의 잎에 두고, 루트에서 target 단어까지 왼쪽/오른쪽을 고르는 이진 분류를 곱합니다.

$$p(t\mid c)=\prod_{d=1}^{D}\sigma(s\cdot\theta_{d,t}^\top w_c),\qquad s=1\ (\text{왼쪽}),\ -1\ (\text{오른쪽})$$

D는 트리 깊이라, 계산량이 어휘 크기의 로그에 비례합니다.

### Negative sampling

어휘 전체에 대한 N-way 분류를 **여러 개의 이진 분류**로 바꿉니다. (orange, juice)처럼 실제로 함께 나온 쌍은 1, (orange, king), (orange, book)처럼 무작위로 뽑은 쌍은 0으로 두고 구별하도록 학습합니다.

$$p(j\mid c)=\sigma(\theta_j^\top w_c),\qquad L=-\log p(t\mid c)-\sum_{j\in S_{neg}}\log\big(1-p(j\mid c)\big)$$

- 부정 샘플 수는 데이터가 작으면 5~20개, 크면 2~5개를 씁니다.
- 부정 샘플은 $$p(i)\propto f(w_i)^\alpha$$로 뽑습니다(f는 빈도). α = 0이면 균등, α = 1이면 빈도 비례이고, 경험적으로 **α = 3/4**를 씁니다.

## 5. GloVe

GloVe(Pennington 외, 2014)는 단어 i의 문맥에 j가 나온 횟수 $$X_{ij}$$를 직접 맞추도록 학습합니다.

$$\min\sum_i\sum_j f(X_{ij})\big(\theta_i^\top w_j+b_i+b_j-\log X_{ij}\big)^2$$

$$X_{ij}=0$$이면 $$f=0$$으로 두어 로그 계산 문제를 피합니다. θ와 w의 역할이 대칭이라 최종 임베딩은 $$w^{final}=\frac{\theta+w}{2}$$로 둘을 평균합니다.

## 6. 응용: 감성 분류

문장의 단어 인덱스 → 임베딩 → RNN → softmax로 감성을 분류합니다. 임베딩 덕분에 학습 데이터에 "excellent"만 있어도, 의미가 비슷한 "great"가 나온 문장까지 일반화할 수 있습니다.

## 7. 실무 이슈

- **가변 길이 시퀀스**: 짧은 문장 뒤에 `<pad>`(0)를 붙여 길이를 맞춥니다. many-to-many 구조에서는 **masking**으로 pad 위치의 손실을 빼야 합니다.
- **사전학습 임베딩**: 그대로 고정(freezing)할지, 내 데이터에 맞게 함께 학습(fine-tuning)할지 정해야 합니다.
