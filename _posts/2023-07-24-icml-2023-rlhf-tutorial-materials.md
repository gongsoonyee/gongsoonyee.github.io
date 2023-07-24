---
layout: post
title: "[논문리뷰] ICML 2023 Tutorial: Reinforcement Learning from Human Feedback"
date: 2023-07-24 12:00:00 +0900
description: "ICML 2023 RLHF 튜토리얼을 바탕으로 지도 미세조정, 인간 선호 수집, 보상모델 학습, PPO와 KL 페널티로 이어지는 RLHF 파이프라인을 정리했습니다. 데이터 라벨링 설계와 품질관리, 평가 방법, 한계와 대안도 함께 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 강화학습, RLHF, 자연어 처리 ]
image: assets/images/2023-07-24-icml-2023-rlhf-tutorial-materials/preference-model-training.png
math: true
---

2023년 7월 24일 · @gongsoonyee

이 글은 ICML 2023에서 Nathan Lambert(Hugging Face)와 Dmitry Ustalov(Toloka AI)이 진행한 **Reinforcement Learning from Human Feedback** 튜토리얼을 정리한 글입니다. 전반부는 RLHF의 기술적 구조를, 후반부는 실제 성능을 좌우하는 인간 피드백 데이터의 설계와 품질관리를 다룹니다.

핵심 메시지는 간단합니다. 유용함, 안전함, 정직함처럼 코드로 직접 쓰기 어려운 목표는 **사람의 선택을 데이터로 모으고 그 선호를 모델링**할 수 있습니다. 다만 사람의 판단 역시 주관적이고 불완전하므로, RL 알고리즘만큼 라벨링 파이프라인을 신중하게 설계해야 합니다.

## 1. 왜 RLHF가 필요한가

언어모델의 기본 학습 목표는 다음 토큰 예측입니다. 이 목표는 자연스러운 문장을 만드는 데는 효과적이지만, 답변이 재미있는지, 윤리적인지, 안전한지까지 직접 규정하지는 못합니다.

- "유용한 답변"을 완전한 규칙으로 작성하기 어렵습니다.
- 사람은 정답을 직접 만드는 것보다 여러 결과 중 더 나은 것을 고르는 일을 쉽게 할 때가 많습니다.
- 선호 데이터로 사람의 의도를 충분히 근사할 수 있다면, 이를 학습 가능한 보상함수로 바꿀 수 있습니다.

이 아이디어는 TAMER(Knox & Stone, 2008), 인간 선호를 이용한 Deep RL(Christiano et al., 2017), reward modeling을 통한 scalable alignment(Leike et al., 2018)를 거쳐 언어모델로 확장됐습니다. Ziegler et al.(2019)은 문장 분류기로 선호를 학습하고 RL로 언어모델의 생성을 바꿀 수 있음을 보였고, Stiennon et al.(2020)은 요약 작업에서 인간 피드백의 효과를 보여 줬습니다. 이후 InstructGPT, ChatGPT, Claude, Bard, Llama 2 Chat 등에 RLHF가 활용됐습니다.

## 2. RLHF의 세 단계

튜토리얼은 RLHF를 다음 세 단계로 설명합니다.

1. **지도 미세조정(Supervised Fine-Tuning, SFT)**: 지시문과 좋은 답변의 쌍으로 기본 언어모델을 학습합니다.
2. **선호 데이터와 보상모델(Reward Model, RM)**: 같은 프롬프트에 대한 여러 답변 중 사람이 더 좋은 답변을 고르고, 그 선택을 예측하는 모델을 학습합니다.
3. **강화학습 최적화**: 보상모델의 점수를 최대화하되 원래 모델에서 지나치게 멀어지지 않도록 정책 언어모델을 업데이트합니다.

![기본 언어모델, 선호 데이터 수집, 강화학습 최적화로 이어지는 RLHF의 세 단계 (출처: Lambert & Ustalov, ICML 2023 RLHF Tutorial, slide 26)]({{ '/assets/images/2023-07-24-icml-2023-rlhf-tutorial-materials/rlhf-three-phases.png' | relative_url }})

### 2.1 지도 미세조정

사전학습 모델에 `질문 → 답변` 또는 `지시 → 응답` 데이터를 추가로 학습해 지시를 따르고 대화하는 기본 정책을 만듭니다. 이 단계의 데이터는 사람이 직접 쓸 수도 있고, 웹·공개 데이터·다른 모델에서 얻을 수도 있습니다.

튜토리얼에서 비교한 공개 사례의 SFT 데이터 규모는 LIMA 1천 개부터 WizardLM 62만 4천 개까지 크게 달랐습니다. 중요한 점은 단순한 데이터 개수가 아니었습니다. LIMA처럼 적은 수의 고품질 예제로도 좋은 결과를 얻은 사례는 **큰 데이터보다 좋은 데이터가 중요하다**는 superficial alignment hypothesis와 연결됩니다.

다른 모델로 데이터를 합성하면 빠르게 규모를 늘릴 수 있지만, 서비스 약관과 데이터 라이선스를 확인해야 합니다. ShareGPT처럼 사용자 대화를 모은 데이터도 개인정보, 동의, 라이선스가 불분명할 수 있습니다.

### 2.2 인간 선호 수집

하나의 프롬프트 $$x$$에 대해 정책 모델이 답변 $$y_1,y_2$$를 생성하면, annotator가 더 나은 답변을 선택합니다.

$$y_w \succ y_l$$

여기서 $$y_w$$는 선택된(chosen) 답변, $$y_l$$은 거절된(rejected) 답변입니다. 평가 인터페이스에는 다음 방식이 가능합니다.

| 방식 | 입력 | 장점 | 주의점 |
|---|---|---|---|
| Pointwise | 답변 1개와 점수 1개 | 단순함 | 사람마다 점수 척도가 다름 |
| Pairwise | 답변 2개의 비교 | 상대 비교가 쉬움 | 비교할 pair의 표집과 집계가 필요함 |
| Listwise | 여러 답변의 전체 순위 | 한 번에 많은 관계 확보 | 인지 부담이 큼 |

실제 RLHF에서는 pairwise 비교가 가장 널리 쓰입니다. 필요하면 선택의 강도, 오류 유형, 안전성 같은 metadata도 함께 받을 수 있습니다.

![Pointwise, listwise, pairwise 선호 수집 방식의 차이 (출처: Lambert & Ustalov, ICML 2023 RLHF Tutorial, slide 153)]({{ '/assets/images/2023-07-24-icml-2023-rlhf-tutorial-materials/ranking-approaches.png' | relative_url }})

### 2.3 보상모델 학습

보상모델은 instruction-tuned 언어모델의 마지막 출력을 scalar head로 바꾼 구조입니다. 프롬프트와 답변을 입력받아 사람이 얼마나 선호할지를 하나의 점수 $$r_\phi(x,y)$$로 예측합니다.

Bradley–Terry 모델을 쓰면 선택된 답변이 더 선호될 확률을 다음처럼 나타낼 수 있습니다.

$$P(y_w \succ y_l\mid x)=\sigma\left(r_\phi(x,y_w)-r_\phi(x,y_l)\right)$$

따라서 보상모델은 다음 pairwise ranking loss를 최소화합니다.

$$\mathcal{L}_{RM}=-\log\sigma\left(r_\phi(x,y_w)-r_\phi(x,y_l)\right)$$

목표는 두 답변의 절대 점수를 맞히는 것이 아니라 선택된 답변의 점수가 거절된 답변보다 높아지게 하는 것입니다. 여러 pair를 모았다면 Bradley–Terry 같은 ranking aggregation으로 잠재 점수를 추정해 보상모델 학습에 사용할 수도 있습니다.

![선택된 답변과 거절된 답변의 예측 보상 차이를 키우는 보상모델 학습 (출처: Lambert & Ustalov, ICML 2023 RLHF Tutorial, slide 38)]({{ '/assets/images/2023-07-24-icml-2023-rlhf-tutorial-materials/preference-model-training.png' | relative_url }})

튜토리얼은 보상모델이 쉽게 overfitting되므로 보통 적은 epoch만 학습한다고 설명합니다. 평가에서 사람과의 일치율도 약 65~75% 수준일 수 있습니다. 즉 보상모델은 인간 선호의 완벽한 대리자가 아니라 **노이즈가 있는 근사 모델**입니다.

## 3. PPO로 정책 모델 최적화

강화학습 단계에서 언어 생성은 다음과 같이 볼 수 있습니다.

- state: 프롬프트와 지금까지 생성한 토큰
- action: 다음에 생성할 토큰
- policy: 학습할 언어모델 $$\pi_\theta$$
- trajectory: 완성된 답변
- reward: 보상모델이 답변 전체에 부여한 점수

PPO(Proximal Policy Optimization)의 반복 과정은 다음과 같습니다.

1. 현재 정책으로 프롬프트에 대한 답변들을 생성합니다.
2. 각 답변을 보상모델에 넣어 reward를 계산합니다.
3. value function과 advantage를 추정합니다.
4. PPO-Clip 목적함수로 정책을 업데이트합니다.
5. value function을 gradient descent로 업데이트합니다.

정책을 보상모델의 점수만 높이도록 두면, 사람이 원하는 답변이 아니라 보상모델의 허점을 공략하는 **reward hacking**이 일어날 수 있습니다. 이를 막기 위해 SFT 기준 정책 $$\pi_{ref}$$와의 KL divergence에 페널티를 줍니다.

$$R(x,y)=r_\phi(x,y)-\beta D_{KL}\left(\pi_\theta(\cdot\mid x)\,\|\,\pi_{ref}(\cdot\mid x)\right)$$

$$\beta$$가 크면 원래 모델에서 덜 벗어나고, 작으면 보상모델에 더 적극적으로 맞춥니다. InstructGPT나 Llama 2 Chat처럼 사전학습 분포를 유지하기 위한 보조 목적을 추가할 수도 있습니다.

![기준 언어모델과 RL 정책의 출력 분포 차이에 KL 페널티를 주는 구조 (출처: Lambert & Ustalov, ICML 2023 RLHF Tutorial, slide 50)]({{ '/assets/images/2023-07-24-icml-2023-rlhf-tutorial-materials/kl-penalty.png' | relative_url }})

## 4. 실제 구현이 어려운 이유

개념상 세 단계는 단순하지만, 실제 RLHF 학습은 무겁고 불안정합니다.

- policy, reference policy, reward model, value model을 함께 다루어 메모리 사용량이 큽니다.
- 생성과 보상 계산을 반복하므로 학습 시간이 깁니다.
- 보상모델의 작은 오류를 정책이 증폭시킬 수 있습니다.
- PPO에는 수치적 불안정성과 여러 hyperparameter가 있습니다.
- preference model, RL prompt, 실제 사용자 행동의 분포가 어긋나면 배포 성능이 떨어집니다.

이를 완화하려고 일부 파라미터 동결, PEFT, quantization, loss regularization, 병렬화를 사용합니다. 튜토리얼 당시 공개 도구로는 Hugging Face TRL, TRLX, RL4LMs, PEFT, BitsAndBytes 등이 소개됐습니다.

## 5. 인간 피드백 데이터 설계

튜토리얼 후반부의 핵심은 "좋은 RL 알고리즘이 나쁜 라벨을 고칠 수는 없다"는 점입니다. 라벨링의 중심 과제는 **모든 annotator가 작업을 같은 방식으로 이해하게 만드는 것**입니다.

### 5.1 작업을 작게 분해하기

한 화면에 여러 질문을 몰아넣기보다 각각을 별도 microtask로 나누는 편이 좋습니다. 복잡한 생성 작업도 다음처럼 분리할 수 있습니다.

1. **Compose**: 프롬프트에 대한 답변을 작성합니다.
2. **Find**: 문제가 있는 부분을 찾습니다.
3. **Fix**: 그 부분을 고쳐 씁니다.
4. **Verify**: 다른 annotator들이 수정 결과가 더 좋은지 판단합니다.

작성자와 검수자를 분리하면 하나의 사람이 만든 오류가 그대로 정답이 되는 것을 막을 수 있습니다.

### 5.2 지침과 인터페이스

좋은 annotation instruction에는 다음 내용이 필요합니다.

- 작업의 목표와 평가 기준
- 인터페이스 사용 방법과 행동 순서
- 좋은 답변과 나쁜 답변의 예
- 애매하거나 드문 사례의 처리 방법
- 필요한 참고자료

예를 들어 "흰 고양이인가?"라는 간단한 질문도 흰색의 기준, 고양이가 여러 마리인 경우, 고양이가 아닌 사진, 이미지 로딩 실패를 정의하지 않으면 annotator마다 답이 달라집니다. 인터페이스에는 오류를 보고할 수 있는 선택지도 있어야 합니다.

작업 하나는 가능하면 5분 안에 끝나게 하고, hotkey와 화면 배치까지 직접 시험해야 합니다. 복잡한 지침은 품질뿐 아니라 비용과 속도도 악화시킵니다.

### 5.3 신뢰도와 품질관리

하나의 항목을 여러 annotator에게 중복 배정하고, noisy label을 합쳐 더 안정적인 답을 만듭니다. 작은 데이터에서는 majority vote, 큰 데이터에서는 annotator별 신뢰도를 함께 추정하는 Dawid–Skene 계열 방법을 고려할 수 있습니다.

품질관리는 라벨링 전·중·후에 각각 필요합니다.

- **전**: annotator 선발, 명확한 지침, 사용하기 쉬운 인터페이스
- **중**: 정답을 아는 golden task, 형식 검사, bonus와 동기부여
- **후**: 응답 검수, annotator 간 일치도 측정, aggregation

선호는 본질적으로 주관적이라 명백한 golden answer를 만들기 어렵습니다. 이때는 성능이 낮은 이전 모델의 답변, 명백히 나쁜 답변, 유사 주제의 검증된 데이터 같은 **합성 비교쌍**을 품질관리용으로 사용할 수 있습니다.

긴 글을 평가하려면 annotator의 전문성과 충분한 보상이 중요합니다. 작업 가격은 소요시간에 따른 시급, 필요한 기술의 희소성, 목표 latency, 원하는 품질을 함께 고려해야 합니다.

## 6. Helpful, Harmless, Honest

모든 선호를 하나의 축으로 합치면 유용성과 안전성이 충돌할 때 판단 기준이 모호해집니다. 튜토리얼은 다음 세 관점을 구분합니다.

- **Helpful**: 사용자의 요청을 정확하고 유용하게 수행하는가
- **Harmless**: 유해하거나 비윤리적인 출력을 피하는가
- **Honest**: 모르는 내용을 꾸며내지 않고 사실에 충실한가

하나의 통합 보상모델을 학습할 수도 있고, 세 보상모델을 별도로 학습해 가중합할 수도 있습니다. 어떤 방식을 택하든 "누구의 선호를 어떤 비율로 반영할 것인가"라는 설계 결정은 사라지지 않습니다.

Constitutional AI는 사람에게 모든 비교를 맡기는 대신, 명시한 원칙(constitution)을 사용해 모델이 답변을 비평·수정하고 AI feedback으로 선호 데이터를 만드는 방향을 제시합니다. 이는 인간 라벨을 완전히 없애기보다는 피드백 생산을 확장하는 방법에 가깝습니다.

## 7. 평가

RLHF 모델 평가는 정답이 명확한 benchmark만으로 끝나지 않습니다. 지식·추론·진실성을 측정하는 MMLU, ARC, HellaSwag, TruthfulQA 같은 지표와 함께 생성 품질에 대한 상대평가가 필요합니다.

### 인간 평가

사람에게 두 모델의 답변을 보여 주고 더 나은 것을 고르게 합니다. 학습용 선호 수집과 가장 비슷하지만 비싸고, annotator 구성과 지침에 따라 결과가 달라 재현하기 어렵습니다. 튜토리얼은 비교 한 건에 약 5달러가 들 수 있다고 설명합니다.

### LLM-as-a-Judge

GPT-4나 Claude 같은 강한 모델이 두 답변을 비교하게 합니다. 비교 한 건의 비용이 0.01달러 미만으로 저렴하지만, 평가 모델 자체의 위치 편향과 문체 편향이 결과에 들어갑니다. 답변 A와 B의 순서를 바꿔 재평가하는 등의 보정이 필요합니다.

Chatbot Arena는 실제 사용자의 pairwise 선택을 모아 Elo rating으로 전역 순위를 만듭니다. 직관적이지만 순위는 상대적이며, 사용자 집단과 질문 분포가 바뀌면 결과도 바뀝니다.

## 8. PPO 밖의 선택지

튜토리얼은 RLHF가 곧 PPO만을 뜻하지 않는다고 강조합니다.

- **Best-of-N**: 여러 답변을 생성하고 보상모델 점수가 가장 높은 것을 고릅니다. 학습 대신 추론 비용을 늘리는 방식입니다.
- **Rejection Sampling**: 일정 기준을 넘는 답변만 남겨 다시 학습하거나 최종 출력으로 사용합니다.
- **Offline RL**: 이미 모은 선호 데이터로 학습해 반복적인 보상모델 호출을 줄입니다. 튜토리얼은 ILQL을 예로 듭니다.
- **세밀한 서면 피드백**: 단일 점수 대신 어떤 부분이 왜 문제인지 알려 줍니다.
- **Constitutional AI**: 원칙과 AI feedback으로 안전성 피드백을 확장합니다.

이후에는 pairwise 선호에서 정책을 직접 최적화하는 방법들도 발전했지만, 튜토리얼이 제시한 근본 문제—좋은 선호 데이터를 어떻게 모으고 검증할 것인가—는 그대로 남습니다.

## 9. 정리

RLHF는 사람의 판단을 하나의 완벽한 보상함수로 바꾸는 기술이 아닙니다. 여러 사람의 noisy하고 주관적인 비교를 데이터로 만들고, 보상모델로 근사하고, 그 근사를 과도하게 이용하지 않도록 정책을 제한하는 전체 파이프라인입니다.

- 기술 흐름은 **SFT → 선호 수집 → 보상모델 → PPO + KL 페널티**입니다.
- pairwise 비교는 절대 점수보다 일관되기 쉽지만, 표집·집계·품질관리 문제가 남습니다.
- 보상모델은 사람과 완전히 일치하지 않으며 reward hacking의 대상이 될 수 있습니다.
- 실제 성능은 모델 크기뿐 아니라 지침, 인터페이스, annotator, aggregation, 데이터 분포에 크게 좌우됩니다.
- 데이터의 양보다 품질이 중요하고, 합성 데이터에는 라이선스와 편향 검토가 필요합니다.

튜토리얼의 가장 인상적인 부분은 RLHF를 강화학습 알고리즘 하나가 아니라 **모델·사람·데이터 수집 시스템이 함께 돌아가는 문제**로 설명한 점입니다. 사람을 학습 loop 안에 넣는 순간, annotation design 자체가 모델 설계의 일부가 됩니다.

**키워드**: RLHF, Reinforcement Learning from Human Feedback, SFT, Reward Model, Human Preference, PPO, KL Divergence, Bradley–Terry, Data Labeling, LLM Alignment, Constitutional AI, LLM-as-a-Judge

