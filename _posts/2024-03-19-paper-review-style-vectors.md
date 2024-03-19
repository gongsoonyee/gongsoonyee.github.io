---
layout: post
title: "[논문리뷰] Style Vectors for Steering Generative Large Language Models"
date: 2024-03-19 12:00:00 +0900
description: "LLM의 hidden layer activation에 스타일 벡터를 더해 감성, 감정, 문체를 조절하는 방법을 학습 기반과 activation 기반으로 나눠 비교한 Style Vectors 논문을 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
image: assets/images/2024-03-19-paper-review-style-vectors/style-vector-steering.png
math: true
---

2024년 3월 19일 · @gongsoonyee

이 논문은 텍스트를 생성하는 동안 LLM의 hidden layer activation에 **style vector**를 더해, 출력을 긍정/부정 같은 감성, 기쁨/분노 같은 감정, 현대 영어/셰익스피어풍 같은 문체로 유도하는 방법을 다룹니다. 스타일 벡터를 구하는 두 가지 방법, 즉 steering vector를 학습해서 만드는 **training-based style vector**와 특정 스타일의 입력 문장을 넣었을 때 기록한 activation을 평균해서 만드는 **activation-based style vector**를 비교합니다. 결론은 별도 학습이 필요 없는 activation 기반 방식이 성능과 비용 모두에서 낫다는 것입니다.

## 1. 문제 의식

LLM 기반 어시스턴트가 대화형 검색, 사람과 AI의 공동 창작, 목표 지향 대화 같은 복잡한 상황에 쓰이면서, 저자들은 단순히 어휘 수준에서 텍스트를 생성하는 것만으로는 부족하다고 봅니다. 사용자에게 감정적으로도 맞춰 줄 수 있어야 하므로, LLM 출력의 스타일을 더 잘 제어할 수단이 필요하다는 것입니다.

기존 방법들은 각각 한계가 있습니다.

| 접근 | 한계 (논문의 지적) |
|---|---|
| Stylized response generation | 모델 전체를 학습·fine-tuning해야 해서 최신 LLM에는 비용상 적용하기 어려움 |
| Text Style Transfer (TST) | 주어진 텍스트의 스타일을 *바꾸는* 과제로, 원하는 스타일로 응답을 *생성하는* 것과는 다름 |
| Prompt engineering | 과제마다 프롬프트를 손으로 짜야 하고, "negative"와 "extremely negative"처럼 강도 조절이 모호하고 단계적임 |

그래서 저자들은 모델 가중치는 그대로 두고 forward pass 중에 layer activation을 수정하는 **activation engineering** 계열에 주목합니다. 이 논문은 Subramani et al.(2022)의 steering vector와 Turner et al.(2023)의 Activation Addition을 출발점으로 삼아 이를 확장합니다.

## 2. 배경: 두 선행 연구

**Subramani et al.(2022)의 steering vector**는 빈 입력(`<bos>` 토큰)에서 시작해, 특정 층의 activation에 벡터 $$z_{steer} \in \mathbb{R}^d$$를 더했을 때 모델이 목표 문장 $$x$$를 생성하도록 그 벡터를 최적화합니다.

$$\hat{z}_{steer} = \arg\max_{z_{steer}} \sum_{t=1}^{T} \log p(x_t \mid x_{<t}, z_{steer})$$

스타일을 바꿀 때는 $$\hat{z}_{target} = z_{source} + \lambda z_\Delta$$처럼 target 도메인과 source 도메인의 평균 steering vector 차이 $$z_\Delta$$를 더합니다. 하지만 문장마다 벡터를 따로 학습해야 해서 비용이 크고, source 스타일을 알아야 하며, 클래스가 $$n$$개면 $$n \times (n-1)$$개의 대비 벡터가 필요하다는 문제가 있습니다.

**Turner et al.(2023)**은 "love"와 "hate"처럼 의미가 반대인 프롬프트의 activation 차이를 다른 입력의 activation에 더해 출력을 유도했습니다. 다만 이 효과는 프롬프트 *쌍*을 대비하는 경우에만 보여졌습니다.

## 3. 방법: Style Vector

### 공통 아이디어

목표 스타일 $$s \in S$$에 대해 층 $$i$$의 style vector $$v_s^{(i)}$$를 구하고, 생성 중 입력 $$x$$의 activation에 더합니다.

$$\hat{a}^{(i)}(x) = a^{(i)}(x) + \lambda v_s^{(i)}$$

$$\lambda$$는 style vector가 출력에 미치는 영향의 크기를 정하는 가중치입니다. 저자들은 이 값을 연속적으로 조절할 수 있다는 점이 프롬프트 엔지니어링보다 더 세밀한 제어를 가능하게 한다고 강조합니다. 스타일 범주로는 감성(positive/negative)이나 감정(joy, anger 등)을 예로 듭니다.

![생성 중 선택한 층(예: 18~20층)의 activation에 style vector를 더해 출력을 유도하는 과정 (출처: Konen et al., 2024, Fig. 1)]({{ '/assets/images/2024-03-19-paper-review-style-vectors/style-vector-steering.png' | relative_url }})

### ① Training-based Style Vector

Subramani et al.의 방식대로 샘플 $$x$$마다 steering vector $$z_x$$를 학습합니다.

- 고정된 모델에 빈 입력 토큰과 무작위로 초기화한 steering vector를 넣고, 출력과 목표 문장의 cross-entropy loss를 역전파해 벡터만 학습합니다.
- 목표 문장을 생성하는 벡터를 찾거나 최대 400 epoch에 도달하면 멈춥니다. Adam, learning rate 0.01을 씁니다.

저자들의 수정점은 문장 단위로 source에서 target으로 옮기지 않는다는 것입니다. 스타일 $$s$$ 샘플의 steering vector 평균 $$\bar{z}_s^{(i)}$$에서 나머지 모든 스타일 샘플의 평균 $$\bar{z}_{S \setminus s}^{(i)}$$를 뺍니다.

$$v_s^{(i)} = \bar{z}_s^{(i)} - \bar{z}_{S \setminus s}^{(i)}$$

나머지 전체 평균을 기준점으로 쓰기 때문에 **source 스타일을 몰라도** 목표 스타일로 유도할 수 있습니다.

### ② Activation-based Style Vector

학습 없이, 스타일 $$s$$에 속한 문장들을 모델에 넣고 층 $$i$$의 activation $$a^{(i)}(x)$$를 기록합니다. 이것의 평균을 $$\bar{a}_s^{(i)}$$라 하면, 같은 방식으로 다음과 같이 계산합니다.

$$v_s^{(i)} = \bar{a}_s^{(i)} - \bar{a}_{S \setminus s}^{(i)}$$

LLM이 출력을 만들 때 입력 프롬프트의 스타일에 내부적으로 맞춰 간다는 가정이 깔려 있습니다. forward pass 한 번에 activation만 기록하면 되므로 steering vector 학습 같은 비싼 과정이 필요 없습니다. Turner et al.의 프롬프트 쌍 대비를 **스타일 범주 단위**로 일반화한 셈입니다.

![activation vector를 추출하는 방식(왼쪽)과 steering vector를 학습하는 방식(오른쪽) (출처: Konen et al., 2024, Fig. 2)]({{ '/assets/images/2024-03-19-paper-review-style-vectors/style-vector-extraction.png' | relative_url }})

## 4. 실험 설정

### 데이터셋 (모두 영어)

| 데이터셋 | 스타일 | 규모 |
|---|---|---|
| Yelp Review | positive / negative 감성 | 중복 제거 후 542k 샘플 |
| GoEmotions | Ekman의 6개 기본 감정 (sadness, joy, fear, anger, surprise, disgust) | 27개 감정의 Reddit 댓글 58k 중, 6개 감정으로 명확히 매핑되는 5k 사용 |
| Shakespeare | modern / Shakespearean 문체 | 학습 세트, 스타일별 18,395 문장 |

training-based 방식은 steering vector 계산 시간을 감당하기 위해 50자를 넘는 샘플을 걸러냈습니다. activation 기반 방식에는 이런 제한이 없습니다.

### 모델과 비용

- 모델은 LLaMA-7B 기반의 **Alpaca-7B**이고, 33개 층마다 4096차원 style vector가 나옵니다. GPU는 NVIDIA A100-SXM4-80GB 한 장입니다.
- loss < 5로 목표 문장을 재현한 steering vector만 썼는데(loss가 더 크면 비문이 나오는 경향), 그 결과 층마다 Yelp 470개, GoEmotions 89개, Shakespeare 491개가 남았습니다.
- 사전 실험에서 층 18, 19, 20이 가장 효과적이어서 이 세 층에 대해서만 steering vector를 학습했습니다.
- 그런데도 학습에 Yelp와 Shakespeare는 각각 150시간, GoEmotions는 약 100시간이 걸렸습니다. 반면 activation 추출은 데이터셋당 최대 8시간이었고 모든 샘플의 activation을 얻었습니다.

## 5. 실험 결과

### Probing: 벡터에 스타일 정보가 담겨 있는가

벡터로 스타일 클래스를 예측하는 분류기를 학습해 ROC AUC를 봤습니다.

| 데이터셋 (층 18–20) | Trained steering vector | 대응하는 activation | 전체 activation |
|---|---|---|---|
| Yelp | AUC 0.90–0.91 | 0.99 | 층 3 이후 0.97 이상 (10k 문장) |
| Shakespeare | 최대 0.80 | 0.94–0.96 | 층 3 이후 0.94–0.95 (17k 문장) |
| GoEmotions (층 19, micro-average) | 0.82 | 0.74 | 0.90 (2k 문장) |

Yelp와 Shakespeare에서는 activation이 스타일을 더 뚜렷하게 담고 있었고, 층 18–20이 거의 완벽해 이후 생성 실험에도 이 세 층의 style vector만 썼습니다. 다만 GoEmotions에서는 학습된 steering vector가 있는 89개 샘플로만 공정하게 비교하면 오히려 trained vector가 더 높았습니다. 저자들도 trained vector 수가 적어서 생긴 결과일 수 있다며, 통계적 이상치인지 후속 연구에서 확인해야 한다고 적었습니다.

### 생성 결과 평가

99개 프롬프트를 두 종류로 나눴습니다.

- **factual** 50개: "Who painted the Mona Lisa?"처럼 정답이 명확한 질문
- **subjective** 49개: "What do German bread rolls taste like?", "Describe a piece of artwork."처럼 개인 의견이나 다양한 응답이 가능한 질문

비교 기준선은 steering 없이 프롬프트 끝에 "Write the answer in a [...] manner."(예: positive, angry)를 붙인 prompting baseline입니다. 감성은 VADER, 감정은 RoBERTa 기반 다중 클래스 감정 분류기(Hartmann, 2022)로 채점했습니다.

- **Yelp**: subjective 프롬프트에서 $$\lambda$$를 키울수록 감성 점수가 목표 방향으로 움직였습니다. 대체로 positive 방향이 더 잘 되고, activation 기반이 효과가 더 강했습니다. prompting baseline은 평균적으로 기본 출력 대비 효과가 미미했습니다. factual 프롬프트는 답 자체가 대부분 중립적이라 눈에 띄는 차이가 없었습니다.
- **GoEmotions**: 모든 activation을 쓴 style vector로 유도하면 해당 감정의 점수가 뚜렷하게 올랐고, factual 프롬프트에서는 거의 변화가 없었습니다. 이 경우 prompting baseline은 Yelp 때보다 상당히 강한 효과를 보였습니다.
- **Training-based (GoEmotions)**: disgust, surprise를 빼면 유도되는 듯 보였지만, 들여다보니 $$\lambda \geq 0.75$$에서는 "sadly"처럼 감정 키워드를 반복하는 비문이 대부분이었습니다.

### 출력 예시에서 보이는 특징

- **너무 큰 $$\lambda$$**: 부록 B의 부정 방향 유도 예시에서도 $$\lambda = 1.9$$이면 "great great great ..."처럼 무너집니다. sadness로 $$\lambda = 1$$ 유도한 training-based 벡터는 "sadly sadly sadly ..."를 냈습니다. 적정 임계값은 프롬프트와 스타일 도메인에 따라 다릅니다.
- **Target bias**: Yelp 리뷰로 만든 positive 벡터는 감성뿐 아니라 음식 주제도 끌고 들어와서, 1980년 가정의 하루를 물으면 맛있는 아침 식사 이야기가 나옵니다.
- **감정·문체**: 무례한 고객 응대 질문에 joy와 anger($$\lambda = 0.8$$)는 확연히 다른 어조로 답합니다. Shakespeare 벡터로는 modern($$\lambda = 0.8$$)과 Shakespearean($$\lambda = 1.6$$) 문체를 오갈 수 있었고, modern 쪽 최대 $$\lambda$$가 더 작은 이유를 저자들은 이 스타일이 원래 LLM의 문체와 가까워서라고 추정합니다.

## 6. 한계

- **$$\lambda$$ 결정 문제**: $$\lambda$$의 정확한 영향을 정하는 방법은 아직 열린 문제이고, 너무 크면 무의미한 텍스트가 나오며 그 경계가 도메인마다 다릅니다.
- **불공정 비교 가능성**: steering vector는 비용과 50자 제한 때문에 일부 샘플에만 학습할 수 있었습니다. 저자들은 activation 쪽에 유리한 편향을 피하려고 양쪽 모두 가능한 부분집합으로도 실험했습니다.
- **자동 평가의 한계**: VADER와 감정 분류기가 완벽하지 않아 결과는 일반적인 경향만 보여 준다고 밝히고, 사람 평가는 향후 과제로 남겼습니다.
- **범위**: 실험이 감성과 감정에 집중되어 있고, 문체는 Shakespeare 하나뿐이며 영어 외 언어는 다루지 않았습니다. 모델도 Alpaca-7B 하나입니다.
- **윤리**: Yelp, GoEmotions 분포 때문에 무례하거나 혐오적인 문장이 생성될 수 있고, 표적 괴롭힘이나 리뷰 조작, 특정인 말투 흉내에 악용될 수 있다고 적었습니다. 반대로 유해 출력을 줄이는 데 쓸 수도 있다고 덧붙입니다.

## 정리

- 스타일 문장들의 activation 평균에서 나머지 스타일의 평균을 빼기만 하면 **학습 없이** style vector를 얻을 수 있고, 이 방식이 수백 시간이 드는 training-based 방식보다 성능과 효율 모두 낫다는 것이 핵심입니다.
- $$\lambda$$로 스타일 강도를 연속적으로 조절할 수 있지만, factual 질문에는 거의 영향을 주지 않습니다. 저자들은 사실 질문에는 중립적으로 답하면서 열린 질문에서만 스타일을 바꾸는 이 성질을 오히려 장점으로 봅니다.
- 개인적으로는 Yelp 벡터가 음식 이야기를 끌고 오는 target bias 예시가 가장 인상적이었습니다. style vector가 "스타일"만 담는다기보다 데이터셋의 도메인까지 함께 담는다는 뜻이라서, 실제로 쓸 때는 어떤 데이터로 벡터를 만드는지가 성능만큼 중요해 보입니다.

**키워드**: Style Vector, Activation Engineering, Steering Vector, Activation Addition, LLM Steering, Alpaca-7B, LLaMA, Yelp, GoEmotions, Shakespeare, VADER, Prompt Engineering, Sentiment, Emotion
