---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 8차_쌍선형 사각형 요소"
date: 2024-04-16 10:00:00 +0900
description: "GT505 8차. 2-D 4절점 쌍선형 사각형(Q4) 요소의 형상함수, 변형률-변위 행렬, 평면응력·평면변형률 재료행렬과 8×8 강성행렬을 유도해 MATLAB 기호연산으로 적분한 과제와, Design Modeler로 새 형상을 처음부터 만들며 스케치 구속을 다룬 실습을 정리했습니다."
categories: [ Study ]
tags: [ 대학원, 유한요소해석, ANSYS ]
image: assets/images/2024-04-16-gt505-08-bilinear-quadrilateral/q4-displacement-field.png
math: true
---

2024년 4월 16일 · @gongsoonyee

트러스·보는 1-D 요소였고, 이번부터 2-D 연속체로 넘어갑니다. 레시피(형상함수 → $$[B]$$ → $$[E]$$ → $$[k^E]$$)는 그대로이고, 장이 x 하나가 아니라 (x, y) 두 변수의 함수가 된다는 점만 다릅니다.

## 1. 2-D 변형률과 구성식

$$\begin{Bmatrix}\varepsilon_{xx}\\\varepsilon_{yy}\\\gamma_{xy}\end{Bmatrix} = \begin{bmatrix}\partial/\partial x & 0\\ 0 & \partial/\partial y\\ \partial/\partial y & \partial/\partial x\end{bmatrix}\begin{Bmatrix}u\\v\end{Bmatrix} = [\partial]\{u\}$$

3-D 등방성 Hooke 법칙을 2-D로 줄이는 방법은 4차에서 본 두 가지입니다.

| | 평면응력 | 평면변형률 |
|---|---|---|
| 가정 | $$\sigma_{zz} = \sigma_{xz} = \sigma_{yz} = 0$$ | $$\varepsilon_{zz} = \varepsilon_{xz} = \varepsilon_{yz} = 0$$ |
| 대상 | 얇은 판 | 두께 방향으로 길고 구속된 물체 |
| 0이 아닌 것 | $$\varepsilon_{zz}$$ | $$\sigma_{zz}$$ |

## 2. 변위장

![Q4 요소의 절점 자유도와 변위장]({{ site.baseurl }}/assets/images/2024-04-16-gt505-08-bilinear-quadrilateral/q4-displacement-field.png)

*Q4 요소 내부의 두 변위 성분은 네 절점의 여덟 자유도로부터 보간된다.*

요소는 가로 2a, 세로 2b 직사각형이고 원점이 요소 중심입니다. 절점은 반시계로 1 (−a, −b), 2 (a, −b), 3 (a, b), 4 (−a, b)이고, 절점마다 (u, v)가 있어 자유도는 8개입니다.

변위장은 **쌍선형**으로 가정합니다.

$$u(x,y) = m_1 + m_2x + m_3y + m_4xy,\qquad v(x,y) = m_5 + m_6x + m_7y + m_8xy$$

절점이 4개라 u에 대한 조건도 4개, 계수도 4개입니다. 상수와 1차 두 항은 강체운동·일정 변형률에 필수이고, 네 번째 항으로 $$x^2$$이나 $$y^2$$가 아니라 xy를 고른 것은 x·y 대칭성을 지키기 위해서입니다(10차에서 "기하학적 등방성"으로 다시 나옵니다). y를 고정하면 x에 선형, x를 고정하면 y에 선형이라 "쌍선형"입니다.

> 슬라이드에는 없지만, 그래서 요소 변 위에서는 변위가 선형이고, 이웃 요소와 공유하는 변에서 두 절점 값만으로 변위가 정해져 요소 간 변위 연속이 자동으로 만족됩니다.

$$\begin{Bmatrix}u\\v\end{Bmatrix} = \begin{bmatrix}N_1&0&N_2&0&N_3&0&N_4&0\\0&N_1&0&N_2&0&N_3&0&N_4\end{bmatrix}\{u_n\}$$

## 3. 형상함수

$$N_i$$는 자기 절점에서 1, 다른 절점에서 0입니다. $$N_1 = m_1 + m_2x + m_3y + m_4xy$$에 이 조건을 넣으면

$$\begin{bmatrix}1&-a&-b&ab\\1&a&-b&-ab\\1&a&b&ab\\1&-a&b&-ab\end{bmatrix}\begin{Bmatrix}m_1\\m_2\\m_3\\m_4\end{Bmatrix} = \begin{Bmatrix}1\\0\\0\\0\end{Bmatrix}$$

을 풀어 $$N_1 = \frac14 - \frac{x}{4a} - \frac{y}{4b} + \frac{xy}{4ab} = \frac{(a-x)(b-y)}{4ab}$$이고, 같은 방식으로

$$N_1 = \frac{(a-x)(b-y)}{4ab},\quad N_2 = \frac{(a+x)(b-y)}{4ab},\quad N_3 = \frac{(a+x)(b+y)}{4ab},\quad N_4 = \frac{(a-x)(b+y)}{4ab}$$

외우는 법은 절점 좌표 $$(\pm a, \pm b)$$의 부호를 그대로 x, y 앞에 붙이는 것입니다. 절점 2 (+a, −b)면 $$(a+x)(b-y)$$입니다. $$\sum N_i = 1$$도 성립합니다.

## 4. 변형률·응력·강성행렬

$$[B] = [\partial][N]$$을 계산하면

$$[B] = \frac{1}{4ab}\begin{bmatrix}-(b-y)&0&(b-y)&0&(b+y)&0&-(b+y)&0\\0&-(a-x)&0&-(a+x)&0&(a+x)&0&(a-x)\\-(a-x)&-(b-y)&-(a+x)&(b-y)&(a+x)&(b+y)&(a-x)&-(b+y)\end{bmatrix}$$

$$\varepsilon_x$$는 y만의, $$\varepsilon_y$$는 x만의 1차 함수입니다. $$\gamma_{xy}$$ 행에서 u 열엔 $$\partial N/\partial y$$, v 열엔 $$\partial N/\partial x$$가 들어가는 순서가 헷갈리기 쉽습니다.

> 슬라이드에는 없지만, 그래서 Q4 하나로 순수굽힘을 표현하면 실제로는 없어야 할 전단변형률이 생깁니다(parasitic shear). 굽힘 문제에서 Q4가 너무 뻣뻣하게 나오는 원인입니다.

응력은 $$\{\sigma\} = [E][B]\{u_n\}$$이고, 재료 행렬만 두 경우가 다릅니다.

$$\text{평면응력: } [E] = \frac{E}{1-\nu^2}\begin{bmatrix}1&\nu&0\\\nu&1&0\\0&0&\frac{1-\nu}{2}\end{bmatrix},\qquad \text{평면변형률: } [E] = \frac{E}{(1+\nu)(1-2\nu)}\begin{bmatrix}1-\nu&\nu&0\\\nu&1-\nu&0\\0&0&\frac{1-2\nu}{2}\end{bmatrix}$$

두 경우 모두 전단 항은 $$G = E/2(1+\nu)$$와 같습니다. $$[B]$$는 같고 $$[E]$$만 바꿔 끼우면 됩니다. 두께 t가 일정하면

$$[k^E] = \int_{-b}^{b}\int_{-a}^{a}[B]^T[E][B]\,t\,dx\,dy\qquad(8\times8)$$

피적분함수가 x, y의 다항식이라 손으로도 적분되지만 성분이 64개(대칭이라 36개)입니다. 3-D로 가면 더 커져서 수치적분이 필요해지고, 그것이 10차 Gauss 구적법으로 이어집니다.

이번 유도는 축에 정렬된 직사각형 요소에서만 성립합니다. 일반 사각형은 11·12차 등매개변수 요소에서 좌표 변환으로 처리합니다.

## 5. 예제: 요소 내부 점의 변위

![Q4 요소 내부 점 변위를 구하는 예제]({{ site.baseurl }}/assets/images/2024-04-16-gt505-08-bilinear-quadrilateral/q4-exercise.png)

*형상함수에 내부 점의 좌표와 절점 변위를 대입하면 해당 위치의 변위를 바로 얻는다.*

40 mm × 20 mm 요소(a = 20, b = 10)의 절점 변위가 (0, 0), (1, 1), (0, 1), (1, 2)일 때, 점 A (10, 10)의 변위를 구합니다.

4ab = 800이고, A가 위쪽 변(y = b) 위에 있어서 $$N_1 = N_2 = 0$$, $$N_3 = 30\cdot20/800 = 0.75$$, $$N_4 = 10\cdot20/800 = 0.25$$입니다.

$$u_A = 0.75(0) + 0.25(1) = 0.25,\qquad v_A = 0.75(1) + 0.25(2) = 1.25$$

> 슬라이드에는 단계만 있고 숫자가 비어 있어서 직접 계산했습니다.

## 6. 과제: Q4 요소 형상함수와 강성행렬

평면응력과 평면변형률 각각에 대해 Q4 요소의 ① 형상함수, ② 강성행렬 전 성분을 유도하는 과제입니다.

**형상함수**: 위의 4×4 연립을 식끼리 더해서 풀었습니다. (ii)+(i), (iii)+(i), (iv)+(i)에서

$$m_1 - bm_3 = \tfrac12,\qquad m_1 + abm_4 = \tfrac12,\qquad m_1 - am_2 = \tfrac12$$

세 식을 더한 것을 (i)의 좌변에 대입하면 $$\frac32 - 2m_1 = 1$$, 즉 $$m_1 = \frac14$$이고, 역대입으로 $$m_2 = -\frac{1}{4a}$$, $$m_3 = -\frac{1}{4b}$$, $$m_4 = \frac{1}{4ab}$$입니다. $$N_1 = \frac{(a-x)(b-y)}{4ab}$$이 절점 좌표의 부호를 괄호에 옮긴 꼴이라는 것을 보고 나머지는 같은 방식으로 썼습니다.

**강성행렬**: $$[B]$$를 손으로 구성하고, $$[B]^T[E][B]$$의 곱과 이중적분은 MATLAB 기호연산으로 처리했습니다. 상수 인수($$\frac{1}{4ab}$$ 두 번, E 계수, t)는 빼고 적분한 뒤 결과에 곱했습니다.

```matlab
syms a b x y v
B  = @(x,y,a,b) [-(b-y), 0, (b-y), 0, (b+y), 0, -(b+y), 0; ...];   % 1/(4ab) 뺀 [B]
E1 = @(v) [1, v, 0; v, 1, 0; 0, 0, (1-v)/2];        % 평면응력
E2 = @(v) [1-v, v, 0; v, 1-v, 0; 0, 0, (1-2*v)/2];  % 평면변형률
integrand1 = @(x,y,a,b,v) transpose(B(x,y,a,b))*E1(v)*B(x,y,a,b);
integralResult1 = int(int(integrand1(x,y,a,b,v), x, -a, a), y, -b, b);
```

> 제출물 코드 스크린샷의 `integrand2`(평면변형률용)도 `E1(v)`를 쓰고 있어서, 그대로 돌리면 평면응력 결과가 두 번 나옵니다. 제출한 평면변형률 결과값은 맞으니 실제 계산은 `E2`로 했고 스크린샷만 수정 전 버전이었던 것으로 보입니다. `E1`/`E2`만 바꿔 끼우는 구조라 생기기 쉬운 복붙 실수였습니다.

**평면응력** $$[k^E] = \dfrac{Et}{(4ab)^2(1-\nu^2)}[\,\cdot\,]$$의 1·2행 (나머지 행은 같은 성분들이 절점 대칭에 따라 재배치됩니다):

| 열 | 1행 ($$u_1$$) | 2행 ($$v_1$$) |
|---|---|---|
| $$u_1$$ | $$\frac{8ab(a^2 - a^2\nu + 2b^2)}{3}$$ | $$2a^2b^2(\nu+1)$$ |
| $$v_1$$ | $$2a^2b^2(\nu+1)$$ | $$\frac{8ab(2a^2 - b^2\nu + b^2)}{3}$$ |
| $$u_2$$ | $$-\frac{4ab(a^2\nu - a^2 + 4b^2)}{3}$$ | $$-2a^2b^2(3\nu-1)$$ |
| $$v_2$$ | $$2a^2b^2(3\nu-1)$$ | $$\frac{8ab(b^2\nu + a^2 - b^2)}{3}$$ |
| $$u_3$$ | $$-\frac{4ab(a^2 - a^2\nu + 2b^2)}{3}$$ | $$-2a^2b^2(\nu+1)$$ |
| $$v_3$$ | $$-2a^2b^2(\nu+1)$$ | $$-\frac{4ab(2a^2 - b^2\nu + b^2)}{3}$$ |
| $$u_4$$ | $$\frac{8ab(a^2\nu - a^2 + b^2)}{3}$$ | $$2a^2b^2(3\nu-1)$$ |
| $$v_4$$ | $$-2a^2b^2(3\nu-1)$$ | $$-\frac{4ab(b^2\nu + 4a^2 - b^2)}{3}$$ |

**평면변형률** $$[k^E] = \dfrac{Et}{(4ab)^2(1+\nu)(1-2\nu)}[\,\cdot\,]$$의 1·2행:

| 열 | 1행 ($$u_1$$) | 2행 ($$v_1$$) |
|---|---|---|
| $$u_1$$ | $$-\frac{8ab(2a^2\nu + 2b^2\nu - a^2 - 2b^2)}{3}$$ | $$2a^2b^2$$ |
| $$v_1$$ | $$2a^2b^2$$ | $$-\frac{8ab(2a^2\nu + 2b^2\nu - 2a^2 - b^2)}{3}$$ |
| $$u_2$$ | $$-\frac{4ab(2a^2\nu - 4b^2\nu - a^2 + 4b^2)}{3}$$ | $$-2a^2b^2(4\nu-1)$$ |
| $$v_2$$ | $$2a^2b^2(4\nu-1)$$ | $$-\frac{8ab(a^2\nu - 2b^2\nu - a^2 + b^2)}{3}$$ |
| $$u_3$$ | $$\frac{4ab(2a^2\nu + 2b^2\nu - a^2 - 2b^2)}{3}$$ | $$-2a^2b^2$$ |
| $$v_3$$ | $$-2a^2b^2$$ | $$\frac{4ab(2a^2\nu + 2b^2\nu - 2a^2 - b^2)}{3}$$ |
| $$u_4$$ | $$\frac{8ab(2a^2\nu - b^2\nu - a^2 + b^2)}{3}$$ | $$2a^2b^2(4\nu-1)$$ |
| $$v_4$$ | $$-2a^2b^2(4\nu-1)$$ | $$\frac{4ab(4a^2\nu - 2b^2\nu - 4a^2 + b^2)}{3}$$ |

결과 확인 포인트는 대칭인지, 그리고 각 행의 u 열 합과 v 열 합이 0인지(강체 병진)입니다. 평면응력 대각 성분 $$k_{11} = \frac{Et}{1-\nu^2}\left[\frac{b}{3a} + \frac{(1-\nu)a}{6b}\right]$$에서 앞항은 x 방향 인장 강성, 뒤항은 전단 강성의 기여입니다.

> 정사각형(a = b) 평면응력이면 $$k_{11} = \frac{Et(3-\nu)}{6(1-\nu^2)}$$로, 정사각형 Q4 요소의 잘 알려진 대각 성분과 같습니다. 10차의 Gauss 구적법으로는 2×2 점이면 이 결과를 정확히 재현합니다(피적분함수가 각 변수 2차 이하).

## 7. 실습2: Design Modeler Part II

실습1은 이미 있는 형상에 구멍만 뚫었습니다. 이번에는 빈 화면에서 평면 → 스케치 → Extrude로 바디를 직접 만들고, 다른 높이의 평면에서 부분을 덧붙입니다. 그리고 "치수를 몇 개 줘야 하나"를 처음 제대로 다룹니다.

### 과잉 구속

전체 높이 $$V_3$$가 정해진 면에 사각형을 그릴 때, 위 여백 $$V_4$$, 사각형 높이 $$V_5$$, 아래 여백 $$V_6$$ 사이에는 $$V_4 + V_5 + V_6 = V_3$$이 반드시 성립합니다. 그러니 $$V_4, V_5$$만 정하면 $$V_6$$는 자동으로 정해지고, $$V_6$$까지 넣으면 같은 정보를 두 번 준 **과잉 구속**입니다. 치수 수는 자유도 수와 같아야 합니다.

스케치 엔티티는 구속 상태에 따라 색이 다르고, 목표는 **전부 Blue**입니다.

| 색 | 상태 |
|---|---|
| Teal | 미구속 (치수 부족) |
| Blue | 완전 정의 |
| Black | Fixed 구속 |
| Red | 과잉 구속 |
| Gray | 불일치 (예: 반경 5인 반원 호로 이어진 두 수평선에 간격 15를 요구) |

### 판 만들기

1. **New Plane** → Generate → **New Sketch** → `Look at`
2. 원점이 사각형 왼쪽 아래 꼭짓점이 되도록 75 × 50 mm 사각형, 반지름 10 mm 원(중심 수평 20, 수직 30 mm)을 그립니다. 사각형 크기 2 + 원 위치 2 + 크기 1 = 치수 5개로 딱 맞습니다.
3. `Extrude` → Sketch1, Depth 10 mm → Generate

스케치 툴박스에는 Grid·Snap 간격을 정하는 **Settings**, 수평·수직·일치 같은 구속을 자동으로 걸어 주는 **Constraints**(Auto-constraint), 치수 표기를 옮기거나 연관 형상을 보여 주는 **Dimensions**(Move/Animate/Display)가 있습니다.

### 떨어진 평면에서 슬롯 붙이기

1. `New Plane` → Type `From Plane`, Base Plane `XYPlane`, Transform `Offset Z` 50 mm → Generate (Plane5)
2. Plane5에 새 스케치 → **Auto-Fillet**을 체크하고 `Rectangle` → 필렛 반경을 최대로 해서 양 끝이 반원인 슬롯(직선부 15 mm, R4, 위치 수평 50·수직 30 mm)
3. `Extrude` → `Direction: Reversed`, `Extent Type: To Next` → Generate

슬롯 기둥이 Plane5에서 판 앞면까지 정확히 채워져 붙습니다. 판 앞면까지의 거리 50 − 10 = 40 mm를 계산해 Fixed 40 mm로 해도 결과는 같지만, To Next는 판 두께가 바뀌어도 자동으로 따라갑니다.

실수하기 쉬운 점은 Direction을 Normal로 두면 허공으로 밀려 To Next로 만날 면이 없다는 것, Auto-Fillet은 Rectangle을 그리기 **전에** 체크해야 한다는 것, 스케치를 원점에서 떨어뜨려 그리면 위치 치수 2개가 더 필요해 Teal로 남는다는 것입니다.

New Plane은 From Plane, From Face, From Point and Edge, From Point and Normal, From Three Points, From Coordinates의 6가지 방식으로 만들 수 있고, Details의 Transform 필드에서 RMB로 Offset·회전 같은 변환을 여러 개 누적할 수 있습니다.
