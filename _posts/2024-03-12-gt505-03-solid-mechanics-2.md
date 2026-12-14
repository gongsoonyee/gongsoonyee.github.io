---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 3차_Review of Solid Mechanics II"
date: 2024-03-12 10:00:00 +0900
description: "GT505 3차. FEM에 필요한 선형대수(행렬식, 역행렬, 양정치, 고유값)를 복습하고, 응력텐서와 Cauchy 관계, 주응력, 미소변형률, 열역학 제1법칙으로 유도한 변형에너지 밀도, 3차원 등방성 Hooke 법칙, von Mises 응력을 정리했습니다."
categories: [ Study ]
tags: [ 대학원, 유한요소해석 ]
math: true
---

2024년 3월 12일 · @gongsoonyee

3차는 두 부분으로 나뉩니다. 앞부분은 FEM의 $$\mathbf{KD} = \mathbf R$$을 다루는 데 필요한 **선형대수**, 뒷부분은 2차의 1축 응력·변형률을 **3차원**으로 넓히는 내용입니다.

## 1. 행렬 연산

전치와 역행렬의 곱은 순서가 뒤집힙니다.

$$(\mathbf{AB})^T = \mathbf B^T\mathbf A^T,\qquad (\mathbf{AB})^{-1} = \mathbf B^{-1}\mathbf A^{-1}$$

## 2. 행렬식과 역행렬

행렬식은 한 행(또는 열)을 따라 여인수 전개로 구합니다.

$$\det\mathbf A = \sum_j a_{ij}C_{ij},\qquad C_{ij} = (-1)^{i+j}M_{ij}$$

역행렬은 수반행렬(adjoint)로 구하고, $$\det\mathbf A \ne 0$$일 때만 존재합니다(정칙).

$$\mathbf A^{-1} = \frac{1}{\det\mathbf A}\,\mathrm{adj}\,\mathbf A$$

**예제**: $$\mathbf A = \begin{bmatrix}2&2&0\\-2&1&1\\3&0&1\end{bmatrix}$$이면 $$\det\mathbf A = 12$$이고

$$\mathbf A^{-1} = \frac{1}{12}\begin{bmatrix}1&-2&2\\5&2&-2\\-3&6&6\end{bmatrix}$$

> 원본에는 행렬식까지만 있어서, 역행렬은 여인수를 직접 계산하고 $$\mathbf A\mathbf A^{-1} = \mathbf I$$로 검산했습니다.

## 3. KD = R과 양정치

FEM은 결국 $$\mathbf{KD} = \mathbf R$$ 꼴의 연립방정식입니다. 모든 $$\mathbf D \ne 0$$에 대해 $$\mathbf D^T\mathbf{KD} > 0$$이면 **양정치(positive definite)**, $$\ge 0$$이면 **양반정치(positive semidefinite)**입니다. $$\frac12\mathbf D^T\mathbf{KD}$$는 변형에너지이므로, 변형이 있으면 에너지가 양수라는 뜻입니다.

경계조건을 주지 않은 K는 특이(singular)합니다. 구조물 전체가 변형 없이 움직이는 **강체운동**에서는 $$\mathbf D \ne 0$$인데도 변형에너지가 0이기 때문입니다. 그래서 반드시 지지 조건을 넣고 풀어야 합니다.

## 4. 고유값 문제

$$\mathbf{Ax} = \lambda\mathbf x \;\Rightarrow\; \det(\mathbf A - \lambda\mathbf I) = 0$$

**예제**: $$\mathbf A = \begin{bmatrix}1&2&1\\6&-1&0\\-1&-2&-1\end{bmatrix}$$의 고유값은 $$\lambda = 0, -4, 3$$이고, 고유벡터는 차례로 $$(1, 6, -13)$$, $$(-1, 2, 1)$$, $$(2, 3, -2)$$입니다.

> 원본에는 문제만 있어서, 특성방정식 $$\lambda^3 + \lambda^2 - 12\lambda = 0$$을 직접 풀었습니다.

뒤에 나올 주응력이 바로 이 고유값 문제입니다.

## 5. 응력벡터와 응력텐서

물체 내부의 한 점을 지나는 면에 작용하는 힘의 세기가 **응력벡터**입니다. 같은 점이라도 면 방향에 따라 응력벡터가 달라지므로, 한 점의 응력 상태는 세 좌표면의 응력벡터를 모은 3×3 **응력텐서**로 표현합니다.

$$\boldsymbol\sigma = \begin{bmatrix}\sigma_{xx}&\sigma_{xy}&\sigma_{xz}\\\sigma_{yx}&\sigma_{yy}&\sigma_{yz}\\\sigma_{zx}&\sigma_{zy}&\sigma_{zz}\end{bmatrix}$$

미소 육면체의 **모멘트 평형**에서 $$\sigma_{xy} = \sigma_{yx}$$ 등이 나오므로 텐서는 대칭이고, 독립 성분은 6개입니다.

## 6. Cauchy 관계

법선벡터 $$\mathbf N = (l, m, n)$$(방향코사인)인 임의의 면 P에 걸리는 응력벡터는

$$\sigma_{Px} = l\sigma_{xx} + m\sigma_{yx} + n\sigma_{zx},\quad \sigma_{Py} = l\sigma_{xy} + m\sigma_{yy} + n\sigma_{zy},\quad \sigma_{Pz} = l\sigma_{xz} + m\sigma_{yz} + n\sigma_{zz}$$

$$\boldsymbol\sigma_P = \boldsymbol\sigma\mathbf N$$

한 점의 응력텐서만 알면 어떤 방향의 면에 걸리는 응력벡터도 구할 수 있습니다.

## 7. 주응력

응력을 받는 물체의 모든 점에는 전단응력이 0이고 응력벡터가 면에 수직인 **주평면**이 최소 3개 있고, 그 면의 수직응력이 **주응력**입니다. 응력텐서는 좌표계와 무관한 물리량이지만 성분은 좌표계에 따라 바뀝니다.

주평면에서는 $$\boldsymbol\sigma_P = \sigma\mathbf N$$이므로 Cauchy 관계와 합치면

$$(\boldsymbol\sigma - \sigma\mathbf I)\mathbf N = 0,\qquad \det(\boldsymbol\sigma - \sigma\mathbf I) = 0$$

4절의 고유값 문제 그대로입니다. **주응력 = 고유값, 주방향 = 고유벡터**입니다.

> 슬라이드 제목에 "불변량"이 있지만 식은 없습니다. 특성방정식 $$\sigma^3 - I_1\sigma^2 + I_2\sigma - I_3 = 0$$의 계수 $$I_1, I_2, I_3$$가 좌표계와 무관한 응력 불변량입니다.

## 8. 변형률

응력 이론은 **뉴턴 법칙**(힘 평형)에만, 변형률 이론은 **기하학**에만 기반합니다. 작은 변형률·작은 회전을 가정하는 미소변위 이론에서, 변위 $$(u, v, w)$$에 대해

$$\varepsilon_{xx} = \frac{\partial u}{\partial x},\quad \varepsilon_{yy} = \frac{\partial v}{\partial y},\quad \varepsilon_{zz} = \frac{\partial w}{\partial z}$$

$$\varepsilon_{xy} = \frac12\left(\frac{\partial v}{\partial x} + \frac{\partial u}{\partial y}\right),\quad \varepsilon_{xz} = \frac12\left(\frac{\partial w}{\partial x} + \frac{\partial u}{\partial z}\right),\quad \varepsilon_{yz} = \frac12\left(\frac{\partial w}{\partial y} + \frac{\partial v}{\partial z}\right)$$

여기 전단변형률은 **텐서 전단변형률**로, 공학 전단변형률의 절반입니다($$\gamma_{xy} = 2\varepsilon_{xy}$$). 1차원으로 줄이면 $$\varepsilon_x = du/dx$$이고, 5차 트러스 요소의 출발점이 됩니다.

## 9. 열역학 제1법칙과 변형에너지 밀도

2차의 $$u = \sigma^2/2E$$를 3차원으로 일반화합니다.

1. 제1법칙: $$\delta W + \delta H = \delta U + \delta K$$. 단열이고 정적 평형이면 $$\delta W = \delta U$$
2. 외력의 일 = 표면력의 일(Cauchy 관계 대입) + 체적력의 일 $$\int_V(B_x\delta u + B_y\delta v + B_z\delta w)\,dV$$
3. 발산정리로 표면적분을 체적적분으로 바꾸고 곱의 미분을 전개하면 두 묶음으로 나뉩니다.
   - $$\left(\frac{\partial\sigma_{xx}}{\partial x} + \frac{\partial\sigma_{yx}}{\partial y} + \frac{\partial\sigma_{zx}}{\partial z} + B_x\right)\delta u + \cdots$$ → **평형방정식**이므로 0
   - 응력 × 변위의 미분 → 변형률 정의와 응력 대칭을 쓰면 변형률 증분

$$\delta U_0 = \sigma_{xx}\delta\varepsilon_{xx} + \sigma_{yy}\delta\varepsilon_{yy} + \sigma_{zz}\delta\varepsilon_{zz} + 2\sigma_{xy}\delta\varepsilon_{xy} + 2\sigma_{yz}\delta\varepsilon_{yz} + 2\sigma_{zx}\delta\varepsilon_{zx}$$

$$U_0$$는 단위부피당 내부에너지입니다. 1축이면 $$\delta U_0 = \sigma\,\delta\varepsilon$$이고, 선형탄성에서 적분하면 $$\frac12\sigma\varepsilon = \sigma^2/2E$$로 2차 결과와 일치합니다. "평형 + 기하 관계 → 에너지 표현"이라는 흐름이 핵심입니다.

## 10. 3차원 등방성 Hooke 법칙

모든 방향의 물성이 같은 **등방성** 재료는 독립 상수가 E, ν 두 개뿐입니다. 포아송 효과를 겹쳐 쓰면

$$\varepsilon_{xx} = \frac1E\left[\sigma_{xx} - \nu(\sigma_{yy} + \sigma_{zz})\right]$$

($$yy$$, $$zz$$도 첨자만 돌리면 됩니다.) 역관계는

$$\sigma_{xx} = \frac{E}{(1+\nu)(1-2\nu)}\left[(1-\nu)\varepsilon_{xx} + \nu(\varepsilon_{yy} + \varepsilon_{zz})\right]$$

ν가 0.5에 가까우면 $$(1-2\nu) \to 0$$이라 계수가 발산합니다. 비압축성 재료가 수치적으로 까다로운 이유입니다.

> 슬라이드의 전단 관계는 $$\varepsilon_{xy} = \frac{2(1+\nu)}{E}\sigma_{xy}$$, $$\sigma_{xy} = \frac{E}{2(1+\nu)}\varepsilon_{xy}$$인데, 이는 **공학** 전단변형률 $$\gamma_{xy} = \sigma_{xy}/G$$ 꼴입니다. 8절처럼 텐서 전단변형률을 쓰면 $$\varepsilon_{xy} = \frac{1+\nu}{E}\sigma_{xy}$$가 맞습니다. 4차 슬라이드의 평면응력·평면변형률 식은 이 형태로 되어 있습니다.

## 11. von Mises 응력

다축 응력 상태가 위험한지 판단하려면, 단축 인장시험의 항복응력과 비교할 수 있는 **스칼라 등가응력** 하나가 있으면 편합니다. 가장 많이 쓰는 것이 von Mises 응력입니다.

$$\sigma_e = \sqrt{\frac12\left[(\sigma_{xx} - \sigma_{yy})^2 + (\sigma_{yy} - \sigma_{zz})^2 + (\sigma_{xx} - \sigma_{zz})^2 + 6(\sigma_{xy}^2 + \sigma_{yz}^2 + \sigma_{xz}^2)\right]}$$

$$\sigma_e = \sqrt{\frac12\left[(\sigma_1 - \sigma_2)^2 + (\sigma_2 - \sigma_3)^2 + (\sigma_1 - \sigma_3)^2\right]}$$

주응력으로 쓰면 주평면에 전단이 없으니 전단항이 사라집니다. 단축 인장이면 $$\sigma_e = \sigma$$가 되어 인장시험 값과 바로 비교할 수 있고, 2차의 안전계수에서 $$\sigma_{actual}$$ 자리에 보통 이 값을 넣습니다. ANSYS 결과에서 제일 먼저 보게 되는 "Equivalent (von-Mises) Stress"가 이것입니다.

과제는 선형대수 참고자료를 읽는 것이었습니다.
