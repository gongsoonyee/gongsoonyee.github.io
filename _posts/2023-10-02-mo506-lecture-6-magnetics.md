---
layout: post
title: "[MO506] Lecture 6 — Magnetics"

description: "자기장과 자속, 코일에서 생기는 전자기적 현상을 중심으로 자성체와 자기 회로를 공부했다. 전기 에너지가 자기장을 매개로 전달·변환되는 관계를 모터와 구동 장치의 기초로 정리했다."
date: 2023-10-02 12:00:00 +0900
categories: [ Study ]
tags: [대학원, MO506]
image: assets/images/course-mo506/MO506_lecture_06_magnetics_p004.png
---

2023년 10월 2일

이번 수업에서는 모터를 이해하기 위한 바탕으로 전자기학의 기본 법칙을 다시 정리하고, 자기 회로 해석과 자성 재료, 그리고 자기장을 이용하는 액추에이터와 센서를 배웠습니다. 맥스웰 방정식 각각이 어떤 물리적 의미를 갖는지, 그리고 그것이 솔레노이드나 홀 센서 같은 차량 부품으로 어떻게 이어지는지가 핵심이었습니다.

## 내용 정리

### 1. 전기장과 자기장

**전하가 있으면 전기장이 생기고, 그 전하가 움직이면 자기장도 생깁니다.**

- 정지한 전하 $Q$ 주위에는 정전기장이 생깁니다.

$$\mathbf{E} = \frac{Q}{4\pi\epsilon r^2}\mathbf{a}_r$$

- 전하가 움직이면 자기장 $\mathbf{H}$도 생깁니다. 속도가 일정하면 자기장은 시간에 따라 변하지 않는 정자기장입니다.
- 자기장은 영구자석으로도 만들 수 있습니다.
- 전자기장은 맥스웰 방정식(Maxwell's equations) 네 개로 모두 설명됩니다. 이를 읽으려면 두 가지 연산자를 알아야 합니다.
  - 발산(divergence, $\nabla\cdot$): 한 점을 둘러싼 표면 밖으로 벡터가 얼마나 흘러 나가는지의 척도입니다. 나가면 양, 들어오면 음, 같으면 0입니다.
  - 회전(curl, $\nabla\times$): 벡터장이 얼마나 회전하는지의 척도이고, 방향은 오른손 법칙을 따릅니다.

### 2. 쿨롱 법칙과 전속 밀도

**두 전하 사이의 힘은 전하량의 곱에 비례하고 거리의 제곱에 반비례합니다.**

$$\mathbf{F} = \frac{Q_1Q_2}{4\pi\epsilon r^2}\mathbf{a}_r, \quad \epsilon = \epsilon_0\epsilon_r, \quad \epsilon_0 = 8.854\times10^{-12}\ \text{F/m}$$

- $\epsilon_r$은 비유전율(relative permittivity), 또는 유전 상수입니다.
- 전하 밀도는 점전하, 선전하 밀도, 면전하 밀도, 체적 전하 밀도로 구분합니다.
- 전속(electric flux) $\Psi$는 스칼라이고 $\Psi = Q$ [C], 전속 밀도(electric flux density) $\mathbf{D}$는 벡터이고 단위는 C/m²입니다. 둘 다 직접 측정할 수는 없습니다.
- $\mathbf{D}$와 $\mathbf{E}$는 비슷한 의미지만 $\mathbf{D}$는 유전율에 따라 달라지고 $\mathbf{E}$는 그렇지 않습니다. 관계는 $\mathbf{D} = \epsilon\mathbf{E}$입니다.

### 3. 맥스웰 방정식 네 개의 의미

**가우스 법칙 두 개는 발산, 암페어 법칙과 패러데이 법칙은 회전에 관한 식입니다.**

| 법칙 | 미분형 | 의미 |
|---|---|---|
| 가우스 법칙(전기) | $\nabla\cdot\mathbf{E} = \rho/\epsilon_0$ | 닫힌 면을 나가는 전속은 내부 전하량과 같음 |
| 가우스 법칙(자기) | $\nabla\cdot\mathbf{B} = 0$ | 자기 단극은 없음, 자속선은 항상 닫힘 |
| 암페어 법칙 | $\nabla\times\mathbf{H} = \mathbf{J}$ (정자기) | 전류가 자기장을 감싸며 만들어 냄 |
| 패러데이 법칙 | $\nabla\times\mathbf{E} = -\partial\mathbf{B}/\partial t$ | 자속이 변하면 전압이 유도됨 |

- 가우스 법칙: 적분형은 $\oint\mathbf{D}\cdot d\mathbf{S} = Q$입니다. 수업에서는 8 C, 16 C, 32 C 전하에서 나가는 전기력선 수가 각각 8, 16, 32개라는 그림으로 설명했습니다.
- 암페어 법칙: 일반형은 변위 전류 항까지 포함해 $\nabla\times\mathbf{B} = \dfrac{\mathbf{J}}{\epsilon_0c^2} + \dfrac{1}{c^2}\dfrac{\partial\mathbf{E}}{\partial t}$입니다. 정자기에서는 $\nabla\times\mathbf{H} = \mathbf{J}$이고, 스토크스 정리를 쓰면

$$\oint\mathbf{H}\cdot d\mathbf{l} = \int\mathbf{J}\cdot d\mathbf{S} = NI$$

  - 즉 닫힌 경로를 따라 자기장의 접선 성분을 적분하면 그 경로가 감싸는 전류와 같습니다.
  - 무한 직선 도선이면 $2\pi rH = I$, 따라서 $H = I/(2\pi r)$입니다.
- 패러데이 법칙: 열린 면 $S$를 지나는 자속이 시간에 따라 변하면, 그 면의 경계 $C$를 따라 전압이 생깁니다. 스토크스 정리로 적분형으로 바꾸면

$$\oint\mathbf{E}\cdot d\mathbf{l} = -\frac{\partial}{\partial t}\int\mathbf{B}\cdot d\mathbf{S}, \quad V = -N\frac{\partial\phi}{\partial t}$$

- 파동 방정식: 패러데이 법칙과 암페어 법칙을 서로 대입하면 전기장과 자기장 모두 파동 방정식을 만족합니다.

$$\left(\nabla^2 - \mu\epsilon\frac{\partial^2}{\partial t^2}\right)\mathbf{E} = 0, \quad \frac{\partial^2E}{\partial x^2} = \frac{1}{c^2}\frac{\partial^2E}{\partial t^2}$$

  - 변하는 자기장이 전기장을, 변하는 전기장이 자기장을 만들면서 빛의 속도 $c$로 퍼져 나간다는 뜻입니다.

### 4. 자기장의 생성과 두 가지 자기장

**전류 요소가 만드는 자기장은 비오-사바르 법칙으로 구하고, 자기장은 $\mathbf{H}$와 $\mathbf{B}$ 두 가지로 표현합니다.**

- 비오-사바르 법칙(Biot-Savart law): 미소 전류 요소 $I\,d\mathbf{l}$이 거리 $R$ 떨어진 곳에 만드는 자기장은

$$d\mathbf{H} = \frac{I\,d\mathbf{l}\times\mathbf{a}_R}{4\pi R^2}$$

| 구분 | 자속 밀도 $\mathbf{B}$ | 자기장 세기 $\mathbf{H}$ |
|---|---|---|
| 다른 이름 | 자기장(magnetic field) | 자기장 세기(magnetic field strength) |
| 단위 | Wb/m² = T, 1 T = 10,000 G | A/m |

- 진공에서는 둘을 구분할 필요가 없지만, 물질 안에서는 다릅니다. $\mathbf{B} = \mu\mathbf{H}$, $\mu = \mu_0\mu_r$입니다.
- 자기장 방향은 오른손 법칙으로 찾습니다.
  - 직선 도선: 엄지를 전류 방향으로 하고 도선을 쥐면 나머지 손가락이 자기장 방향입니다.
  - 코일: 손가락을 전류 방향으로 감으면 엄지가 코일 내부 자기장 방향입니다.
- 어떤 면을 지나는 자속은 면적분입니다. $\phi = \int_A\mathbf{B}\cdot d\mathbf{A}$

### 5. 전하와 도선에 작용하는 힘

**움직이는 전하는 자기장에서 힘을 받고, 이것이 모터와 액추에이터 힘의 근원입니다.**

- 전기장에 의한 힘: $\mathbf{F}_e = q\mathbf{E}$
- 자기장에 의한 힘: 전하가 속도 $\mathbf{v}$로 움직일 때만 $\mathbf{F}_m = q\mathbf{v}\times\mathbf{B}$
- 둘을 합친 것이 로렌츠 힘 방정식(Lorentz force equation)입니다.

$$\mathbf{F} = q(\mathbf{E} + \mathbf{v}\times\mathbf{B})$$

- 도선에 적용하면 $dq\,\mathbf{v} = dq\,\dfrac{d\mathbf{l}}{dt} = I\,d\mathbf{l}$이므로

$$d\mathbf{F} = I\,d\mathbf{l}\times\mathbf{B}, \quad F = IlB\sin\theta$$

- 전류 밀도 $\mathbf{J}$가 흐르는 부분에 대해서는 $\mathbf{F}_L = \int(\mathbf{J}\,dS)\times(\mathbf{B}\,dl)$로 씁니다.

### 6. 전자기 유도와 렌츠 법칙

**유도 기전력은 자속의 시간 변화율에 비례하고, 그 방향은 자속 변화를 방해하는 쪽입니다.**

- 실험적으로 확인되는 사실:
  - 코일을 지나는 자속이 변할 때만 기전력이 생깁니다.
  - 유도 기전력은 자속의 변화율에 비례합니다.
  - 방향은 자속이 증가하는지 감소하는지에 따라 달라집니다.
  - 감은 수가 $N$이면 한 바퀴의 기전력에 $N$을 곱합니다.
- 패러데이 유도 법칙:

$$\text{emf} = -\frac{d\lambda}{dt} = -N\frac{d\phi}{dt}, \quad \lambda = N\phi$$

  - $\lambda$는 쇄교 자속(flux linkage)입니다.
- 렌츠 법칙(Lenz's law): 유도 전류는 자속의 변화를 방해하는 방향으로 흐릅니다. 식의 마이너스 부호가 이것을 뜻합니다.
- 자기장을 가로지르는 도체: 길이 $l$인 도체가 자속 밀도 $B$ 안에서 속도 $v$로 움직이면

$$\text{emf} = -\frac{d(lxB)}{dt} = -Blv$$

  - 발전기와 모터의 역기전력이 바로 이 원리입니다.

### 7. 자성 재료

**자속은 유체처럼 투자율이 높은 재료로 흐르려 하고, 실제 재료의 B-H 관계는 비선형입니다.**

- 투자율(permeability): $\mathbf{B} = \mu\mathbf{H}$, $\mu = \mu_0\mu_r$, $\mu_0 = 4\pi\times10^{-7}$ H/m
- 실제 강자성체의 B-H 곡선은 직선이 아니고, 지수 함수 등으로 근사합니다.
- 자기 포화(magnetic saturation): $H$를 계속 키워도 어느 이상에서는 $B$가 거의 늘지 않습니다. 포화가 시작되면 투자율이 급격히 떨어집니다.
- 철손(core loss): B-H 곡선이 히스테리시스 루프를 그리기 때문에 한 주기마다 루프 면적만큼 에너지가 손실됩니다. 코어 체적이 $Al$일 때 $W = Al\oint H\,dB$입니다.
- 자기 에너지:
  - 투자율이 일정하면 $W_{mag} = \displaystyle\int\frac{B^2}{2\mu}dv$, 단위 체적당 $\frac{1}{2}BH$ [J/m³]
  - 비선형이면 단위 체적당 $\displaystyle\int H\,dB$ [J/m³]

### 8. 자기 회로

**자기 회로는 전기 회로와 같은 꼴로, 기자력 $NI$가 자속 $\phi$를 릴럭턴스 $\mathcal{R}$을 통해 흘린다고 봅니다.**

| 전기 회로 | 자기 회로 |
|---|---|
| 전압 $V$ | 기자력(magnetomotive force) $NI$ |
| 전류 $I$ | 자속 $\phi$ |
| 저항 $R = l/(\sigma A)$ | 릴럭턴스(reluctance) $\mathcal{R} = l/(\mu S)$ |
| $V = IR$ | $NI = \phi\mathcal{R}$ |

- 릴럭턴스 방법(reluctance method): 암페어 법칙 $\oint\mathbf{H}\cdot d\mathbf{l} = NI$를 자속 경로의 구간별로 나누면

$$\sum_k H_kl_k = \sum_k\frac{B_k}{\mu_k}l_k = \sum_k\frac{\phi}{\mu_kS_k}l_k = \phi\sum_k\mathcal{R}_k = NI$$

  - 직렬 저항처럼 구간별 릴럭턴스를 더하면 전체 자속을 구할 수 있습니다.
- 예제: 비투자율 6000인 코어에 공극이 있고, 공극 자속 밀도 0.25 T를 만들기 위한 전류를 구하는 문제(감은 수 500)
  - 코어 평균 길이 $l_{core} = 4\times6 - 0.5 = 23.5$ cm, 단면적 $A_{core} = 2\times3 = 6$ cm²
  - $\mu_{core} = 6000\times4\pi\times10^{-7} = 7.54\times10^{-3}$
  - $\mathcal{R}_{core} = l_{core}/(\mu_{core}A_{core}) \approx 5.195\times10^4$ A·turns/Wb
  - 공극 유효 면적은 가장자리 퍼짐(fringing)을 고려해 각 변에 공극 길이를 더합니다. $A_{gap} = (2 + 0.5)\times(3 + 0.5) = 8.75$ cm²
  - $\mathcal{R}_{gap} = l_{gap}/(\mu_0A_{gap}) \approx 4.547\times10^6$ A·turns/Wb
  - 전체 $\mathcal{R} \approx 4.600\times10^6$ A·turns/Wb
  - $I = \dfrac{B_{gap}A_{gap}\mathcal{R}}{N} = \dfrac{0.25\times8.75\times10^{-4}\times4.600\times10^6}{500} \approx 2.01$ A
  - 0.5 cm짜리 공극의 릴럭턴스가 23.5 cm 코어의 약 90배라서, 사실상 공극이 필요한 기자력을 거의 다 결정한다는 점이 인상적이었습니다.

### 9. 트랜스듀서, 액추에이터, 센서

**자기 액추에이터는 전기 신호로 물체를 움직이고, 자기 센서는 움직임을 전기 신호로 바꿉니다.**

- 트랜스듀서(transducer)는 한 형태의 에너지를 다른 형태로 바꾸는 장치입니다.

| 종류 | 예 |
|---|---|
| 전자기 | 안테나, 테이프·디스크 헤드, 홀 센서 |
| 전기화학 | pH 프로브, 수소 센서 |
| 전기기계 | 회전 모터, 리니어 모터, 진동 발전기 |
| 전기음향 | 스피커, 이어폰, 마이크, 압전 결정 |
| 전기광학 | LED, 광검출기 |
| 열전 | 열전대 |

- 컴퓨터의 입출력은 전기 신호이므로, 자기 센서를 입력 인터페이스로, 자기 액추에이터를 출력 인터페이스로 쓰면 컴퓨터가 움직임을 제어하기 좋습니다. 예전에 손으로 하던 조작이 점점 이런 방식으로 바뀌고 있습니다.
- 차량용 자기 액추에이터: 전기유압 밸브, 엔진 연료 인젝터, 스피커, 모터 등을 제어하는 릴레이
- 차량용 자기 센서: 위치 측정용 LVDT(linear variable-differential transformer), ABS와 자세 제어용 속도 센서, 근접 센서, 홀 효과 위치·속도 센서, 마이크

### 10. 홀 효과 센서

**홀 센서는 자기장에 비례하는 전압을 내는 작고 싼 센서로, 위치·속도·전류 측정에 널리 씁니다.**

- 원리:
  - 전류가 흐르는 반도체에 수직으로 자기장을 걸면 처음에는 전자가 로렌츠 힘을 받아 휘어집니다.
  - 전자가 한쪽에 쌓이고 반대쪽은 부족해지면서 가로 방향 전기장 $\xi_y$가 생깁니다.
  - 정상상태에서는 이 전기장이 자기력을 정확히 상쇄해서 전자가 다시 직진하고, 양쪽 사이에 홀 전압 $V_H$가 남습니다.

$$V_H = k_HB_zJ_xd_y, \quad k_H = -\frac{1}{ne}\ \text{또는}\ \frac{1}{pe}$$

  - $n$: 전자 농도, $e \approx 1.6\times10^{-19}$ C, $B_z$: 자속 밀도, $J_x$: 전류 밀도, $d_y$: 단자 간격
- 정공이 흐르는 것처럼 보이는 반도체(P형)에서는 $V_H$의 부호가 반대입니다.
- 근접 스위치, 위치 검출, 속도 검출, 전류 센싱에 쓰이고, 스마트폰의 나침반도 홀 센서를 이용합니다.

### 11. 유도형 속도 센서와 기록 헤드

**톱니바퀴가 돌면 코일을 지나는 자속이 주기적으로 변하므로, 유도 전압으로 회전 속도를 알 수 있습니다.**

- 톱니 수 $n_t$인 바퀴의 각위치 $\theta$에 따라 자속이 $\phi(\theta) = \phi_m\sin(n_t\theta)$로 변하고, $\theta = \Omega t$입니다.
- 패러데이 법칙으로 코일 전압은

$$V = -N\frac{d\phi}{dt} = -Nn_t\Omega\phi_m\cos(n_t\Omega t)$$

  - 전압의 주파수와 크기가 모두 각속도 $\Omega$에 비례하므로 속도를 측정할 수 있습니다. ABS 휠 속도 센서가 이런 방식입니다.
- 유도형 기록 헤드(inductive recording head)는 쓰기 때는 코일 전류로 매체를 자화하고, 읽기 때는 매체의 자화 변화가 코일에 유도하는 전압을 읽습니다.

### 12. 솔레노이드 액추에이터

**솔레노이드는 코일이 만든 자속이 아마추어를 끌어당겨 직선 운동을 만드는 액추에이터입니다.**

- 구성: 솔레노이드 코일, 고정자(stator), 아마추어(armature). 아마추어는 직선으로 움직입니다.
- 철심은 보통 적층 강판(laminated steel)을 씁니다. 얇게 겹쳐 절연하면 와전류(eddy current)가 줄어 열손실이 줄어듭니다.
- 클래퍼 아마추어(clapper armature)형, 공극이 2개인 경우:
  - 강철의 $\mu_r$을 무한대로 가정하면 기자력이 모두 공극 두 개에 걸립니다.

$$H = \frac{NI}{2g}, \quad B = \mu_0\frac{NI}{2g}$$

  - 공극 면 두 개에 작용하는 힘은

$$F = 2\cdot\frac{B^2}{2\mu_0}S = \frac{\mu_0N^2I^2S}{4g^2}$$

  - 힘이 전류의 제곱에 비례하고 공극의 제곱에 반비례합니다. 아마추어가 가까워질수록 힘이 급격히 커집니다.
- 강철의 투자율이 유한하면 고정자와 아마추어 릴럭턴스를 공극 릴럭턴스와 직렬로 더해서 $B = NI/(\mathcal{R}_s + \mathcal{R}_a + \mathcal{R}_{g1} + \mathcal{R}_{g2})$로 구하고, 같은 식으로 힘을 계산합니다. 예제는 $N = 200$, $g = 2$ mm 조건에서 누설과 가장자리 퍼짐이 없다고 가정했습니다.
- 플런저 아마추어(plunger armature)형도 있습니다. 배수구 뚫는 압축기(plunger)처럼 막대가 코일 안으로 들어가는 구조입니다.

### 13. 보이스 코일 액추에이터와 기타 구동기

**보이스 코일은 영구자석 자기장 속 코일에 로렌츠 힘을 이용하므로 힘이 전류에 선형으로 비례합니다.**

- 힘: $F = NBIl$
- 예제: $R = 20\ \Omega$, $N = 400$, 영구자석 $B = 0.8$ T, 코일 평균 반지름 15 mm, 코일 전압 12 V
  - $I = 12/20 = 0.6$ A, 한 바퀴 길이 $l = 2\pi\times0.015$ m
  - $F = 400\times0.8\times0.6\times2\pi\times0.015 \approx 18.1$ N
- 솔레노이드는 전류 제곱에 비례하고 방향이 한쪽(당기는 힘)뿐인 반면, 보이스 코일은 전류에 비례하고 전류 방향을 바꾸면 힘 방향도 바뀝니다.
- 반경 방향으로 자화된 영구자석, 강철 아마추어, 코일 두 개로 구성한 액추에이터도 소개되었습니다.
- PWM(pulse-width modulation): 스위치를 켜는 시간 비율을 조절해서 평균 전압을 제어합니다. 타이밍 제어가 곧 전압 제어가 됩니다.
- 스텝 모터(step motor): 속도·토크 제어보다는 위치 제어용 회전 액추에이터입니다. 한 사분면 형상과 자속선 분포를 보면서 한 스텝씩 회전하는 원리를 봤습니다.

## 기억할 점

- 맥스웰 방정식: $\nabla\cdot\mathbf{E} = \rho/\epsilon_0$, $\nabla\cdot\mathbf{B} = 0$, $\nabla\times\mathbf{H} = \mathbf{J}$(정자기), $\nabla\times\mathbf{E} = -\partial\mathbf{B}/\partial t$
- 로렌츠 힘 $\mathbf{F} = q(\mathbf{E} + \mathbf{v}\times\mathbf{B})$, 도선에서는 $F = IlB\sin\theta$이고, 유도 기전력은 $-N\,d\phi/dt$, 운동 도체는 $Blv$입니다.
- 자기 회로는 $NI = \phi\sum\mathcal{R}$, $\mathcal{R} = l/(\mu S)$이고, 공극이 있으면 공극 릴럭턴스가 지배적입니다.
- 솔레노이드 힘은 $\mu_0N^2I^2S/(4g^2)$로 전류 제곱에 비례, 보이스 코일 힘은 $NBIl$로 전류에 비례합니다.
- 홀 전압은 $V_H = k_HB_zJ_xd_y$이고 캐리어 종류에 따라 부호가 바뀝니다.
- 적층 강판은 와전류 손실을 줄이기 위해 씁니다.

## 느낀 점

맥스웰 방정식을 수식으로만 외웠을 때보다, 각 식이 솔레노이드나 홀 센서, 속도 센서에서 어떤 역할을 하는지 연결해서 보니 훨씬 덜 추상적으로 느껴졌습니다.
