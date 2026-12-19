---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 15차 Sequence Modeling"
date: 2022-05-08 12:00:00 +0900
description: "딥러닝 15차. 순차 데이터와 그 응용, 시퀀스 표기법과 one-hot·word embedding 단어 표현, 일반 신경망 대신 RNN을 쓰는 이유와 RNN의 순전파·손실, 입출력 길이에 따른 RNN 구조, RNN 언어모델과 샘플링, vanishing gradient와 이를 해결하는 LSTM·GRU, 양방향·심층 RNN을 정리했습니다."
categories: [Study]
tags: [대학교, 딥러닝]
math: true
---

2022년 5월 8일

15차부터는 이미지에서 **순차 데이터**로 넘어갑니다. 길이가 제각각이고 순서가 중요한 데이터를 다루는 **RNN**과, RNN의 약점을 보완한 **LSTM**, **GRU**를 봅니다.

## 1. 순차 데이터

시계열, 오디오, 텍스트처럼 순서가 있는 데이터입니다. 음성 인식, 음악 생성, 감성 분류, DNA 분석, 기계 번역, 영상 행동 인식, 개체명 인식(NER) 등에 쓰입니다.

### 표기법

NER 예제 "Harry Potter and Hermione Granger invented a new spell"에서

- 단어 하나하나가 $$x^{\langle 1\rangle},\dots,x^{\langle 9\rangle}$$이고, 길이는 $$T_X=9$$입니다.
- 라벨은 단어마다 이름인지(B/I/O 태그 또는 참/거짓)이고, $$T_Y=9$$입니다.
- i번째 샘플의 t번째 단어는 $$x^{(i)\langle t\rangle}$$, 그 샘플의 길이는 $$T_X^{(i)}$$로 씁니다.

### 단어 표현

- **One-hot**: 어휘 사전에서 단어의 인덱스 자리만 1인 벡터입니다(예: And = 367, Harry = 4075).
- **Word embedding**: 단어를 밀집 벡터로 나타냅니다. 임베딩 행렬 $$W=[w_1\cdots w_{\vert V\vert}]\in\mathbb{R}^{d\times\vert V\vert}$$의 열 하나가 단어 하나입니다. 자세한 내용은 16차에서 다룹니다.

## 2. 왜 일반 신경망이 아닌가

- 샘플마다 입력과 출력의 **길이가 다릅니다.**
- 문장의 한 위치에서 배운 특징을 **다른 위치와 공유하지 못합니다.**
- 출력이 현재 입력뿐 아니라 **이전 입력과 출력에 의존**합니다.

## 3. RNN

이전 시점의 은닉 상태를 다음 시점으로 넘기면서, 같은 가중치를 모든 시점에 반복해서 씁니다.

$$a^{\langle 0\rangle}=0,\qquad a^{\langle t\rangle}=g_h\big(W_{aa}a^{\langle t-1\rangle}+W_{ax}x^{\langle t\rangle}+b_a\big)$$

$$\hat y^{\langle t\rangle}=g_o\big(W_{ya}a^{\langle t\rangle}+b_y\big)$$

$$g_h$$는 tanh나 ReLU, $$g_o$$는 sigmoid나 softmax입니다. 두 가중치를 이어 붙여 $$a^{\langle t\rangle}=g_h(W_a[a^{\langle t-1\rangle};x^{\langle t\rangle}]+b_a)$$, $$W_a=[W_{aa}\ W_{ax}]\in\mathbb{R}^{h\times(h+d)}$$로 간단히 쓰기도 합니다.

손실은 시점별 손실의 합입니다.

$$L=\sum_{t=1}^{T_Y}L^{\langle t\rangle},\qquad L^{\langle t\rangle}=-y^{\langle t\rangle}\log\hat y^{\langle t\rangle}-(1-y^{\langle t\rangle})\log(1-\hat y^{\langle t\rangle})$$

시간을 거슬러 올라가며 역전파하므로 **BPTT**(backpropagation through time)라고 합니다.

## 4. RNN 구조의 종류

| 구조                                         | 예          |
| -------------------------------------------- | ----------- |
| Many-to-many ($$T_X=T_Y$$)                   | 개체명 인식 |
| Many-to-one                                  | 감성 분석   |
| One-to-many                                  | 음악 생성   |
| Many-to-many, 인코더-디코더 ($$T_X\ne T_Y$$) | 기계 번역   |

## 5. 언어 모델

문장이 얼마나 그럴듯한지 확률을 매기는 모델입니다. 음성 인식에서 "pear salad"와 "pair salad"는 소리가 같지만, 언어 모델이 "pear salad"에 더 높은 확률을 주면 올바른 쪽을 고를 수 있습니다. 필기 인식, 맞춤법 교정, 번역에도 쓰입니다.

RNN 언어 모델은 큰 코퍼스로 학습합니다. 문장 끝에는 `<EOS>`, 사전에 없는 단어에는 `<UNK>` 토큰을 씁니다.

- 첫 입력 $$x^{\langle 1\rangle}=0$$, 이후에는 이전 정답 단어를 입력으로 넣습니다($$x^{\langle t\rangle}=y^{\langle t-1\rangle}$$).
- 각 시점의 softmax가 "이전 단어들이 주어졌을 때 다음 단어"의 확률을 예측합니다.

$$L^{\langle t\rangle}=-\sum_i y_i^{\langle t\rangle}\log\hat y_i^{\langle t\rangle}$$

단어 대신 문자 단위로 만들 수도 있고, 학습한 모델에서 출력을 다음 입력으로 넣어 가며 **새 문장을 샘플링**할 수도 있습니다.

## 6. Vanishing gradient

시퀀스가 길면 먼 과거의 입력에 대한 편미분이 0에 가까워져서, 출력이 오래전 입력과 사실상 무관해집니다. 문장 앞부분의 주어에 따라 뒷부분 동사의 형태가 정해지는 것 같은 **장기 의존성**을 배우지 못합니다.

## 7. LSTM

이전 입력이 현재 출력까지 직접 이어지는 경로를 만들어 줍니다. 상태를 두 개로 나눕니다.

- $$c_t$$: 장기 상태(cell state)
- $$h_t$$: 단기 상태

**게이트**는 0~1을 출력하는 시그모이드 신경망이고, 원소별 곱으로 정보를 얼마나 통과시킬지 정합니다.

$$f_t=\sigma(W_f[x_t;h_{t-1}]+b_f)\qquad\text{(forget gate)}$$

$$i_t=\sigma(W_i[x_t;h_{t-1}]+b_i),\quad g_t=\tanh(W_g[x_t;h_{t-1}]+b_g)\qquad\text{(input gate)}$$

$$o_t=\sigma(W_o[x_t;h_{t-1}]+b_o)\qquad\text{(output gate)}$$

$$c_t=f_t\circ c_{t-1}+i_t\circ g_t,\qquad y_t=h_t=o_t\circ\tanh(c_t)$$

cell state는 forget gate로 일부를 지우고 input gate로 새 정보를 더하는 **덧셈**으로 갱신되기 때문에, 기울기가 먼 과거까지 잘 전달됩니다.

## 8. GRU, 양방향 RNN, 심층 RNN

- **GRU**: LSTM을 간소화한 버전입니다.
- **양방향(Bidirectional) RNN**: 앞에서 뒤로, 뒤에서 앞으로 두 방향을 모두 봅니다. 문장 뒷부분을 봐야 앞 단어의 의미가 정해지는 경우에 유리합니다.
- **심층(Deep/Stacked) RNN**: RNN 층을 여러 겹 쌓습니다. l번째 층의 t시점 상태는 $$a^{[l]\langle t\rangle}$$로 씁니다.
