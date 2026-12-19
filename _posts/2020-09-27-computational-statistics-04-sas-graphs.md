---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 4차 SAS 그래프"
date: 2020-09-27 12:00:00 +0900
description: "전산통계학 4차. 히스토그램·바 차트·파이 차트의 차이, PROC UNIVARIATE HISTOGRAM과 PROC SGPLOT VBAR, PROC TEMPLATE·SGRENDER로 그리는 파이 차트, HOLIDAY·SHOES 막대그래프 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, SAS]
image: assets/images/2020-09-27-computational-statistics-04-sas-graphs/holidays-by-month-bar.png
---

2020년 9월 27일

4차는 SAS로 **그래프**를 출력하는 방법입니다. 이 차시는 별도 강의 자료 없이 1차 SAS 실습자료의 그래프 단원을 바탕으로 정리했습니다.

## 1. 그래프의 종류

| 그래프     | 변수        | 가로축    | 비교하는 것                      |
| ---------- | ----------- | --------- | -------------------------------- |
| 히스토그램 | 연속 변수   | 계급      | 막대가 붙어 있고 **면적**을 비교 |
| 바 차트    | 불연속 변수 | 분류 항목 | 막대 폭이 같고 **높이**를 비교   |
| 파이 차트  | 범주        | -         | 부채꼴의 중심각 = 비율           |

예를 들어 장르별 영화 편수는 바 차트로, 제작연도별 영화 편수는 히스토그램으로 나타냅니다.

## 2. 히스토그램

```sas
PROC UNIVARIATE DATA=d NOPRINT;
  HISTOGRAM var / NORMAL MIDPOINTS=1 TO 19 BY 1;   /* 정규곡선, 계급 중간점 */
RUN;
```

`NORMAL`은 정규곡선을 겹쳐 그리고, `MIDPOINTS`는 계급의 중간점을 정합니다.

## 3. 바 차트: PROC SGPLOT

```sas
PROC SGPLOT DATA=SASHELP.FISH;
  VBAR SPECIES / GROUP=sub;      /* VBOX, HISTOGRAM, SCATTER도 가능 */
  TITLE "Species frequency of fish";
RUN;
```

`GROUP=`을 주면 하위 집단별로 막대를 쌓아 표시합니다. SGPLOT에서는 `VBAR` 대신 `VBOX`, `HISTOGRAM`, `SCATTER`도 쓸 수 있습니다.

## 4. 파이 차트: PROC TEMPLATE + SGRENDER

파이 차트는 그래프 틀을 `PROC TEMPLATE`로 정의한 뒤 `PROC SGRENDER`로 자료를 입혀 그립니다.

```sas
PROC TEMPLATE;
  DEFINE STATGRAPH pie;
  BEGINGRAPH; LAYOUT REGION;
    PIECHART CATEGORY=TYPE / DATALABELLOCATION=OUTSIDE
             CATEGORYDIRECTION=CLOCKWISE START=0 NAME='pie';
    DISCRETELEGEND 'pie' / TITLE="Ratio of car types";
  ENDLAYOUT; ENDGRAPH;
END;
PROC SGRENDER DATA=SASHELP.CARS TEMPLATE=pie; RUN;
```

수업 실습은 두 가지였습니다.

- FISH의 HEIGHT 히스토그램: 먼저 `PROC MEANS ... MAX MIN`으로 범위를 확인합니다.
- CARS의 MAKE별 TYPE 중첩 바 차트("Maker frequency of cars")

## 5. 실습

과제는 SASHELP.HOLIDAY에서 휴일이 가장 많은 달을 알맞은 그래프로 확인하고, SASHELP.SHOES로 제품 종류별·지역별 중첩 바 차트를 그리는 것입니다.

```sas
PROC SGPLOT DATA=HOLIDAY;
  VBAR MONTH;
  TITLE "Number of holidays in each month";

PROC SGPLOT DATA=SHOES;
  VBAR PRODUCT / GROUP=REGION;
  TITLE "Information about the shoes";
```

- 월은 불연속 범주이므로 `VBAR MONTH`로 월별 빈도 막대그래프를 그려 휴일이 가장 많은 달을 찾습니다.
- 제품별 막대에 `GROUP=REGION`을 주어 지역별 빈도를 쌓아 표시합니다.

결과 그래프는 다음과 같이 나왔습니다.

![SASHELP.HOLIDAY 월별 휴일 수 막대그래프]({{ '/assets/images/2020-09-27-computational-statistics-04-sas-graphs/holidays-by-month-bar.png' | relative_url }})

![SASHELP.SHOES 제품별·지역별 누적 막대그래프]({{ '/assets/images/2020-09-27-computational-statistics-04-sas-graphs/shoes-product-region-stacked-bar.png' | relative_url }})

- 휴일이 가장 많은 달은 **11월(5개)**이고, 그다음은 10월(4개)입니다. 1·5·7·12월이 3개, 2·9월이 2개, 6월이 1개였습니다. 3·4·8월은 막대가 없고, 대신 month가 0인 막대가 1개 있었습니다.
- SHOES 막대의 전체 높이(빈도)는 Boot·Slipper 52, Sport Shoe·Women's Dress 51, Men's Dress 50, Sandal 49, Men's Casual·Women's Casual 45로, 모두 더하면 SHOES의 395행과 같습니다.

> 제출한 코드의 `TITLE` 따옴표는 전각 따옴표(“ ”)로 되어 있었습니다. SAS 문자열은 일반 따옴표(`"`)로 감싸야 하므로 위 코드는 일반 따옴표로 고쳐 적었습니다.
