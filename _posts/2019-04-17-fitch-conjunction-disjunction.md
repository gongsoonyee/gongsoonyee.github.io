---
layout: post
title: "[논리학] Fitch 증명 ①: '그리고(AND)'와 '또는(OR)' 다루기"
date: 2019-04-17 12:00:00 +0900
description: "Fitch 자연 연역에서 연언과 선언의 도입·제거 규칙을 예제와 함께 정리합니다."
categories: [Study]
tags: [대학교, 논리학]
---

2019년 4월 17일

Fitch 시스템에서 모든 논리연산자는 **도입 규칙(Intro: 기호를 새로 만듦)**과 **제거 규칙(Elim: 기존 기호를 풀어냄)** 한 쌍으로 구성됩니다.

---

## 1. 연언 규칙 (Conjunction Rules, $\land$)

| 규칙 | 방향 | 설명 |
| :--- | :--- | :--- |
| **`∧` Intro** | $P$, $Q$ → $P \land Q$ | 따로 증명된 두 문장을 $\land$로 묶는다. |
| **`∧` Elim** | $P \land Q$ → $P$ (또는 $Q$) | 묶여 있는 문장에서 원하는 쪽을 꺼낸다. |

### 예제 1: 교환법칙 증명 ($P \land Q \vdash Q \land P$)

```text
1 | P ∧ Q
  |----------
2 | P             ∧ Elim: 1
3 | Q             ∧ Elim: 1
4 | Q ∧ P         ∧ Intro: 3, 2
```

---

## 2. 선언 규칙 (Disjunction Rules, $\lor$)

| 규칙 | 방향 | 설명 |
| :--- | :--- | :--- |
| **`∨` Intro** | $P$ → $P \lor Q$ | 참인 문장에 임의의 문장을 $\lor$로 붙인다. |
| **`∨` Elim** | $P \lor Q$, ($P \vdash R$), ($Q \vdash R$) → $R$ | 각 경우를 부분 증명으로 나눠 공통 결론 $R$을 도출한다. |

### 예제 2: 분배/교환 응용 ($P \lor Q \vdash Q \lor P$)

```text
1 | P ∨ Q
  |----------
2 | | P
  | |--------
3 | | Q ∨ P       ∨ Intro: 2
  |
4 | | Q
  | |--------
5 | | Q ∨ P       ∨ Intro: 4
6 | Q ∨ P         ∨ Elim: 1, 2-3, 4-5
```

### 예제 3: $\land$와 $\lor$ 함께 쓰기 ($(P \land Q) \lor (P \land R) \vdash P$)

```text
1 | (P ∧ Q) ∨ (P ∧ R)
  |-------------------
2 | | P ∧ Q
  | |--------
3 | | P           ∧ Elim: 2
  |
4 | | P ∧ R
  | |--------
5 | | P           ∧ Elim: 4
6 | P             ∨ Elim: 1, 2-3, 4-5
```

---

**실전 팁:** 전제에 $\land$가 있으면 **먼저 `∧ Elim`으로 다 쪼개놓고**, 전제에 $\lor$가 있으면 **그 문장을 기준으로 `∨ Elim` 부분 증명 두 개를 여는 것**이 정석 전략입니다.
