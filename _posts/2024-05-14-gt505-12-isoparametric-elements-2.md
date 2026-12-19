---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 12차 Isoparametric Elements (2)"
date: 2024-05-14 10:00:00 +0900
description: "GT505 12차. 등매개변수 쌍선형 사각형(Q4)의 Jacobian 행렬과 역행렬, 3단계 곱으로 만드는 [B] 행렬과 강성행렬, full·reduced integration과 spurious(hourglass) mode, 과제로 푼 Q8 [B] 유도, 실습 DesignModeler 파라미터 모델과 Line·Surface Body를 정리했습니다."
categories: [Study]
tags: [대학원, 유한요소해석, ANSYS]
image: assets/images/2024-05-14-gt505-12-isoparametric-elements-2/isoparametric-transformation.png
math: true
---

2024년 5월 14일

11차에서는 1D 3절점 봉으로 $$[N]\to J\to[B]\to[k_E]$$ 흐름을 봤습니다. 이번에는 같은 흐름을 2D 4절점 사각형(Q4)으로 확장합니다. Jacobian이 스칼라가 아니라 $$2\times2$$ **행렬**이 되는 것이 핵심이고, 후반부는 "적분을 몇 점으로 할 것인가"를 다룹니다.

## 1. 2D 변환: 등매개변수 쌍선형 사각형

![물리 공간의 사각형 요소를 기준 공간으로 옮기는 등매개변수 변환]({{ site.baseurl }}/assets/images/2024-05-14-gt505-12-isoparametric-elements-2/isoparametric-transformation.png)

_뒤틀린 물리 요소를 정규화된 기준 요소로 사상하면 형상함수와 수치적분을 공통 좌표계에서 다룰 수 있다._

- **물리 공간의 요소**: 좌표계가 비직교이고 도심에 있지 않습니다. 요소 변이 $$x,y$$축과 평행하지 않고 모양도 제각각입니다.
- **기준 공간의 요소**: 좌표계 $$(\xi,\eta)$$가 직교이고 도심에 있습니다. 꼭짓점은 $$(-1,-1),(1,-1),(1,1),(-1,1)$$입니다.

8차의 직사각형 Q4는 물리 요소가 원래 직사각형이라 변환이 단순한 스케일링이었습니다. 이제 그것을 일반 사각형으로 푼 것입니다.

## 2. 형상함수

isoparametric이므로 좌표와 변위를 같은 $$[N]$$으로 보간합니다.

$$\begin{Bmatrix}x\\y\end{Bmatrix}=[N]\begin{Bmatrix}x_1\\y_1\\ \vdots\\ y_4\end{Bmatrix},\qquad \begin{Bmatrix}u\\v\end{Bmatrix}=[N]\begin{Bmatrix}u_1\\v_1\\ \vdots\\ v_4\end{Bmatrix}$$

$$[N]=\begin{bmatrix}N_1&0&N_2&0&N_3&0&N_4&0\\0&N_1&0&N_2&0&N_3&0&N_4\end{bmatrix}$$

8차 직사각형 형상함수에서 반폭을 $$a=b=1$$로 두면 됩니다.

$$N_1=\tfrac14(1-\xi)(1-\eta),\quad N_2=\tfrac14(1+\xi)(1-\eta),\quad N_3=\tfrac14(1+\xi)(1+\eta),\quad N_4=\tfrac14(1-\xi)(1+\eta)$$

## 3. Jacobian 행렬

### 연쇄법칙

임의의 함수 $$\phi(\xi,\eta)$$(실제로는 $$u$$ 또는 $$v$$)에 대해 $$x=x(\xi,\eta),\ y=y(\xi,\eta)$$이므로

$$\frac{\partial\phi}{\partial\xi}=\frac{\partial\phi}{\partial x}\frac{\partial x}{\partial\xi}+\frac{\partial\phi}{\partial y}\frac{\partial y}{\partial\xi},\qquad \frac{\partial\phi}{\partial\eta}=\frac{\partial\phi}{\partial x}\frac{\partial x}{\partial\eta}+\frac{\partial\phi}{\partial y}\frac{\partial y}{\partial\eta}$$

이고, 행렬로 묶으면 다음과 같습니다.

$$\begin{Bmatrix}\phi_{,\xi}\\ \phi_{,\eta}\end{Bmatrix}=[J]\begin{Bmatrix}\phi_{,x}\\ \phi_{,y}\end{Bmatrix},\qquad [J]=\begin{bmatrix}x_{,\xi}&y_{,\xi}\\ x_{,\eta}&y_{,\eta}\end{bmatrix}$$

> 여기서 $$[J]$$는 11차의 미분행렬을 전치한 꼴입니다. 행렬식은 같으므로 넓이 배율이라는 의미는 그대로입니다.

### 형상함수 대입

$$x=\sum N_ix_i$$, $$y=\sum N_iy_i$$이므로 절점 좌표만 알면 임의의 $$(\xi,\eta)$$에서 $$[J]$$를 계산할 수 있습니다.

$$[J]=\frac14\begin{bmatrix}-(1-\eta)&(1-\eta)&(1+\eta)&-(1+\eta)\\-(1-\xi)&-(1+\xi)&(1+\xi)&(1-\xi)\end{bmatrix}\begin{bmatrix}x_1&y_1\\x_2&y_2\\x_3&y_3\\x_4&y_4\end{bmatrix}=\begin{bmatrix}J_{11}&J_{12}\\J_{21}&J_{22}\end{bmatrix}$$

검산으로 $$2a\times2b$$ 직사각형(절점 $$(\pm a,\pm b)$$)을 넣어 보면 $$[J]=\mathrm{diag}(a,b)$$, $$\det[J]=ab$$입니다. 실제 넓이 $$4ab$$를 기준 넓이 4로 나눈 값과 같고, 직사각형이면 $$J$$가 상수라는 것도 바로 보입니다.

### 역변환

변형률에 필요한 것은 $$\phi_{,x},\phi_{,y}$$이므로 역행렬을 씁니다.

$$\begin{Bmatrix}\phi_{,x}\\ \phi_{,y}\end{Bmatrix}=[J]^{-1}\begin{Bmatrix}\phi_{,\xi}\\ \phi_{,\eta}\end{Bmatrix}=\frac1J\begin{bmatrix}J_{22}&-J_{12}\\-J_{21}&J_{11}\end{bmatrix}\begin{Bmatrix}\phi_{,\xi}\\ \phi_{,\eta}\end{Bmatrix}=[\Gamma]\begin{Bmatrix}\phi_{,\xi}\\ \phi_{,\eta}\end{Bmatrix},\qquad J=J_{11}J_{22}-J_{12}J_{21}$$

$$\Gamma_{ij}$$는 $$(\xi,\eta)$$의 함수이고 분모에 $$J(\xi,\eta)$$가 있습니다. 이것이 피적분함수가 다항식이 아니게 되는 원인입니다.

> $$J\le0$$이면 역행렬이 없거나 요소가 뒤집힌 것입니다. 사각형이 오목하거나 내각이 180°에 가까울 때 생기므로, 메시 품질 검사에서 Jacobian을 보는 이유가 이것입니다.

## 4. [B] 행렬: 3단계 곱

**① 변형률 ← 변위 미분** (0과 1로 된 선택행렬)

$$\begin{Bmatrix}\varepsilon_{xx}\\ \varepsilon_{yy}\\ \gamma_{xy}\end{Bmatrix}=\begin{bmatrix}1&0&0&0\\0&0&0&1\\0&1&1&0\end{bmatrix}\begin{Bmatrix}u_{,x}\\u_{,y}\\v_{,x}\\v_{,y}\end{Bmatrix}$$

**② 물리 미분 ← 자연 미분** ($$\phi$$ 자리에 $$u$$, $$v$$를 각각 넣고 블록대각으로 묶음)

$$\begin{Bmatrix}u_{,x}\\u_{,y}\\v_{,x}\\v_{,y}\end{Bmatrix}=\begin{bmatrix}\Gamma_{11}&\Gamma_{12}&0&0\\ \Gamma_{21}&\Gamma_{22}&0&0\\0&0&\Gamma_{11}&\Gamma_{12}\\0&0&\Gamma_{21}&\Gamma_{22}\end{bmatrix}\begin{Bmatrix}u_{,\xi}\\u_{,\eta}\\v_{,\xi}\\v_{,\eta}\end{Bmatrix}$$

**③ 자연 미분 ← 절점 변위** ($$\{u\}=[N]\{u_n\}$$을 미분)

$$\begin{Bmatrix}u_{,\xi}\\u_{,\eta}\\v_{,\xi}\\v_{,\eta}\end{Bmatrix}=\begin{bmatrix}N_{1,\xi}&0&N_{2,\xi}&0&N_{3,\xi}&0&N_{4,\xi}&0\\N_{1,\eta}&0&N_{2,\eta}&0&N_{3,\eta}&0&N_{4,\eta}&0\\0&N_{1,\xi}&0&N_{2,\xi}&0&N_{3,\xi}&0&N_{4,\xi}\\0&N_{1,\eta}&0&N_{2,\eta}&0&N_{3,\eta}&0&N_{4,\eta}\end{bmatrix}\{u_n\}$$

세 개를 곱하면 $$\{\varepsilon\}=[B]\{u_n\}$$이고, $$[B]_{3\times8}=[\cdot]_{3\times4}[\Gamma]_{4\times4}[N_{,\xi\eta}]_{4\times8}$$입니다. 코드로 짤 때도 이 순서 그대로, 적분점마다 $$N_{i,\xi},N_{i,\eta}$$ → $$[J]$$ → $$[\Gamma]$$ → 곱 순으로 계산합니다.

## 5. 요소 강성행렬

$$[k_E]=\int_{V_e}[B]^T[E][B]\,dV=\int_{-1}^{1}\int_{-1}^{1}[B]^T[E][B]\,t\,J\,d\xi\,d\eta$$

- $$t$$는 두께이고, $$dA=dx\,dy=J\,d\xi\,d\eta$$입니다.
- $$[B]$$의 분자·분모 모두에 $$\xi,\eta$$가 있어 피적분함수가 비다항식이 되므로, Gauss 구적은 일반적으로 정확하지 않습니다.
- **모든 등매개변수 요소는 직사각형에서 왜곡될수록 정확도를 잃습니다.**

## 6. 수치적분 차수 선택

직사각형(변 절점이 있다면 균등 배치)이 아니면 강성 적분은 정확할 수 없습니다. 적분점을 늘리면 **적분**은 정확해지지만 **FE 해**가 정확해진다는 보장은 없습니다. 오히려 구적 차수를 **낮추면** FE 결과가 더 정확해질 수 있다는 것이 반직관적인 포인트입니다.

### Full integration

**왜곡되지 않은** 요소(직사각형, 변 절점은 균등 배치)의 모든 강성 계수를 정확히 적분하는 규칙입니다. 이때 $$J$$는 상수라서 피적분함수가 다항식입니다.

Q4 직사각형에서는 $$[B]$$가 $$\xi,\eta$$의 1차이므로 $$[B]^T[E][B]$$는 각 방향 2차입니다. 2점 Gauss가 3차까지 정확하므로 **2×2 Gauss(4점)**면 정확합니다.

### Reduced integration (underintegration)

full보다 낮은 차수의 규칙을 쓰는 것입니다.

- **장점**: 계산 시간이 줄어듭니다. 변위기반 FEM은 변위장을 제한하기 때문에 실제보다 뻣뻣하게 나오는데, 저차 Gauss점에서는 일부 다항식 항이 0이 되어 변형에너지에 기여하지 않습니다. 이 **softening 효과**가 과강성을 상쇄해 정확도가 오를 수 있습니다.
- **단점**: 인공적인 결함이 생깁니다. spurious mode, singular mode, zero-energy deformation mode, hourglass mode, instability 등 이름이 여러 개입니다.

### Spurious mode

![Q4 요소의 감차적분에서 나타나는 무강성 변형 모드]({{ site.baseurl }}/assets/images/2024-05-14-gt505-12-isoparametric-elements-2/reduced-integration-spurious-mode.png)

_적분점을 지나치게 줄이면 특정 변형을 에너지로 감지하지 못해 영에너지 모드가 생길 수 있다._

spurious mode를 가진 요소는 그 모드를 일으키는 절점 하중에 대한 **강성이 0**입니다. Q4의 독립 변위 모드 8개를 보면 다음과 같습니다.

| 모드 | 내용                              | Full (2×2)      | Reduced (1점)   |
| ---- | --------------------------------- | --------------- | --------------- |
| 1~3  | 강체 운동(병진 2, 회전 1)         | 변형률 0 (정상) | 변형률 0 (정상) |
| 4~6  | 일정 변형률(인장 x, 인장 y, 전단) | 저항            | 저항            |
| 7~8  | 사다리꼴로 휘는 굽힘 모드         | 저항            | **감지 못함**   |

굽힘 모드는 요소 중심($$\xi=\eta=0$$)에서 변형률이 0이라서 중심 한 점만 보는 1점 적분이 잡지 못합니다. 개수로도 확인할 수 있습니다. 1점 적분은 변형률 성분 3개 × 1점으로 구속이 3개뿐이라 강성행렬의 rank가 3 이하입니다. 따라서 영에너지 모드가 $$8-3=5$$개이고, 강체 모드 3개를 빼면 spurious mode가 2개(모드 7, 8) 남습니다.

### 예제

- **1점 적분 4절점 요소로 만든 외팔보** (높이 $$H$$, 길이 $$L$$, 끝단 하중 $$P$$): $$L/H$$가 작으면 지지부 절점이 모두 고정되어 spurious mode가 억제됩니다. $$L/H$$가 커질수록 이 구속 효과가 약해져 모래시계 모양의 지그재그 변형이 나타납니다.
- **2×2 Gauss를 쓴 20절점 고체요소의 보**: 단면 근처에서 hourglass mode가 생겨 단면이 볼록하게 찌그러집니다. 주의 깊게 검토하고, 필요하면 **stabilization(hourglass control)** 기법을 씁니다.

### 정리

| 항목      | 1D 3절점 봉 (11차)                     | 2D Q4 (12차)                                      |
| --------- | -------------------------------------- | ------------------------------------------------- |
| 기준 요소 | $$\xi\in[-1,1]$$                       | $$(\xi,\eta)\in[-1,1]^2$$                         |
| Jacobian  | 스칼라 $$dx/d\xi$$                     | $$2\times2$$ 행렬, $$J=\det[J]$$                  |
| 미분 변환 | $$\frac{d}{dx}=\frac1J\frac{d}{d\xi}$$ | $$[\Gamma]=[J]^{-1}$$                             |
| $$[B]$$   | $$\frac1J\frac{d[N]}{d\xi}$$           | 선택행렬 × 블록 $$[\Gamma]$$ × $$[N_{,\xi\eta}]$$ |
| $$[k_E]$$ | $$\int[B]^TE[B]AJ\,d\xi$$              | $$\iint[B]^T[E][B]tJ\,d\xi d\eta$$                |

"적분이 정확하다"와 "FE 해가 정확하다"는 다릅니다. 또 hourglass mode는 하중과 경계조건에 따라 드러나기도 하고 숨기도 하므로(외팔보 예의 $$L/H$$), 결과 변형 형상을 꼭 눈으로 확인해야 합니다.

## 7. 과제: [B]·[k^E] 절차와 Q8 [B] 유도

과제는 두 문제였습니다. (1) 등매개변수 요소에서 $$[B]$$와 $$[k^E]$$를 구하는 절차를 설명하고, (2) 2차 사각형 요소 **Q8**의 $$[B]$$를 손이나 기호연산으로 유도하는 것입니다.

Q8은 모서리 절점 1–4(반시계)와 변 중점 5(1–2 변), 6(2–3 변), 7(3–4 변), 8(4–1 변)을 가집니다. 자연좌표로는 1$$(-1,-1)$$, 2$$(1,-1)$$, 3$$(1,1)$$, 4$$(-1,1)$$, 5$$(0,-1)$$, 6$$(1,0)$$, 7$$(0,1)$$, 8$$(-1,0)$$입니다.

### (1) 절차

핵심은 **변위는 $$(\xi,\eta)$$의 함수인데 변형률은 $$(x,y)$$에 대한 미분**이라는 점이고, 그 사이를 잇는 것이 $$[\Gamma]=[J]^{-1}$$입니다. 그래서 4절의 3단계 곱이 그대로 답이 됩니다. $$v$$에도 같은 $$[J]$$를 쓰는 이유는 좌표변환이 $$u$$든 $$v$$든 똑같기 때문입니다. 강성행렬은 적분 영역을 $$[-1,1]^2$$로 바꾸고 $$dx\,dy=\lvert J\rvert\,d\xi\,d\eta$$를 써서

$$[k^E]=\iint_{A_e}[B]^T[E][B]\,t\,dx\,dy=\int_{-1}^{1}\!\!\int_{-1}^{1}[B]^T[E][B]\,t\,\lvert J\rvert\,d\xi\,d\eta$$

로 구하고, 실제 계산은 Gauss 구적으로 합니다.

### (2) Q8의 [B]

**변위장 가정**: 절점이 8개이므로 계수 8개짜리 2차(serendipity) 다항식을 씁니다.

$$u=a_1+a_2\xi+a_3\eta+a_4\xi^2+a_5\xi\eta+a_6\eta^2+a_7\xi^2\eta+a_8\xi\eta^2$$

$$v$$도 $$a_9\sim a_{16}$$으로 같은 꼴입니다. $$\xi^2\eta^2$$ 항이 없는 것이 9절점(Q9, Lagrange) 요소와의 차이이고, 대신 $$\xi^2\eta$$, $$\xi\eta^2$$를 넣어 각 변을 따라 정확히 2차가 되게 맞춥니다.

**절점 조건**: 각 절점의 $$(\xi,\eta)$$를 대입하면 $$8\times8$$ 계수행렬 $$[A]$$가 나옵니다. 예를 들어 절점 5 $$(0,-1)$$의 행은 $$[1,0,-1,0,0,1,0,0]$$입니다.

$$\begin{Bmatrix}u_1\\ \vdots\\u_8\end{Bmatrix}=\begin{bmatrix}1&-1&-1&1&1&1&-1&-1\\1&1&-1&1&-1&1&-1&1\\1&1&1&1&1&1&1&1\\1&-1&1&1&-1&1&1&-1\\1&0&-1&0&0&1&0&0\\1&1&0&1&0&0&0&0\\1&0&1&0&0&1&0&0\\1&-1&0&1&0&0&0&0\end{bmatrix}\begin{Bmatrix}a_1\\ \vdots\\a_8\end{Bmatrix}$$

**형상함수**: $$[N]=[1\ \ \xi\ \cdots\ \xi\eta^2][A]^{-1}$$이고, 역행렬은 기호연산으로 계산했습니다.

| 절점          | 형상함수                                     |
| ------------- | -------------------------------------------- |
| 1 $$(-1,-1)$$ | $$N_1=-\tfrac14(1-\xi)(1-\eta)(1+\xi+\eta)$$ |
| 2 $$(1,-1)$$  | $$N_2=-\tfrac14(1+\xi)(1-\eta)(1-\xi+\eta)$$ |
| 3 $$(1,1)$$   | $$N_3=\tfrac14(1+\xi)(1+\eta)(\xi+\eta-1)$$  |
| 4 $$(-1,1)$$  | $$N_4=-\tfrac14(1-\xi)(1+\eta)(1+\xi-\eta)$$ |
| 5 $$(0,-1)$$  | $$N_5=\tfrac12(1-\xi^2)(1-\eta)$$            |
| 6 $$(1,0)$$   | $$N_6=\tfrac12(1+\xi)(1-\eta^2)$$            |
| 7 $$(0,1)$$   | $$N_7=\tfrac12(1-\xi^2)(1+\eta)$$            |
| 8 $$(-1,0)$$  | $$N_8=\tfrac12(1-\xi)(1-\eta^2)$$            |

> 제출물의 기호연산 출력에는 성분이 7개만 있었습니다. 절점 좌표를 넣어 보니 뒤의 세 개가 각각 절점 6·7·8에서 1이 되는 함수였고, 빠진 것은 절점 5의 $$N_5$$였습니다($$N_5(0,-1)=1$$, 나머지 절점에서 0). 출력이 잘린 것으로 보이며, 위에서부터 $$N_5,N_6,N_7$$로 읽으면 한 칸씩 어긋납니다.

모서리 형상함수는 "쌍선형 × 이웃 변 중점 두 개를 지나는 직선" 꼴이라 자기 절점에서 1, 이웃 변 중점에서 0이고, $$\sum N_i=1$$입니다.

**[B] 조립**: (1)과 똑같은 3단계 곱이고, 마지막 행렬만 $$4\times16$$으로 커집니다. $$[J]$$도 Q8 형상함수로 계산하므로($$x=\sum_{i=1}^8N_ix_i$$) 변 중점을 옮기면 변이 곡선인 요소도 표현할 수 있습니다.

| 항목      | Q4           | Q8             |
| --------- | ------------ | -------------- |
| $$[B]$$   | $$3\times8$$ | $$3\times16$$  |
| $$[k^E]$$ | $$8\times8$$ | $$16\times16$$ |

요소 종류가 바뀌어도 바뀌는 것은 형상함수와 행렬의 열 수뿐이라 코드로 일반화하기 쉽습니다. 다만 기호연산 결과를 그대로 믿지 말고 절점에 대입해 보는 습관이 필요하다는 걸 느꼈습니다. 실제로 출력에서 한 성분이 빠져 있었습니다.

> 제출물 표기 정리: 식에 $$v_{xx}$$, $$v_{y\xi}$$로 적힌 것은 각각 $$v_{,x}$$, $$v_{,\xi}$$의 오타입니다.

## 8. 실습: DesignModeler Part IV

DesignModeler 시리즈의 마지막 실습입니다. 지금까지는 치수를 숫자로 고정했는데, 이번에는 **치수를 파라미터와 수식으로 묶어** 직경 하나로 형상 전체를 바꾸고, 보·쉘 해석용 **Line Body / Surface Body** 모델을 만듭니다.

### 파라미터 풀리 모델

1. 원점 중심 원 D 60 mm 스케치 → Extrude 두께 10 mm로 원판을 만듭니다.
2. `XY Plane`에 New Sketch → `Polygon` n = 5로 오각형 보조선을 그립니다. 원점에 P, 위쪽 꼭짓점에 C 구속을 확인하고 치수 20 mm를 줍니다.
3. 새 스케치에서 오각형 꼭짓점마다 원을 그리고 P와 R 구속을 확인합니다. 원 D 5 mm.
4. Extrude → Operation = Cut Material, Extent Type = Through All로 구멍을 뚫습니다.
5. ZX Plane에 홈 단면(6, 4, 2, 28 mm)을 그리고 `Revolve` → Cut Material, Axis = Z축, 360°로 둘레 전체에 홈을 팝니다.
6. `Sketch1`의 D1 옆 박스를 클릭해 `Pulley diameter` 파라미터로 승격합니다.
7. `Parameters` → `Parameter/Dimension Assignments`에 수식을 넣습니다.

```
XYPlane.D1 = @Pulley_Diameter
XYPlane.V2 = (@Pulley_Diameter)/3
ZXPlane.V1 = (@Pulley_Diameter)/2 - 2
```

8. `Design Parameters` 탭에서 `Pulley_Diameter`를 60, 40, 150으로 바꾸며 Generate하고 형상이 따라가는지 확인합니다.

| 치수 | 의미           | 수식      | D = 60 | D = 40 | D = 150 |
| ---- | -------------- | --------- | ------ | ------ | ------- |
| D1   | 원판 직경      | $$D$$     | 60     | 40     | 150     |
| V2   | 구멍 배치 반경 | $$D/3$$   | 20     | 13.3   | 50      |
| V1   | 홈 단면 위치   | $$D/2-2$$ | 28     | 18     | 73      |

D = 60이면 V2 = 20, V1 = 28로 원래 치수와 정확히 일치합니다. "구멍은 반지름의 2/3 위치, 홈은 바깥 테두리에서 2 mm 안쪽"이라는 **설계 의도**를 식으로 박아 넣은 것입니다.

> 대화상자에는 `Pulley diameter`(공백)로 입력하지만 수식에서는 `@Pulley_Diameter`로 참조합니다. 실제 저장된 파라미터 이름을 확인하고 맞춰야 합니다.

D1을 파라미터로 올리면 Workbench의 **Parameter Set**에 등록되어, 직경을 바꿔 해석을 자동으로 다시 돌리거나 설계 탐색·최적화의 입력 변수로 쓸 수 있습니다. 이 실습의 진짜 목적은 이 "파라미터화된 형상" 개념입니다.

구속 기호는 P(점 일치), C(선·점 위에 놓임), R(같은 반지름), V(수직)입니다. 오각형은 형상이 아니라 구멍 위치를 잡는 보조선이라, 오각형 크기만 바꾸면 구멍 5개가 동시에 움직입니다.

### Line Body와 Surface Body

1. XY Plane에 프레임을 스케치합니다(600, 400, 200, 300 mm, C 4개·V 2개 구속).
2. `Concept > Lines From Sketches` → Base Objects = Sketch1 → Generate로 Line Body를 만듭니다.
3. `Concept > Cross Section > Rectangular`를 만들고 Line Body의 Cross Section에 `Rect1`을 지정합니다. `View > Cross Section Solids`로 보면 사각 단면 보처럼 보입니다.
4. `Concept > Surfaces From Edges`로 엣지 4개를 골라 면을 만들고, 같은 방법으로 면을 2개 더 만듭니다.
5. 모든 바디를 `Select All` → `Form New Part`로 하나의 Part로 묶습니다.

Line Body에 단면을 붙이면 Mechanical에서 **보 요소**로, Surface Body는 **쉘 요소**로 메싱됩니다(두께는 속성으로 입력). 프레임·판 구조를 솔리드 대신 이렇게 모델링하면 계산량이 크게 줄어듭니다. `Form New Part`로 묶은 바디들은 공유 토폴로지를 가져 맞닿은 경계에서 노드를 공유하고, 묶지 않으면 보와 쉘이 서로 힘을 전달하지 못합니다.

### 실수하기 쉬운 점

- 구멍 원에 P 구속이 안 뜨면 꼭짓점에서 살짝 벗어난 것이라 파라미터를 바꿔도 구멍이 따라가지 않습니다.
- 수식의 평면·치수 이름(`XYPlane.D1` 등)은 각자 모델의 실제 이름과 맞아야 합니다. 그린 순서에 따라 번호가 달라질 수 있습니다.
- 값을 바꾼 뒤 **Generate**를 눌러야 형상이 갱신됩니다.
- Line Body에 Cross Section을 지정하지 않으면 Mechanical에서 해석할 수 없습니다.
- `Form New Part`를 빼먹으면 바디들이 연결되지 않습니다.
