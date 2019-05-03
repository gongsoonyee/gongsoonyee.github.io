---
layout: post
title: "[논리학] '만약 ~라면'의 논리와 만능 연산자 이야기"
date: 2019-05-03 12:00:00 +0900
description: "조건문과 쌍조건문의 규칙, 그리고 논리 연산자로 모든 진리함수적 표현을 만들 수 있는 완전성을 정리합니다."
categories: [Study]
tags: [대학교, 논리학]
---

2019년 5월 3일

프로그래밍의 `if-then`에 해당하는 **조건문($\rightarrow$)**과 **쌍조건문($\leftrightarrow$)**의 규칙, 그리고 최소한의 연산자만으로 모든 논리식을 만들 수 있다는 **진리함수적 완전성**을 다룹니다.

---

## 1. 조건문($\rightarrow$)과 쌍조건문($\leftrightarrow$)의 진리표

| $P$ | $Q$ | $P \rightarrow Q$ | $P \leftrightarrow Q$ |
| :-: | :-: | :-: | :-: |
| T | T | **T** | **T** |
| T | F | **F** | F |
| F | T | **T** | F |
| F | F | **T** | **T** |

* **주의:** $P \rightarrow Q$는 **$P$가 참이고 $Q$가 거짓일 때만 거짓**입니다. 전건($P$)이 거짓이면 결론($Q$)과 무관하게 항상 참입니다.
* 동치 관계: $P \rightarrow Q \equiv \neg P \lor Q$

---

## 2. Fitch에서의 조건문 규칙

* **`→` Elim (Modus Ponens):** $P \rightarrow Q$와 $P$가 있으면 $Q$를 얻는다.
* **`→` Intro (조건부 증명):** $P$를 가정한 부분 증명에서 $Q$를 이끌어내면 $P \rightarrow Q$를 얻는다.
* **`↔` Intro:** ($P \vdash Q$)와 ($Q \vdash P$) 두 부분 증명으로 $P \leftrightarrow Q$를 얻는다.
* **`↔` Elim:** $P \leftrightarrow Q$와 $P$가 있으면 $Q$를 (또는 $Q$가 있으면 $P$를) 얻는다.

### 예제: 삼단논법 ($P \rightarrow Q, Q \rightarrow R \vdash P \rightarrow R$)

```text
1 | P → Q
2 | Q → R
  |----------
3 | | P
  | |--------
4 | | Q           → Elim: 1, 3
5 | | R           → Elim: 2, 4
6 | P → R         → Intro: 3-5
```

---

## 3. 진리함수적 완전성 (Truth-Functional Completeness)

어떤 연산자 집합만으로 **존재하는 모든 진리표를 표현할 수 있을 때**, 그 집합은 진리함수적으로 완전하다고 합니다.

* **완전한 집합들:**
  * $\{\neg, \land, \lor\}$ (표준 집합 — 모든 진리표를 DNF 형태로 작성 가능)
  * $\{\neg, \land\}$ (드 모르간 법칙으로 $\lor$를 대체 가능)
  * $\{\neg, \lor\}$ (드 모르간 법칙으로 $\land$를 대체 가능)
  * **$\{\text{NAND}\}$ 단독, $\{\text{NOR}\}$ 단독** → 단 1개의 연산자만으로 모든 디지털 논리 회로를 설계할 수 있는 이론적 근거!
* **불완전한 집합 예:** $\{\land, \lor\}$ ($\neg$가 없어 모든 입력이 T일 때 F를 만들 수 없음)

---

**정리:** 조건문 증명은 "전건을 가정하고 후건을 이끌어내기(`→ Intro`)"가 핵심이며, 진리함수적 완전성은 컴퓨터 하드웨어(NAND 게이트)와 논리학이 만나는 지점입니다.
