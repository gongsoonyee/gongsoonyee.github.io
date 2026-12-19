---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 1차 Introduction"
date: 2024-02-27 10:00:00 +0900
description: "GT505 1차. 과목 구성(FEM 기반 전산해석과 설계 최적화 기반 구조설계)을 소개하고, 위치·속도·가속도, 뉴턴 법칙, 평형, 일과 에너지, 운동량, 회전운동과 토크까지 대학물리를 복습한 뒤 원운동 입자의 속도·가속도를 유도한 과제를 풀었습니다."
categories: [Study]
tags: [대학원, 유한요소해석]
math: true
---

2024년 2월 27일

| 차시       | 주제                          | 과제 실습                                            |
| ---------- | ----------------------------- | ---------------------------------------------------- |
| 1차        | Introduction                  | 과제: 원운동 속도·가속도                             |
| 2차        | Review of Solid Mechanics I   |                                                      |
| 3차        | Review of Solid Mechanics II  |                                                      |
| 4차        | Review of Solid Mechanics III |                                                      |
| 5차        | 트러스 요소                   | 과제: 1D 봉 요소 FEM                                 |
| 6차        | 보 요소                       | 과제: 보 요소 강성행렬 실습1: Design Modeler Part I  |
| 7차        | 보 요소 손계산 FEA            |                                                      |
| 8차        | 쌍선형 사각형 요소            | 과제: Q4 요소 강성행렬 실습2: Design Modeler Part II |
| 9차        | 3차원 고체 요소               | 과제: 육면체 요소 강성행렬                           |
| 10차       | Gauss Quadrature              | 실습3: Design Modeler Part III                       |
| 11차       | Isoparametric Elements (1)    |                                                      |
| 12차       | Isoparametric Elements (2)    | 과제: 등매개변수 요소 실습4: Design Modeler Part IV  |
| 13차       | Topics on Stiffness Matrices  |                                                      |
| 14차       | Load and Stress Calculation   | 과제: 등가 절점력 실습M1: Mechanical Part I          |
| 텀프로젝트 | 기계식 주차장 설계            |                                                      |
| 18차       | Q4 질량행렬                   | 과제: Q4 질량행렬                                    |
| 19차       | Modal Analysis                | 과제: ANSYS 모달 해석                                |
| 21차       | Introduction (Part II)        | 과제: 자전거 형태학적 분해                           |
| 22차       | Concept Evaluation in Design  | 과제: Decision Matrix 설계                           |
| 23차       | Basics of Optimization        | 과제: 의자 설계 정식화                               |
| 24차       | 최급강하법                    | 과제: 최급강하법                                     |

1차는 과목 소개와 함께, 앞으로 FEM으로 이어질 대학물리를 복습합니다. 핵심은 결국 **평형**($$\sum\mathbf F = 0$$, $$\sum\boldsymbol\tau = 0$$)과 **일·에너지**입니다.

## 1. 과목 개요

과목은 두 부분으로 나뉩니다.

- **Part I**: FEM(유한요소법)을 이용한 전산 해석
- **Part II**: 설계 최적화 기반의 구조 설계

중간고사 없이 텀프로젝트(제안·중간·최종 발표) 80%, 과제 20%로 평가하고, ANSYS Workbench 실습이 8번 있습니다.

전기차를 구성하는 다른 과목(파워트레인, 운영, 내비게이션)과 설계 변수를 주고받는 **구조 부품** 쪽을 맡는 과목입니다. 목표는 상용 FEA 소프트웨어와 함께 FEA의 기본 원리와 구조 설계의 기초를 배우는 것이고, 장기적으로는 한 분야의 전문성에 다학제 팀에 참여할 폭을 갖춘 **T자형 인재**를 지향합니다.

처음 네 번은 복습 강의입니다.

| 회차 | 내용                                            |
| ---- | ----------------------------------------------- |
| 1    | 대학물리                                        |
| 2    | 고체역학 I: 응력·변형률, Hooke 법칙, 변형에너지 |
| 3    | 고체역학 II: 선형대수, 3차원 응력·변형률        |
| 4    | 고체역학 III: 보의 굽힘, FEM 미리보기           |

## 2. 위치·속도·가속도

직교좌표계에서 위치벡터는 $$\mathbf r = x\mathbf i + y\mathbf j + z\mathbf k$$입니다. 단위벡터 $$\mathbf i, \mathbf j, \mathbf k$$는 시간에 따라 변하지 않으므로 성분만 미분하면 됩니다.

$$\mathbf v = \frac{d\mathbf r}{dt} = v_x\mathbf i + v_y\mathbf j + v_z\mathbf k,\qquad \mathbf a = \frac{d\mathbf v}{dt} = \frac{d^2x}{dt^2}\mathbf i + \frac{d^2y}{dt^2}\mathbf j + \frac{d^2z}{dt^2}\mathbf k$$

## 3. 뉴턴의 법칙과 평형

- **제1법칙(관성)**: 외력이 없으면 정지 또는 등속 직선운동을 유지합니다.
- **제2법칙**: $$\sum\mathbf F = m\mathbf a$$. 1 N은 1 kg에 1 m/s²의 가속도를 주는 힘입니다.
- **제3법칙(작용·반작용)**: $$\mathbf F_A + \mathbf F_B = 0$$

가속도가 0이면 **평형**입니다.

$$\sum\mathbf F = 0\quad\left(\sum F_x = \sum F_y = \sum F_z = 0\right)$$

구조해석의 가장 기본이 되는 식이고, 나중에 FEM의 $$\mathbf{KU} = \mathbf R$$도 결국 절점에서의 힘 평형을 행렬로 쓴 것입니다.

**예제**: 15° 경사면 위 블록 $$w_1$$이 도르래를 거쳐 매달린 $$w_2$$와 연결되어 있을 때, 평형이 되는 $$w_2$$는?

1. $$w_2$$의 자유물체도(FBD): 장력 $$T = w_2$$
2. $$w_1$$의 FBD: 좌표를 경사면 방향으로 잡으면 무게가 $$w_1\sin15°$$(경사면 방향)와 $$w_1\cos15°$$(면에 수직)로 나뉩니다.
3. 경사면 방향 평형에서 $$T = w_1\sin15°$$, 따라서 $$w_2 = w_1\sin15° \approx 0.259\,w_1$$

> 원본에는 FBD까지만 있고 답은 손필기라, 마찰을 무시하고 직접 계산한 값을 적었습니다.

평형 문제는 항상 **FBD → 문제에 맞는 좌표축 → 성분별 평형식** 순서로 풉니다.

## 4. 일과 에너지

$$W = \int_{P_1}^{P_2}\mathbf F\cdot d\mathbf s$$

스프링($$F = kx$$)이 받는 일은 $$\frac12kx_2^2 - \frac12kx_1^2$$입니다.

**일-에너지 정리**: 연쇄법칙 $$a = v\,dv/dx$$를 대입하면

$$W_{tot} = \int_{x_1}^{x_2}ma\,dx = \int_{v_1}^{v_2}mv\,dv = \frac12mv_2^2 - \frac12mv_1^2 = \Delta K$$

**위치에너지**는 중력이면 $$U = mgy$$, 탄성이면 $$U = \frac12kx^2$$입니다. 탄성 위치에너지는 다음 강의의 **변형에너지** $$U = \frac12\frac{EA}{L}\delta^2$$로 그대로 이어집니다($$k = EA/L$$).

마찰 같은 다른 힘이 없으면 역학적 에너지가 보존됩니다: $$K_1 + U_1 = K_2 + U_2$$

## 5. 운동량

$$\mathbf p = m\mathbf v,\qquad \sum\mathbf F = \frac{d\mathbf p}{dt}$$

외력이 없는 두 입자계에서는 내력이 제3법칙으로 상쇄되어 총 운동량 $$\mathbf P = \mathbf p_1 + \mathbf p_2$$가 보존됩니다.

## 6. 회전운동과 토크

호의 길이 $$s = r\theta$$, 각속도 $$\omega = d\theta/dt$$이고, 반지름이 일정하면

$$v = r\omega,\qquad a_{tan} = r\alpha,\qquad a_{rad} = \frac{v^2}{r} = r\omega^2$$

접선가속도는 속력이 변해서, 구심가속도는 방향이 변해서 생깁니다. 등속 원운동이어도 $$a_{rad}$$는 있습니다.

**토크**는 힘이 회전을 일으키려는 경향의 척도입니다: $$\boldsymbol\tau = \mathbf r\times\mathbf F$$

강체가 정적 평형이려면 **힘 평형** $$\sum\mathbf F = 0$$과 **모멘트 평형** $$\sum\boldsymbol\tau = 0$$을 모두 만족해야 합니다. 3차에서 응력 텐서가 대칭인 이유도 이 모멘트 평형에서 나옵니다.

## 7. 과제: 원운동 입자의 속도·가속도

위치벡터 $$\mathbf s = (r\cos\theta)\mathbf i + (r\sin\theta)\mathbf j$$로 원운동하는 입자의 $$\mathbf v$$, $$\mathbf a_{tan}$$, $$\mathbf a_{rad}$$를 유도하는 문제입니다. r은 상수이고 시간에 따라 변하는 건 θ뿐이므로, 연쇄법칙 $$\frac{d}{dt} = \frac{d\theta}{dt}\frac{d}{d\theta}$$를 씁니다.

**속도**

$$\mathbf v = \frac{d\mathbf s}{dt} = (-r\omega\sin\theta)\,\mathbf i + (r\omega\cos\theta)\,\mathbf j$$

$$(-\sin\theta, \cos\theta)$$는 위치 방향을 90° 돌린 단위벡터라서, 속도는 항상 접선 방향이고 크기는 $$r\omega$$입니다.

**가속도**: 각 성분이 $$\omega(t)$$와 $$\sin\theta(t)$$의 곱이므로 곱의 미분을 해야 합니다.

$$\mathbf a = -r(\alpha\sin\theta + \omega^2\cos\theta)\,\mathbf i + r(\alpha\cos\theta - \omega^2\sin\theta)\,\mathbf j$$

α가 붙은 항은 ω가 변해서, $$\omega^2$$ 항은 방향이 돌아서 생긴 것입니다. 이를 나누면

| 양                  | 벡터                                    | 크기          | 방향               |
| ------------------- | --------------------------------------- | ------------- | ------------------ |
| $$\mathbf v$$       | $$r\omega(-\sin\theta,\ \cos\theta)$$   | $$r\omega$$   | 접선               |
| $$\mathbf a_{tan}$$ | $$r\alpha(-\sin\theta,\ \cos\theta)$$   | $$r\alpha$$   | 접선 (속도와 평행) |
| $$\mathbf a_{rad}$$ | $$-r\omega^2(\cos\theta,\ \sin\theta)$$ | $$r\omega^2$$ | 중심 방향          |

두 성분이 수직인지는 내적 $$(-\sin\theta)(\cos\theta) + (\cos\theta)(\sin\theta) = 0$$으로 바로 확인됩니다. 두 번째 미분에서 ω를 상수로 취급하면 α 항이 통째로 빠져 $$\mathbf a_{tan}$$이 사라지니 곱의 미분을 꼭 해야 합니다. 등속 원운동($$\alpha = 0$$)이면 $$\vert\mathbf a\vert = r\omega^2 = v^2/r$$만 남습니다.
