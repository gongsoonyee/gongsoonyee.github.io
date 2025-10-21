---
layout: post
title: "[논문리뷰] KERAG: Knowledge-Enhanced Retrieval-Augmented Generation for Advanced Question Answering"
date: 2025-10-21 12:00:00 +0900
description: "지식 그래프에서 정답 경로 대신 주제 엔티티의 이웃 서브그래프를 넓게 가져오고, 스키마 기반 필터링과 파인튜닝한 CoT 요약기로 답을 만드는 KG-RAG 파이프라인 KERAG를 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
image: assets/images/2025-10-21-paper-review-kerag/kerag-motivation.png
math: true
---

2025년 10월 21일 · @gongsoonyee

**KERAG**는 지식 그래프(KG)를 쓰는 RAG에서, 정답에 꼭 필요한 트리플만 정확히 집어 오던 기존 방식 대신 **주제 엔티티 주변의 서브그래프를 넓게 가져온 뒤** 걸러 내고 요약하는 retrieval-filter-summarization 파이프라인입니다. 멀티홉 이웃 탐색과 스키마 수준 필터링으로 검색 범위를 정하고, Chain-of-Thought(CoT)로 파인튜닝한 요약기가 최종 답을 만듭니다. HKUST, Meta Reality Labs, HKUST(GZ) 연구진(Yushi Sun, Kai Sun, Yifan Ethan Xu, Xiao Yang, Xin Luna Dong, Nan Tang, Lei Chen)이 2025년 9월 arXiv에 공개했고, arXiv 코멘트에는 EMNLP Findings 2025 채택으로 적혀 있습니다.

## 1. 문제 의식: KGQA는 정확하지만 커버리지가 낮다

전통적인 KGQA는 대부분 **semantic parsing(SP)** 기반입니다. 자연어 질문을 SPARQL 같은 구조화된 쿼리나 "엔티티 → 특정 predicate → 답"으로 이어지는 검색 경로로 바꿉니다. 성공하면 답이 정확하고 간결하지만, 엄격한 스키마(온톨로지)를 요구하고 파싱 오류에 약합니다.

논문 Figure 1의 예가 이 문제를 잘 보여 줍니다. "마법을 다루는 책"을 묻는 질문을 triple 수준 SPARQL로 바꾸면 `topic` 속성에서 "magic"을 찾게 되는데, 책 엔티티에 `topic` 속성이 아예 없거나 "magic"이 description 같은 다른 속성에만 들어 있으면 빈 답이나 불완전한 답이 나옵니다. 그래서 KGQA는 정확도는 높아도 **커버리지가 낮아** 많은 질문에 답을 놓칩니다.

![예시 질의에 대한 SP 기반 KBQA와 KERAG의 차이, 그리고 CRAG와 Head2Tail에서의 성능 (출처: Sun et al., 2025, Fig. 1)]({{ '/assets/images/2025-10-21-paper-review-kerag/kerag-motivation.png' | relative_url }})

LLM을 쓰는 최근 방법(ToG, ToG-2 등)은 LLM이 여러 검색 경로를 만들게 하지만, 경로 수가 적어(ToG-2는 최대 3개) 검색 recall 문제가 완전히 풀리지는 않습니다. LLM에 tool calling으로 API 호출이나 SPARQL을 직접 쓰게 하는 방법도 있지만, 계획 단계의 오류가 그대로 검색으로 전파됩니다.

KERAG의 발상은 추론의 무게를 **검색 경로 생성에서 요약 단계로 옮기는 것**입니다. 몇 개의 경로를 따라가는 대신 주제 엔티티의 이웃에서 관련 있을 법한 정보를 모두 모으고, 답을 고르는 일은 LLM의 추론에 맡깁니다. 다만 논문은 세 가지 어려움을 짚습니다.

- **지식 과부하**: head 엔티티에는 엔티티당 200만 개 트리플이 붙어 있을 수 있어 컨텍스트에 다 들어가지 않고, 들어가더라도 노이즈가 됩니다.
- **멀티홉 경계**: 여러 홉 떨어진 이웃이 필요한 질문은 어디까지 가져올지 정하기 어렵습니다.
- **복잡한 질문**: 집계(aggregation)나 추론이 필요한 질문은 여전히 어렵습니다.

## 2. 파이프라인

KERAG는 세 단계로 이뤄집니다. Retrieval은 KG 시스템에 따라 KG 쿼리나 API 호출로 바꾸기만 하면 되는 비교적 쉬운 단계라, 논문은 Planning과 Summarization에 집중합니다.

1. **Planning**: 검색 계획을 4-튜플 (D, E, R̄, h)로 정합니다. D는 도메인, E는 시작점인 주제 엔티티, R̄은 걸러 낼 relation, h는 탐색할 홉 수입니다.
2. **Retrieval**: 계획을 KG 쿼리 또는 API 호출로 바꿔 지식을 가져옵니다.
3. **Summarization**: 가져온 지식 위에서 추론해 최종 답을 만듭니다.

![KERAG 전체 파이프라인 (출처: Sun et al., 2025, Fig. 2)]({{ '/assets/images/2025-10-21-paper-review-kerag/kerag-pipeline.png' | relative_url }})

### ① Planning

이 계획은 SPARQL처럼 정답 노드만 돌려주는 쿼리가 아니라, 질문에 필요할 수 있는 **이웃 범위**를 정합니다. 명백히 무관한 relation만 뺍니다(예: 영화 흥행 질문에서 아카데미 수상 정보). 계획은 네 단계로 진행됩니다.

- **Step 1 – 도메인·주제 엔티티 식별**: few-shot 프롬프트에 도메인 설명과 예시 같은 스키마 정보를 넣어 LLM이 E와 D를 고르게 합니다. "Which of Patty Ross's film has achieved the highest box office success globally?"라면 주제 엔티티는 Patty Ross, 도메인은 Movie입니다.
- **Step 2 – 이웃 확장**: 엔티티 타입을 알면 **스키마**를 보고 다음 한 홉의 relation과 이웃 타입을 파악합니다. Patty Ross라면 acted movies, birthday 같은 relation과 movie 엔티티, date 속성이 나옵니다.
- **Step 3 – 필터링**: LLM이 어떤 relation이 무관한지, 그리고 답하기에 정보가 충분한지 판단합니다. birth_date나 birth_place는 무관하고, 출연 영화 목록만으로는 흥행 수익을 알 수 없으니 정보가 부족합니다. LLM 기반 필터링 외에 DPR을 이용한 similarity 기반 필터링도 준비해 두었습니다.
- **Step 4 – 종료 판단**: 충분하다고 판단하면 h를 확정하고 멈춥니다. 아니면 관련 relation이 소진되거나 최대 홉 수에 닿을 때까지 Step 2로 돌아갑니다. 예시에서는 영화들의 box office까지 한 홉 더 가져옵니다.

핵심은 확장과 필터링 판단을 인스턴스가 아니라 **온톨로지 수준**에서 내린다는 점입니다. 논문은 홉 수를 D라 할 때 KERAG의 LLM 호출이 D+2번인 반면, ToG와 ToG-2는 탐색 경로 수를 N이라 할 때 ND+D+2번이라고 비교합니다. 또 SPARQL을 지원하는 그래프 DB뿐 아니라 실제 서비스에서 흔한 **API 기반 지식 시스템**에도 그대로 적용됩니다.

### ② CoT Summarization과 파인튜닝 데이터 생성

요약 단계는 질문과 검색 결과를 받아 CoT로 답을 만듭니다. 프롬프트는 단계적으로 생각하되 확신이 없으면 "I don't know"라고 답하도록 지시합니다. 성능을 더 높이려고 요약기를 SFT로 파인튜닝하는데, 수작업 라벨링 없이 학습 데이터를 만드는 방법이 흥미롭습니다.

1. 학습 질문마다 LLM으로 CoT 추론과 답 Â를 생성합니다.
2. LLM이 Â를 정답 A와 비교해 맞았는지 판단합니다.
3. 맞았으면 생성된 추론과 Â를 정답으로 씁니다. 틀렸으면 원래 정답을 그대로 두고, CoT 프롬프트 대신 일반(non-CoT) 프롬프트로 바꿉니다.
4. 이렇게 만든 질문·프롬프트·답으로 SFT 학습 세트를 구성합니다.

CRAG 설정에서 planning은 Llama-3.1-70B-Instruct가 맡고, 요약기는 Llama-3.1-8B-Instruct를 FSDP와 LoRA로 파인튜닝했습니다(20 epoch, 약 6 GPU 시간, learning rate 5e-5, temperature 0). 학습 세트에서 CoT 데이터 비율은 81.6%입니다. 실험은 A100(80GB) 네 장에서 했습니다.

## 3. 실험

### 데이터셋과 평가

- **CRAG**(API로 KG 접근): KG 질문만 사용했습니다. 공개 validation set(604문항)을 학습에, private test set(578문항)을 테스트에 썼습니다. finance, movie, music, sports, open 도메인을 포함하며, 필요한 홉 수는 1홉 43%, 2홉 49%, 3홉 8%입니다.
- **Head2Tail**(DBpedia, SPARQL 접근): Open domain 질문 9,219개 중 head/torso/tail에서 각각 375개를 무작위로 뽑아 테스트했습니다. 이 설정에서는 Llama-3-8B-Instruct로 planning과 요약을 하고, **CoT와 파인튜닝은 적용하지 않았습니다**. DPR로 predicate를 순위화해 상위 30개를 남겼습니다(평균 입력 predicate 53.2개).
- **QALD-10-en, WebQSP, AdvHotpotQA, CWQ**: 기존 SOTA와 비교하기 위해 추가했습니다. 여기서는 요약기로 일반 GPT-4o를 썼습니다.

CRAG와 Head2Tail은 CRAG의 자동 평가 템플릿을 따르고 Llama-3.1-70B-Instruct를 채점자로 씁니다. 답을 accurate / missing / hallucination으로 나누고, hallucination에 벌점을 주는 truthfulness를 함께 봅니다.

$$T = A - H$$

부록에 따르면 이 자동 채점자의 전체 신뢰도는 98.4%입니다.

**비교 대상**: GPT-4o, Llama-3.1-70B-Instruct와 각각의 tool-use 변형, CRAG에서는 KDD Cup 2024 CRAG 상위 솔루션 apex·db3(웹 입력에 `<EMPTY>`를 넣어 KG 전용으로 맞춤), Head2Tail에서는 WikiSP, StructGPT, ToG(WikiSP와 StructGPT의 LLM 모듈은 GPT-4o로 교체)입니다.

### CRAG 결과 (Table 1)

| 모델 | Accuracy | Hallucination | Missing | Truthfulness |
| --- | --- | --- | --- | --- |
| GPT-4o | 0.341 | 0.090 | 0.569 | 0.251 |
| Llama-3.1-70B | 0.306 | 0.080 | 0.614 | 0.227 |
| GPT-4o (tool) | 0.362 | 0.047 | 0.592 | 0.315 |
| Llama-3.1-70B (tool) | 0.220 | 0.057 | 0.723 | 0.163 |
| apex | 0.652 | 0.194 | 0.154 | 0.458 |
| db3 | 0.510 | 0.173 | 0.317 | 0.337 |
| **KERAG** | **0.732** | 0.202 | **0.066** | **0.529** |

일반 LLM은 정확도가 40%에도 못 미치고, tool-use 변형은 hallucination은 조금 낮지만 missing이 55%를 넘습니다. 논문은 이를 함수 호출을 바로 이어 붙이면 계획 오류가 검색으로 번져 recall이 떨어지기 때문이라고 해석합니다. KDD Cup 솔루션은 정확도를 끌어올렸지만 hallucination이 20% 안팎입니다. KERAG는 hallucination이 apex와 비슷한 수준에서 missing을 6.6%까지 낮춰, truthfulness에서 apex보다 7.1%p 높습니다.

### Head2Tail과 SPARQL 벤치마크

Head2Tail에서 KERAG는 accuracy 0.908, truthfulness 0.860으로, GPT-4o (tool) 0.764, Llama (tool) 0.721, WikiSP 0.782, StructGPT 0.790, ToG 0.770보다 높습니다. 검색 recall도 KERAG 0.952, ToG 0.844로, 이웃 기반 탐색이 경로 기반 탐색보다 정보를 더 많이 건진다는 근거로 제시됩니다.

| 모델 | QALD-10-en | WebQSP | AdvHotpotQA | CWQ |
| --- | --- | --- | --- | --- |
| Prior SOTA | 0.454 | 0.821 | 0.354 | 0.704 |
| ToG | 0.502 | 0.762 | 0.263 | 0.695 |
| ToG-2 | 0.541 | 0.811 | 0.429 | - |
| **KERAG** | **0.558** | **0.843** | **0.461** | 0.702 |

CWQ에서는 기존 SOTA(0.704)와 비슷한 수준이고, 나머지 세 데이터셋에서는 가장 높습니다. 베이스라인 수치는 ToG·ToG-2 논문에서 가져온 것입니다.

## 4. Ablation과 분석

| 변형 (CRAG) | Accuracy | Hallucination | Missing | Truthfulness |
| --- | --- | --- | --- | --- |
| KERAG | 0.732 | 0.202 | 0.066 | 0.529 |
| − multihop (1홉만) | 0.587 | 0.112 | 0.301 | 0.474 |
| − filter | 0.721 | 0.232 | 0.047 | 0.490 |
| − finetuning | 0.626 | 0.173 | 0.201 | 0.453 |
| − CoT | 0.649 | 0.348 | 0.003 | 0.301 |

- **멀티홉**을 빼면 missing이 0.066에서 0.301로 늘고 truthfulness가 0.055 떨어집니다. 반대로 hallucination은 0.112로 낮아집니다. 더 많이 가져오면 노이즈도 늘어난다는 뜻입니다.
- **필터**를 빼면 hallucination이 0.232로 올라가 truthfulness가 0.039 떨어집니다. 필터가 노이즈를 줄인다는 것을 보여 줍니다.
- **파인튜닝**을 빼면 accuracy가 0.106, truthfulness가 0.076 떨어지고 missing이 0.201로 늘어납니다.
- **CoT**를 빼고 일반 tuned 요약기를 쓰면 missing은 거의 0이지만 hallucination이 0.348로 치솟아 truthfulness가 0.301까지 떨어집니다. 하락폭이 가장 커서, 논문도 CoT 요약기와 파인튜닝 데이터 생성 방식을 가장 큰 기여 요인으로 꼽습니다.

**그 밖의 분석**

- **head/torso/tail 강건성**: GPT-4o와 Llama는 tail로 갈수록 성능이 크게 떨어지지만, KERAG는 CRAG에서 truthfulness가 0.535 / 0.527 / 0.527로 거의 일정합니다. Head2Tail에서는 오히려 head(0.816)가 가장 낮은데, 논문은 head 엔티티의 지식 과부하와 모호한 엔티티 이름을 원인으로 듭니다.
- **멀티 엔티티 확장**: CRAG에서 여러 엔티티가 나오는 유일한 유형인 comparison 질문에서, 주제 엔티티를 여러 개 고르도록 확장하자 truthfulness가 0.700에서 0.750으로 올랐습니다.
- **백본 교체**: 70B를 8B로 바꾸면 truthfulness가 0.529에서 0.505로 조금 떨어지고, DeepSeek-V3(DeepSeek-chat)로 바꾸면 0.647까지 올라갑니다.
- **오류 분석**: CRAG에서 검색 recall은 0.967인데 요약 정확도는 0.757이라 주된 오류는 요약 단계에 있습니다. Head2Tail은 엔티티 링킹 정확도 0.957, 검색 recall 0.952로 엔티티 링킹과 요약이 주된 오류원입니다.
- **지연 시간**: 평균 추론 시간은 CRAG에서 8.55초로 apex(6.96초)보다 조금 길고, Head2Tail에서는 3.18초로 StructGPT(4.46초)나 ToG(4.96초)보다 짧습니다.

## 5. 한계

- 평가는 CRAG, Head2Tail, QALD-10-en, WebQSP, AdvHotpotQA, CWQ에 한정되어, 특성이 다른 KG나 도메인에서 어떨지는 알 수 없습니다.
- 다단계 파이프라인이라 단계 사이에서 **오류가 전파**될 위험이 있습니다.
- 오류 분석상 엔티티 링킹이 주요 오류원이지만, 별도의 엔티티 링킹 기법은 다루지 않았습니다. 저자들은 기존 엔티티 링킹 방법을 전처리 단계로 붙이면 된다고 봅니다.

## 정리

- "필요한 것만 정확히 가져오기"에서 "**넓게 가져오고 걸러서 요약하기**"로 관점을 바꾼 것이 핵심이고, 스키마 수준 필터링 덕분에 넓게 가져오는 비용도 통제합니다.
- ablation에서 CoT 요약기를 빼면 truthfulness가 0.529에서 0.301로 떨어질 정도로, 검색만큼이나 **요약기 쪽 추론과 파인튜닝**이 성능을 좌우합니다.
- 읽으면서 눈에 띈 점은 설정이 벤치마크마다 꽤 다르다는 것입니다. CoT 파인튜닝은 CRAG에서만 쓰였고, Head2Tail은 Llama-3-8B, QALD-10-en 등은 GPT-4o 요약기를 썼으며, Table 3의 베이스라인 수치는 다른 논문에서 가져온 것입니다. 숫자를 비교할 때는 이 차이를 함께 보는 편이 좋겠습니다.

**키워드**: KERAG, KG-RAG, KGQA, Knowledge Graph, Semantic Parsing, Retrieval-Filter-Summarization, Multi-hop Retrieval, Chain-of-Thought, SFT, LoRA, CRAG, Head2Tail, DBpedia, ToG, Truthfulness
