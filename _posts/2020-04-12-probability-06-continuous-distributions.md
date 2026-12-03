---
layout: post
title: "[확률론] 6차_연속분포"
date: 2020-04-12 12:00:00 +0900
description: "확률론 6차. 연속 확률변수의 확률밀도함수와 누적분포함수, 연속형 기댓값과 분산, 비음 확률변수의 기댓값 보조정리와 약속 시간 벌금 최소화 예제, 적률생성함수, 감마 함수와 감마 분포, Poisson process의 n번째 도착 시간(Erlang)과 지수분포를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 확률·통계 ]
math: true
---

2020년 4월 12일 · @gongsoonyee

6차부터는 **연속 확률변수**입니다. 합이 적분으로 바뀔 뿐 개념은 이산형과 같지만, "한 점의 확률은 0"이라는 차이가 있습니다. 후반에는 감마 분포가 나오는데, 5차의 Poisson process와 이어져 "n번째 도착까지 걸리는 시간"의 분포가 됩니다.

## 1. 연속 확률밀도

연속 확률변수가 정확히 어떤 한 값 x가 될 확률은 0입니다. 가능한 값이 무한히 많기 때문입니다. 그래서 확률은 **구간에 대해서만** 정의하고, 확률밀도함수 $$f_X(x)$$를 적분해서 구합니다.

1. 모든 x에 대해 $$f_X(x)\ge 0$$
2. $$\int_{-\infty}^{\infty} f_X(x)\,dx = 1$$
3. $$P[a\le X\le b]=\int_a^b f_X(x)\,dx$$

밀도함수 값은 확률이 아니라서 1보다 클 수도 있습니다.

**예제**: $$f_X(x)=12.5x-1.25\ (0.1\le x\le 0.5)$$, 그 밖에서는 0

- $$\left[\tfrac{12.5x^2}{2}-1.25x\right]_{0.1}^{0.5}=1$$이므로 밀도함수가 맞습니다.
- $$P[0.2\le X\le 0.3]=\int_{0.2}^{0.3}f_X(x)\,dx=0.1875$$

### 누적분포함수

$$F_X(x)=P[X\le x]=\int_{-\infty}^x f_X(t)\,dt$$

위 예제에서는 $$x<0.1$$이면 0, $$x>0.5$$이면 1, 그 사이에서 $$F_X(x)=6.25x^2-1.25x+0.0625$$입니다. $$F_X(0.3)-F_X(0.2)=0.1875$$로 같은 답이 나옵니다.

거꾸로, 밀도함수는 누적분포함수의 도함수입니다.

$$f_X(x)=F_X'(x)$$

## 2. 기댓값과 분산

$$E[H(X)]=\int_{-\infty}^{\infty}H(x)f_X(x)\,dx$$

성질은 이산형과 같습니다. $$E[aX+b]=aE[X]+b$$, $$\sigma_X^2=E[X^2]-\mu_X^2$$, $$\mathrm{Var}[aX+b]=a^2\mathrm{Var}X$$입니다.

### 보조정리: 꼬리 확률로 구하는 기댓값

0 이상인 확률변수 Y에 대해

$$E[Y]=\int_0^\infty P[Y>y]\,dy$$

$$P[Y>y]=\int_y^\infty f_Y(x)\,dx$$를 넣고 적분 순서를 바꾸면

$$\int_0^\infty\int_0^x f_Y(x)\,dy\,dx=\int_0^\infty x f_Y(x)\,dx=E[Y]$$

더 일반적으로 $$g(X)\ge0$$이면 $$E[g(X)]=\int_0^\infty P[g(X)>y]\,dy$$입니다.

### 예제: 약속 시간 벌금

S분 일찍 도착하면 cS, 늦으면 kS만큼 벌금을 냅니다. 이동 시간 X의 밀도가 $$f_X$$일 때, 약속 t분 전에 출발한다면 언제 출발해야 할까요?

$$C_t(X)=\begin{cases}c(t-X) & X\le t\\ k(X-t) & X\ge t\end{cases}$$

$$E[C_t(X)]=ct F_X(t) - c\int_0^t xf_X(x)\,dx + k\int_t^\infty xf_X(x)\,dx - kt[1-F_X(t)]$$

t로 미분해 0으로 두면

$$\frac{d}{dt}E[C_t(X)]=(k+c)F_X(t)-k=0\ \Rightarrow\ F_X(t^*)=\frac{k}{k+c}$$

늦는 벌금 k가 클수록 $$F_X(t^*)$$가 1에 가까워집니다. 즉 더 일찍 출발해야 합니다. 3차의 재고 문제와 같은 모양의 답입니다.

## 3. 적률생성함수

$$m_X(t)=E[e^{tX}]$$로 이산형과 같습니다. $$f_X(x)=e^{-x}\ (x\ge0)$$이면

$$m_X(t)=\int_0^\infty e^{(t-1)x}\,dx=\frac{1}{1-t}\quad(t<1)$$

$$\mu_X=m_X'(0)=1$$, $$\sigma_X^2=m_X''(0)-1^2=2-1=1$$입니다.

## 4. 감마 함수와 감마 분포

### 감마 함수

$$\Gamma(\alpha)=\int_0^\infty z^{\alpha-1}e^{-z}\,dz\quad(\alpha>0)$$

- $$\Gamma(1)=1$$
- $$\alpha>1$$이면 $$\Gamma(\alpha)=(\alpha-1)\Gamma(\alpha-1)$$
- 따라서 자연수 n이면 $$\Gamma(n)=(n-1)!$$. 예를 들어 $$\int_0^\infty z^3e^{-z}\,dz=\Gamma(4)=3!=6$$

$$\int_0^\infty \frac{1}{54}x^2e^{-x/3}\,dx$$는 $$z=x/3$$으로 치환하면 $$\frac12\Gamma(3)=1$$이므로, $$\frac{1}{54}x^2e^{-x/3}$$은 밀도함수가 될 수 있습니다.

### 감마 분포

$$f_X(x)=\frac{1}{\Gamma(\alpha)\beta^\alpha}x^{\alpha-1}e^{-x/\beta},\quad x>0$$

| | 값 |
|---|---|
| MGF | $$(1-\beta t)^{-\alpha}\quad(t<1/\beta)$$ |
| 평균 | $$\alpha\beta$$ |
| 분산 | $$\alpha\beta^2$$ |

MGF는 $$z=(\tfrac1\beta-t)x$$로 치환하면 감마 함수로 정리됩니다. 비대칭 분포이고, $$\alpha>1$$이면 $$x=(\alpha-1)\beta$$에서 최대입니다.

## 5. Poisson process와 감마 분포

도착 간격이 $$\lambda e^{-\lambda t}$$인 Poisson process에서 n번째 도착 시각을 $$T_n$$이라 합니다. "n번째 도착이 t 전에 일어났다"는 건 "시간 t 동안 n번 이상 도착했다"는 뜻입니다.

$$P(T_n<t)=P(N(t)\ge n)=\sum_{j=n}^\infty \frac{e^{-\lambda t}(\lambda t)^j}{j!}$$

양변을 t로 미분하면

$$f_{T_n}(t)=\frac{\lambda e^{-\lambda t}(\lambda t)^{n-1}}{(n-1)!}$$

$$\alpha=n$$, $$\beta=1/\lambda$$인 감마 분포입니다. n이 정수인 이 경우를 **Erlang 분포**라 하고, 지수분포 n개의 합과 같습니다.

### 지수분포

감마 분포에서 $$\alpha=1$$이면

$$f_X(x)=\frac1\beta e^{-x/\beta}\quad(x>0)$$

첫 번째 도착까지의 시간, 즉 5차의 도착 간격 분포이고 $$\lambda=1/\beta$$입니다.
