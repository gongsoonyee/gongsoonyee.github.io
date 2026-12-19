---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 11차 R 그래프"
date: 2020-11-15 12:00:00 +0900
description: "전산통계학 11차. 그래프의 종류, plot()의 옵션과 색 지정, grid·abline·points·lines·legend 같은 산점도 보조 함수, stem·boxplot·hist·barplot·pie와 ggplot2·rgl 패키지, cats 자료로 막대그래프와 산점도를 그린 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R]
image: assets/images/2020-11-15-computational-statistics-11-r-graphs/cats-gender-bar-and-bwt-hwt-scatter.png
math: true
---

2020년 11월 15일

11차는 R의 **그래프**입니다. 그래프는 자료와 미적 요소(aesthetic)의 결합이므로, 목적에 맞는 종류를 고르는 것이 먼저입니다.

## 1. 그래프의 종류

| 그래프       | 용도                                                |
| ------------ | --------------------------------------------------- |
| 산점도       | 두 자료를 점으로 찍어 관계(경향) 파악               |
| 줄기-잎 그림 | 분포 확인 (줄기 = 공통 부분, 잎 = 나머지)           |
| 상자그림     | 다섯 가지 요약 수치(최솟값, Q1, 중앙값, Q3, 최댓값) |
| 히스토그램   | 연속형 변수의 분포를 막대로                         |
| 바 차트      | 불연속형 변수의 분포를 막대로                       |
| 파이 차트    | 원의 비율로 분포 표현                               |

## 2. 자료 준비

```r
head(dataset); str(dataset); ?dataset
attach(dataset)        # 변수 이름으로 바로 접근
win.graph(x, y)        # 새 그래프 창 크기 설정
```

## 3. plot()과 옵션

```r
plot(x, y, main="제목", xlab="x축", ylab="y축", xlim=c(0,10), ylim=c(0,100),
     type="p", pch=19, col="red", cex=1, lwd=2)
```

| 옵션                | 설명                                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `type`              | `"p"` 점(기본), `"l"` 선, `"b"` 점+선, `"c"` b에서 점 제거, `"n"` 출력 안 함 |
| `lty`               | 선 종류 (`"blank"`, `"dashed"`, `"dotted"` 등)                               |
| `pch`               | 점 기호 문양                                                                 |
| `col`, `cex`, `lwd` | 색, 기호 크기(기본 1), 선 굵기                                               |

배경색은 `par(bg="color")`로 먼저 지정합니다. `colors()`는 657가지 색 이름을, `rainbow(n)`은 무지개 색 n개를 돌려줍니다.

## 4. 산점도 보조 함수

- `grid(nx, ny, col, lty, lwd)`: 격자를 추가합니다.
- `abline(lm(y ~ x))`: 단순회귀선을 추가합니다.
- `points(x, y)`: 점 그래프를, `lines(x, y)`: 선 그래프를 겹쳐 그립니다(`type="b"`와 비슷).
- `legend(x, y, legend=vector, ...)`: 범례입니다. 위치는 좌표나 `"top"`, `"bottom"`, `"left"`, `"right"`, `"center"`로 정하고, 옵션 벡터의 길이는 legend 길이와 같아야 합니다.

응용 예제로 $$y=ax$$ ($$1\le a\le10$$, $$1\le x\le100$$, $$a,x$$는 자연수)를 한 평면에 겹쳐 그렸습니다.

## 5. 기타 그래프 함수

| 함수                                           | 주요 옵션                                          |
| ---------------------------------------------- | -------------------------------------------------- |
| `stem(data, scale=)`                           | 구간 개수                                          |
| `boxplot(data, border=)`                       | 상자 선 색 (여러 상자그림 가능)                    |
| `hist(data, breaks=, labels=, freq=)`          | 막대 수, 도수 표시, `freq=FALSE`면 확률밀도        |
| `barplot(data, names=, horiz=T, beside=T)`     | 막대 이름, 가로 막대, 행렬 자료를 누적 대신 나란히 |
| `pie(data, labels=, init.angle=, clockwise=T)` | 이름, 시작 각도, 방향(기본 반시계)                 |

## 6. 그래프 패키지

- **ggplot2**: 대표적인 시각화 패키지입니다. 자료 가져오기 → 산점도(미적 요소) 선택 → 좌표 범위 → 레이블·제목 → 강조 표시 순서로 그립니다.
- **rgl**: 인터랙티브 3D 그래프로, `plot3d()`로 세 변수의 산점도를 그립니다.

## 7. 실습

MASS 패키지의 `cats` 자료로 두 그래프를 그립니다.

1. `summary()`로 성별 개체 수를 확인하고 막대그래프를 그립니다(축 제목, 그래프 제목 지정).
2. X = Bwt, Y = Hwt 산점도를 그립니다. 축 레이블은 `"Body Weight (kg)"`, `"Heart Weight (g)"`, 범위는 summary의 최솟값 이하·최댓값 이상의 정수, 제목은 `"Heart Weight (g) by Body Weight (kg) of Cats"`, 기호는 `#`, 색은 RED입니다.

두 그래프를 한 화면에서 보려고 `par(mfrow=c(2,1))`로 위아래로 배치했습니다.

```r
data1 <- summary(cats$Sex)
barplot(data1, beside=T, names=c("F","M"),
        main="The Number of Cats by Gender",
        xlab="Gender", ylab="Number of Cats", ylim=c(40,100))

plot(x=cats$Bwt, y=cats$Hwt,
     main="Heart Weight (g) by Body Weight (kg) of Cats",
     xlab="Body Weight (kg)", ylab="Heart Weight (g)",
     xlim=c(floor(data2[[1]]), ceiling(data2[[6]])),
     ylim=c(floor(data3[[1]]), ceiling(data3[[6]])),
     pch="#", col="RED")
```

- 성별 빈도는 factor인 Sex에 `summary()`를 써서 구했습니다.
- 축 범위는 `summary()`의 최솟값(1번째)과 최댓값(6번째)에 `floor`/`ceiling`을 씌워 정했습니다.

수컷(M)이 약 97마리로 암컷(F, 약 47마리)보다 많습니다. 산점도는 x축 2.0~4.0kg, y축 약 6~21g 범위에서 몸무게가 클수록 심장 무게도 커지는 양의 관계를 보입니다.

![cats 자료의 성별 막대그래프와 몸무게–심장 무게 산점도]({{ '/assets/images/2020-11-15-computational-statistics-11-r-graphs/cats-gender-bar-and-bwt-hwt-scatter.png' | relative_url }})

> 막대그래프에 `ylim=c(40,100)`을 주면 막대가 40부터 시작하는 것처럼 그려져 두 성별의 차이가 실제보다 크게 보입니다. 빈도 막대그래프의 축은 0부터 시작하는 것이 좋습니다.
