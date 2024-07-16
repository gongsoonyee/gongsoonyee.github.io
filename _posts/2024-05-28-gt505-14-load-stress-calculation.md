---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 14차_Load and Stress Calculation"
date: 2024-05-28 10:00:00 +0900
description: "GT505 14차. 분포하중을 일 등가인 consistent 절점하중으로 바꾸는 법, Gauss 점에서 응력을 계산해 절점으로 외삽하는 이유, Q4의 기생 전단과 shear locking·요소 왜곡의 영향, 과제로 푼 경사 경계 풍압의 등가 절점력, 실습 ANSYS Mechanical 기본 정적 해석 절차를 정리했습니다."
categories: [ Study ]
tags: [ 대학원, 유한요소해석, ANSYS ]
image: assets/images/2024-05-28-gt505-14-load-stress-calculation/equivalent-nodal-loads.png
math: true
---

2024년 5월 28일 · @gongsoonyee

13차까지 $$[K]\{D\}=\{F\}$$의 좌변($$[K]$$와 경계조건)을 다뤘다면, 14차는 우변 $$\{F\}$$를 어떻게 만드는지(분포하중 → 절점하중), 그리고 풀고 난 뒤 응력을 **어디서** 뽑아야 정확한지를 다룹니다. 마지막으로 요소 모양이 정확도에 미치는 영향(shear locking, 왜곡)을 봅니다.

## 1. 등가 절점하중 (consistent load)

![분포하중과 일 등가인 절점하중의 정의]({{ site.baseurl }}/assets/images/2024-05-28-gt505-14-load-stress-calculation/equivalent-nodal-loads.png)

*분포하중은 같은 일, 합력, 합모멘트를 만드는 절점하중 벡터로 바꾸어 전역 방정식에 넣는다.*

FEM에서는 모든 성질이 절점 값으로 표현되는데, 실제 하중은 압력이나 자중처럼 **분포**되어 있습니다. 그래서 분포하중을 절점하중으로 바꿔야 하고, 기준은 **일 등가**입니다. 절점하중 $$\{r_e\}$$가 절점변위 $$\{d\}$$를 통해 하는 일이, 체적력 $$\{F\}$$와 표면력 $$\{\Phi\}$$가 변위장 $$\{u\}$$를 통해 하는 일과 같아야 합니다.

$$W=\{d\}^T\{r_e\}=\int\{u\}^T\{F\}dV+\int\{u\}^T\{\Phi\}dS$$

$$\{u\}=[N]\{d\}$$를 대입하면 $$\{d\}^T$$가 적분 밖으로 나오고, 임의의 $$\{d\}$$에 대해 성립해야 하므로

$$\{r_e\}=\int[N]^T\{F\}dV+\int[N]^T\{\Phi\}dS$$

입니다. 두 하중계는 합력이 같고, 임의의 점에 대한 합모멘트도 같습니다. 강성행렬을 만들 때 쓴 같은 $$[N]$$으로 분배하므로 **consistent load**라고 부릅니다.

**집중하중**은 무한소 면적에 작용하는 강한 압력의 극한(Dirac delta)으로 볼 수 있습니다. 그러면

$$\{r_e\}=\int[N]^T\{\Phi\}dS=[N_*]^T\{F\}$$

이고, $$[N_*]$$는 하중 작용점에서 평가한 $$[N]$$입니다. 즉 집중하중은 그 위치의 형상함수 값 비율로 절점에 나뉩니다.

## 2. 평면 요소에서의 예

### 직사각형 요소의 상변 하중

중심이 원점이고 폭 $$2a$$, 높이 $$2b$$, 두께 $$t$$인 Q4 요소의 상변 $$y=b$$에 단위 길이당 하중 $$q(x)$$가 걸린다고 합시다. 상변에서는 $$N_1=N_2=0$$이라 절점 4, 3만 남습니다.

$$[N]=\frac{1}{2a}\begin{bmatrix}a-x & a+x\end{bmatrix},\qquad \{\Phi\}=\frac1t[N]\begin{Bmatrix}q_4\\q_3\end{Bmatrix}$$

하중 분포도 같은 선형함수로 보간했습니다. $$x=a/2$$에 위 방향 집중력 $$F$$까지 있으면

$$\begin{Bmatrix}F_4\\F_3\end{Bmatrix}=\int_{-a}^{a}[N]^T\frac1t[N]\begin{Bmatrix}q_4\\q_3\end{Bmatrix}t\,dx+[N_{a/2}]^TF=\frac a3\begin{bmatrix}2&1\\1&2\end{bmatrix}\begin{Bmatrix}q_4\\q_3\end{Bmatrix}+\frac F4\begin{Bmatrix}1\\3\end{Bmatrix}$$

입니다. $$x=a/2$$에서 $$[N]=[1/4,\ 3/4]$$이므로 집중하중은 가까운 절점 3에 3/4가 갑니다. 균일 $$q$$면 $$F_4=F_3=qa$$로 총 $$2qa$$가 됩니다.

### 2차 변 (절점 4–7–3)

상변에 절점이 3개($$x=-a,0,a$$)면 2차 형상함수를 씁니다.

$$[N]=\frac{1}{2a^2}\begin{bmatrix}x(x-a) & 2(a^2-x^2) & x(x+a)\end{bmatrix}$$

$$\begin{Bmatrix}F_4\\F_7\\F_3\end{Bmatrix}=\frac{a}{15}\begin{bmatrix}4&2&-1\\2&16&2\\-1&2&4\end{bmatrix}\begin{Bmatrix}q_4\\q_7\\q_3\end{Bmatrix}$$

균일하중이면

$$\begin{Bmatrix}F_4\\F_7\\F_3\end{Bmatrix}=\frac{qa}{3}\begin{Bmatrix}1\\4\\1\end{Bmatrix}$$

로 총합은 $$2qa$$이지만, **중간 절점이 4배**입니다. 직관적으로 3등분하면 틀립니다.

### 중력

균일한 두께와 재료에서 요소 무게 $$W$$의 등가 절점하중은 다음과 같습니다.

| 요소 | 모서리 절점 | 변 중간 절점 |
|---|---|---|
| CST (3절점 삼각형) | $$W/3$$ | — |
| Q4 | $$W/4$$ | — |
| LST (6절점 삼각형) | $$0$$ | $$W/3$$ |
| Q8 | $$-W/12$$ (위 방향) | $$W/3$$ |

Q8은 $$4\times(-\frac1{12})+4\times\frac13=1$$로 합은 맞지만 모서리에 **음의** 하중이 걸립니다. consistent load가 직관과 다른 대표적인 예입니다. 상용 소프트웨어는 이를 알아서 계산하므로 사용자는 분포하중의 방향, 공간 분포, 세기만 지정하면 됩니다.

## 3. 등매개변수 2차 요소의 곡선 변 하중

변 4–7–3이 $$\eta=1$$인 곡선 변이고, 변에 법선응력 $$\sigma$$와 전단응력 $$\tau$$가 작용한다고 합시다. 변의 접선이 $$x$$축과 이루는 각을 $$\beta$$라 하면

$$\begin{Bmatrix}\Phi_x\\ \Phi_y\end{Bmatrix}t\,ds=\begin{Bmatrix}\tau\cos\beta-\sigma\sin\beta\\ \sigma\cos\beta+\tau\sin\beta\end{Bmatrix}t\,ds=\begin{Bmatrix}\tau\,dx-\sigma\,dy\\ \sigma\,dx+\tau\,dy\end{Bmatrix}t$$

입니다. $$ds\cos\beta=dx$$, $$ds\sin\beta=dy$$로 바꾸는 것이 포인트이고, 덕분에 각도를 계산할 필요가 없습니다. 변 $$\eta=1$$을 따라서는 $$\xi$$만 변하므로 Jacobian의 첫 행을 써서 $$dx=J_{11}d\xi$$, $$dy=J_{12}d\xi$$이고, 결과는

$$r_{xi}=\int_{-1}^{1}N_i(\tau J_{11}-\sigma J_{12})\,t\,d\xi,\qquad r_{yi}=\int_{-1}^{1}N_i(\sigma J_{11}+\tau J_{12})\,t\,d\xi$$

입니다. 모두 $$\eta=1$$에서 평가하고 1D Gauss 구적으로 계산합니다.

## 4. 응력 계산

### 어디서 계산할까

$$\{\sigma\}=[E][B]\{d\}$$인데 $$[B]$$는 좌표의 함수이므로 어느 위치에서 계산할지 정해야 합니다. 계산된 응력은 요소 안에서 **Gauss 점 위치가 다른 곳보다 정확**합니다. 슬라이드의 예에서 굽힘 받는 보를 2요소로 풀면 FE의 $$\gamma_{xy}$$는 선형이고 정해는 포물선인데, 두 곡선이 만나는 점이 Gauss 점 근처였습니다. 그래서 Gauss 점에서 응력을 계산한 뒤 요소 내 다른 점으로 보간·외삽합니다. 이런 점을 optimal sampling point(Barlow point)라고도 합니다.

### Q4에서 Gauss 점 외삽

2×2 Gauss 점은 $$\xi,\eta=\pm1/\sqrt3$$입니다. 이 네 점이 꼭짓점이 되도록 새 좌표 $$r=\sqrt3\,\xi$$, $$s=\sqrt3\,\eta$$를 만들면 Gauss 점이 $$(r,s)=(\pm1,\pm1)$$이 되어, Gauss 점 4개를 "작은 Q4"의 절점처럼 다룰 수 있습니다.

$$\sigma_P=\sum_{i=1}^4N_i(r,s)\,\sigma_i,\qquad N_1=\tfrac14(1-r)(1-s),\ \dots$$

모서리 A $$(\xi,\eta)=(-1,-1)$$은 $$(r,s)=(-\sqrt3,-\sqrt3)$$이므로

$$\sigma_{xA}=\frac{(1+\sqrt3)^2}{4}\sigma_{x1}+\frac{(1-\sqrt3)(1+\sqrt3)}{4}\sigma_{x2}+\frac{(1-\sqrt3)^2}{4}\sigma_{x3}+\frac{(1+\sqrt3)(1-\sqrt3)}{4}\sigma_{x4}$$

$$\sigma_{xA}\approx1.866\,\sigma_{x1}-0.5\,\sigma_{x2}+0.134\,\sigma_{x3}-0.5\,\sigma_{x4}$$

입니다. 계수 합은 1이고(응력이 균일하면 그대로 나와야 함), 가장 가까운 Gauss 점의 가중치가 1보다 큰 것은 **외삽**이기 때문입니다.

### 왜 절점 응력이 중요한가

- 절점은 표면에 있고, 표면 응력이 보통 내부보다 커서 파손 판단에 중요합니다.
- 한 절점을 공유하는 요소들이 그 절점에서 서로 다른 응력을 예측하는데, 이 **불일치를 오차 척도**로 쓸 수 있습니다. 상용 소프트웨어의 averaged(nodal)와 unaveraged(element) 응력의 차이가 크면 메시가 거칠다는 신호입니다.

## 5. 요소 형상의 영향

### Q4는 순수 굽힘을 표현하지 못함

![Q4 요소망에 따른 굽힘 해석 오차 비교]({{ site.baseurl }}/assets/images/2024-05-28-gt505-14-load-stress-calculation/element-geometry-bending-error.png)

*같은 구조라도 요소의 종횡비와 배치가 굽힘 강성 오차를 크게 바꾼다.*

| 구분 | $$\varepsilon_x$$ | $$\varepsilon_y$$ | $$\gamma_{xy}$$ |
|---|---|---|---|
| 연속체 | $$-\dfrac{\theta_by}{2a}$$ | $$\nu\dfrac{\theta_by}{2a}$$ | $$0$$ |
| Q4 | $$-\dfrac{\theta_{el}y}{2a}$$ | $$0$$ | $$-\dfrac{\theta_{el}x}{2a}$$ |

Q4의 변은 직선을 유지해야 하므로 곡선으로 휘지 못하고, 대신 **기생 전단변형률(parasitic shear)** $$\gamma_{xy}$$가 생깁니다. 그래서 같은 굽힘 변형을 만들려면 실제보다 큰 모멘트가 필요합니다(과강성).

에너지로 비교하면, 같은 회전각에서 Q4에는 전단 에너지가 추가되어 $$U_{el}>U_b$$, 즉 $$M_{el}>M_b$$입니다. 같은 모멘트를 주면

$$\frac{\theta_{el}}{\theta_b}=\frac{1-\nu^2}{1+\dfrac{1-\nu}{2}\left(\dfrac ab\right)^2}$$

이고, 종횡비 $$a/b$$가 커지면 0으로 갑니다. 가늘고 긴 부재에서 요소가 거의 휘지 않는 **shear locking**입니다. $$a/b=10$$, $$\nu=0.3$$이면 $$0.91/36\approx0.025$$로 실제 회전의 2.5%밖에 나오지 않고, $$a/b=1$$이면 약 0.67입니다.

끝단하중 외팔보(종횡비 10, $$\nu=0.3$$)를 여러 요소로 푼 결과를 정해와 비교하면 다음과 같습니다.

| 요소 | 자유도 | 형상함수 | 정해 대비 |
|---|---|---|---|
| CST | 40 | 선형 | 0.25 |
| Q4 | 40 | 선형 | 0.67 |
| 2절점 보요소 1개 | 2 | 3차 | 1.00 |
| LST | 48 | 2차 | 0.99 |
| Q8 | 20 | 2차 | 0.93 |
| Q9 | 24 | 2차 | 0.95 |

선형 요소는 굽힘에 약하고, 2차 요소는 자유도가 적어도 훨씬 정확합니다. 보 문제라면 보 요소 하나로 정해(보 이론 기준)가 나옵니다.

### 요소 왜곡

요소가 (변형 전 초기 형상 기준으로) 직사각형에서 찌그러질수록 Gauss 구적의 적분 오차가 커져 결과가 덜 정확해집니다. 상용 소프트웨어는 요소 형상을 검사해 "poor-shaped" 경고를 띄웁니다.

**Q4 예**: 외팔보 $$L=10$$, 높이 2, $$t=1$$, $$E=10^4$$, $$\nu=0.3$$, 끝단에 총 20의 하중. 정해는 $$\sigma_{xB}=300$$, $$v_C=1.031$$입니다. 직사각형 메시는 $$\sigma_{xB}=200$$, $$v_C=0.693$$, 왜곡 메시는 $$\sigma_{xB}=190$$, $$v_C=0.502$$였습니다. Q4는 반듯해도 이미 과강성이고, 왜곡되면 더 나빠집니다.

> 정해 검산: $$I=\frac{1\cdot2^3}{12}=\frac23$$이므로 고정단 $$\sigma_{xB}=\frac{PLc}{I}=\frac{20\cdot10\cdot1}{2/3}=300$$이고, 굽힘 처짐 $$\frac{PL^3}{3EI}=1.0$$에 전단 처짐이 더해져 1.031입니다.

**Q8 예** (외팔보 $$L=100$$, 보 이론 정해 대비 비율):

| 요소, 적분 | 직사각형 σ | 직사각형 v | 사다리꼴 σ | 사다리꼴 v | 곡선 변 σ | 곡선 변 v |
|---|---|---|---|---|---|---|
| 8절점, 2×2 | 1.000 | 0.968 | 0.051 | 0.362 | −0.048 | 0.430 |
| 8절점, 3×3 | 1.129 | 0.930 | 0.048 | 0.161 | 0.050 | 0.221 |
| 9절점, 2×2 | 1.000 | 1.006 | 1.125 | 1.109 | 0.958 | 0.955 |
| 9절점, 3×3 | 1.141 | 0.954 | 0.687 | 0.791 | 0.705 | 0.737 |

직사각형일 때는 모두 괜찮지만, 사다리꼴이나 곡선 변으로 왜곡되면 8절점 요소는 응력이 거의 0이 되거나 부호가 반대로 나옵니다. 9절점이 왜곡에 훨씬 강합니다. 또 2×2(reduced)가 3×3(full)보다 대체로 나은데, 12차의 "적분 차수를 낮추면 오히려 정확해질 수 있다"의 실례입니다.

### 정리

| 하중 종류 | 등가 절점하중 |
|---|---|
| 일반 분포 | $$\int[N]^T\{F\}dV+\int[N]^T\{\Phi\}dS$$ |
| 집중하중 | $$[N_*]^T\{F\}$$ |
| 선형 변, 균일 | $$qa\{1,1\}$$ |
| 2차 변, 균일 | $$\frac{qa}{3}\{1,4,1\}$$ |

- consistent load는 균등 분배가 아닙니다. 2차 변은 1:4:1, Q8 중력은 모서리가 음수입니다.
- 응력은 Gauss 점에서 계산해 외삽하므로 가중치가 1을 넘거나 음수일 수 있습니다.
- Q4로 가늘고 긴 부재의 굽힘을 풀면 shear locking이 생기므로 2차 요소나 보 요소를 쓰거나 두께 방향 메시를 촘촘히 합니다.
- 요소 왜곡은 2차 요소(특히 8절점)에서도 치명적일 수 있으니 메시 품질 경고를 무시하면 안 됩니다.

## 6. 과제: 경사 경계 풍압의 등가 절점력

곡선 경계에 잘린 요소들이 풍압 $$p$$를 받을 때, 요소 안의 곡선을 두 교점 $$(x_1,y_1)$$, $$(x_2,y_2)$$를 잇는 직선으로 근사하면 두께 $$t$$인 요소의 consistent 절점력이

$$\{r_e\}=\int_L[N]^T\{\Phi\}\,dL=pt\int_{x_1}^{x_2}[N]^T\begin{Bmatrix}-\dfrac{y_2-y_1}{x_2-x_1}\\1\end{Bmatrix}dx$$

임을 증명하는 문제입니다. 할 일은 두 가지입니다. 경사면에 수직인 압력을 $$x,y$$ 성분으로 나누고, 경계선을 따른 적분 $$dL$$을 $$dx$$ 적분으로 바꾸는 것입니다.

**1. 표면하중만 남기기**: 체적력이 없고 두께 방향으로 균일하므로 $$dS=t\,dL$$입니다.

$$\{r_e\}=\int_L[N]^T\begin{Bmatrix}\Phi_x\\ \Phi_y\end{Bmatrix}t\,dL$$

**2. 압력 분해**: 경계 직선이 수평선과 이루는 각을 $$\theta$$로 두고, 절점 압력 성분 $$p_{xi}=p_i\sin\theta$$, $$p_{yi}=p_i\cos\theta$$를 형상함수로 보간합니다. 균일 하중이면 형상함수의 합이 1이므로

$$\Phi_x=p\sin\theta,\qquad \Phi_y=p\cos\theta$$

입니다. 직선의 방향벡터 $$(\cos\theta,-\sin\theta)$$와 내적하면 0이므로 이 방향은 정확히 경계의 법선입니다.

**3. 적분 변수 변환**: 직선 위에서 $$dL=dx/\cos\theta$$이므로

$$\{r_e\}=p\int_L[N]^T\begin{Bmatrix}\sin\theta\\ \cos\theta\end{Bmatrix}\frac{t\,dx}{\cos\theta}=pt\int_{x_1}^{x_2}[N]^T\begin{Bmatrix}\tan\theta\\1\end{Bmatrix}dx$$

이고, 각도가 $$\tan\theta$$ 한 군데로 모입니다.

**4. 교점 좌표로**: 직각삼각형에서 $$\tan\theta=\dfrac{y_1-y_2}{x_2-x_1}=-\dfrac{y_2-y_1}{x_2-x_1}$$이므로 대입하면 증명할 식과 일치합니다.

consistent load는 결국 "$$[N]^T$$를 곱해서 적분"이 전부이고, 이 과제의 난점은 적분 경로가 요소 변이 아니라 요소 내부를 비스듬히 지나는 선이라는 것뿐이었습니다. $$dL\cos\theta=dx$$ 치환은 3절에서 곡선 변 하중을 $$\tau\,dx-\sigma\,dy$$, $$\sigma\,dx+\tau\,dy$$로 바꾼 것과 같은 아이디어입니다. 거기서 $$\tau=0$$으로 두고 $$dy=\frac{y_2-y_1}{x_2-x_1}dx$$를 넣으면 같은 결과가 나옵니다.

압력이 선형 분포라면 $$p_1\ne p_2$$로 두고 $$[N]\{p_1,p_2\}^T$$를 적분 안에 남겨야 합니다. 또 이 식을 실제로 쓰려면 직선 위의 $$y$$를 $$x$$의 함수로 두고 $$[N(x,y(x))]$$를 대입해야 합니다.

## 7. 실습: ANSYS Mechanical Part I

DesignModeler로 형상 만들기를 끝내고, 이제 그 형상에 재료·메시·하중·구속을 주고 푸는 ANSYS Mechanical로 넘어갑니다. 강의에서 손으로 했던 FEM 과정을 소프트웨어가 대신하는 것입니다.

### 기본 해석 절차

| 단계 | 할 일 |
|---|---|
| Preliminary Decisions | 해석 종류(정적, 모달 등), 모델 범위(파트·어셈블리), 요소 종류(표면·고체 바디) |
| Preprocessing | 형상 붙이기 → 재료 정의·할당 → 메싱 → 하중·지지 → 결과 요청 |
| Solution | Solve |
| Postprocessing | 결과 검토, 해의 타당성 확인 |

Solve를 누르기 전에 "무슨 해석을, 어떤 모델로, 어떤 요소로" 할지 먼저 정하고, 결과가 나온 뒤 타당성 확인까지가 해석입니다. 전처리 항목은 강의 흐름과 그대로 대응합니다. 재료 물성은 $$[E]$$, 메싱은 요소 분할, 하중은 등가 절점력, 지지는 변위 경계조건, Solve는 $$[K]\{u\}=\{F\}$$ 풀이입니다.

### 예제: 제어함 커버

- **목표**: 커버의 최대 응력, 처짐, 안전계수
- **사전 결정**: Static / Part / Solid Body
- **하중**: 커버 바깥면 전체에 1 MPa 압력
- **지지**: 카운터보어 4개, 바닥 접촉부, 안쪽 측면을 본체가 받쳐 줌

1. Workbench Toolbox `Analysis Systems > Static Structural`을 더블클릭하고, `Geometry` 우클릭 → `Browse`로 `Cap_fillets.x_t`를 불러옵니다.
2. `Model`을 더블클릭해 Mechanical을 열고, Mechanical Application Wizard를 열어 두고 따라갑니다.
3. 단위계가 Metric (mm, kg, N, s, mV, mA)인지 확인합니다.
4. `Engineering Data`에서 라이브러리의 Aluminum Alloy를 프로젝트에 추가하고, Mechanical 트리의 파트 Details에서 `Assignment`를 Aluminum Alloy로 바꿉니다(기본값은 Structural Steel).
5. 메시는 자동 메싱을 그대로 씁니다.
6. `Loads > Pressure` → 바깥면 하나 선택 → `Extend to Limits` → Apply → 1 MPa.
7. `Supports > Frictionless Support`로 카운터보어 4면, 바닥 홈의 안쪽 측면과 홈 바닥면을 지지합니다.
8. `Solution`에 `Deformation > Total`, `Stress > Equivalent (von-Mises)`, `Tools > Stress Tool`을 추가하고 `Solve`합니다.

> 슬라이드에는 재료 추가·할당 부분이 "Click / Right Click / Select Aluminum Alloy" 표시만 있고 메뉴 이름은 그림에만 있어, 4번의 메뉴 경로는 그림 흐름을 따라 정리한 것입니다.

### 기능별 메모

- **Static Structural**: 시간에 따라 변하지 않는 하중에 대한 선형 정적 해석으로, 관성과 감쇠를 무시하고 $$[K]\{u\}=\{F\}$$만 풉니다.
- **재료**: Engineering Data에서 정의하고 Mechanical에서 할당하는 두 단계입니다. 추가만 하고 할당하지 않으면 구조용 강으로 계산됩니다.
- **Pressure + Extend to Limits**: 압력은 면의 법선 방향으로 작용하고, `Extend to Limits`는 처음 고른 면과 접선 연속으로 이어진 면을 모두 선택합니다. 필렛이 많은 커버라 면을 일일이 클릭하지 않아도 됩니다.
- **Frictionless Support**: 면의 법선 방향 변위만 막고 접선 방향 미끄럼은 허용합니다. "받쳐 주기만 하고 붙잡지는 않는" 상태라 Fixed Support보다 실제 지지에 가깝고 인위적인 응력 집중을 줄입니다. 카운터보어·홈 측면·홈 바닥을 같이 잡는 이유는 각 면의 법선 방향이 달라서, 합쳐야 모든 방향의 강체운동이 막히기 때문입니다. 구속이 부족하면 13차에서 본 것처럼 강성행렬이 특이해져 Solve가 실패합니다.

| 결과 항목 | 의미 |
|---|---|
| Deformation – Total | 변위 벡터 크기 → 처짐 |
| Stress – Equivalent | von Mises 등가응력 → 최대 응력 위치·크기 |
| Tools – Stress Tool | 안전계수 $$SF=\sigma_{yield}/\sigma_{eq}$$, 1 미만이면 항복 예상 |

결과 숫자만 보지 말고 변형 모양이 하중 방향과 맞는지, 최대 응력이 구속면 경계에 몰려 있지 않은지, 단위가 맞는지 확인해야 합니다.

### 실수하기 쉬운 점

- 재료를 추가만 하고 할당하지 않음 → 강철로 계산됩니다.
- 압력 단위(Pa와 MPa는 10⁶배 차이)를 확인하지 않음.
- `Extend to Limits` 없이 면 하나만 선택 → 커버 일부에만 압력이 걸립니다.
- 카운터보어만 지지 → 다른 방향 강체운동이 남을 수 있습니다.
- 결과 항목은 Solve 전에 추가하는 편이 편합니다.
