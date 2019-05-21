---
layout: post
title: "[논리학] 범위가 들어간 문장의 참과 거짓 따져보기"
date: 2019-05-21 12:00:00 +0900
description: "한정사가 포함된 문장을 아리스토텔레스의 형식과 1차 논리의 타당성·동치 관점에서 분석합니다."
categories: [Study]
tags: [대학교, 논리학]
---

2019년 5월 21일

한정사가 들어가면 더 이상 진리표만으로 참/거짓을 따질 수 없습니다. 대신 전통 논리학의 4가지 기본 형식과 **1차 논리 수준의 타당성(FO Validity)·동치(FO Equivalence)** 개념을 사용합니다.

---

## 1. 아리스토텔레스 4가지 형식 (Aristotelian Forms)

고대부터 분류해 온 네 가지 정언 명제를 1차 논리(FOL)로 정확히 옮길 수 있습니다.

| 유형 | 자연어 형식 | 1차 논리(FOL) 표현 |
| :---: | :--- | :--- |
| **A (전칭 긍정)** | 모든 $P$는 $Q$이다. | $\forall x\, (P(x) \rightarrow Q(x))$ |
| **E (전칭 부정)** | 어떤 $P$도 $Q$가 아니다. | $\forall x\, (P(x) \rightarrow \neg Q(x))$ |
| **I (특칭 긍정)** | 어떤 $P$는 $Q$이다. | $\exists x\, (P(x) \land Q(x))$ |
| **O (특칭 부정)** | 어떤 $P$는 $Q$가 아니다. | $\exists x\, (P(x) \land \neg Q(x))$ |

---

## 2. 한정사 부정과 주요 FO 동치 (FO Equivalence)

드 모르간 법칙의 한정사 버전입니다. 부정 기호($\neg$)가 한정사를 통과하면 **$\forall$과 $\exists$가 서로 바뀝니다.**

* $\neg \forall x\, P(x) \equiv \exists x\, \neg P(x)$ ("모두가 $P$인 것은 아니다" = "$P$가 아닌 것이 적어도 하나 있다")
* $\neg \exists x\, P(x) \equiv \forall x\, \neg P(x)$ ("$P$인 것이 없다" = "모든 것이 $P$가 아니다")

### 분배 관련 주의사항 (시험 단골 함정!)
* **성립함:** $\forall x\, (P(x) \land Q(x)) \equiv \forall x\, P(x) \land \forall x\, Q(x)$
* **성립함:** $\exists x\, (P(x) \lor Q(x)) \equiv \exists x\, P(x) \lor \exists x\, Q(x)$
* **성립 안 함:** $\forall x\, (P(x) \lor Q(x)) \not\equiv \forall x\, P(x) \lor \forall x\, Q(x)$
  * 예: "모든 수는 짝수이거나 홀수이다"(참) $\neq$ "모든 수가 짝수이거나, 모든 수가 홀수이다"(거짓)
* **성립 안 함:** $\exists x\, (P(x) \land Q(x)) \not\equiv \exists x\, P(x) \land \exists x\, Q(x)$

---

## 3. 1차 논리 타당성 (FO Validity)

명제 논리의 항진명제(Tautology)보다 넓고, 일반 논리적 참보다 좁은 개념입니다. 술어의 구체적 의미(`Cube`, `Larger` 등)를 지우고 **논리연산자, 한정사, `=`의 구조만으로도 모든 해석(도메인)에서 참**이 되는 문장을 **FO-valid**하다고 합니다.

$$\text{Tautology} \subset \text{FO Validity} \subset \text{Logical Truth}$$

* 예: $\forall x\, P(x) \rightarrow \exists x\, P(x)$ (비어 있지 않은 도메인에서 항상 참 → FO-valid, 단 진리표 Tautology는 아님)

---

**정리:** 부정 기호가 한정사를 넘으면 종류가 뒤집히고, `$\forall$`은 `$\land$`와, `$\exists$`는 `$\lor$`와만 자유롭게 분배됩니다.
