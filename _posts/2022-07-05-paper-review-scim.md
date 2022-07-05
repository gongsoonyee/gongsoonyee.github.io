---
layout: post
title: "[논문리뷰] Scim: Intelligent Faceted Highlights for Interactive, Multi-Pass Skimming of Scientific Papers"
date: 2022-07-05 12:00:00 +0900
description: "논문 속 핵심 문장을 자동으로 찾아 Objective·Novelty·Method·Result 네 가지 facet 색으로 하이라이트해 연구자의 스키밍을 돕는 읽기 인터페이스 Scim과 13명 대상 사용성 연구 결과를 정리했습니다."
categories: [ AI, Research ]
tags: [ 논문, 자연어 처리 ]
image: assets/images/2022-07-05-paper-review-scim/scim-user-interface.png
math: true
---

2022년 7월 5일 · @gongsoonyee

**Scim**은 과학 논문을 빠르게 훑어 읽는(skimming) 연구자를 돕기 위해, 논문 안의 중요한 문장을 자동으로 찾아 **네 가지 수사적 facet(Objective, Novelty, Method, Result)**으로 분류하고 원문 위에 색깔 하이라이트로 보여 주는 AI 기반 읽기 인터페이스입니다. 저자들은 Scim을 design probe로 삼아 13명의 연구자가 실제로 어떻게 쓰는지 관찰하고, 불완전한 AI가 들어간 읽기 인터페이스를 설계할 때의 권고 사항 여섯 가지를 정리했습니다.

2022년 5월 arXiv에 올라온 프리프린트로, University of Washington, Allen Institute for AI(AI2), UPenn, UC Berkeley 연구자들이 함께 썼습니다.

## 1. 문제 의식

연구자는 쏟아지는 논문을 따라가야 하지만, 모든 논문을 정독할 시간은 없습니다. 그래서 정독할지 정하기 전에 먼저 **스키밍**을 합니다. 숙련된 연구자는 제목·소제목을 훑고, 핵심 키워드를 골라내고, 그림을 먼저 보는 요령을 오랜 연습으로 익혔지만, 스키밍은 제한된 작업 기억(working memory)에 부담을 주는 어려운 기술입니다. 초보 연구자는 물론 숙련자도 중요한 부분을 놓치기 쉽습니다.

논문이 정리한 기존 연구도 이 어려움을 보여 줍니다.

- 스키밍하는 독자는 목표에 맞는 정보를 고르는 정확도가 높지 않습니다.
- 독자는 **satisficing** 전략을 쓰는 경향이 있습니다. 읽고 있는 단위의 정보량이 기준보다 낮다고 판단하면 다음 단위로 넘어가므로, 문단 앞부분, 페이지 위쪽, 문서 앞부분에 시간을 더 씁니다.
- 문서 triage 상황에서는 그림과 섹션 제목 위주로 빠르게 스크롤하기 때문에, 본문 중간에 묻힌 정보 밀도 높은 문장은 건너뛰기 쉽습니다.

한편 NLP 쪽에서는 과학 논문 요약과 문서 이해 기술이 발전했지만, 이를 사용자가 직접 쓰는 인터랙티브 시스템에 넣어 연구한 사례는 드물었습니다. 요약문만 주는 방식도 한계가 있습니다. 생성 요약은 여전히 오류와 hallucination이 있고, 독자가 원문 맥락으로 돌아가 더 자세히 볼 수가 없습니다. Scim은 요약 대신 **원문 위에 AI 하이라이트를 얹는** 방향을 택합니다.

## 2. 설계 동기

저자들은 연구자 8명을 대상으로 formative study를 했습니다. 대부분은 Abstract와 Introduction을 먼저 읽고 contribution 목록, 결과 요약, 결론을 찾는 "통념적인" 방법으로 시작했고, 그 이후 전략은 사람과 목적에 따라 달랐습니다. 이를 바탕으로 네 가지 설계 동기(DM)를 세웁니다.

| 설계 동기 | 내용 |
|---|---|
| DM1 | 논문 전체, 특히 텍스트가 많은 중간 섹션에서도 정보 발견을 돕는다 |
| DM2 | 압축된 목록 속 문장을 원문 맥락과 연결해, 필요하면 바로 맥락을 볼 수 있게 한다 |
| DM3 | 주의를 끌되 방해는 최소화한다 |
| DM4 | AI 오류에서 쉽게 회복할 수 있게 한다 |

DM3과 관련해 밑줄, 하이라이트, 마스킹 세 가지 cueing 방식을 프로토타입에서 비교했는데, 밑줄은 너무 눈에 띄지 않았고, 마스킹은 가려진 부분과 보이는 부분 사이를 오가느라 인지 부담이 컸습니다. 기존 PDF 뷰어에서 익숙한 **하이라이트**가 가장 효과적이라는 의견이 많아 이를 채택했습니다.

## 3. Scim 시스템

### 사용자 인터페이스

pdf.js 위에 만든 웹 애플리케이션으로, 원문 구조를 그대로 두고 오버레이와 사이드 패널을 더하는 방식입니다.

- **Faceted Highlights**: 중요한 문장을 facet별 색으로 칠합니다. Objective는 초록, Novelty는 주황, Method는 파랑, Result는 빨강입니다.
- **Highlight Browser**: 오른쪽 사이드 패널에 모든 하이라이트를 논문 순서대로, 섹션별로 나눠 보여 줍니다. 문장을 클릭하면 원문의 해당 위치로 이동하는데, 이를 **context linking**이라 부릅니다(DM2).
- **Scrollbar Marks**: IDE의 스크롤바 맵에서 착안해, 하이라이트의 양과 위치 분포를 스크롤바에 색 표시로 보여 줍니다.
- **Highlight Controls**: facet palette로 한 facet만 걸러 보거나("Everything"으로 다시 전체 보기), 하이라이트 개수를 늘리거나 줄이고, Scim을 끄고 기본 뷰어로 돌아갈 수 있습니다(DM4).

![Scim 사용자 인터페이스. 원문 위에 색깔 하이라이트를 얹고 오른쪽 highlight browser에 모아 보여 준다 (출처: Fok et al., 2022, Fig. 1)]({{ '/assets/images/2022-07-05-paper-review-scim/scim-user-interface.png' | relative_url }})

facet 체계는 CS 초록 문장 분류 체계(Cohan et al., 2019)와 Argumentative Zoning의 NOV_ADV(새로움이나 장점을 말하는 문장) 범주를 합쳐 만들었습니다.

### 문서 처리 파이프라인

![PDF 처리와 문장 추출부터 분류, 핵심 문장 탐지, 순위 매기기를 거쳐 인터페이스에 이르는 Scim 처리 흐름 (출처: Fok et al., 2022, Fig. 2)]({{ '/assets/images/2022-07-05-paper-review-scim/scim-system-overview.png' | relative_url }})

**① PDF 구성요소 추출**: AI2의 오픈소스 라이브러리 MMDA로 토큰, 수식 기호, 섹션 제목 등을 뽑습니다. MMDA는 페이지·토큰·행 단위 bounding box만 주므로, 문장 단위로 나눈 뒤 bounding box를 합쳐 문장 bounding box를 만듭니다.

**② 핵심 문장(salience) 점수**: Universal Sentence Encoder로 각 문장 $$s$$의 임베딩 $$v$$를 구하고, 다른 모든 문장과의 cosine similarity를 더합니다.

$$s_c = \sum_{v'} \frac{v \cdot v'}{\lVert v \rVert \, \lVert v' \rVert}$$

문서 안의 많은 문장과 비슷한 문장일수록 문서의 중심 내용을 담고 있다는 직관입니다. 음수 유사도는 0으로 자르고, 점수는 $$[0, 1]$$로 정규화합니다.

**③ Facet 분류**: Objective, Method, Result는 Cohan et al.(2019)의 SciBERT 기반 문장 분류기로 분류합니다. CSAbstruct 데이터셋(문장마다 Background, Method, Objective, Result, Other 중 하나가 달린 CS 초록 코퍼스)의 세 split을 합쳐 학습 데이터를 늘렸고, 원 논문과 같은 dropout, optimizer, epoch 수, learning rate로 Titan X GPU 3장에서 학습했습니다. Novelty는 학습용 라벨 데이터를 따로 모으는 것이 범위 밖이라 **규칙 기반**으로 처리합니다. "inconsistent", "however" 같은 단어를 먼저 찾고, 근처에 저자의 의도를 나타내는 표현(we, our, this study 등)과 이전 연구와의 비교 표현(previous, recent 등)이 있는지 확인합니다.

**④ 추가 휴리스틱**: 문단 처음과 끝 문장, 그리고 "기대되는 섹션"에 있는 문장(예: Introduction의 Objective, Related Work의 Novelty)을 우대합니다. 이를 분류기 확률, salience 점수와 합쳐 하이라이트 우선순위를 정합니다. 파일럿에서 독자들이 하이라이트가 논문 전체에 퍼져 있기를 기대했기 때문에, 이미 하이라이트가 있는 문단이 아닌 곳의 문장을 우대하는 휴리스틱도 넣었습니다.

최종 출력은 문장 텍스트, facet, PDF 내 bounding box, 소속 섹션 제목을 담은 순위 목록이며, JSON 파일로 저장해 인터페이스가 불러옵니다.

## 4. 사용성 연구

### 참가자와 절차

- 참가자 13명(남 8, 여 5). CS 박사과정 1~6년 차 대학원생 11명, CS 학부생 1명, 시니어 리서치 프로그래머 1명이며, 직접 쓴 논문 수의 중앙값은 4편입니다. 사례비는 20달러였습니다.
- 화상회의로 원격 진행했고, 한 세션은 45분~1시간이며 튜토리얼, 스키밍 과제, 종료 인터뷰로 구성됩니다.
- 논문은 UIST 학회 논문 3편을 썼고, 시나리오는 "논문 읽기 모임에서 발표할 논문을 고르기 위해 훑어본다"입니다.

| 그룹 | 과제 | 스키밍 시간 | 과제 시간 |
|---|---|---|---|
| 그룹 1 | Task 1: 핵심 개념에 대한 참/거짓 문항 10개 | 6분 | 6분 |
| 그룹 2 | Task 2: 장점과 약점 각 3개 쓰기 | 6분 | 6분 |
| 그룹 2 | Task 3: 짧은 발표 개요 만들기(두 번째 논문) | 6분 | 15분 |

이후 System Usability Scale(SUS) 설문과 기능별 유용성 질문, 10~15분의 반구조화 인터뷰를 진행했고, 저자 2명이 인터뷰 데이터를 질적으로 분석했습니다.

### RQ1. 독자는 Scim을 어떻게 썼나

- **선형 스키밍 + 주의 단서**: 가장 흔한 패턴은 평소처럼 위에서 아래로 스크롤하면서 하이라이트를 주의 단서로 쓰는 것이었습니다. 평소 건너뛰던 Related Work에서 Novelty 하이라이트를 보고 멈춰 읽었다는 참가자(P3)도 있었습니다.
- **Highlight browser 중심 읽기**: 논문 대신 사이드 패널의 하이라이트 목록을 스크롤하고, 관심 있는 문장만 클릭해 원문 맥락으로 이동했습니다(P1, P3, P7, P9).
- **Multi-pass 스키밍**: 먼저 Objective와 Novelty만 걸러 논문의 의의를 파악한 뒤 처음부터 훑거나, 반대로 한 번 선형으로 훑은 뒤 Method나 Result만 걸러 추가로 훑는 방식이 관찰되었습니다.
- **다시 읽기 도구**: 다 훑은 뒤 사이드바에서 facet별로 문장을 다시 보며 이해를 점검하는 용도로도 썼습니다.

SUS 평균 점수는 **86.8**로, 일반적인 SUS 해석 기준으로 "excellent" 수준입니다. 점수를 낮게 준 참가자들은 AI 하이라이트가 일관되지 않을 수 있어 정확성을 확인하는 부담이 생긴다고 했습니다.

### RQ2. AI 보조는 독자에게 어떤 영향을 주었나

- **오류 유형**: 중요하지 않은 문장을 칠하거나 중요한 문장을 놓치는 salience 오류, facet 분류 오류, PDF 처리 오류가 보고되었습니다. 개별 오류는 쉽게 무시할 수 있었지만, 참가자들은 **처음 몇 개 하이라이트의 정확도**로 시스템 신뢰도에 대한 첫인상을 빠르게 굳혔습니다. 첫인상이 나빴던 두 참가자(P11, P12)는 다음 논문부터 Scim을 끄고 읽었습니다.
- **Precision과 recall의 trade-off**: 하이라이트가 많아 중요한 내용을 놓치지 않기를 바라는 참가자도 있었고, 확신이 높은 문장만 적게 보여 주기를 바라는 참가자(P12)도 있었습니다.
- **편향된 서사**: 한 참가자(P8)는 하이라이트에 눈이 집중되어 나머지는 10% 정도만 읽었고, 평소보다 논문을 지나치게 긍정적으로 보게 되었다고 말했습니다. Objective와 Novelty facet은 본질적으로 논문의 강점을 드러내는 문장을 고르기 쉽고, Method와 Result는 객관적 서술 위주라 한계점은 잘 드러나지 않는다는 것이 저자들의 분석입니다.

## 5. 설계 권고와 한계

저자들은 결과를 바탕으로 여섯 가지 설계 권고를 제시합니다.

1. **R1** 필요할 때 세부 내용을 볼 수 있게 한다(details-on-demand).
2. **R2** 하이라이트를 논문 전체에 고르게 분포시킨다. 하이라이트 없는 구간이 길면 독자는 AI가 놓쳤다고 여기고 정독으로 돌아갑니다.
3. **R3** 수동적 스키밍과 주석 달기 같은 능동적 읽기를 모두 지원한다.
4. **R4** 하이라이트와 주석을 내보내는 등, 읽기 세션이 끝난 뒤에도 결과를 남긴다.
5. **R5** AI 오류에서 회복할 수 있게 하고, 켜고 끄기 쉽게 하며, 확신도 같은 투명성을 제공한다.
6. **R6** 선택적 하이라이트가 만드는 편향을 줄인다.

한계로는 HCI 분야의 한 종류 논문만 다뤘다는 점, 참가자가 짧은 시간 동안 미리 정해진 소수의 논문만 읽었다는 점을 듭니다. 그래서 장기간 실제 환경 배포 연구가 필요하다고 말합니다. 또 Novelty 분류는 규칙 기반이고, salience 점수도 단순한 유사도 합이라 더 정교한 기법을 찾아볼 여지가 있다고 스스로 밝힙니다. 사용성 연구는 질적 관찰과 SUS 중심이라, Scim이 없는 조건과의 비교는 하지 않았습니다.

## 정리

- Scim은 요약문 대신 **원문 위에 facet별 하이라이트**를 얹고, highlight browser와 context linking으로 압축된 목록과 원문 맥락을 오갈 수 있게 한 것이 핵심입니다.
- 사용자들은 하이라이트를 단순한 주의 단서로 쓰는 것을 넘어 facet 필터를 이용한 **multi-pass 스키밍**이나 다시 읽기 도구로도 활용했고, SUS 86.8로 사용성 평가도 높았습니다.
- 개인적으로는 모델 성능보다 "첫 몇 개 하이라이트로 신뢰가 결정된다"와 "강점 위주 facet이 긍정 편향을 만든다"는 관찰이 더 와닿았습니다. 비판적으로 읽어야 하는 리뷰 상황이라면 Limitation 같은 facet이 함께 있으면 좋겠다는 생각이 들었는데, 이는 논문 범위 밖의 제 추측입니다.

**키워드**: Scim, Skimming, Augmented Reading Interface, Faceted Highlights, Rhetorical Facet, Highlight Browser, Context Linking, Universal Sentence Encoder, SciBERT, CSAbstruct, MMDA, Design Probe, SUS, Human-AI Interaction
