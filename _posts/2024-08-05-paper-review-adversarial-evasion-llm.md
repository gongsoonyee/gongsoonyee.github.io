---
layout: post
title: "[논문리뷰] Adversarial Evasion Attack Efficiency against Large Language Models"
date: 2024-08-05 12:00:00 +0900
description: "영화 리뷰 감정 분류에 미세 조정된 BERT, RoBERTa, DistilBERT, ALBERT, XLNet을 BERTAttack, ChecklistAttack, TypoAttack으로 공격해 효과(오분류율), 변경 단어 수, 필요한 질의 수를 비교한 논문을 정리했습니다. 단어 수준 공격은 효과적이지만 티가 나고, 문자 수준 공격은 눈에 덜 띄지만 질의가 많이 필요하다는 결과입니다."
categories: [ AI, Research ]
tags: [ 논문, 자연어 처리, 보안 ]
image: assets/images/2024-08-05-paper-review-adversarial-evasion-llm/word-level-perturbation.png
---

2024년 8월 5일 · @gongsoonyee

텍스트 분류에 쓰는 언어 모델은 단어 하나, 글자 하나만 살짝 바꿔도 전혀 다른 답을 낼 수 있습니다. 이런 입력을 **적대적 예제(adversarial example)**라 하고, 배포된 모델이 이런 입력에 속아 잘못 분류하게 만드는 것을 **회피 공격(evasion attack)**이라고 합니다. 이 논문은 "평범한 사용자도 적은 수정, 적은 질의만으로 이런 공격을 할 수 있을까?"라는 질문을 던지고, 세 가지 공격을 다섯 개 모델에 적용해 **효과뿐 아니라 효율과 현실성**까지 비교합니다.

| 항목 | 내용 |
|---|---|
| 학회 | DCAI 2024 |
| arXiv | [2406.08050](https://arxiv.org/abs/2406.08050) |
| 과제 | 영화 리뷰 감정 분류 (긍정/부정) |
| 핵심 | 단어 수준 공격은 효과적, 문자 수준·제약된 공격은 수정과 질의가 적어 현실적 |

## 1. 문제 제기

LLM을 업무 자동화에 쓰는 경우가 빠르게 늘고 있지만, 텍스트 분류 모델은 단어나 문자를 미묘하게 바꾼 입력에 쉽게 오분류합니다. 단어 하나만 바꿔 사람은 거의 알아채지 못하는데도 모델은 높은 확신으로 다른 클래스를 고르는 경우가 있습니다. 문제는 개발자나 보안 담당자가 학습 데이터나 질의에 섞인 이런 섭동(perturbation)을 탐지할 도구가 부족하다는 점입니다.

논문은 섭동을 크게 두 종류로 나눕니다.

- **단어 수준(word-level)**: 단어를 비슷한 단어나 표현으로 바꿉니다.
- **문자 수준(character-level)**: 글자를 넣거나 빼거나 바꿔서 토큰화, 어간 추출, 표제어 추출 과정을 교란합니다.

모델마다 학습한 결정 경계가 다르기 때문에, 어떤 모델은 특정 종류의 섭동에 더 취약할 수 있습니다. 저자들은 세 공격과 다섯 모델의 효율과 현실성을 함께 비교한 연구는 이 논문이 처음이라고 밝힙니다.

## 2. 실험 설정

### 데이터셋

공개 영화 리뷰 데이터셋인 **RottenTomatoes**를 씁니다. 완전한 문장으로 된 리뷰 10,662개가 긍정과 부정 절반씩 들어 있는 균형 데이터셋입니다.

> 논문에 실제로 공격한 샘플 수는 나와 있지 않습니다. 다만 오분류율이 모두 10% 단위라 10개 정도의 샘플로 실험한 것으로 보입니다.

### 모델

다섯 모델 모두 영화 리뷰 감정 분류용으로 미세 조정된 버전이고, 각자의 토크나이저와 함께 Hugging Face에 공개돼 있습니다.

| 모델 | 특징 |
|---|---|
| **BERT** | 문장의 토큰을 무작위로 가리고 맞히는 방식으로 학습해 단어의 맥락을 잘 파악하는 오토인코딩 모델 |
| **RoBERTa** | 더 많은 데이터, 더 긴 학습, 개선된 학습 방법으로 BERT의 성능을 끌어올린 변형 |
| **DistilBERT** | BERT를 작고 가볍게 만들어 비슷한 성능을 유지하면서 예측을 빠르게 한 모델 |
| **ALBERT** | 파라미터를 줄여 효율을 높인 경량 BERT. 계산 자원이 적은 조직도 쓰기 쉬움 |
| **XLNet** | 자기회귀 모델이지만 토큰 순서를 바꿔 가며 학습(순열 기반 학습)해 양방향 맥락을 반영 |

엄밀히 말하면 GPT류의 생성형 LLM이 아니라 인코더 중심의 사전학습 언어 모델들입니다. 논문은 이들을 통틀어 LLM이라고 부릅니다.

실험은 NVIDIA Quadro P4000(8GB) 한 장에서 Python, textattack, Hugging Face, PyTorch로 진행했습니다.

### 세 가지 공격

| 공격 | 수준 | 방식 |
|---|---|---|
| **BERTAttack** | 단어 | 자체 BERT 모델로 바꿀 단어 후보를 만들어 다른 모델을 공격합니다. 두 언어 모델이 서로 경쟁하는 구도입니다. |
| **ChecklistAttack** | 단어 | 비슷한 단어 수준 섭동이지만, 미리 정의된 체크리스트 안의 적합한 단어로만 바꾸는 제약된 생성 방식을 씁니다. |
| **TypoAttack** | 문자 | 오타처럼 보이는 섭동을 만듭니다. ① 문자 삽입 ② 문자 삭제 ③ 단어 안에서 이웃한 문자끼리 교체 ④ QWERTY 자판에서 옆 키의 문자로 교체 |

### 평가 지표

| 지표 | 의미 | 해석 |
|---|---|---|
| **MR** (Misclassification Rate) | 오분류된 샘플의 비율 (0~100%) | 낮을수록 그 공격에 강한 모델 |
| **APW** (Average Perturbed Words) | 공격에 성공한 샘플에서 바뀐 단어 수의 평균. 문자만 바뀐 단어도 바뀐 단어로 셈 | 낮을수록 티가 덜 나는 공격 |
| **ARQ** (Average Required Queries) | 오분류에 성공할 때까지 모델에 예측을 요청한 횟수의 평균 | 낮을수록 비용이 적고 현실적인 공격 |

MR은 **효과**, APW는 **섭동의 크기**, ARQ는 **계산 비용**을 나타냅니다. 실제 공격자 입장에서는 세 가지를 모두 신경 써야 합니다.

## 3. 결과

| 모델 | 공격 | MR (%) | APW (#) | ARQ (#) |
|---|---|---|---|---|
| BERT | BERTAttack | 100 | 3.09 | 135.17 |
| | ChecklistAttack | 40 | 1.06 | 2.17 |
| | TypoAttack | 50 | 1.58 | 381.10 |
| RoBERTa | BERTAttack | 80 | 3.14 | 104.5 |
| | ChecklistAttack | 20 | 1.15 | 2.25 |
| | TypoAttack | 50 | 1.82 | 356.62 |
| DistilBERT | BERTAttack | 100 | 3.08 | 104.86 |
| | ChecklistAttack | 30 | 1.12 | 2.10 |
| | TypoAttack | 50 | 1.64 | 355.20 |
| ALBERT | BERTAttack | 90 | 2.48 | 98.67 |
| | ChecklistAttack | 10 | 1.09 | 2.11 |
| | TypoAttack | 80 | 1.70 | 339.15 |
| XLNet | BERTAttack | 100 | 2.43 | 85.33 |
| | ChecklistAttack | 10 | 1.08 | 2.20 |
| | TypoAttack | 90 | 1.62 | 362.89 |

### BERTAttack: 가장 효과적이지만 티가 난다

BERT, DistilBERT, XLNet에서 100%, ALBERT 90%, RoBERTa 80%로 가장 높은 오분류율을 기록했습니다. 대신 문장마다 단어를 두세 개, 많게는 네 개까지 통째로 바꿨고(평균 2.43~3.14개), 그러다 보니 문장이 어색해져 현실적인 공격으로 보기 어려운 경우가 있었습니다. 질의도 평균 85~135회가 필요했습니다.

논문의 예시를 보면, 긍정(확신도 100%)으로 분류되던 리뷰가 단어 세 개를 바꾸자 부정(80%)으로 바뀝니다.

- 원문: the story gives ample **opportunity** for large-scale action and **suspense**, which director shekhar kapur supplies with **tremendous** skill.
- 공격: the story gives ample **need** for large-scale action and **screenplay**, which director shekhar kapur supplies with **most** skill.

![단어 세 개를 바꿔 긍정에서 부정으로 오분류된 예 (출처: Vitorino et al., 2024, Fig. 1)]({{ '/assets/images/2024-08-05-paper-review-adversarial-evasion-llm/word-level-perturbation.png' | relative_url }})

### TypoAttack: 눈에 잘 안 띄지만 질의가 많다

한두 단어에서 글자 몇 개만 바꿨는데도 XLNet 90%, ALBERT 80%, BERT와 RoBERTa 50%의 오분류율을 보였습니다. 아래 예시에서는 without의 i를 l로 바꾼 것만으로 긍정(83%)이 부정(74%)으로 뒤집힙니다.

- 원문: stuart little 2 manages sweetness largely **without** stickiness.
- 공격: stuart little 2 manages sweetness largely **wlthout** stickiness.

![글자 하나를 바꿔 긍정에서 부정으로 오분류된 예 (출처: Vitorino et al., 2024, Fig. 2)]({{ '/assets/images/2024-08-05-paper-review-adversarial-evasion-llm/character-level-perturbation.png' | relative_url }})

사람이 읽으면 단순한 오타로 넘기기 쉬운 수준입니다. 저자들은 검증되지 않은 학습 데이터에 이런 섭동이 섞여 있으면 숨은 백도어가 될 수 있다고 경고합니다. 다만 성공하기까지 평균 339~381회의 질의가 필요해, 세 공격 중 가장 비용이 컸습니다.

### ChecklistAttack: 질의는 적지만 효과가 낮다

체크리스트 안의 단어로만 바꾸는 제약 때문에 오분류율은 최대 40%(BERT)에 그쳤고, ALBERT와 XLNet에서는 10%였습니다. 저자들은 아무 단어나 자유롭게 바꾸지 못하는 방식이 이 데이터셋에 잘 맞지 않았다고 해석합니다. 대신 단어 한 개 정도(평균 1.06~1.15개)만 바꾸고, 질의도 평균 2회 남짓으로 가장 적었습니다.

### 모델별로 보면

- **BERTAttack에는 RoBERTa(80%)**, **TypoAttack에는 BERT·RoBERTa·DistilBERT(50%)**가 상대적으로 강했습니다. 두 공격 모두에서 가장 잘 버틴 모델은 더 많은 데이터로 오래 학습한 RoBERTa입니다.
- **XLNet과 ALBERT는 TypoAttack에 특히 약했습니다**(90%, 80%). 반대로 ChecklistAttack에는 둘 다 10%로 가장 강했습니다. 같은 모델이라도 섭동 종류에 따라 취약성이 크게 달라진다는 것을 보여 줍니다.
- 경량 모델인 DistilBERT는 BERT와 거의 같은 패턴을 보였습니다.

## 4. 결론과 방어 방향

세 공격 모두 장단점이 뚜렷합니다.

| 공격 | 장점 | 단점 |
|---|---|---|
| BERTAttack | 오분류율이 가장 높음 | 질의가 많고, 바뀐 문장이 어색할 때가 있음 |
| TypoAttack | 섭동이 작고 눈에 잘 띄지 않음 | 질의가 가장 많음 |
| ChecklistAttack | 질의가 매우 적음 | 제약 때문에 효과가 낮음 |

저자들은 실제 배포 환경에서는 공격의 단점이 장점보다 클 수 있다고 봅니다. 현실적인 공격이 되려면 효과, 작은 섭동, 적은 질의라는 세 가지를 동시에 맞춰야 하기 때문입니다.

방어 방법으로는 **추론 단계에서 질의 흐름을 자동으로 검사하는 방식**을 제안합니다. 비슷한 질의가 지나치게 많이 들어오면 일시적으로 막고, 보안 담당자가 검토하게 하는 것입니다. BERTAttack과 TypoAttack처럼 수십~수백 번의 질의가 필요한 공격에는 효과적인 대응이 될 수 있습니다.

향후 연구로는 다른 공격 방법과 더 많은 모델로 분석을 넓히는 것, 프롬프트 인젝션 방어, 개인정보와 기밀성 문제, 공격과 방어가 다른 NLP 과제로 얼마나 전이되는지 확인하는 것을 꼽았습니다.

## 5. 읽고 나서

- **"효과"만이 아니라 "비용"으로 공격을 비교한 점**이 이 논문의 핵심입니다. 오분류율 100%인 공격도 질의 135번이 필요하다면, 질의 횟수를 감시하는 것만으로 막을 수 있습니다.
- 다만 실험 규모가 작습니다. 데이터셋 하나, 과제 하나에 샘플 수도 명시되지 않았고, 모델 체크포인트나 공격 파라미터도 공개되지 않아 재현하기 어렵습니다.
- 실험 대상이 BERT 계열 분류 모델이라, GPT류 생성형 LLM에도 같은 결과가 나올지는 따로 확인이 필요합니다.
