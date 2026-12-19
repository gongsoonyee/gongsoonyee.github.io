---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 5차 SAS 상관 회귀분석"
date: 2020-10-04 12:00:00 +0900
description: "전산통계학 5차. 통계분석의 종류, 상관관계와 인과관계, Pearson·Spearman 상관계수, PROC CORR와 PROC REG로 하는 상관·회귀분석, BASEBALL 자료로 안타 수와 득점의 관계를 분석한 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, SAS]
image: assets/images/2020-10-04-computational-statistics-05-sas-correlation-regression/baseball-nhits-nruns-scatter-matrix.png
math: true
---

2020년 10월 4일

5차는 SAS 파트의 마지막으로 **상관분석과 회귀분석**을 다룹니다. 4차와 마찬가지로 1차 SAS 실습자료의 통계분석 단원을 바탕으로 정리했습니다.

## 1. 통계분석의 종류

세운 가설을 통계적 추론으로 검증하는 것이 통계분석입니다.

| 분석     | 내용                                 |
| -------- | ------------------------------------ |
| 빈도분석 | 집단의 빈도                          |
| 평균분석 | 두 집단의 평균 비교                  |
| 분산분석 | 둘 이상 집단의 분산 비교             |
| 상관분석 | 두 변수의 상관                       |
| 회귀분석 | 독립변수가 종속변수에 주는 인과 관계 |

## 2. 상관관계와 인과관계

상관관계는 두 변수 사이 관계의 **강도**이고, 인과관계는 **원인 → 결과**의 관계입니다. 인과관계가 있으면 상관관계도 있으므로 상관관계가 더 큰 개념입니다.

상관계수는 $$-1$$에서 $$+1$$ 사이 값이고, 절댓값이 1에 가까울수록 관계가 강합니다.

| 상관계수 | 가정                        | 보는 관계 |
| -------- | --------------------------- | --------- |
| Pearson  | 정규성                      | 선형성    |
| Spearman | 정규성 가정 없음, 순위 기반 | 단조성    |

## 3. 상관분석: PROC CORR

```sas
PROC CORR DATA=SASHELP.CARS PEARSON SPEARMAN;   /* PLOTS=MATRIX 로 매트릭스 */
  VAR HORSEPOWER ENGINESIZE;
RUN;
```

마력과 엔진 크기는 Pearson 0.78743, Spearman 0.80774로 강한 양의 상관관계를 보입니다.

## 4. 회귀분석: PROC REG

```sas
PROC REG DATA=SASHELP.CARS;
  MODEL HORSEPOWER = ENGINESIZE;                 /* 종속 = 독립 */
RUN;
```

- **분산분석표(ANOVA)**로 모형이 적합한지 판단합니다.
- **R-Square**는 결정계수로, 단순회귀에서는 상관계수의 제곱입니다.
- **Adj R-Sq**는 변수 수가 늘어나는 것을 보정한 결정계수입니다.

마력–엔진 크기 회귀에서는 `Pr > F`와 `Pr > |t|`가 모두 0.0001보다 작아 귀무가설을 기각하고, $$R^2=0.6201$$이므로 엔진 크기가 마력 변동의 약 62%를 설명합니다.

수업 실습에서는 마력–길이의 상관계수가 0.38155로 약한 양의 상관관계였고, HEART 자료(OBS=1000)에서 Cholesterol → Weight 회귀는 유의하지 않았습니다.

## 5. 실습

과제는 SASHELP.BASEBALL에서 두 변수를 골라 관계를 예측하고, 상관분석(매트릭스 포함)과 회귀분석으로 확인한 뒤 보고서(제목, 예측, 코드, 결과, 해석)를 쓰는 것입니다. 고른 변수는 `nHits`(1986년 안타 수)와 `nRuns`(1986년 득점)이고, 예측은 "강한 양의 상관관계를 보이고 nHits가 nRuns에 유의미한 영향을 줄 것"이었습니다.

```sas
PROC CORR DATA=SASHELP.BASEBALL PEARSON SPEARMAN PLOTS=MATRIX;
  VAR nHits nRuns;
PROC REG DATA=SASHELP.BASEBALL;
  MODEL nHits = nRuns;
run;
```

### 상관분석 결과

| 변수  | N   | 평균   | 표준편차 |
| ----- | --- | ------ | -------- |
| nHits | 322 | 103.40 | 44.18    |
| nRuns | 322 | 52.22  | 25.06    |

Pearson 상관계수는 0.91167, Spearman 상관계수는 0.92444이고 둘 다 p < .0001입니다. 둘 다 양수이고 1에 가까우므로 예측대로 강한 양의 상관관계입니다.

![PLOTS=MATRIX로 그린 nHits와 nRuns의 산점도 행렬]({{ '/assets/images/2020-10-04-computational-statistics-05-sas-correlation-regression/baseball-nhits-nruns-scatter-matrix.png' | relative_url }})

`PLOTS=MATRIX`로 그린 산점도 행렬에서도 점들이 오른쪽 위로 올라가는 좁은 띠 모양으로 모여 있습니다.

### 회귀분석 결과

- 분산분석: F = 1575.00, Pr > F < .0001이므로 회귀모형이 유의합니다.
- $$R^2=0.8311$$ (Adj $$R^2=0.8306$$), Root MSE 18.18
- 추정식은 다음과 같고, 기울기의 t값은 39.69(p < .0001)입니다.

$$\widehat{nHits}=19.46383+1.60739\cdot nRuns$$

회귀모형이 nHits 변동의 약 83%를 설명하므로, nRuns는 nHits를 설명하는 데 유의미한 변수입니다.

![nRuns에 대한 nHits의 회귀직선과 95% 신뢰대·예측대]({{ '/assets/images/2020-10-04-computational-statistics-05-sas-correlation-regression/baseball-nhits-nruns-fit-plot.png' | relative_url }})

PROC REG가 함께 그려 주는 Fit Plot입니다. 진한 띠가 회귀직선의 95% 신뢰대, 점선이 개별 관측값의 95% 예측대이고, 대부분의 점이 예측대 안에 들어옵니다. 오른쪽 표의 MSE 330.63은 Root MSE로 바꾸면 $$\sqrt{330.63}\approx18.18$$입니다.

> 보고서에는 "332의 데이터"라고 적었지만 출력의 관측치 수는 322입니다. 또 예측은 "nHits가 nRuns에 영향을 준다"였는데, 실제 모형 `MODEL nHits = nRuns`는 nRuns를 독립변수, nHits를 종속변수로 두어 방향이 반대입니다. 예측을 확인하려면 `MODEL nRuns = nHits`로 적합해야 합니다.
