---
layout: post
title: "[논리학] 순서가 바뀌면 뜻도 바뀐다: 헷갈리는 논리 문장들"
date: 2019-06-01 12:00:00 +0900
description: "한정사의 순서가 문장의 의미를 바꾸는 혼합 한정사와 donkey sentence를 살펴봅니다."
categories: [Study]
tags: [대학교, 논리학]
---

2019년 6월 1일

한 문장에 한정사가 두 개 이상 등장하면 의미가 급격히 미묘해집니다. 특히 서로 다른 한정사가 섞일 때는 **순서(Order)**가 문장의 뜻을 완전히 바꿉니다.

---

## 1. 같은 한정사 중첩 (Multiple Uses of a Single Quantifier)

같은 종류끼리는 **순서를 바꿔도 뜻이 같습니다.**

* $\forall x\, \forall y\, Likes(x, y) \equiv \forall y\, \forall x\, Likes(x, y)$ ("모든 사람이 모든 사람을 좋아한다.")
* $\exists x\, \exists y\, Likes(x, y) \equiv \exists y\, \exists x\, Likes(x, y)$ ("누군가 누군가를 좋아한다.")

---

## 2. 서로 다른 한정사 혼합 (Mixed Quantifiers)

$\forall$과 $\exists$가 섞이면 **순서가 바뀌는 순간 완전히 다른 문장**이 됩니다.

* **$\forall x\, \exists y\, Loves(x, y)$:**
  * "모든 사람 $x$에게는, ($x$마다 다를 수 있는) 사랑하는 대상 $y$가 적어도 한 명 있다."
  * 예: 철수는 영희를, 민수는 지수를 사랑함 (가능!)
* **$\exists y\, \forall x\, Loves(x, y)$:**
  * "모든 사람 $x$가 한결같이 사랑하는 **단 한 명의 슈퍼스타 $y$**가 존재한다."
  * 훨씬 강한 조건입니다!

$$\exists y\, \forall x\, P(x, y) \implies \forall x\, \exists y\, P(x, y) \quad (\text{역은 성립하지 않음!})$$

---

## 3. 당나귀 문장 (Donkey Sentences)

자연어를 FOL로 옮길 때 가장 유명한 함정 문장입니다.

> **"당나귀를 소유한 모든 농부는 그 당나귀를 때린다."**
> *(Every farmer who owns a donkey beats it.)*

### 흔히 하는 잘못된 번역
$$\forall x\, [ (Farmer(x) \land \exists y\, (Donkey(y) \land Owns(x, y))) \rightarrow Beats(x, y) ]$$
* **문제점:** `→` 뒤쪽의 `Beats(x, y)`에 있는 $y$가 앞쪽 `$\exists y$`의 괄호 밖으로 빠져나와 **자유 변수(오류)**가 되어버립니다!

### 올바른 번역
"어떤 농부 $x$와 어떤 당나귀 $y$든, $x$가 $y$를 소유했다면 $x$는 $y$를 때린다"로 해석하여 **둘 다 전체한정사($\forall$)**로 앞으로 뺍니다.

$$\forall x\, \forall y\, [ (Farmer(x) \land Donkey(y) \land Owns(x, y)) \rightarrow Beats(x, y) ]$$

---

**정리:** 혼합 한정사에서는 **안쪽 한정사가 바깥쪽 변수에 의존**하며, 당나귀 문장처럼 조건절 안의 "어떤 ~"가 주절의 대명사("그것")로 이어질 때는 바깥에 **$\forall$을 붙여** 변수 범위를 맞춰줘야 합니다.
