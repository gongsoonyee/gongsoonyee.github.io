---
cover: "확률 및 통계학"
layout: post
title: "[CC511 확률 및 통계학] 12차 단순선형회귀와 회귀 진단"
date: 2023-05-25 12:00:00 +0900
description: "CC511 12차. 최소제곱 회귀, 분산분석표, 잔차도와 Q-Q plot을 이용한 회귀 진단, 역수·로그 변수변환을 정리했습니다."
categories: [Study]
tags: [대학원, 확률·통계, 데이터 분석, Python]
image: assets/images/2023-05-25-cc511-12-simple-linear-regression/truck-regression-residuals.png
math: true
---

2023년 5월 25일

12차는 HW11과 HW12의 단순선형회귀입니다. 최소제곱 추정과 기울기 추론에서 출발해 분산분석표, 잔차 진단, 변수변환과 상관분석까지 이어집니다.

## 1. 회귀의 분산분석표 (12.6.6)

트럭 하역 시간 12건을 기온으로 설명하는 단순선형회귀입니다. 합계를 Excel로 구한 뒤 최소제곱 추정량을 계산했습니다.

$$\hat\beta_1 = \frac{n\sum x_iy_i - \sum x_i\sum y_i}{n\sum x_i^2 - (\sum x_i)^2} = \frac{12\cdot46734 - 845\cdot659}{12\cdot60741 - 845^2} = 0.2659, \qquad \hat\beta_0 = 36.1929$$

| Source     | df  | SS     | MS    | F     | p-value |
| ---------- | --- | ------ | ----- | ----- | ------- |
| Regression | 1   | 87.59  | 87.59 | 1.245 | 0.2905  |
| Error      | 10  | 703.33 | 70.33 |       |         |
| Total      | 11  | 790.92 |       |       |         |

p-value가 0.29라 기울기가 0이라는 귀무가설을 기각할 수 없고, $$R^2 = 0.111$$로 기온이 하역 시간 변동의 11%만 설명합니다. 기울기 t-검정의 통계량은 1.116이고 $$t^2 = 1.245 = F$$로, 단순선형회귀에서는 기울기 t-검정과 분산분석 F-검정이 같은 검정임을 확인했습니다.

## 2. 잔차 분석 (12.7.2)

$$\hat\sigma = \sqrt{\mathrm{MSE}} = 8.3865$$로 잔차를 나눈 표준화 잔차는 모두 절댓값 1.7 이하라, 3을 넘는 이상점은 없었습니다. 잔차도에도 기온에 따른 뚜렷한 패턴이 없어 모형이 부적절하다고 볼 근거는 없었습니다.

![트럭 하역 시간 회귀직선과 잔차도]({{ '/assets/images/2023-05-25-cc511-12-simple-linear-regression/truck-regression-residuals.png' | relative_url }})

잔차의 정규성은 `statsmodels`의 `qqplot`으로 확인했습니다. 점이 대체로 직선 위에 놓여 정규성 가정에 큰 문제는 없어 보입니다.

![트럭 하역 시간 회귀 잔차의 정규 Q-Q plot]({{ '/assets/images/2023-05-25-cc511-12-simple-linear-regression/truck-residual-qq.png' | relative_url }})

## 3. 변수변환 (12.8.2, 12.12.19)

산점도가 곡선이면 변수를 변환해 직선으로 만든 뒤 단순선형회귀를 적용합니다. 12.8.2 데이터는 x가 커질수록 y의 증가가 둔해지며 포화되는 모양이었는데, 양쪽에 역수를 취하니 직선이 되었습니다.

$$\frac1y = 0.974 + 1.067\cdot\frac1x \quad\Longrightarrow\quad y = \frac{x}{0.974x + 1.067}$$

![12.8.2 원 데이터 산점도와 역수 변환 후 회귀직선]({{ '/assets/images/2023-05-25-cc511-12-simple-linear-regression/reciprocal-transformation.png' | relative_url }})

밧줄 지름과 파단 강도(12.12.19)는 지름이 커질수록 강도가 가파르게 늘어나는 거듭제곱 모양이라 양쪽에 로그를 취했습니다.

$$\ln y = 2.5181 + 2.1979\ln x \quad\Longrightarrow\quad y = e^{2.5181}x^{2.1979} \approx 12.4\,x^{2.2}$$

![밧줄 지름과 파단 강도의 산점도와 로그-로그 변환 후 회귀직선]({{ '/assets/images/2023-05-25-cc511-12-simple-linear-regression/log-log-transformation.png' | relative_url }})

지수가 2에 가깝다는 것은 강도가 대략 단면적(지름의 제곱)에 비례한다는 뜻이라, 변환한 회귀식이 물리적으로도 자연스럽게 해석됩니다.

## 4. 정리

학부 확률론에서 배운 t, 카이제곱, F 분포가 후반부에서는 검정통계량의 분포로 다시 등장했습니다. 회귀분석에서 분산분석표·t-검정·잔차 분석이 한 문제 안에서 이어지는 것이 이 과목 전체의 정리처럼 느껴졌습니다.
