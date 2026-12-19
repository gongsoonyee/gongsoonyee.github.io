---
cover: "[데이터처리] 데이터 전처리"
layout: post
title: "[데이터처리] 기말 프로젝트 2 시각화·모델링·발표"
date: 2022-11-17 15:00:00 +0900
description: "데이터처리 기말 프로젝트 2편. 서울시 이륜자동차 사고 데이터를 연령·계절·시간대별 그래프와 folium 지도로 시각화하고, 동별 ECLO를 선형회귀·의사결정나무·랜덤포레스트·XGBoost로 예측해 비교한 결과와 최종 발표의 결론·한계를 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R, Python]
image: assets/images/2022-11-17-data-processing-12-project-modeling-presentation/offender-age-all-vs-two-wheeler.png
---

2022년 11월 17일

지난 글에서 만든 동별 분석 테이블로 시각화와 위험지역 예측 모델링을 하고, 최종 발표로 마무리했습니다. 그래프는 Python(matplotlib, seaborn, folium), 모델은 scikit-learn과 XGBoost로 만들었습니다.

## 1. 발표용 시각화

슬라이드 번호별로 셀을 나눠 그래프를 만들었고, 테두리(spines)를 지우고 투명 배경(`savefig(transparent=True)`)으로 저장해 슬라이드에 바로 붙였습니다.

- **연도별 추이**: 2012~2021년 이륜차 사고 수 line plot, 이륜차/이륜차 외 사고 누적 막대, 이륜차 vs 전체 부상자 수 이중축(`twinx`) line plot
- **가해/피해 운전자 연령대**: 전체 사고와 이륜차 사고 히스토그램(막대 위에 값 표시)
- **시간 패턴**: 월별, 계절별(봄/여름/가을/겨울 `pd.Categorical`), 요일별, 시간별 countplot. 요일별 이륜차 사고는 금 688, 토 611, 화 577건 … 일 474건 순이었습니다.
- **지도**: `folium.Choropleth`와 서울 구 경계 GeoJSON으로 구별 ECLO와 인구수 지도
- **변수 관계**: 상관/p-value heatmap, pairplot

### 시각화 결과

![가해 운전자 연령대별 사고 수: 전체 사고(왼쪽)와 이륜차 사고(오른쪽)]({{ '/assets/images/2022-11-17-data-processing-12-project-modeling-presentation/offender-age-all-vs-two-wheeler.png' | relative_url }})

![시간대별 사고 수: 전체 사고(왼쪽)와 이륜차 사고(오른쪽)]({{ '/assets/images/2022-11-17-data-processing-12-project-modeling-presentation/hour-all-vs-two-wheeler.png' | relative_url }})

![folium으로 그린 서울시 구별 ECLO(왼쪽)와 인구수(오른쪽) 지도]({{ '/assets/images/2022-11-17-data-processing-12-project-modeling-presentation/eclo-population-map.jpg' | relative_url }})

| 관점             | 결과                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| 가해 운전자 연령 | 전체 사고는 50대가 가장 많지만, 이륜차 사고는 20~30대가 50.5%                                      |
| 계절             | 이륜차 사고가 전체 사고보다 계절성이 큼, 여름에 29%                                                |
| 시간             | 식사 시간대(11~13시, 18~20시)에 1,754건(43%)                                                       |
| 지역             | ECLO는 강남·송파·관악, 인구는 강남·송파·마포에 집중                                                |
| 상관             | ECLO는 전체 세대·인구수·1인 세대·면적과 상관이 높고, 식료품 사업체 수는 상관이 낮고 p-value가 높음 |

R로도 `googledrive`로 분석 테이블을 받아 구별 ECLO 합계를 구하고 `ggmap`·`geom_polygon`으로 지도를 그리는 노트북을 시도했지만, 지도 shape과 데이터를 합친 객체를 만드는 단계까지는 완성하지 못했습니다.

## 2. 위험지역 예측 모델

동별 외부 변수를 X, ECLO를 y로 두고 회귀 모델을 비교했습니다.

- `train_test_split`으로 test 20%를 떼고 `MinMaxScaler`로 스케일링한 뒤, train에서 다시 20%를 valid로 나눴습니다(약 6.4 : 1.6 : 2).
- 모델: `LinearRegression`, `DecisionTreeRegressor`, `RandomForestRegressor`, `XGBRegressor`

| 모델         | train R² | valid R² | valid MAE |
| ------------ | -------- | -------- | --------- |
| 선형회귀     | 0.568    | 0.883    | 21.8      |
| 의사결정나무 | 0.988    | 0.018    | 35.2      |
| 랜덤포레스트 | 0.988    | 0.018    | 35.2      |
| XGBoost      | 0.963    | 0.642    | 25.6      |

교차 검증(`cross_val_score`, `neg_mean_squared_error`, cv=10)으로 구한 RMSE 평균 ± 표준편차는 선형회귀 28.78 ± 16.62, 의사결정나무 48.67 ± 50.54, 랜덤포레스트 45.94 ± 56.28, XGBoost 50.96 ± 58.92였습니다.

트리 계열은 train R²가 0.99에 가깝지만 valid 성능이 낮아 과적합이 뚜렷했고, 선형회귀가 교차 검증 RMSE가 가장 작고 편차도 작아 가장 안정적이었습니다. 그래서 선형회귀를 최종 모델로 골라 test 셋에서 평가했고, **RMSE 61.74, R² 0.523**이 나왔습니다. 예측값과 실제값을 line plot으로 겹쳐 그리고, test 동별 예측표(예: 강북구 번동 실제 162 / 예측 80)도 만들었습니다.

![test 셋의 선형회귀 예측값(파랑)과 실제 ECLO(주황)]({{ '/assets/images/2022-11-17-data-processing-12-project-modeling-presentation/linear-regression-prediction-vs-actual.png' | relative_url }})

대부분의 동에서는 흐름을 따라갔지만, 실제 ECLO가 400을 넘는 두 동은 예측이 200과 100 언저리에 그쳐 크게 빗나갔습니다.

> 랜덤포레스트 셀에서 `rf.predict`가 아니라 `tree.predict`를 호출하는 실수가 있어서, 랜덤포레스트 점수가 의사결정나무와 똑같이 나왔습니다(발표의 RF R² 0.017도 이 값입니다). 교차 검증도 학습 데이터 전체가 아니라 작은 valid 셋에서 cv=10으로 수행했습니다.

## 3. 최종 발표

### 교차 검증 결과(발표 기준)

발표에서는 Linear Regression, Random Forest, XGBoost 세 모델을 Train : Valid : Test = 6 : 2 : 2로 학습했다고 정리했습니다.

|           | Linear Regression | Random Forest | XGBoost |
| --------- | ----------------- | ------------- | ------- |
| 평균 RMSE | 28.777            | 45.945        | 50.962  |
| 표준편차  | 16.617            | 56.277        | 58.924  |
| R²        | 0.883             | 0.017         | 0.642   |

> 이 표의 R²는 valid 셋 값이고, 최종 모델의 test R²는 0.523입니다. 중간 발표의 "출퇴근 시간대 6~8시에 18%"는 오후 6~8시(18~19시) 사고 비율입니다.

### 결론

- 이륜차 사고 가해자는 20대 비중이 높고, 사고는 여름에 많고 겨울에 줄며, 식사 시간대에 43%가 몰리고, 요일 차이는 작습니다.
- 동별 ECLO는 세대 수, 인구, 1인 세대, 면적과 유의한 상관(p < 0.05)이 있습니다.
- 세 모델 중 선형회귀가 가장 좋았지만, 예측이 크게 튀는 구간은 추가 조정이 필요합니다.
- 다른 지역에도 적용할 수 있고, 취약지역에 가로등·볼록거울을 설치하는 등 예산을 효율적으로 쓰는 데 활용할 수 있습니다.

### 향후 과제

- 신호등, 횡단보도, 가로등 같은 시설물 데이터 연계
- 행정동 대신 100m × 100m 버퍼 단위로 더 세밀하게 분석

개발 환경은 Python 3.8.16, Matplotlib 3.2.2, Seaborn 0.11.2, scikit-learn 1.0.2, Folium 0.12.1.post1이었고, 이륜차 안전모 착용 실태조사와 이륜차 사고 예방 연구 등 참고문헌 3편을 참고했습니다.
