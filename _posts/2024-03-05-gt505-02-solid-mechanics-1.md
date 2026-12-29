---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 2차 Review of Solid Mechanics I"
date: 2024-03-05 10:00:00 +0900
categories: [Study]
tags: [대학원, 유한요소해석]
math: true
---

1차의 강체는 이상화일 뿐이고, 실제 구조물은 하중을 받으면 늘어나고 눌리고 비틀립니다. 2차는 변형하는 물체를 다루는 **응력과 변형률**로 넘어갑니다. 여기서 나오는 축강성 $$EA/L$$과 변형에너지가 5차에서 강성행렬을 유도하는 출발점이 됩니다.

## 1. 응력과 변형률

- **응력(stress)**: 변형을 일으키는 힘의 세기
- **변형률(strain)**: 그 결과로 생긴 변형의 정도
- **탄성계수**: 둘의 관계, $$\text{Stress}/\text{Strain}$$

변형이 균일하고, 하중이 단면 도심을 지나고, 재료가 균질하다면 균일 단면봉의 응력과 변형률은

$$\sigma = \frac{P}{A},\qquad \varepsilon = \frac{\delta}{L}$$

수직응력은 인장이 +, 압축이 −이고, 전단응력은 단면에 평행하게 작용합니다. 응력 단위는 Pa(N/m²), 변형률은 무차원입니다.

## 2. 응력-변형률 선도

인장시험으로 얻는 선도에서 응력과 변형률이 직선 관계인 끝점이 **비례한도**입니다. 원래 단면적을 쓰면 공칭응력, 변형된 단면적을 쓰면 진응력입니다. 탄성 영역에서는 하중을 빼면 원래대로 돌아오고, 소성 영역에 들어가면 영구변형이 남습니다.

## 3. 선형탄성과 Hooke 법칙

대부분의 구조물은 영구변형을 피하려고 낮은 응력에서 작동하도록 설계됩니다. 그래서 **선형탄성**이 중요하고, 이 과목의 FEM도 선형탄성을 가정합니다.

$$\sigma = E\varepsilon$$

여기에 $$\sigma = P/A$$, $$\varepsilon = \delta/L$$을 넣으면

$$P = \left(\frac{EA}{L}\right)\delta,\qquad k = \frac{EA}{L}$$

축부재 하나가 강성 $$EA/L$$인 **스프링**이라는 뜻입니다. 5차 트러스 요소의 강성행렬 $$\frac{AE}{L}\begin{bmatrix}1&-1\\-1&1\end{bmatrix}$$에 나오는 그 $$AE/L$$입니다.

### 포아송비

봉을 당기면 축방향으로 늘어나면서 옆으로는 줄어듭니다.

$$\nu = -\frac{\text{횡변형률}}{\text{축변형률}}$$

코르크는 거의 0, 고무는 약 0.5이고, 당기면 옆으로도 팽창하는 음의 포아송비 재료도 있습니다.

**ν ≤ 0.5인 이유**: 변이 a, b, c인 직육면체를 한 방향으로 ε만큼 당기면

$$V_c = abc(1+\varepsilon)(1-\nu\varepsilon)^2 \approx abc(1 + \varepsilon - 2\nu\varepsilon),\qquad \Delta V \approx abc\,\varepsilon(1-2\nu)$$

당겼는데 부피가 줄 수는 없으므로 $$\Delta V \ge 0$$, 즉 $$\nu \le 0.5$$입니다. 고무는 거의 비압축성이라는 뜻입니다.

### 전단

$$\tau = \frac{V}{A},\qquad \tau = G\gamma,\qquad G = \frac{E}{2(1+\nu)}$$

E, G, ν는 서로 독립이 아닙니다. 등방성 재료의 독립 탄성상수는 2개뿐입니다. 순수전단은 부피 변화 없이 모양만 바꿉니다.

### 비틀림

원형 봉을 비틀면, 비틀림률 $$\theta = d\phi/dx$$에 대해 표면 전단변형률은 $$\gamma = r\theta$$이고 반경 ρ에서의 전단응력은 $$\tau = G\rho\theta$$입니다. 미소면적이 만드는 모멘트 $$dT = \rho\,\tau\,dA$$를 적분하면

$$T = G\theta\int_A\rho^2dA = G\theta I_p = \left(\frac{GI_p}{L}\right)\phi$$

$$I_p = \int_A\rho^2dA = I_x + I_y$$는 극관성모멘트입니다. 내경 $$r_1$$, 외경 $$r_2$$인 중공 원형봉이면 $$I_p = \frac{\pi}{2}(r_2^4 - r_1^4)$$입니다.

> 원본에는 적분식까지만 있어서, 링 요소 $$dA = 2\pi\rho\,d\rho$$로 직접 적분한 결과를 적었습니다.

### 인장과 비틀림은 같은 구조

|      | 인장       | 비틀림     |
| ---- | ---------- | ---------- |
| 하중 | $$P$$      | $$T$$      |
| 강성 | $$EA/L$$   | $$GI_p/L$$ |
| 변형 | $$\delta$$ | $$\phi$$   |

둘 다 **하중 = 강성 × 변형**입니다. FEM의 $$\mathbf{KU} = \mathbf R$$는 이것을 자유도가 많은 경우로 일반화한 것입니다.

## 4. 변형에너지

하중을 0에서 서서히 올리면, 외력이 한 일 = 하중-변위 선도 아래 면적 = 저장된 변형에너지입니다.

$$U = \int_0^{\delta_1}\frac{EA}{L}\delta\,d\delta = \frac12\frac{EA}{L}\delta_1^2 = \frac{P^2L}{2EA}$$

1차의 스프링 에너지 $$\frac12kx^2$$와 같은 모양입니다. 부피로 나누면 **변형에너지 밀도**

$$u = \frac{U}{AL} = \frac{\sigma^2}{2E} = \frac12\sigma\varepsilon$$

5차에서는 이것이 $$U_e = \frac12\int\{\varepsilon\}^T[E]\{\varepsilon\}dV$$로 일반화됩니다.

**예제: 자중으로 매달린 봉** (길이 L, 단면적 A, 비중량 γ)

1. 위치 x 단면의 축력 = 그 아래 봉의 무게: $$P(x) = \gamma A(L-x)$$
2. 응력 $$\sigma = \gamma(L-x)$$, 위쪽 끝에서 최대
3. $$u = \dfrac{\gamma^2(L-x)^2}{2E}$$를 부피 적분하면

$$U = \int_0^L\frac{\gamma^2A(L-x)^2}{2E}dx = \frac{\gamma^2AL^3}{6E}$$

응력이 위치마다 다르면 u를 국부적으로 구해 부피 적분하면 됩니다.

## 5. 응력집중과 안전계수

집중하중 근처나 구멍·노치 같은 형상 변화 부근에서는 응력이 균일하지 않고 국부적으로 커집니다. 하중에서 대략 봉의 폭만큼 떨어지면 다시 균일해지는데, 이것이 **Saint-Venant 원리**입니다. 응력집중은 구조 파손의 주요 원인이고, 단순 공식 $$\sigma = P/A$$로는 실제 최대응력을 놓치기 쉽습니다. 복잡한 형상에서 FEM이 필요한 이유입니다.

$$SF = \frac{\sigma_{yield}}{\sigma_{actual}} > 1$$

안전계수가 1보다 커야 파손을 피할 수 있습니다.

과제는 _Mechanics of Materials_(Gere & Timoshenko) 유인물을 읽는 것이었습니다.
