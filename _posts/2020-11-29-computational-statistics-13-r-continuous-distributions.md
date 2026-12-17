---
cover: "[전산통계학] SAS · R"
layout: post
title: "[전산통계학] 13차_R 확률분포 2"
date: 2020-11-29 12:00:00 +0900
description: "전산통계학 13차. 지수분포·카이제곱분포·정규분포·t-분포의 뜻과 R 함수 예제, seq와 polygon으로 분포를 시각화하는 방법, 육군 신체 측정 자료의 신장이 정규분포에 가까운지 그래프로 확인한 실습을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 데이터 분석, R ]
image: assets/images/2020-11-29-computational-statistics-13-r-continuous-distributions/army-height-histograms.png
math: true
---

2020년 11월 29일 · @gongsoonyee

13차는 **연속 확률분포**입니다. 12차와 같은 `d/p/q/r` 함수 체계로 지수·카이제곱·정규·t-분포를 계산합니다.

## 1. 지수분포

독립 사건의 발생 횟수가 포아송분포를 따를 때, 다음 사건까지 걸리는 시간(대기시간)의 분포입니다. 기계의 수명이나 화산이 폭발하기까지의 시간이 예입니다.

함수는 `dexp(x, rate)`, `pexp(q, rate, lower.tail)`, `qexp(p, rate)`, `rexp(n, rate)`이고, `rate`가 $$\lambda$$입니다. 평균 수명이 5년이면 $$\lambda=1/5$$입니다.

```r
pexp(q=6, rate=1/5, lower.tail=FALSE)       # 수명 6년 초과 = 1 - pexp(6, 1/5)
pexp(q=1, rate=1/5)                         # 1년 안에 고장(무상수리)
pexp(q=9, rate=1/7) - pexp(q=5, rate=1/7)   # 평균 7분 지각, 5분 초과 9분 이하
```

## 2. 카이제곱분포

독립인 표준정규 확률변수 $$k$$개를 각각 제곱해 더한 값의 분포입니다. 표본분산으로 모분산을 추론하거나 검정할 때 씁니다.

**자유도** $$k$$: 평균이 주어지면 $$N$$개 중 $$N-1$$개만 자유롭게 정할 수 있으므로 보통 $$k=N-1$$입니다.

```r
qchisq(p=0.95, df=7)              # 자유도 7의 95% 백분위수
qchisq(c(0.05, 0.95), df=7)       # 표본 8개, 양쪽 합 α=0.1 → 하위·상위 5% 지점
```

## 3. 정규분포

**중심극한정리**에 따르면 독립 확률변수들의 평균은 정규분포에 가까워집니다. 그래서 여러 번 반복했을 때 표본평균의 분포는 정규분포입니다. 표준정규분포는 평균 0, 표준편차 1인 대칭 종 모양입니다.

함수는 `dnorm(x, mean=0, sd=1)`, `pnorm(q, mean, sd, lower.tail)`, `qnorm`, `rnorm(n, mean, sd)`입니다.

```r
pnorm(q=1000, mean=900, sd=70, lower.tail=FALSE)   # 수명 1,000일 초과
pnorm(q=10, mean=5, sd=sqrt(4), lower.tail=FALSE)  # 분산 4 → sd = 2, 10년 초과 가입자 비율
```

## 4. t-분포

t-분포는 확률 자체보다 신뢰구간과 가설검정에서 t값을 구하는 데 씁니다. 표본이 적어 신뢰도가 낮을 때 정규분포보다 넓은 예측 범위를 갖는 대칭 분포이고, 자유도는 표본 수 − 1입니다.

```r
result <- qt(p=0.01, df=9, lower.tail=FALSE)   # 표본 10개, 상위 1% t값
pt(q=result, df=9)                              # 역관계 확인
c(qt(p=0.05, df=7), abs(qt(p=0.05, df=7)))      # 자유도 7, 가운데 90% 구간의 양쪽 t값 (대칭)
```

## 5. 확률분포의 시각화

- 이항분포: 확률질량함수를 그려 $$n$$에 따라 모양이 어떻게 바뀌는지 봅니다.
- 정규분포: `seq(min, max, length=)`로 구간을 등분해 x값을 만들고, `polygon(x, y, density)`로 영역에 음영을 넣습니다.

수업 실습 문제는 두 가지였습니다.

1. 320명의 점수가 평균 43.2점, 표준편차 8점인 정규분포를 따를 때 55점 이상인 학생의 비율
2. 자유도 10인 t-분포 난수 100개를 만들어 확률밀도함수와 함께 분포 그래프 그리기

## 6. 실습

정규분포를 따르는 실생활 예시를 찾아 자료(표본 1,000개 이상, 가급적 공공 데이터)를 모아 분석하고 그래프로 나타냅니다. 그래프에는 제목, 축 제목, 구분, 색, 범례, 범위 같은 정보를 자세히 넣습니다.

고른 자료는 국방부 공공데이터 "육군 신체 측정 정보"의 신장(cm) 29,998개입니다. 엑셀 A열(신장)만 숫자로 읽었고, 첫 행은 열 이름입니다.

```r
library(readxl)
reading <- readxl::read_excel("실습과제_13주차.xls",
             range="A1:A29999", col_names=TRUE, col_types="numeric", na="NA")
```

`cut`으로 구간을 나누고 `table`로 빈도를 세어, `type='h'` 막대 형태로 그렸습니다. 첫 번째 그래프는 약 1cm 단위, 두 번째는 훨씬 잘게 나눈 구간이고, `par(mfrow=c(2,1))`로 위아래로 배치했습니다.

```r
temp1 <- table(cut(unlist(reading), breaks=39.7))
temp2 <- table(cut(unlist(reading), breaks=4000))
plot(temp1, type='h', col="gray", ylim=c(1,2500), ...)
plot(temp2, type='h', col="gray", ylim=c(1,250), ...)
```

![육군 신체 측정 자료의 신장 히스토그램 두 개(약 1cm 구간, breaks=4000)]({{ '/assets/images/2020-11-29-computational-statistics-13-r-continuous-distributions/army-height-histograms.png' | relative_url }})

위 그래프는 (158,159]부터 (193,194]까지 약 1cm 구간이고 173cm 부근에서 빈도가 가장 높습니다. 아래 그래프는 구간을 4,000개로 잘게 나눠 들쭉날쭉하지만 전체 윤곽은 같습니다.

두 그래프 모두 좌우 대칭인 종 모양이라 신장의 분포는 정규분포에 가깝다고 결론 내렸습니다.

> `cut`의 `breaks`에 숫자 하나를 주면 R은 이를 **구간 수**로 해석합니다(`39.7`처럼 소수를 주면 정수로 내림해 39개). 따라서 "1cm 단위"는 자료의 범위가 약 40cm일 때만 맞습니다. 폭을 정확히 정하려면 `breaks=seq(최솟값, 최댓값, by=1)`처럼 경계를 직접 주는 것이 좋습니다.
