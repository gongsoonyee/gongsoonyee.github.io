---
cover: "[확률론] 확률론"
layout: post
title: "[확률론] 10차 결합분포 조건부 밀도"
date: 2020-05-10 12:00:00 +0900
description: "확률론 10차. 상관계수의 절댓값이 1인 것과 완전한 선형관계가 같다는 증명, 조건부 밀도와 조건부 확률·조건부 평균, 회귀곡선, Jacobian을 이용한 두 변수의 변수변환을 정리했습니다."
categories: [Study]
tags: [대학교, 확률·통계]
math: true
---

2020년 5월 10일

마지막 10차는 9차의 결합분포를 이어 갑니다. 상관계수가 ±1이 되는 조건을 증명하고, 한 변수의 값을 알 때 다른 변수의 분포인 **조건부 밀도**와 **회귀곡선**을 구합니다. 마지막으로 8차의 변수변환을 두 변수로 넓힙니다.

## 1. 상관계수가 ±1인 경우

9차에서 $$-1\le\rho_{XY}\le1$$을 보였습니다. 그 끝값이 언제 나오는지가 다음 정리입니다.

**정리**: $$\vert\rho_{XY}\vert=1$$ ⟺ 어떤 실수 $$\beta_0$$와 $$\beta_1\ne0$$에 대해 $$Y=\beta_0+\beta_1X$$

**(⇐)** $$Y=\beta_0+\beta_1X$$이면 $$\mathrm{Cov}(X,Y)=\beta_1\mathrm{Var}X$$, $$\mathrm{Var}Y=\beta_1^2\mathrm{Var}X$$이므로

$$\rho_{XY}=\frac{\beta_1\mathrm{Var}X}{\sqrt{\mathrm{Var}X\cdot\beta_1^2\mathrm{Var}X}}=\frac{\beta_1}{\vert\beta_1\vert}=\pm1$$

**(⇒)** 9차의 증명에서 $$\vert\rho\vert=1$$이면 등호가 성립하므로 $$E[(aW-Z)^2]=0$$입니다. 제곱의 기댓값이 0이면 $$P[aW-Z=0]=1$$이고, 정리하면 $$Y=(\mu_Y-a\mu_X)+aX$$입니다.

| ρ           | 의미                                                               |
| ----------- | ------------------------------------------------------------------ |
| 1           | 완전한 양의 상관 ($$\beta_1>0$$)                                   |
| −1          | 완전한 음의 상관 ($$\beta_1<0$$)                                   |
| ±1에 가까움 | 선형 경향이 강함                                                   |
| 0           | 상관 없음(uncorrelated). 선형 경향이 없을 뿐, 독립이라는 뜻은 아님 |

상관계수는 **직선** 관계만 잡아냅니다. 9차의 반례처럼 관계가 있어도 ρ가 0일 수 있습니다.

## 2. 조건부 밀도

$$Y=y$$라는 걸 알 때 X의 분포입니다. 2차의 조건부확률을 밀도로 옮긴 것입니다.

$$f_{X\mid y}(x)=\frac{f_{XY}(x,y)}{f_Y(y)}\ (f_Y(y)>0),\qquad f_{Y\mid x}(y)=\frac{f_{XY}(x,y)}{f_X(x)}\ (f_X(x)>0)$$

9차의 예제 $$f_{XY}=\frac cx$$ ($$27\le y\le x\le33$$)로 계산해 봅니다. $$f_Y(y)=c(\ln33-\ln y)$$였으므로

$$f_{X\mid y}(x)=\frac{1}{x(\ln33-\ln y)},\quad y\le x\le33$$

y = 30일 때

- $$P[X>32\mid y=30]=\displaystyle\int_{32}^{33}\frac{dx}{x(\ln33-\ln30)}=\frac{\ln(33/32)}{\ln(33/30)}$$
- $$E[X\mid y=30]=\displaystyle\int_{30}^{33}\frac{x\,dx}{x(\ln33-\ln30)}=\frac{3}{\ln(33/30)}$$

c가 약분되어 사라진다는 점도 눈여겨볼 만합니다.

## 3. 회귀곡선

조건부 평균 $$\mu_{X\mid y}$$는 y에 따라 달라지는 함수입니다. 이를 **회귀곡선**이라 하고, "Y에 대한 X의 회귀"라고 부릅니다. $$\mu_{Y\mid x}$$도 마찬가지입니다.

같은 예제에서

$$\mu_{X\mid y}=\frac{33-y}{\ln33-\ln y}\quad(27\le y\le33)$$

반대 방향은 $$f_{Y\mid x}(y)=\dfrac{1}{x-27}$$ ($$27\le y\le x$$), 즉 X = x가 주어지면 Y는 27과 x 사이의 균등분포라서

$$\mu_{Y\mid x}=\int_{27}^x\frac{y}{x-27}\,dy=\frac{x+27}{2}\quad(27\le x\le33)$$

$$\mu_{Y\mid x}$$는 직선이지만 $$\mu_{X\mid y}$$는 직선이 아닙니다. 회귀곡선은 방향에 따라 모양이 다를 수 있습니다.

## 4. 두 변수의 변수변환

$$u=g_1(x,y)$$, $$v=g_2(x,y)$$로 바꿀 때, 변환 T의 Jacobian은

$$J_T=\begin{vmatrix}\partial u/\partial x & \partial u/\partial y\\ \partial v/\partial x & \partial v/\partial y\end{vmatrix}$$

예를 들어 $$u=\frac{3y-x}{6}$$, $$v=\frac x3$$이면 $$J_T=\begin{vmatrix}-1/6&1/2\\1/3&0\end{vmatrix}=-\frac16$$입니다.

T가 일대일이면 역변환 $$x=h_1(u,v)$$, $$y=h_2(u,v)$$와 그 Jacobian $$J_{T^{-1}}$$이 있습니다.

**정리**: (X, Y)가 연속이고 T가 일대일이며 Jacobian이 0이 아니면

$$f_{UV}(u,v)=f_{XY}\big(h_1(u,v),\,h_2(u,v)\big)\,\vert J_{T^{-1}}\vert$$

8차의 1변수 공식에 있던 $$\left\vert\frac{dg^{-1}(y)}{dy}\right\vert$$이 여기서는 역변환의 Jacobian이 된 것입니다. 넓이가 늘어나거나 줄어드는 비율만큼 밀도를 보정한다고 생각하면 됩니다.

### 예제: 합과 차

X, Y가 독립인 균등분포로 $$f_{XY}=\frac16$$ ($$0<x<2$$, $$0<y<3$$)이고, $$U=X-Y$$, $$V=X+Y$$입니다.

1. $$J_T=\begin{vmatrix}1&-1\\1&1\end{vmatrix}=2\ne0$$이므로 역변환이 있습니다.
2. $$X=\frac{U+V}2$$, $$Y=\frac{V-U}2$$이고 $$\vert J_{T^{-1}}\vert=\frac12$$
3. $$f_{UV}(u,v)=\frac16\cdot\frac12=\frac1{12}$$

영역은 $$0<u+v<4$$, $$0<v-u<6$$으로 기울어진 직사각형이 되고, 넓이는 $$2\sqrt2\times3\sqrt2=12$$입니다. 밀도 $$\frac1{12}$$과 곱하면 1이 되어 맞습니다.

## 5. 과제: 상관계수, 회귀곡선, 변수변환

손으로 풀이 과정을 모두 써서 PDF로 내는 과제였습니다.

### Q1. $$f_{XY}(x,y)=\frac{1}{2(e-1)}\left(\frac1x+\frac1y\right)\ (1\le x\le e,\ 1\le y\le e)$$

- (a) $$\int_1^e\frac{1}{2(e-1)}\left(\frac{e-1}{x}+1\right)dx=\frac12+\frac12=1$$이므로 밀도입니다.
- (b) $$E[X]=\int_1^e\frac{e-1+x}{2(e-1)}\,dx=\frac{e-1}{2}+\frac{e+1}{4}=\frac{3e-1}{4}$$, 대칭이라 $$E[Y]=\frac{3e-1}{4}$$
- (c) $$E[XY]=\int_1^e\int_1^e\frac{x+y}{2(e-1)}\,dy\,dx=\frac{e^2-1}{2}\approx3.195$$
- (d) $$E[X]E[Y]=\frac{(3e-1)^2}{16}\approx3.199\ne E[XY]$$이므로 독립이 아닙니다.

### Q2. 9차 과제의 기온·예열 시간 밀도의 상관계수

$$f_{XY}=\frac{4x+2y+1}{6640}$$ ($$0\le x\le40$$, $$0\le y\le2$$)로 같은 밀도입니다.

| 값                                   | 결과             |
| ------------------------------------ | ---------------- |
| $$E[X]$$, $$E[Y]$$                   | 26.4257, 1.0080  |
| $$E[X^2]$$, $$E[Y^2]$$               | 790.3614, 1.3494 |
| $$\mathrm{Var}X$$, $$\mathrm{Var}Y$$ | 92.0437, 0.3333  |
| $$E[XY]$$                            | 26.5863          |

$$\rho_{XY}=\frac{26.5863-26.4257\times1.0080}{\sqrt{92.0437\times0.3333}}\approx\frac{-0.0516}{5.539}\approx-0.0093$$

1절의 표대로 강한 선형 경향이 있으려면 ρ가 ±1에 가까워야 하는데, 0에 가까우므로 선형 경향은 거의 없습니다.

### Q3. 독립인 균등분포의 회귀곡선

X는 8.5~10.5, Y는 120~240에서 균등분포이고 서로 독립이라 $$f_{XY}=\frac{1}{240}$$입니다.

- $$f_{X\mid y}(x)=\frac{1/240}{1/120}=\frac12$$, $$f_{Y\mid x}(y)=\frac{1/240}{1/2}=\frac1{120}$$. 독립이라 조건부 밀도가 주변밀도와 같습니다.
- $$\mu_{X\mid y}=\int_{8.5}^{10.5}\frac x2\,dx=9.5$$, $$\mu_{Y\mid x}=\int_{120}^{240}\frac{y}{120}\,dy=180$$
- 두 회귀곡선 모두 상수, 즉 기울기 0인 수평선입니다.

### Q4. $$f_{XY}(x,y)=\frac1x\ (0<y<x<1)$$

- (a) $$f_Y(y)=\int_y^1\frac1x\,dx=-\ln y$$이므로 $$f_{X\mid y}(x)=-\frac{1}{x\ln y}\ (y<x<1)$$이고 $$\mu_{X\mid y}=\int_y^1-\frac{1}{\ln y}\,dx=\frac{y-1}{\ln y}$$. 직선이 아닙니다.
- (b) $$\mu_{X\mid0.5}=\frac{-0.5}{\ln0.5}\approx0.7213$$
- (c) $$f_X(x)=\int_0^x\frac1x\,dy=1$$이므로 $$f_{Y\mid x}(y)=\frac1x\ (0<y<x)$$이고 $$\mu_{Y\mid x}=\frac x2$$. 직선입니다.
- (d) $$\mu_{Y\mid0.75}=0.375$$

3절의 예제처럼 이 문제도 한쪽 회귀곡선만 직선입니다.

### Q5. 완전 상관과 선형 회귀

- $$\vert\rho_{XY}\vert=1$$이면 1절의 정리에 따라 $$Y=\beta_0+\beta_1X$$입니다. X = x가 주어지면 Y는 $$\beta_0+\beta_1x$$로 정해지므로 $$\mu_{Y\mid x}=\beta_0+\beta_1x$$, x의 일차함수입니다.
- 역은 성립하지 않습니다. Q4(c)는 $$\mu_{Y\mid x}=\frac x2$$로 직선이지만 Y는 X의 함수가 아니고, 실제로 계산하면 $$\rho_{XY}=\sqrt{3/7}\approx0.65$$입니다.

### Q6. 선형변환 $$u=3x+2y$$, $$v=x-y$$

- (a) $$J_T=\begin{vmatrix}3&2\\1&-1\end{vmatrix}=-5\ne0$$이므로 역변환이 존재합니다.
- (b) $$x=\frac{u+2v}{5}$$, $$y=\frac{u-3v}{5}$$이고 $$J_{T^{-1}}=\begin{vmatrix}1/5&2/5\\1/5&-3/5\end{vmatrix}=-\frac15$$. $$J_T$$의 역수입니다.

### Q7. 곱 $$U=XY$$의 밀도

$$u=xy$$, $$v=y$$로 두면 $$x=u/v$$, $$y=v$$이고

$$J_{T^{-1}}=\begin{vmatrix}1/v&-u/v^2\\0&1\end{vmatrix}=\frac1v$$

이므로 $$f_{UV}(u,v)=f_{XY}(u/v,\,v)\left|\frac1v\right|$$이고, v에 대해 적분하면 $$f_U(u)=\int_{-\infty}^{\infty}f_{XY}(u/v,\,v)\left|\frac1v\right|dv$$입니다.

### Q8. 독립인 지수분포의 합

- (a) 독립이므로 $$f_{XY}(x,y)=\frac{1}{\beta_1\beta_2}e^{-x/\beta_1-y/\beta_2}\ (x,y>0)$$
- (b) $$u=x+y$$, $$v=y$$로 두면 $$x=u-v$$, $$y=v$$, $$\vert J\vert=1$$이고, $$x>0$$, $$y>0$$에서 $$0<v<u$$이므로 $$f_U(u)=\int_0^uf_{XY}(u-v,\,v)\,dv$$
- (c) $$\beta_1=3$$, $$\beta_2=1$$이면

$$f_U(u)=\int_0^u\frac13e^{-(u-v)/3}e^{-v}\,dv=\frac13e^{-u/3}\cdot\frac32\left(1-e^{-2u/3}\right)=\frac12\left(e^{-u/3}-e^{-u}\right),\quad u>0$$

이것으로 확률론 정리를 마칩니다. 경우의 수에서 시작해 조건부확률, 이산·연속 분포, 그리고 두 변수의 결합분포까지 왔습니다. 분포들은 따로 떨어져 있지 않고 이어져 있었습니다. Bernoulli 시행에서 기하·이항·음이항이 나오고, 이항의 극한이 포아송이 되며, Poisson process의 도착 간격이 지수, n번째 도착이 감마, n이 클 때 이항은 정규로 근사됩니다.
