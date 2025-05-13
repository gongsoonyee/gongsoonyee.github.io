---
layout: post
title: "[논문리뷰] DAT: Dynamic Alpha Tuning for Hybrid Retrieval in Retrieval-Augmented Generation"
date: 2025-05-13 12:00:00 +0900
description: "BM25와 dense 검색의 top-1 결과를 LLM이 채점하고 그 점수로 질의마다 hybrid 가중치 α를 다시 정하는 DAT를, 수식과 SQuAD·DRCD 실험 결과 중심으로 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
image: assets/images/2025-05-13-paper-review-dat-hybrid-retrieval/fixed-alpha-vs-dat.png
math: true
---

2025년 5월 13일 · @gongsoonyee

**DAT(Dynamic Alpha Tuning)**는 RAG의 hybrid retrieval에서 BM25와 dense 검색을 섞는 가중치 $$\alpha$$를 고정하지 않고 **질의마다 새로 정하는** 방법입니다. 두 검색기가 각각 1등으로 가져온 문서(top-1)를 LLM이 0~5점으로 채점하고, 그 두 점수를 정규화해 해당 질의의 $$\alpha$$를 계산합니다. 별도 학습 없이 검색 시점에 동작하며, 부록의 프롬프트 기준으로는 두 문서를 한 번의 LLM 호출에 함께 넣어 채점합니다.

## 1. 문제 의식: 고정 가중치 hybrid retrieval

BM25는 단어 빈도 기반이라 키워드가 정확히 겹칠 때 강하고, dense retrieval은 임베딩 유사도 기반이라 단어가 달라도 의미가 비슷한 문서를 잘 찾습니다. 그래서 둘을 섞는 hybrid retrieval이 각각을 단독으로 쓸 때보다 낫다는 것은 이미 잘 알려져 있습니다.

문제는 섞는 비율입니다. 보통은 검증 데이터에서 offline tuning으로 $$\alpha$$ 하나를 정하고, 이후 모든 질의에 그대로 씁니다. 하지만 어떤 질의는 키워드 매칭이, 어떤 질의는 의미 매칭이 유리하고, 그 균형은 질의 특성과 knowledge base 구조에 따라 크게 달라집니다. LlamaIndex처럼 질의를 fact-seeking, concept-seeking 같은 유형으로 나눠 유형별 $$\alpha$$를 주는 시도도 있지만, 이 역시 정해진 범주에 고정 가중치를 붙이는 방식이라 개별 질의와 knowledge base 사이의 관계는 보지 못합니다.

논문은 이런 가설도 던집니다. 많은 질의가 실제로는 극단값(순수 BM25나 순수 dense)에서 더 좋은 결과를 낸다면, 평균적으로 최적처럼 보이는 $$\alpha = 0.5$$ 같은 절충값이 개별 질의 대부분에는 오히려 최적이 아닐 수 있다는 것입니다.

## 2. 배경: 점수 정규화와 융합

DAT는 기존 hybrid retrieval의 융합 틀을 그대로 씁니다. BM25 점수와 dense 검색의 cosine similarity는 스케일이 다르므로, Weaviate의 relativeScoreFusion처럼 먼저 각 검색기의 후보 집합 안에서 min-max scaling을 합니다.

$$\tilde{S}_{\text{dense}}(q,d) = \frac{\mathrm{Sim}_{\text{dense}}(q,d) - \min_{d'} \mathrm{Sim}_{\text{dense}}(q,d')}{\max_{d'} \mathrm{Sim}_{\text{dense}}(q,d') - \min_{d'} \mathrm{Sim}_{\text{dense}}(q,d')}$$

$$\tilde{S}_{\text{BM25}}(q,d) = \frac{\mathrm{BM25}(q,d) - \min_{d'} \mathrm{BM25}(q,d')}{\max_{d'} \mathrm{BM25}(q,d') - \min_{d'} \mathrm{BM25}(q,d')}$$

여기서 $$d'$$는 각각 dense, BM25 검색 결과 집합 $$D_{\text{dense}}(q)$$, $$D_{\text{BM25}}(q)$$ 안의 문서이고, 정규화된 점수는 $$[0,1]$$ 범위입니다. 고정 가중치 hybrid는 이를 다음처럼 합칩니다.

$$R(q,d) = \alpha \cdot \tilde{S}_{\text{dense}}(q,d) + (1-\alpha) \cdot \tilde{S}_{\text{BM25}}(q,d)$$

즉 $$\alpha = 1$$이면 dense만, $$\alpha = 0$$이면 BM25만 쓰는 셈입니다. DAT가 바꾸는 것은 이 $$\alpha$$를 질의의 함수 $$\alpha(q)$$로 만드는 부분뿐입니다.

## 3. DAT의 방법

![고정 α 방식(위)과 DAT(아래) 비교. DAT는 두 검색기의 top-1 문서를 LLM이 채점해 질의마다 α를 정한다 (출처: Hsu et al., 2025, Fig. 1)]({{ '/assets/images/2025-05-13-paper-review-dat-hybrid-retrieval/fixed-alpha-vs-dat.png' | relative_url }})

### ① 두 검색기의 top-1만 LLM이 채점

질의 $$q$$가 들어오면 dense 검색의 1등 문서 $$d_{v,1}$$과 BM25의 1등 문서 $$d_{b,1}$$을 가져옵니다. 저자들은 이 두 문서를 "이 질의에 대해 각 검색기가 얼마나 잘 작동하는지"를 보여주는 대표 지표로 봅니다. 여러 문서를 평가하지 않고 top-1만 보므로 비용이 작다는 것이 설계 의도입니다.

LLM은 채점 함수 $$S(q,d) = f_{\text{LLM}}(q,d)$$ 역할을 하며, $$\{0,1,2,3,4,5\}$$ 중 하나의 점수를 줍니다. 루브릭은 "이 문서가 정답인가"뿐 아니라 "**정답이 top-2, top-3 근처에 있을 가능성**"까지 보도록 짜여 있습니다.

- **5점 (Direct hit)**: 문서가 질문에 직접 답함
- **3~4점 (Good wrong result)**: 정답은 아니지만 관련 개체·사건·부분 답을 담고 있어 개념적으로 가까움. 정답이 근처에 있을 가능성이 높음 (매우 가까우면 4, 어느 정도면 3)
- **1~2점 (Bad wrong result)**: 키워드는 겹치지만 맥락이 다른, 느슨하게 관련되었지만 오해를 부르는 결과 (정답이 근처에 있을 가능성이 조금 있으면 2, 낮으면 1)
- **0점 (Completely off-track)**: 전혀 무관함

부록의 프롬프트를 보면 질문과 두 top-1 결과를 한 번에 넣고, "dense 점수 BM25 점수" 형태의 정수 두 개만 출력하게 합니다(예: `3 4`). 이렇게 얻은 점수를 $$S_v(q)$$(dense), $$S_b(q)$$(BM25)라 합니다.

### ② 질의별 α 계산

두 점수로 $$\alpha(q)$$를 다음 규칙에 따라 정합니다.

$$
\alpha(q) =
\begin{cases}
0.5, & S_v(q) = 0 \text{ and } S_b(q) = 0 \\
1.0, & S_v(q) = 5 \text{ and } S_b(q) \neq 5 \\
0.0, & S_b(q) = 5 \text{ and } S_v(q) \neq 5 \\
\dfrac{S_v(q)}{S_v(q) + S_b(q)}, & \text{otherwise}
\end{cases}
$$

- 둘 다 0점(둘 다 실패)이면 반반으로 섞습니다.
- 한쪽만 5점(direct hit)이면 그쪽 검색기만 씁니다.
- 그 밖에는 점수 비율로 비례 배분합니다. 둘 다 5점인 경우도 이 식에 따라 0.5가 됩니다.

안정성과 구현 일관성을 위해 최종 $$\alpha(q)$$는 **소수 첫째 자리로 반올림**합니다.

### ③ 최종 융합

$$R(q,d) = \alpha(q) \cdot \tilde{S}_{\text{dense}}(q,d) + (1-\alpha(q)) \cdot \tilde{S}_{\text{BM25}}(q,d)$$

이 점수로 문서를 정렬해 top-K를 생성 모델에 넘깁니다. 식의 모양은 고정 가중치 hybrid와 같고, $$\alpha$$만 질의마다 다릅니다.

### 채점 예시

논문 6장의 사례가 동작을 잘 보여줍니다.

- **SQuAD** "What gun did the Royal Navy start using?": dense top-1은 20세기 초 지상·해상용 대(對)비행선 포 이야기(3점), BM25 top-1은 미군 포병 이야기(2점)였습니다. $$\alpha = 3/(3+2) = 0.6$$으로 dense 쪽에 무게가 실립니다.
- **DRCD**(물 분자의 양성자가 고온에서 지르코늄과 무산소 산화 반응을 하면 무엇이 생기는가): dense top-1은 수소 이온 설명(3점), BM25 top-1은 철과 강철이 같은 방식으로 산화되며 수소가 생기는 반응(4점)이었습니다. $$\alpha = 3/7 \approx 0.43$$이 반올림되어 0.4가 됩니다.

## 4. 실험

### 설정

- **데이터셋**: 영어 SQuAD와 번체 중국어 기계독해 데이터셋 DRCD. 원본에서 기사를 무작위로 뽑아 그 기사의 모든 문단과 질문을 넣되, 질문 수가 3,000개에 가까워지면 멈추는 방식으로 평가 코퍼스를 만들었습니다. 과제는 질문마다 정답 span이 들어 있는 문단을 찾는 것입니다.
- **Hybrid-sensitive 부분집합**: 많은 질의는 $$\alpha$$를 어떻게 바꿔도 결과가 같습니다. 그래서 BM25와 dense의 순위가 다르고, $$\alpha$$ 선택에 따라 정답 문단이 1위에 오느냐가 달라지는 질의만 따로 모았습니다.

| 데이터셋 | 기사 | 문단 | 질문 | Hybrid-sensitive |
|---|---|---|---|---|
| SQuAD | 13 | 585 | 2,976 | 1,111 |
| DRCD | 318 | 908 | 3,000 | 1,523 |

- **지표**: Precision@1, MRR@20. 추가로 질의별 최적 $$\alpha$$(정답 문단의 순위를 가장 높이는 값)를 얼마나 맞혔는지 보는 alpha selection accuracy도 보고합니다.
- **베이스라인**: BM25 Only($$\alpha=0$$), Dense Only($$\alpha=1$$, `text-embedding-3-large` 임베딩), Fixed Hybrid. 고정 $$\alpha^*$$는 0부터 1까지 0.1 간격 grid search로 찾았고, 두 데이터셋의 검증 세트 모두에서 **0.6**이 최적이었습니다. DRCD의 BM25 토큰화에는 `ckiplab/albert-base-chinese` tokenizer를 썼습니다.
- **채점 LLM**: GPT-4o(약 200B로 추정), GPT-4o-mini(약 8B로 추정), DeepSeek-R1-Distill-Qwen-14B. 파라미터 수는 저자가 다른 논문의 추정치를 인용한 것입니다.

### 결과

| 방법 | SQuAD 전체 P@1 | SQuAD 전체 MRR@20 | DRCD 전체 P@1 | DRCD 전체 MRR@20 | SQuAD sensitive P@1 | DRCD sensitive P@1 |
|---|---|---|---|---|---|---|
| BM25 Only | 0.7594 | 0.8223 | 0.7630 | 0.8134 | 0.3906 | 0.5555 |
| Dense Only | 0.7396 | 0.8119 | 0.5743 | 0.6708 | 0.3375 | 0.1838 |
| Fixed Hybrid (α=0.6) | 0.8461 | 0.8997 | 0.8113 | 0.8619 | 0.6229 | 0.6507 |
| DAT (R1-Distill-Qwen-14B) | 0.8663 | 0.9079 | 0.8347 | 0.8711 | 0.6769 | 0.6967 |
| DAT (GPT-4o-mini) | 0.8676 | 0.9093 | 0.8417 | 0.8796 | 0.6805 | 0.7104 |
| DAT (GPT-4o) | **0.8740** | **0.9130** | **0.8440** | **0.8807** | **0.6976** | **0.7150** |

- **전체 데이터셋**: 세 DAT 변형이 모두 Fixed Hybrid보다 좋았습니다. SQuAD에서는 가장 작은 14B 모델로도 P@1이 약 2%p 올랐고, DRCD에서는 GPT-4o가 약 3.3%p 올렸습니다. Alpha selection accuracy도 SQuAD에서 GPT-4o 0.9234(고정 0.8975), DRCD에서 GPT-4o-mini 0.9013(고정 0.8623)으로 더 높았습니다.
- **Hybrid-sensitive 부분집합**: 차이가 더 커집니다. GPT-4o는 Fixed Hybrid 대비 P@1을 SQuAD에서 약 7.5%p, DRCD에서 약 6.4%p 올렸고, 14B 모델도 각각 약 5.4%p, 4.6%p 올렸습니다. 이 부분집합에서 alpha selection accuracy는 Fixed Hybrid가 약 0.73(SQuAD 0.7255, DRCD 0.7288)인 반면, DAT는 SQuAD에서 GPT-4o 0.7948, DRCD에서 GPT-4o-mini 0.8056이었습니다.
- **데이터셋별 성향**: SQuAD에서는 dense가 비교적 잘했지만 DRCD에서는 BM25가 훨씬 강했습니다(전체 P@1 0.7630 vs 0.5743). DAT는 두 경우 모두에서 질의별로 $$\alpha$$를 조정해 적응했다는 것이 저자들의 해석입니다.
- 채점 모델 크기에 따른 차이는 크지 않습니다. 대부분 GPT-4o가 가장 좋지만, DRCD의 alpha selection accuracy처럼 GPT-4o-mini가 근소하게 앞서는 경우도 있습니다.

## 5. 한계

- 저자들이 직접 밝힌 한계는 **LLM 채점에 따른 계산 오버헤드**입니다. top-1만 평가해 비용을 줄였지만, 실제 서비스에서는 지연 시간과 비용이 늘어날 수 있습니다. 저자들은 모델과 하드웨어가 발전하면 이 제약이 줄어들 것으로 봅니다.
- 다만 논문에는 지연 시간이나 비용을 실제로 잰 수치가 없어서, 오버헤드가 어느 정도인지는 독자가 판단하기 어렵습니다.
- 실험은 SQuAD와 DRCD 두 데이터셋, 각각 약 3,000개 질문 규모이고, dense 쪽 임베딩 모델도 `text-embedding-3-large` 하나뿐입니다. 서론에서 질의별 성능 분산이 줄어든다고 언급하지만, 본문에 이를 직접 보여주는 분석은 없습니다.

## 정리

- DAT의 핵심은 "어느 검색기가 이 질의에 맞는가"를 질의 유형이 아니라 **그 질의로 실제 검색된 top-1 결과**를 보고 판단한다는 점입니다. 기존 융합 식은 그대로 두고 $$\alpha$$만 질의별로 바꾸므로 기존 hybrid 파이프라인에 붙이기 쉽습니다.
- 효과는 $$\alpha$$ 선택이 결과를 바꾸는 hybrid-sensitive 질의에서 가장 크게 나타나며(P@1 최대 약 7.5%p), 14B 오픈소스 모델로 채점해도 고정 가중치보다 일관되게 좋았습니다.
- 개인적으로는 결론 자체보다 "정답이 top-2, top-3 근처에 있을 가능성"까지 채점하게 한 루브릭이 실용적인 아이디어로 보였습니다. 다만 hybrid-sensitive 부분집합은 정답 문단을 알아야 고를 수 있는 집합이라, 실제 서비스에서 체감할 개선 폭은 전체 데이터셋 기준 수치(P@1 약 2~3%p)를 기준으로 보는 편이 현실적이라고 생각합니다.

**키워드**: DAT, Dynamic Alpha Tuning, Hybrid Retrieval, RAG, BM25, Dense Retrieval, LLM-as-a-judge, Min-max Normalization, relativeScoreFusion, SQuAD, DRCD, Precision@1, MRR@20, GPT-4o, DeepSeek-R1-Distill-Qwen-14B
