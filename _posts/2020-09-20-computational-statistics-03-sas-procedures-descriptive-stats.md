---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 3차 SAS 프로시저 기술통계량"
date: 2020-09-20 12:00:00 +0900
description: "전산통계학 3차. SAS 프로시저 PRINT·SORT·PLOT, 기술통계학과 추측통계학의 기본 용어, UNIVARIATE·MEANS·SUMMARY로 기술통계량을 구하는 방법과 FISH·CLASS 자료 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, SAS]
image: assets/images/2020-09-20-computational-statistics-03-sas-procedures-descriptive-stats/fish-weight-by-species-proc-plot.png
---

2020년 9월 20일

3차는 SAS의 **프로시저(PROC)**를 다룹니다. 프로시저는 자료를 출력·정렬·분석하는 문법입니다. 출력·정렬·산점도 프로시저를 먼저 보고, 기술통계량을 구하는 UNIVARIATE와 MEANS로 넘어갑니다.

## 1. 내장 라이브러리

SAS는 SASHELP 같은 내장 라이브러리에 예시 자료를 제공합니다. 원본을 덮어쓰지 않도록 `SET`으로 새 자료에 복사해서 씁니다.

## 2. 출력과 정렬

```sas
PROC PRINT DATA=자료;
  VAR 변수1 변수2;        /* 일부 변수만 출력 */
RUN;

PROC SORT DATA=자료 OUT=자료2;
  BY [DESCENDING] 변수1 변수2;
RUN;
```

- `OUT`이 없으면 원본이 정렬된 자료로 바뀝니다.
- `BY`는 필수이고 기본은 오름차순(ASCENDING)입니다. 내림차순은 `DESCENDING`입니다.

## 3. 산점도: PROC PLOT

산점도는 두 변수의 관계를 직교 좌표계에 점으로 나타냅니다.

```sas
PROC PLOT DATA=자료;
  PLOT 세로변수*가로변수="기호" /
       VAXIS=a TO b BY c  HAXIS=d TO e BY f;
RUN;

PROC PLOT DATA=자료;
  PLOT y1*x="o" y2*x="x" / OVERLAY;   /* 여러 그래프 겹치기 */
RUN;
```

- `*` 앞이 세로축, 뒤가 가로축입니다.
- 축 범위를 정하면 그 안의 자료만 출력되고, `BY`의 기본값은 1입니다.

실습에서는 CLASS 자료에서 나이(가로 10~20, 단위 1)에 따른 몸무게(`o`)와 신장(`x`)을 세로 50~160(단위 10)으로 겹쳐 그렸습니다.

## 4. 통계학 기본 용어

- **기술통계학**: 자료를 표·그래프·수치로 정리하고 요약해 특성을 파악합니다.
- **추측통계학**: 표본으로 모집단의 특성을 추측합니다(추정, 가설검정).

| 용어   | 뜻                      |
| ------ | ----------------------- |
| 모집단 | 관심 대상인 모든 관측치 |
| 표본   | 모집단에서 추출한 일부  |
| 모수   | 모집단의 특성 값        |
| 통계량 | 표본의 함수             |

## 5. 기술통계량: UNIVARIATE

```sas
PROC UNIVARIATE DATA=자료 NORMAL PLOT;
  BY 그룹변수;
  VAR 분석변수;
RUN;
```

분석 변수가 하나인 일변량 자료의 대표값, 산포도, 신뢰구간, 정규성 검정, 상자그림, 줄기-잎 그림 등을 출력합니다.

- `NORMAL`: 정규성 검정 통계량과 유의확률
- `PLOT`: 정규확률도, 상자그림, 줄기-잎 그림
- `BY`를 쓰려면 그 변수로 **미리 정렬**해야 합니다.

## 6. 기술통계량: MEANS SUMMARY

```sas
PROC MEANS DATA=자료 [키워드];
  CLASS 그룹변수;
  VAR 분석변수;
  OUTPUT OUT=자료2 키워드=변수이름;
RUN;
```

- 기본 출력은 관측치 수, 평균, 표준편차, 최솟값, 최댓값입니다.
- `CLASS`는 `BY`와 같은 역할이지만 정렬할 필요가 없습니다. UNIVARIATE에서도 쓸 수 있습니다.
- 주요 키워드: `N` `NMISS` `MEAN` `SUM` `SUMWGT` `VAR` `STDDEV` `STDERR` `CV` `RANGE` `MEDIAN` `Q1/Q3` `Pn` `CLM` `LCLM` `UCLM` `T` `PROBT`
- `SUMMARY`는 MEANS와 같지만 `PRINT`를 넣어야 결과가 출력됩니다.

마무리 실습은 CLASS를 나이 내림차순으로 정렬해 신장 범위를 확인하고, 나이–신장 산점도(신장 단위 2.5)를 그린 뒤, UNIVARIATE로 나이를, MEANS로 신장의 합·평균·분산을 구하는 것이었습니다.

## 7. 실습

### FISH: 종별 무게

SASHELP.FISH에서 종(SPECIES)별 무게(WEIGHT) 산점도를 그리고, 종별 무게 표준편차를 구해 범위가 가장 넓은 종이 표준편차도 가장 큰지 확인합니다.

```sas
PROC PLOT DATA=FISH;  PLOT WEIGHT*SPECIES="o";
PROC MEANS DATA=FISH STDDEV;  CLASS SPECIES;  VAR WEIGHT;
```

![SASHELP.FISH의 종별 무게를 PROC PLOT으로 그린 문자 산점도]({{ '/assets/images/2020-09-20-computational-statistics-03-sas-procedures-descriptive-stats/fish-weight-by-species-proc-plot.png' | relative_url }})

PROC PLOT은 출력 창에 문자로 산점도를 그립니다. 같은 칸에 겹치는 점은 하나만 찍히기 때문에 아래쪽에 "1개의 결측값이 존재합니다. 91개의 관측값이 숨겨져 있습니다."라는 주석이 붙습니다. 그래도 Pike의 무게가 200에서 1,600 넘게까지 넓게 퍼져 있고 Smelt는 0 근처에 몰려 있는 것은 그림만으로 보입니다.

| 종        | N   | 무게 표준편차 |
| --------- | --- | ------------- |
| Bream     | 35  | 206.60        |
| Parkki    | 11  | 78.76         |
| Perch     | 56  | 347.62        |
| Pike      | 17  | 494.14        |
| Roach     | 20  | 88.83         |
| Smelt     | 14  | 4.13          |
| Whitefish | 6   | 309.60        |

표준편차는 Pike가 가장 크고 Smelt가 가장 작습니다.

### CLASS: 나이별 몸무게

`CLASS`를 쓰지 않고 `BY`로 나이별 몸무게를 UNIVARIATE로 분석한 뒤, 나이(10~20, 단위 1)–몸무게(50~160, 단위 10) 산점도를 그립니다. `BY`를 쓰기 위해 먼저 나이순으로 정렬했습니다.

```sas
PROC SORT DATA=CLASS; BY AGE;
PROC UNIVARIATE DATA=CLASS; BY AGE; VAR WEIGHT;
PROC PLOT DATA=CLASS;
  PLOT AGE*WEIGHT="o" / VAXIS=10 TO 20 BY 1 HAXIS=50 TO 160 BY 10;
```

| 나이 | N   | 평균 몸무게 |
| ---- | --- | ----------- |
| 11   | 2   | 67.75       |
| 12   | 5   | 94.4        |
| 13   | 3   | 88.67       |
| 14   | 4   | 101.875     |
| 15   | 4   | 117.375     |
| 16   | 1   | 150         |

나이가 많을수록 평균 몸무게가 대체로 늘어나지만, 13세는 12세보다 조금 낮습니다. 16세는 한 명뿐이라 표준편차가 없습니다. 코드의 `PLOT AGE*WEIGHT`에서는 `*` 앞의 나이가 세로축, 몸무게가 가로축입니다.
