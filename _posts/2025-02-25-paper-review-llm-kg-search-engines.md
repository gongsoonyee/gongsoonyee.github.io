---
layout: post
title: "[논문리뷰] Large Language Models, Knowledge Graphs and Search Engines: A Crossroads for Answering Users' Questions"
date: 2025-02-25 12:00:00 +0900
description: "검색엔진, 지식 그래프, LLM을 사용자 정보 요구의 관점에서 비교하고, 질문 유형 분류와 세 기술을 결합하는 연구 로드맵을 제안한 position paper를 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
image: assets/images/2025-02-25-paper-review-llm-kg-search-engines/se-kg-llm-venn.png
---

2025년 2월 25일 · @gongsoonyee

이 논문은 **검색엔진(SE)**, **지식 그래프(KG)**, **대규모 언어 모델(LLM)**을 경쟁 관계가 아니라 **서로를 보완하는 기술**로 봅니다. 저자들은 그동안 논의에서 빠져 있던 **사용자 관점**에서 **사용자 정보 요구 분류(taxonomy)**를 만들고, 이를 기준으로 세 기술의 장단점과 결합 가능성을 정리해 앞으로의 연구 로드맵을 제시합니다. 실험 논문이 아니라 사례와 표로 논증하는 position paper입니다.

## 1. 문제 의식: LLM 혼자서는 왜 부족한가

논문은 두 가지 사례로 시작합니다.

- **"라틴아메리카에서 태어난 튜링상 수상자는?"**: 세 LLM에 물었더니 하나는 튜링상을 받은 적 없는 인물을 답했고, 하나는 이탈리아 태생 수상자를 포함했으며, 하나는 "없다"고 답했습니다. 정답은 Manuel Blum 한 명입니다.
- **"라틴아메리카 태생 ACM Fellow는?"**: LLM이 "5개 사이트를 검색했다"며 세 명을 답했지만 모두 공식 ACM Fellow 명단에 없었습니다. RAG를 써도 이런 long-tail 질문은 틀릴 수 있다는 예입니다. 유럽 Fellow를 물으면 다섯 명을 맞게 답하지만, 전체 목록을 요구해도 더 내놓지 못했습니다(ACM 사이트 기준 201명).

이로부터 LLM의 근본적 한계 네 가지를 꼽습니다.

1. **Hallucination**: 사실이나 데이터에 근거하지 않은 내용을 지어냅니다.
2. **Opaqueness**: 어떤 출처를 어떻게 조합했는지 알기 어렵습니다.
3. **Staleness**: 학습 비용 때문에 최신 상태를 유지하기 어렵습니다.
4. **Incompleteness**: 확률적 특성상 "최선의 노력" 답을 줄 뿐, 완전한 목록을 나열하지 못하는 경우가 많습니다.

저자들은 LLM이 KG를 쓸모없게 만들 것이라는 일부 주장(Suri et al.)에 동의하지 않고, LLM과 KG가 서로를 보완한다는 쪽에 공감대와 연구가 늘고 있다고 말합니다.

## 2. SE vs. KG vs. LLM: 15가지 차원의 비교

논문의 Table 1은 세 기술을 15개 차원에서 비교합니다. 여기서 LLM은 RAG 같은 결합 없이 **단독**으로 봅니다. 주요 항목을 옮기면 다음과 같습니다.

| 차원 | SE | KG | LLM |
|---|---|---|---|
| Correctness | + 코퍼스 저장 / − noisy content | + 코퍼스 저장, 정밀한 연산자 | − 코퍼스를 추상화, hallucination |
| Coverage | + 넓은 coverage | + 도메인 특화 / − 고르지 않은 coverage | + 넓은 coverage / − long tail에 약함 |
| Completeness | + 완전한 결과 / − 범위 불명확 | + 완전한 답 / − 범위 불명확 | − 누락된 결과, 범위 불명확 |
| Freshness | + 빠른 업데이트 | + 폐기(deprecation) 가능 / − 구조화 지연 | − 느린 업데이트, cold start |
| Synthesis | − 통합·종합 불가 | + 데이터 통합·종합 | + 텍스트 통합·종합 |
| Transparency | + provenance / − 불투명한 순위 | + 알고리즘적, provenance | − black box, provenance 없음 |
| Usability | + 자연어 | − 구조화된 복잡한 질의 필요 | + 자연어, 대화형 |
| Efficiency | + 검색 기반 | + 검색 기반 / − 복잡한 질의 | − 추론 기반, 학습 비용 큼 |
| Personalization | − 제한된 문맥 | − 제한된 문맥, 개인화 어려움 | + in-context learning, 개인화 |

표에 넣지 않은 나머지 차원(Generation, Coherency, Refinability, Fairness, Expressivity, Multilingualism)에서 눈에 띄는 설명은 이렇습니다.

- **Coherency**: KG와 SE는 "섬인 나라"와 "나라인 섬"처럼 의미가 같은 질의의 **동치(query equivalence)**나 **포함 관계(containment)**를 증명할 수 있지만, LLM은 두 질의에 일관된 답을 줄지 미리 알 수 없습니다.
- **Refinability**: KG와 SE의 오류는 쓰기 권한이 있는 사용자가 입력 데이터를 고치면 되지만, LLM은 학습 데이터를 고쳐 재학습해도 고쳐진다는 보장이 없고, 파라미터 편집 연구도 원하는 효과를 보장하는 원리적 방법은 없습니다.
- **Efficiency**: LLM은 검색이 아니라 추론으로 답하기 때문에 "베네수엘라의 수도는?" 같은 단순한 요청도 비쌉니다. 대규모 GPU를 쓰는 LLM과 달리 대부분의 KG 질의는 CPU 코어 하나로 처리되어, 비슷한 요청에 드는 비용이 수 자릿수 차이 납니다.
- **Multilingualism**: KG는 그래프 추상화 덕분에 언어에 거의 독립적이지만, 노드와 엣지에 각 언어의 이름과 설명을 (주로 수작업으로) 붙여야 합니다.

## 3. 사용자 정보 요구의 분류

논문의 핵심 기여입니다. 기존 벤치마크의 분류는 사실 질문에 치우쳐 있었기 때문에, 저자들은 더 넓은 범위의 질문을 4개 범주, 14개 하위 범주로 나눕니다(Table 2).

### Facts: 객관적이고 검증 가능한 정보

- **Popular**: 많이 찾는 단순한 사실("영화 Spotlight의 감독은?"). 세 기술 모두 잘 풀지만, LLM은 학습 이후의 정보에 약하고 가끔 hallucination을 냅니다.
- **Long-Tail**: 드물게 찾는 사실("Sunflower Galaxy에서 가장 가까운 은하는?"). SE와 LLM은 어려워하고, 도메인 특화 KG가 도움이 됩니다.
- **Dynamic**: 실시간으로 바뀌는 답(주가, 진행 중인 경기 점수). SE가 강하고, KG(데이터 스트림을 쓰지 않을 때)와 LLM은 지연 때문에 어렵습니다.
- **Multi-hop**: 여러 관계를 엮어야 하는 질문(라틴아메리카 태생 튜링상 수상자). KG의 join과 path 질의가 강점을 보입니다.
- **Analytical**: 사실들로부터 새로운 수치를 계산해야 하는 질문("50세 미만 미국 의회 의원은 몇 명?"). 텍스트에는 형식적 datatype이 없어 SE와 LLM은 어렵고, 집계 연산을 쓰는 KG가 강합니다.

### Explanations: 무엇인지, 왜 그런지에 대한 설명

- **Commonsense**("뱀은 어떻게 움직이나?"): SE와 LLM이 강하며, LLM은 대화로 더 캐물을 수 있습니다.
- **Causal**("1518년 춤 전염병의 원인은?"): 잘 알려진 현상은 SE와 LLM이 잘 다루지만, 인과는 미묘해서 KG의 구조화된 형태로 담기 어렵습니다.
- **Exploratory**("Williamina Fleming은 누구인가?"): 세 기술이 상호 보완적입니다. SE는 권위 있는 출처를, LLM은 대화형 탐색을, KG는 faceted browsing, 경로 탐색 같은 그래프 기반 탐색 기능을 제공합니다.

### Planning: 행동이나 결정을 돕는 정보

- **Instructive**("윈저 노트는 어떻게 매나?"): 영상이나 이미지까지 이어지는 SE가 강합니다. KG는 절차적 지식을 거의 담지 않습니다. 예컨대 Wikidata에는 요리와 재료는 있지만 조리법은 없습니다.
- **Recommendation**("안드로이드용 카드 게임 추천"): SE는 다양한 결과를, LLM은 종합과 대화를 제공하고, KG에는 추천 기능 자체가 없습니다.
- **Spatio-temporal**("디즈니랜드 근처 자정까지 여는 태국 식당은?"): 세 기술 모두 들쭉날쭉합니다. KG는 지리 정보와 공간 연산자를 갖췄지만 최신성이 떨어질 수 있습니다.

### Advice: 일반적인 조언

**Lifestyle**, **Cultural**("캐나다에서 바텐더에게 팁을 줘야 하나?"), **Philosophical** 질문은 SE의 다양한 결과와 LLM의 종합이 잘 맞고, KG는 간접적으로만 쓸모가 있습니다. 다만 Cultural 질문에서 LLM은 특정 문화적 관점에 치우칠 수 있다고 지적합니다.

이 밖에 모든 유형에 걸친 고려 사항으로 **deixis**("나보다 어린"처럼 사용자 문맥으로 풀어야 하는 표현과 프라이버시), 다국어, 멀티미디어, **false premise**("JFK는 언제 자살했나?"), 모호성("Springfield 시장은?"), 논쟁적 주제를 들고, 답의 검증과 provenance는 SE와 KG에서는 가능하지만 LLM에서는 훨씬 복잡하다고 덧붙입니다.

## 4. 연구 방향: 세 기술을 어떻게 결합할까

논문은 Venn 다이어그램(Figure 3)으로 두 기술씩의 결합 여섯 가지와 세 기술의 결합을 제시합니다.

![검색엔진, 지식 그래프, LLM을 결합하는 방식을 나타낸 Venn 다이어그램 (출처: Hogan et al., 2025, Fig. 3)]({{ '/assets/images/2025-02-25-paper-review-llm-kg-search-engines/se-kg-llm-venn.png' | relative_url }})

### 4.1 LLM 보강

- **KG for LLM (Curated Knowledge)**: 학습 데이터에 entity markup이나 type을 주입하거나, LLM 파라미터와 KG embedding을 함께 학습하거나, 추론 시 KG triple을 prompt에 넣거나, LLM 출력을 KG로 사후 검증합니다. KG의 고르지 않은 coverage와 entity disambiguation이 과제입니다.
- **SE for LLM (RAG)**: 검색한 문서를 context window에 넣어 freshness, long-tail 질문, 출처 제시를 개선합니다. 생성 중 필요할 때마다 반복 검색하는 **Active RAG**도 언급합니다.

### 4.2 SE 보강

- **LLM for SE (AI-Assisted Search)**: 입력 쪽에서는 대화형 질의와 conversational IR을, 출력 쪽에서는 직접 답변과 요약을 제공합니다. 다만 **효율이 걸림돌**이 될 수 있다고 봅니다.
- **KG for SE (Semantic Search)**: knowledge panel을 넘어, "오늘의 EU 정부 수반 관련 뉴스"처럼 "EU heads of government"를 type으로 해석해 KG에서 해당 인물을 나열한 뒤 그들의 뉴스를 찾는 식의 활용을 제안합니다.

### 4.3 KG 보강

- **LLM for KG (Knowledge Generation)**: "Language Models as Knowledge Bases?" 이후 LLM으로 KG를 만드는 연구가 이어졌지만, 생성된 사실 규모는 최신 KG(예: Wikidata의 1억 개 entity, 10억 개 사실)보다 세 자릿수 이상 작고 정확도도 KG 기준(95~99%)에 못 미칩니다. 그래서 KG를 다시 만들기보다 **빈 곳을 전략적으로 채우는** 방향과, KG가 담기 어려운 미묘한 지식을 표현하는 데 LLM을 쓰는 방향을 제안합니다.
- **SE for KG (Knowledge Refinement)**: 웹에서 새 사실을 반영하고 낡은 사실을 폐기하며, 증거를 찾아 검증합니다. 특히 KG는 **Open World Assumption**을 따르므로 "Blum이 ACM Fellow 목록에 없다"는 것이 거짓인지 누락인지 알 수 없는데, 웹 문서가 이를 가려 줄 수 있습니다.

### 4.4 KG + LLM + SE: 네 단계

1. **Augmentation**: 주 기술 하나를 나머지 둘로 보강합니다(예: SE + LLM for KG, RAG를 이용한 knowledge generation).
2. **Ensemble**: 세 기술을 대등하게 두고, LLM 기반 자연어 인터페이스가 질문 유형에 따라 multi-hop은 KG로, commonsense는 LLM으로, 뉴스는 SE로 보냅니다.
3. **Federation**: 각 구성 요소가 하위 작업을 다른 구성 요소에 다시 위임합니다. 언제 어떤 API를 부를지, 입력값을 어떻게 추론하고 출력을 어떻게 소화할지가 과제이며, Wikifunctions 같은 함수 라이브러리도 활용할 수 있다고 봅니다.
4. **Amalgamation**: 자연어와 구조화된 지식을 하나의 neural representation으로 합치고, "Turing award" 같은 토큰을 LLM 생성, KG 질의, SE 검색에서 일관되게 쓰는 단계입니다. 인기 entity는 LLM과 KG로, long tail은 KG와 SE로 다루는 "dual neural knowledge" 아이디어도 제시합니다.

목표는 Table 1의 +는 최대한 살리고 −는 최대한 줄이는 것입니다.

## 정리

- 저자들의 결론은 SE는 가장 넓고 최신이지만 종합하지 못하고, KG는 정밀하고 투명하지만 coverage와 freshness가 약하며, LLM은 그 사이에서 종합에 강하지만 long tail, hallucination, 투명성에 약하다는 것입니다.
- 질문 유형 분류는 "어떤 기술이 더 낫나"를 "**어떤 질문에** 어떤 기술이 맞나"로 바꿔 보게 해 줍니다. Multi-hop과 Analytical은 KG 쪽, Explanations와 Advice는 SE와 LLM 쪽이라는 구도가 분명합니다.
- 개인적으로는 실험 없이 사례와 표로 논증하는 글이라, Table 1과 2의 +/−는 정량 평가가 아니라 저자들의 판단이라는 점을 감안하고 읽는 것이 좋겠습니다. 그래도 RAG 설계에서 "검색해서 넣는다" 이전에 질문 유형부터 나눠 보자는 출발점으로는 유용했습니다.

**키워드**: Large Language Models, Knowledge Graphs, Search Engines, User Information Needs, Taxonomy, RAG, Active RAG, Semantic Search, Knowledge Generation, Knowledge Refinement, Open World Assumption, Ensemble, Federation, Amalgamation, Wikidata
