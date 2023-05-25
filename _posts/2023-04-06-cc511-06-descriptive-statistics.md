---
cover: "확률 및 통계학"
layout: post
title: "[CC511 확률 및 통계학] 6차_기술통계"
date: 2023-04-06 12:00:00 +0900
description: "CC511 6차. 파이썬으로 히스토그램·커널 밀도·상자그림을 그리고 평균·중앙값·절사평균과 IQR 이상치를 비교했습니다."
categories: [ Study ]
tags: [ 대학원, 확률·통계, 데이터 분석, Python ]
image: assets/images/2023-04-06-cc511-06-descriptive-statistics/service-times-histogram-kde.png
math: true
---

2023년 4월 6일 · @gongsoonyee

6차는 데이터를 그래프와 요약값으로 먼저 읽는 **기술통계**입니다. HW5의 6장 문제는 그래프를 붙여야 해서 파이썬(pandas, seaborn, scipy)으로 풀고 결과를 Word로 정리했습니다.

## 1. 히스토그램과 밀도

식당 서비스 시간 200건(6.2.8)은 평균 69.3, 중앙값 66, 표준편차 17.6이었습니다. 히스토그램과 커널 밀도 추정을 함께 그리면 60~70 근처에 몰려 있고 오른쪽으로 긴 꼬리가 보입니다. 평균이 중앙값보다 큰 것도 이 꼬리 때문입니다.

```python
sns.histplot(data=data628, x='Service Times', kde=True)
```

![식당 서비스 시간 200건의 히스토그램과 커널 밀도 추정]({{ '/assets/images/2023-04-06-cc511-06-descriptive-statistics/service-times-histogram-kde.png' | relative_url }})

## 2. 상자그림과 이상치

이상치는 상자그림의 기준대로 $$Q_1 - 1.5\,\mathrm{IQR}$$보다 작거나 $$Q_3 + 1.5\,\mathrm{IQR}$$보다 큰 값을 골라 확인했습니다.

```python
q1, q3 = np.percentile(temp, 25), np.percentile(temp, 75)
iqr = (q3 - q1) * 1.5
outliers = temp[(temp < q1 - iqr) | (temp > q3 + iqr)]
```

서비스 시간에서는 28, 105, 135, 143, 177, 186이, 체력 훈련 코스 완주 시간 25건(6.2.4, 6.3.3)에서는 25, 51, 66이 이상치로 나왔습니다. 완주 시간은 평균 37.08, 중앙값 35, 10% 절사평균 36.10이라, 큰 이상치 두 개가 평균을 끌어올린 것을 절사평균과 비교할 수 있습니다.

![서비스 시간, 훈련 코스 완주 시간, 보도블록 무게의 상자그림]({{ '/assets/images/2023-04-06-cc511-06-descriptive-statistics/boxplots-outliers.png' | relative_url }})

다음 글에서는 표본통계량 자체의 분포와 모수 추정법을 다룹니다.

