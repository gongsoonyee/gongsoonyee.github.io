---
layout: post
title: "[논리학] [중간 정리] 지금까지 배운 명제 논리 한눈에 보기"
date: 2019-05-12 12:00:00 +0900
description: "명제 논리와 진리표, Fitch 정형 증명 등 중간고사 범위의 핵심 개념과 추론 규칙을 요약합니다."
categories: [Study]
tags: [대학교, 논리학]
---

2019년 5월 12일

중간고사 범위에 해당하는 1~9주차(명제 논리, 진리표, Fitch 정형 증명)의 핵심 개념과 추론 규칙을 한 장으로 압축했습니다.

---

## 1. 핵심 개념 체크리스트

* **원자 문장 vs 함수 기호:** 술어(`Doctor(x)`)는 참/거짓 반환, 함수 기호(`fatherOf(x)`)는 대상(객체) 반환.
* **타당성(Validity) vs 건전성(Soundness):**
  * 타당성 = 전제가 모두 참이면 결론도 반드시 참.
  * 건전성 = 타당성 + 모든 전제가 실제로 참.
* **항진적(Tautological) vs 논리적(Logical):**
  * 항진적 개념은 **진리표만으로** 판별 (예: $P \lor \neg P$).
  * 논리적 개념은 **술어·`=`의 의미까지** 포함 (예: $a = a$).
* **진리함수적 완전성:** $\{\neg, \land, \lor\}$, $\{\neg, \land\}$, $\{\neg, \lor\}$, $\{\text{NAND}\}$, $\{\text{NOR}\}$는 모두 완전함.

---

## 2. 주요 논리적 동치 공식

| 법칙 | 수식 |
| :--- | :--- |
| 이중 부정 | $\neg\neg P \equiv P$ |
| 드 모르간 | $\neg(P \land Q) \equiv \neg P \lor \neg Q$, $\quad \neg(P \lor Q) \equiv \neg P \land \neg Q$ |
| 조건문 변환 | $P \rightarrow Q \equiv \neg P \lor Q$ |
| 대우 (Contrapositive) | $P \rightarrow Q \equiv \neg Q \rightarrow \neg P$ |
| 분배 법칙 | $P \land (Q \lor R) \equiv (P \land Q) \lor (P \land R)$ |

---

## 3. Fitch 명제 논리 추론 규칙 총정리

| 연산자 | 도입 (Intro) | 제거 (Elim) |
| :---: | :--- | :--- |
| **`=`** | `a = a` | `P(a)`, `a = b` $\Rightarrow$ `P(b)` |
| **`∧`** | `P`, `Q` $\Rightarrow$ `P ∧ Q` | `P ∧ Q` $\Rightarrow$ `P` (또는 `Q`) |
| **`∨`** | `P` $\Rightarrow$ `P ∨ Q` | `P ∨ Q`, `[P ⊢ R]`, `[Q ⊢ R]` $\Rightarrow$ `R` |
| **`⊥`** | `P`, `¬P` $\Rightarrow$ `⊥` | `⊥` $\Rightarrow$ `Q` (임의 문장) |
| **`¬`** | `[P ⊢ ⊥]` $\Rightarrow$ `¬P` | `¬¬P` $\Rightarrow$ `P` |
| **`→`** | `[P ⊢ Q]` $\Rightarrow$ `P → Q` | `P → Q`, `P` $\Rightarrow$ `Q` |
| **`↔`** | `[P ⊢ Q]`, `[Q ⊢ P]` $\Rightarrow$ `P ↔ Q` | `P ↔ Q`, `P` $\Rightarrow$ `Q` |

---

## 4. 시험장 Fitch 풀이 3단계 전략

1. **목표(결론)의 최상위 연산자 먼저 보기:** `→`면 `→ Intro`, `¬`면 `¬ Intro`, `∧`면 각각 증명 후 `∧ Intro`.
2. **전제 풀기:** `∧`는 바로 쪼개고, `→`는 전건이 보이면 바로 `→ Elim`, `∨`가 있으면 마지막에 경우 나누기(`∨ Elim`).
3. **도저히 안 풀릴 때:** 결론의 부정을 가정하고 모순(`⊥`)을 찾는 **귀류법** 시도!

---

다음 편부터는 2부, **한정사($\forall, \exists$)가 포함된 1차 술어 논리(FOL)**로 넘어갑니다.
