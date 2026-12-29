---
layout: post
title: "[논리학] '모든 것'과 '어떤 것': 범위를 표현하는 기호"
date: 2019-05-18 12:00:00 +0900
categories: [Study]
tags: [대학교, 논리학]
---

1부에서는 특정 대상(`chulsoo`, `a`)만 다뤘습니다. 이제 "모든 학생은 공부를 한다", "어떤 고양이는 검다"처럼 **대상의 범위 전체 또는 일부**를 표현하는 **한정사(Quantifier)**를 배웁니다.

---

## 1. 두 가지 한정사

### ① 전체한정사 (Universal Quantifier, $\forall$)
도메인(논의 영역)에 속한 **모든 대상 $x$**에 대해 성립함을 뜻합니다.
* $\forall x\, P(x)$: "모든 $x$에 대해 $P(x)$이다."
* **주로 `→` (조건문)와 짝을 이룹니다.**
  * "모든 학생은 똑똑하다."
  * **올바른 번역:** $\forall x\, (Student(x) \rightarrow Smart(x))$
  * **흔한 실수:** $\forall x\, (Student(x) \land Smart(x))$ ← 이건 "세상의 모든 사물이 학생이면서 똑똑하다"라는 뜻이 되어버립니다!

### ② 존재한정사 (Existential Quantifier, $\exists$)
도메인에 속한 대상 중 **적어도 하나 이상의 $x$**가 조건을 만족함을 뜻합니다.
* $\exists x\, P(x)$: "$P(x)$인 $x$가 적어도 하나 존재한다."
* **주로 `∧` (연언)와 짝을 이룹니다.**
  * "어떤 학생은 똑똑하다."
  * **올바른 번역:** $\exists x\, (Student(x) \land Smart(x))$
  * **흔한 실수:** $\exists x\, (Student(x) \rightarrow Smart(x))$ ← 학생이 아닌 사물(예: 돌멩이)이 하나만 있어도 전건이 거짓이라 문장 전체가 참이 되어버립니다!

---

## 2. 자유 변수(Free) vs 속박 변수(Bound)

* **속박 변수 (Bound variable):** 한정사($\forall x, \exists x$)의 영향 범위(Scope) 안에 묶인 변수
  * 예: $\forall x\, (Student(x) \rightarrow Smart(x))$에서 $x$는 속박 변수
* **자유 변수 (Free variable):** 어떤 한정사에도 묶이지 않은 변수
  * 예: $Likes(x, y)$에서 $x, y$는 자유 변수 (값이 정해지지 않아 참/거짓을 말할 수 없는 **WFF(열린 식)** 상태)
* 자유 변수가 하나도 없는 완전한 식을 **문장(Sentence)**이라고 합니다.

---

**정리:** 문장을 기호로 번역할 때 **`∀`는 `→`와 짝, `∃`는 `∧`와 짝**이라는 공식만 확실히 기억해도 절반은 성공입니다.
