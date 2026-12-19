---
cover: "[확률론] 확률론"
layout: post
title: "[확률론] 6차 연속분포"
date: 2020-04-12 12:00:00 +0900
description: "확률론 6차. 연속 확률변수의 확률밀도함수와 누적분포함수, 연속형 기댓값과 분산, 비음 확률변수의 기댓값 보조정리와 약속 시간 벌금 최소화 예제, 적률생성함수, 감마 함수와 감마 분포, Poisson process의 n번째 도착 시간(Erlang)과 지수분포를 정리했습니다."
categories: [Study]
tags: [대학교, 확률·통계]
math: true
---

2020년 4월 12일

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

|      | 값                                        |
| ---- | ----------------------------------------- |
| MGF  | $$(1-\beta t)^{-\alpha}\quad(t<1/\beta)$$ |
| 평균 | $$\alpha\beta$$                           |
| 분산 | $$\alpha\beta^2$$                         |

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

## 6. 과제: 연속 확률밀도와 기댓값

손으로 풀이 과정을 모두 써서 PDF로 내는 과제였습니다.

### Q1. 폐차의 폴리우레탄 쿠션 $$f(x)=\frac{1}{\ln2}\frac1x$$ ($$25\le x\le50$$)

- 밀도 조건: $$25\le x\le50$$에서 $$f(x)>0$$이고 $$\int_{25}^{50}\frac{1}{\ln2}\frac1x\,dx=\frac{\ln50-\ln25}{\ln2}=1$$
- $$P[30\le X\le40]=\frac{1}{\ln2}(\ln40-\ln30)=\frac{\ln(4/3)}{\ln2}\approx0.4150$$
- 그래프는 $$\left(25,\frac{1}{25\ln2}\right)$$에서 $$\left(50,\frac{1}{50\ln2}\right)$$로 내려가는 곡선이고, 30과 40 사이의 넓이가 위 확률입니다.

### Q2. 방향을 잃은 비둘기 ($$\theta\sim U[0,2\pi]$$)

- $$f(\theta)=\frac{1}{2\pi}$$ ($$0\le\theta\le2\pi$$), 그 밖에서는 0
- 그래프가 높이 $$\frac1{2\pi}$$인 직사각형이라서 "rectangular" 분포라고 부릅니다.
- 집 방향에서 $$\pi/4$$ 이내는 양쪽, 즉 $$[0,\pi/4]$$와 $$[7\pi/4,2\pi]$$입니다. 직사각형 넓이로 $$2\cdot\frac\pi4\cdot\frac1{2\pi}=\frac14$$
- 적분으로도 $$\int_0^{\pi/4}\frac{d\theta}{2\pi}+\int_{7\pi/4}^{2\pi}\frac{d\theta}{2\pi}=\frac18+\frac18=\frac14$$로 같습니다.
- 10마리 중 7마리 이상이 집 방향 $$\pi/4$$ 이내로 날아갈 확률은 $$X\sim B(10,\tfrac14)$$에서

$$P(X\ge7)=\sum_{x=7}^{10}\binom{10}{x}\left(\tfrac14\right)^x\left(\tfrac34\right)^{10-x}\approx0.0035$$

매우 작은 확률이므로, 코일이 기대만큼 방향 감각을 흐트러뜨리지 못하는 것이 아닌지 의심할 만합니다.

### Q3. 지수 밀도의 누적분포함수 $$f(x)=\frac1{10}e^{-x/10}$$ ($$x>0$$)

먼저 이 밀도 자체를 다뤘습니다.

- $$f(x)\ge0$$이고 $$\int_0^\infty\frac1{10}e^{-x/10}\,dx=\left[-e^{-x/10}\right]_0^\infty=1$$
- $$P(X\le7)=1-e^{-0.7}\approx0.5034$$, $$P(X\ge7)=e^{-0.7}\approx0.4966$$, $$P(X=7)=0$$
- $$P[1\le X\le2]=e^{-0.1}-e^{-0.2}\approx0.0861$$, 100번 중 8~9번 꼴입니다.

누적분포함수는 $$F(x)=\int_0^x\frac1{10}e^{-t/10}\,dt=1-e^{-x/10}$$ ($$x>0$$)이고, $$P[1\le X\le2]=F(2)-F(1)=e^{-0.1}-e^{-0.2}\approx0.0861$$로 적분해서 구한 값과 같습니다.

### Q4. 연속 균등분포 $$U(a,b)$$의 평균과 분산

- $$E[X]=\int_a^b\frac{x}{b-a}\,dx=\frac{b^2-a^2}{2(b-a)}=\frac{a+b}2$$
- $$E[X^2]=\int_a^b\frac{x^2}{b-a}\,dx=\frac{b^3-a^3}{3(b-a)}=\frac{a^2+ab+b^2}3$$
- $$\mathrm{Var}X=\frac{a^2+ab+b^2}3-\frac{(a+b)^2}4=\frac{(b-a)^2}{12}$$

### Q5. Cauchy 분포 $$f(x)=\frac1\pi\frac1{1+x^2}$$

$$\int_{-\infty}^0\frac{-x}{1+x^2}dx$$는 $$t=-x$$로 치환하면 $$\int_0^\infty\frac{t}{1+t^2}dt$$와 같으므로

$$\int_{-\infty}^{\infty}|x|f(x)\,dx=\frac2\pi\int_0^\infty\frac{x}{1+x^2}dx=\frac1\pi\Big[\ln(1+x^2)\Big]_0^\infty=\infty$$

절대적분이 발산하므로 E[X]는 존재하지 않습니다. 밀도가 0을 중심으로 대칭이어도 평균이 0이라고 말할 수 없는 예입니다.

### Q6. 전력 수요 증가량 $$f(x)=\frac1{64}x^3$$ ($$0<x<4$$, 단위: 백만 kWh)

- $$f(x)\ge0$$이고 $$\int_0^4\frac{x^3}{64}dx=\frac{256}{256}=1$$
- $$F(x)=\frac{x^4}{256}$$ ($$0<x<4$$)이고 $$P(X\le2)=\frac{16}{256}=\frac1{16}=0.0625$$
- 공급 여력이 3이면 수요가 초과할 확률은 $$1-F(3)=1-\frac{81}{256}=\frac{175}{256}\approx0.6836$$
- 평균 증가량: $$E[X]=\int_0^4\frac{x^4}{64}dx=\frac{4^5}{5\cdot64}=3.2$$
