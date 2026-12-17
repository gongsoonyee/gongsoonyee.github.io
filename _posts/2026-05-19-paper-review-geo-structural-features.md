---
layout: post
title: "[논문리뷰] Structural Feature Engineering for Generative Engine Optimization: How Content Structure Shapes Citation Behavior"
date: 2026-05-19 12:00:00 +0900
description: "문서 구조를 macro·meso·micro 세 층위로 나눠 정량화하고, 의미는 유지한 채 구조만 바꿔 생성형 검색 엔진의 인용률을 높이는 GEO-SFE 프레임워크와 6개 엔진 실험 결과를 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, LLM, 자연어 처리 ]
image: assets/images/2026-05-19-paper-review-geo-structural-features/geo-sfe-framework.png
math: true
---

2026년 5월 19일 · @gongsoonyee

**GEO(Generative Engine Optimization)**는 ChatGPT나 Perplexity처럼 검색 결과를 링크 목록 대신 답변으로 생성하고 출처를 골라 인용하는 생성형 엔진에서, 내 콘텐츠가 더 자주, 더 눈에 띄게 인용되도록 최적화하는 일입니다. 이 논문(Junwei Yu, Yang MuFeng, Yepeng Ding, Hiroyuki Sato)은 기존 GEO 연구가 통계·인용문 추가 같은 **의미(semantic) 수정**에 집중했다는 점을 지적하고, 내용은 그대로 둔 채 **구조만** 바꿔도 인용이 늘어나는지를 다루는 **GEO-SFE(Structural Feature Engineering for GEO)** 프레임워크를 제안합니다. 6개 생성형 엔진에서 인용률이 평균 17.3% 올랐다고 보고합니다.

## 1. 문제 의식

논문은 검색의 가치가 "클릭"에서 "인용"으로 옮겨 가고 있다고 봅니다. 선행 연구인 Aggarwal et al.의 GEO는 GEO-bench를 만들고, 통계·인용문·권위 있는 어조를 더하는 의미 수정으로 인용률을 최대 40%까지 높였습니다. 하지만 이런 접근은 생성형 엔진을 블랙박스로 취급하고, 헤딩 계층이나 목록·표, 강조 표시 같은 **구조적 특징**이 인용에 미치는 영향은 체계적으로 다루지 않았다는 것이 저자들의 문제 제기입니다.

그래서 논문은 문제를 다음처럼 정의합니다. 콘텐츠 집합 $$\mathcal{C}$$와 질의 분포 $$\mathcal{Q}$$가 주어졌을 때, 의미는 같게 유지하면서 생성형 엔진에서의 가시성(visibility)을 최대화하는 구조 변환 $$\mathcal{T}$$를 찾는 것입니다.

$$\mathcal{T}^{*}=\arg\max_{\mathcal{T}}\sum_{c\in\mathcal{C}}\sum_{q\in\mathcal{Q}}\mathrm{Vis}(\mathcal{T}(c),f_{GE}(q))\quad \text{s.t.}\ \mathrm{Sem}(\mathcal{T}(c))=\mathrm{Sem}(c)$$

## 2. 구조적 특징: 세 층위로 나누기

GEO-SFE는 문서 구조를 세 층위로 나누고, 층위마다 수치화할 수 있는 지표를 정의합니다.

![GEO-SFE 프레임워크 구조. Macro, Meso, Micro 세 층위의 구조적 특징과 네 단계 처리 파이프라인 (출처: Yu et al., 2026, Fig. 2)]({{ '/assets/images/2026-05-19-paper-review-geo-structural-features/geo-sfe-framework.png' | relative_url }})

### Macro-structure (문서 구조)

- **헤딩 계층**: 최대 깊이 $$d_h$$, 레벨별 섹션 비율 $$b_h$$
- **구조적 규칙성**: $$R = 1 - \sigma(\text{섹션 길이})/\mu(\text{섹션 길이})$$. 섹션 길이가 고를수록 높습니다.
- **전환 일관성** $$T_c$$: 인접 섹션 간 의미 유사도의 평균
- **내부 링크 밀도** $$L_d$$와 참조 분포 $$R_d$$

### Meso-structure (정보 청킹과 형식)

- **문단 길이 변동** $$V_p$$와 청크 안 토픽 엔트로피 $$H_c$$
- **형식 다양성** $$F_d$$: 전체 콘텐츠 단위 중 목록·표·코드 같은 구조화 요소의 비율
- **정보 밀도** $$D$$: 토큰당 정보 단위 수

### Micro-structure (문장 수준 강조)

- **강조 비율** $$E_d$$(강조된 토큰 비율)와 위치 가중 강조 $$E_p$$. 강조 형식의 가중치는 bold > italic > underline 순서입니다.
- **위치 가중 키워드 밀도** $$K_p$$: 문장 첫머리 2.0, 섹션 경계 1.5, 일반 위치 1.0의 가중치를 둡니다.
- 가독성 $$R_e$$(Flesch-Kincaid)로 사람이 읽기 어려워지지 않았는지 확인합니다.

이 지표들을 DOM/마크업 파싱으로 뽑고 z-score로 정규화해 하나의 구조 특징 벡터 $$\mathbf{SF}(c)$$로 만듭니다.

## 3. 엔진 아키텍처별 선호와 최적화

### 세 가지 아키텍처 유형

논문은 생성형 엔진을 검색과 생성이 얼마나 자주, 언제 상호작용하는지에 따라 셋으로 나눕니다.

- **Search-then-Synthesize(STS)**: 한 번 검색하고 종합하는 방식
- **Iterative Refinement(IR)**: 여러 라운드에 걸쳐 검색을 다듬는 방식
- **Integrated Search-Generation(ISG)**: 답변을 생성하면서 실시간으로 검색하는 방식

아키텍처마다 중요한 특징이 다르다며 가중치를 제시합니다. STS는 메타 구조의 명확성(0.45)과 앞부분 정보 밀도(0.30), IR은 상호 참조의 풍부함(0.41), ISG는 청크 독립성(0.38)과 형식 다양성(0.35)이 가장 큽니다. 인용 확률은 아키텍처별 가중치를 쓰는 모델로 예측하고, 여러 아키텍처를 동시에 겨냥할 때는 아키텍처 중요도 $$\alpha_{\mathcal{A}}$$로 가중합한 다목적 최적화를 풉니다.

### 다섯 가지 최적화 원칙

1. **Hierarchical Clarity**: 헤딩 깊이 $$d_h \in [3,5]$$
2. **Information Chunking**: 문단 길이 150–300단어. 300단어를 넘으면 중간 부분 attention이 31% 떨어지고, 150단어 미만이면 인용 확률이 23% 낮아진다고 설명합니다.
3. **Format Integration**: 구조화 요소 비율 $$F_d \in [0.25, 0.35]$$. 목록·표는 같은 내용의 산문보다 추출 정확도가 43% 높았지만, 0.35를 넘으면 읽기 흐름을 해친다고 봅니다.
4. **Strategic Emphasis**: 전체의 5–10%만 강조
5. **Navigation Density**: 내부 링크 밀도 $$L_d \in [0.15, 0.20]$$, 개념 그래프의 평균 경로 길이 3 미만

최적화는 macro → meso → micro 순서로 진행합니다. 섹션을 병합·분할해 헤딩 깊이를 맞추고, 문단을 토픽 경계에서 나누거나 비슷한 문단끼리 합치고, 변환 가능한 산문을 목록·표·코드 블록으로 바꾸고, 중요한 문장의 키워드에 bold/italic을 입힙니다. 각 단계 뒤에는 의미 보존 제약을 검사하고, 어기면 직전 상태로 되돌립니다. 제약은 문장 수준 BGE-M3 임베딩 cosine 유사도 > 0.95, 문단 수준 인접 문단 유사도 > 0.70, 문서 수준 LDA 토픽 분포의 JS-divergence < 0.15입니다.

## 4. 실험 설정

- **데이터**: GEO-bench에서 6개 도메인(Biography, Health, Technology, Finance, Travel, Science)의 기사 200편(도메인당 약 33편)을 뽑고, 실제 질의 377개와 짝지었습니다. 평균 기사 길이는 2,547단어입니다. 원문과 최적화본의 BGE-M3 평균 유사도는 0.843이었습니다.
- **엔진**: STS로 Google SGE와 Bing Chat, IR로 Perplexity AI와 Phind, ISG로 ChatGPT와 Claude를 썼습니다. 200편 × 6개 플랫폼 × 2개 버전(원본/최적화) = 2,400개 테스트 케이스입니다.
- **객관 지표**: 인용률(CR, 전체 질의 중 해당 콘텐츠를 인용한 질의 비율)과 가시성 점수(VS)가 주 지표이고, 인용당 추출된 사실 수(Citation Depth)와 첫 인용 위치(First Position)가 보조 지표입니다.

$$\mathrm{VS} = 0.4\cdot\text{Coverage} + 0.3\cdot\text{Position} + 0.3\cdot\text{Influence}$$

![콘텐츠가 생성형 엔진 응답에 인용된 정도를 Coverage, Position, Influence로 평가하는 흐름 (출처: Yu et al., 2026, Fig. 1)]({{ '/assets/images/2026-05-19-paper-review-geo-structural-features/citation-assessment-workflow.png' | relative_url }})

- **주관 평가**: Gemini 2.5 Pro로 G-Eval을 돌려 Relevance, Influence, Uniqueness, Subjective Position, Subjective Count, Click Probability, Diversity의 7개 차원을 매겼습니다. temperature 0.3으로 5번 샘플링해 중앙값을 씁니다.

## 5. 실험 결과

### 인용 성능

| 아키텍처 | CR 원본 (%) | CR 최적화 (%) | VS 원본 | VS 최적화 | 향상 (%) |
|---|---|---|---|---|---|
| Search-then-Synthesize | 43.7 | 52.1 | 0.401 | 0.481 | +19.2 |
| Iterative Refinement | 52.3 | 59.6 | 0.474 | 0.541 | +14.0 |
| Integrated Search-Generation | 39.1 | 46.8 | 0.358 | 0.428 | +19.7 |
| 전체 | 45.0 | 52.8 | 0.411 | 0.483 | +17.3 |

모든 아키텍처에서 p<0.001(paired t-test, n=200), Cohen's d = 0.64입니다. 향상 폭은 인용률의 상대 증가율이고(예: 52.8/45.0 ≈ 1.173), 절대값으로는 전체 인용률이 7.8%p 올랐습니다. IR은 여러 라운드 검색 덕분에 원본 인용률이 가장 높아 향상 폭이 상대적으로 작았고, STS와 ISG가 구조에 더 민감했다고 해석합니다.

### 주관 평가

7개 차원 평균이 19.5 → 23.1로 **+18.5%** 올랐습니다. 가장 크게 오른 것은 Influence(+32.0%)와 Click Probability(+31.4%)이고, 가장 작은 것은 Diversity(+7.2%)와 Uniqueness(+10.8%)였습니다.

### Ablation

| 설정 | CR (%) | VS | 하락 (%p) | 기여도 |
|---|---|---|---|---|
| 전체 최적화 | 52.8 | 0.483 | — | 100% |
| Macro 제외 | 49.3 | 0.451 | -3.5 | 44.9% |
| Meso 제외 | 49.7 | 0.455 | -3.1 | 39.7% |
| Micro 제외 | 51.6 | 0.473 | -1.2 | 15.4% |
| 원본 | 45.0 | 0.411 | -7.8 | — |

문서 전체 구조(macro)가 가장 크게 기여하고, 문장 수준 강조(micro)는 가장 작습니다. 세 층위를 각각 뺐을 때의 하락폭(3.5 + 3.1 + 1.2)이 전체 향상폭 7.8%p와 정확히 같아서, 저자들은 세 층위가 서로 거의 독립적으로 작용한다고 해석합니다.

## 6. 한계

논문에 별도의 한계 절은 없어서, 아래는 읽으면서 든 생각입니다.

- **재현에 필요한 세부가 부족합니다.** 최적화한 기사를 각 엔진의 검색 대상에 어떻게 노출시켰는지, 엔진에 언제 어떻게 질의했는지가 본문에 나오지 않습니다. 아키텍처별 특징 가중치(표 II)나 다섯 원칙의 수치 범위가 어떤 데이터에서 도출됐는지도 자세히 설명하지 않습니다.
- **의미 보존 수치가 조금 헷갈립니다.** 문장 수준 제약은 유사도 > 0.95인데, 실험에서 보고한 원문-최적화본 평균 유사도는 0.843입니다. 측정 단위가 다를 수 있지만, 본문만으로는 둘의 관계가 분명하지 않습니다.
- **의미 기반 GEO와 직접 비교하지 않습니다.** 의미 수정 방법을 "보완한다"고 말하지만, 결과 표는 원본과 GEO-SFE만 비교합니다. Aggarwal et al.의 방법이나 둘을 결합한 설정은 표에 없습니다.
- **주관 평가를 LLM 한 개가 합니다.** 7개 차원 모두 Gemini 2.5 Pro의 G-Eval 점수이고, 사람 평가는 없습니다.

## 정리

- 내용은 그대로 두고 헤딩 계층, 문단 길이, 목록·표 비율, 강조 같은 **구조만 바꿔도** 6개 생성형 엔진에서 인용률이 45.0% → 52.8%(상대 +17.3%)로 올랐다고 보고합니다.
- 기여도는 macro 44.9% > meso 39.7% > micro 15.4% 순입니다. bold를 몇 개 더 넣는 것보다 **문서 뼈대와 청킹**이 훨씬 중요하다는 결과입니다.
- 개인적으로는 "문단 150–300단어, 구조화 요소 25–35%, 강조 5–10%"처럼 수치로 된 가이드라인이 실무에 바로 써먹기 좋아 보였습니다. 다만 엔진에 콘텐츠를 노출시킨 방식이 본문에 없어서, 이 수치들은 정답보다는 직접 실험해 볼 출발점 정도로 받아들이는 편이 안전해 보입니다.

**키워드**: GEO, Generative Engine Optimization, GEO-SFE, Structural Feature Engineering, Macro/Meso/Micro-structure, Citation Rate, Visibility Score, GEO-bench, Search-then-Synthesize, Iterative Refinement, Integrated Search-Generation, BGE-M3, G-Eval, Ablation
