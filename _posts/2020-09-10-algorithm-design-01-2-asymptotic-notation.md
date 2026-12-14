---
cover: "[알고리즘 설계와 분석] 알고리즘"
layout: post
title: "[알고리즘 설계와 분석] 1-2차_차수와 점근 표기법"
date: 2020-09-10 12:00:00 +0900
description: "알고리즘 설계와 분석 1-2차. 대표적인 복잡도 함수의 증가율, Big O·Ω·Θ·small o의 정의와 예제, 차수 함수의 성질, 극한과 로피탈 정리로 차수를 판별하는 방법을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘 ]
math: true
---

2020년 9월 10일 · @gongsoonyee

1-2차는 알고리즘의 효율을 **차수(order)**로 나타내는 방법입니다. 결국 최고차항이 증가율을 결정하므로, 상수와 낮은 차수 항을 버리고 비교하는 표기법을 엄밀하게 정의합니다.

## 1. 대표적인 차수

$$\Theta(\lg n)<\Theta(n)<\Theta(n\lg n)<\Theta(n^2)<\Theta(n^3)<\Theta(2^n)<\Theta(n!)$$

차례로 로그, 선형, $$n\lg n$$, 이차, 삼차, 지수, 조합 차수입니다.

## 2. Big O: 점근적 상한

양의 실수 c와 음이 아닌 정수 N이 있어서 모든 $$n\ge N$$에 대해 $$g(n)\le c\cdot f(n)$$이면 $$g(n)\in O(f(n))$$입니다. g가 결국 f보다 나빠지지 않는다는 뜻입니다.

- $$n^2+10n\in O(n^2)$$: c = 11, N = 1 또는 c = 2, N = 10
- $$5n^2\in O(n^2)$$, $$\frac{n(n-1)}{2}\in O(n^2)$$, $$n^2\in O(n^2+10n)$$, $$n\in O(n^2)$$
- $$n^3\notin O(n^2)$$: $$n^3\le cn^2$$이려면 $$n\le c$$여야 하는데, 모든 큰 n에 대해 성립할 수 없습니다.

## 3. Ω: 점근적 하한

모든 $$n\ge N$$에 대해 $$g(n)\ge c\cdot f(n)$$이면 $$g(n)\in\Omega(f(n))$$입니다. g가 결국 f보다 좋아지지 않는다는 뜻입니다.

- $$n^2+10n\in\Omega(n^2)$$, $$n^3\in\Omega(n^2)$$
- $$\frac{n(n-1)}{2}\in\Omega(n^2)$$: $$n\ge2$$이면 $$n-1\ge n/2$$이므로 c = 1/4, N = 2
- $$n\notin\Omega(n^2)$$: 귀류법으로, $$n\ge cn^2$$이면 $$1/c\ge n$$이 되어 모순입니다.

## 4. Θ: 점근적 엄밀 한계

$$c\cdot f(n)\le g(n)\le d\cdot f(n)\ (n\ge N)$$이면 $$g(n)\in\Theta(f(n))$$이고, "g는 f의 차수"라고 말합니다.

$$\Theta(f(n))=O(f(n))\cap\Omega(f(n))$$

예를 들어 $$\frac{n(n-1)}{2}\in\Theta(n^2)$$입니다.

## 5. small o

**모든** 양의 실수 c에 대해 N이 있어서 $$n\ge N$$이면 $$g(n)\le c\cdot f(n)$$일 때 $$g(n)\in o(f(n))$$입니다.

Big O는 "어떤 c가 있다"이고 small o는 "모든 c에 대해"입니다. 그래서 $$g\in o(f)$$이면 g가 결국 f보다 **훨씬** 좋다는 뜻입니다.

- $$n\in o(n^2)$$: $$N\ge1/c$$로 잡으면 됩니다. c = 0.00001이면 N = 100,000입니다.
- $$n\notin o(5n)$$: c = 1/6이면 $$n\le\frac56n$$이 되어 모순입니다. 상수배 차이는 small o가 아닙니다.

## 6. 차수 함수의 성질

- $$g\in O(f)\iff f\in\Omega(g)$$, $$g\in\Theta(f)\iff f\in\Theta(g)$$
- a, b > 1이면 $$\log_a n\in\Theta(\log_b n)$$. 로그의 밑은 차수에 영향을 주지 않습니다.
- b > a > 0이면 $$a^n\in o(b^n)$$이고, 모든 a > 0에 대해 $$a^n\in o(n!)$$
- k > j > 2, b > a > 1이면 $$\Theta(\lg n),\Theta(n),\Theta(n\lg n),\Theta(n^2),\Theta(n^j),\Theta(n^k),\Theta(a^n),\Theta(b^n),\Theta(n!)$$ 순서
- c, d ≥ 0이고 $$g\in O(f)$$, $$h\in\Theta(f)$$이면 $$c\,g(n)+d\,h(n)\in\Theta(f(n))$$

## 7. 극한으로 차수 판별하기

**정리 1.3**

$$\lim_{n\to\infty}\frac{g(n)}{f(n)}=\begin{cases}c>0 & \Rightarrow g\in\Theta(f)\\0 & \Rightarrow g\in o(f)\\\infty & \Rightarrow f\in o(g)\end{cases}$$

예를 들어 $$\lim\frac{n^2/2}{n^3}=\lim\frac{1}{2n}=0$$이므로 $$\frac{n^2}{2}\in o(n^3)\subset O(n^3)$$입니다.

**정리 1.4 (로피탈 정리)**: $$\lim f=\lim g=\infty$$이면 $$\lim\frac{g}{f}=\lim\frac{g'}{f'}$$

- $$\lg n\in O(n)$$
- $$\log_a n\in\Theta(\log_b n)$$: 극한값이 $$\frac{\log b}{\log a}>0$$
