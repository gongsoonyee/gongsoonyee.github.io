---
cover: "[데이터처리] 데이터 전처리"
layout: post
title: "[데이터처리] 2차 데이터 구조 전처리 (1)"
date: 2022-09-08 15:00:00 +0900
description: "데이터처리 2차. 호텔 예약 데이터를 R data.frame과 pandas DataFrame으로 읽고, 열·행 추출과 랜덤·ID 단위 샘플링, group_by/groupby를 이용한 건수·합계·대푯값·분산·최빈값 집약을 정리하고, 같은 문제를 R과 파이썬으로 푼 실습2를 담았습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R, Python]
---

2022년 9월 8일

2차부터 본격적으로 **데이터 구조 전처리**를 다룹니다. 첫 주제는 데이터를 읽어 필요한 부분만 뽑는 **추출**과, 여러 행을 요약값으로 줄이는 **집약**입니다. 호텔 예약 데이터(`reserve.csv`, 4030행 × 9열)로 Q1~Q9를 R과 파이썬으로 함께 풀었습니다.

## 1. 데이터 읽기

R은 csv를 행/열 단위로 다루는 `data.frame`으로, 파이썬은 pandas의 `DataFrame`으로 읽습니다.

```python
import pandas as pd
reserve_tb = pd.read_csv("./data/reserve.csv", encoding="UTF-8")
```

```r
reserve_tb <- read.csv("./data/reserve.csv", fileEncoding="UTF-8", header=TRUE, stringsAsFactors=F)
dim(reserve_tb)   # 4030 9
```

## 2. 추출

추출의 목적은 불필요한 처리를 없애고 데이터 크기를 줄이는 것입니다.

### Q1. 열 추출

예약 테이블에서 `reserve_id`, `hotel_id`, `customer_id`, `reserve_datetime`만 고릅니다.

```python
reserve_tb.iloc[:, 0:4]                      # 번호로
reserve_tb[["reserve_id", "hotel_id", "customer_id", "reserve_datetime"]]
reserve_tb.loc[:, ["reserve_id", "hotel_id", "customer_id", "reserve_datetime"]]   # 이름으로
```

```r
reserve_tb[, c(1,2,3,4)]
reserve_tb %>% select(reserve_id, hotel_id, customer_id, reserve_datetime)
```

R에서는 dplyr의 `select`와 파이프 `%>%`를 씁니다. `%>%`는 앞 함수의 출력을 다음 함수의 입력으로 넘겨 주므로 코드가 읽기 쉬워집니다. 파이썬은 이름으로 고르는 `loc`, 번호로 고르는 `iloc`를 씁니다(이름과 번호 둘 다 되는 `ix`도 있습니다).

### Q2. 조건으로 행 추출

`checkin_date`가 2016-10-12 ~ 2016-10-13인 예약을 뽑습니다(결과 8행). 파이썬에서 조건을 이을 때는 `and`/`or` 대신 `&`/`|`를 씁니다.

```python
reserve_tb[(reserve_tb['checkin_date'] >= '2016-10-12') & (reserve_tb['checkin_date'] <= '2016-10-13')]
reserve_tb.query('"2016-10-12" <= checkin_date <= "2016-10-13"')
```

```r
reserve_tb %>% filter(between(as.Date(checkin_date), as.Date('2016-10-12'), as.Date('2016-10-13')))
```

### Q3. 랜덤 샘플링

|        | 비율 지정(약 50%)              | 건수 지정(100건)            |
| ------ | ------------------------------ | --------------------------- |
| R      | `sample_frac(reserve_tb, 0.5)` | `sample_n(reserve_tb, 100)` |
| 파이썬 | `reserve_tb.sample(frac=0.5)`  | `reserve_tb.sample(n=100)`  |

### Q4. ID 단위 샘플링

예약 단위로 샘플링하면 같은 고객의 예약이 일부만 뽑힙니다. 고객 단위로 50%를 뽑으려면 고객 ID를 중복 없이 모아 샘플링한 다음, 뽑힌 고객의 예약만 남깁니다.

```python
target = pd.Series(reserve_tb['customer_id'].unique()).sample(frac=0.5)
reserve_tb[reserve_tb['customer_id'].isin(target)]
```

```r
all_id <- unique(reserve_tb$customer_id)
reserve_tb %>% filter(customer_id %in% sample(all_id, size=length(all_id)*0.5))
```

## 3. 집약

**집약**은 데이터의 가치를 최대한 잃지 않으면서 압축해 데이터 단위를 바꾸는 처리입니다. 예를 들어 성적표를 과목별로 평균하면 "과목 난이도", 학생별로 평균하면 "학생의 학력"이라는 새로운 단위의 정보가 됩니다. 기본 패턴은 R `group_by` + `summarise`, 파이썬 `groupby` + `agg`입니다.

### Q5. 건수와 유니크 카운트

호텔별 예약 건수와 예약한 고객 수를 셉니다(300개 호텔).

```python
result = reserve_tb.groupby('hotel_id').agg({'reserve_id': 'count', 'customer_id': 'nunique'})
result.reset_index(inplace=True)
```

```r
reserve_tb %>% group_by(hotel_id) %>%
  summarise(rsv_cnt = n(), cus_cnt = n_distinct(customer_id))
```

파이썬은 `size()`, `nunique()`를 각각 구해 `pd.merge`로 합쳐도 됩니다. `groupby` 뒤에는 집약 키가 인덱스가 되므로 `reset_index()`로 일반 열로 돌려놓는 것이 좋습니다.

### Q6. 합계

호텔·숙박인원별 매출 합계입니다. `groupby(['hotel_id','people_num'])['total_price'].sum()` / `summarise(price_sum = sum(total_price))`.

### Q7. 대푯값

호텔별 예약 금액의 최댓값, 최솟값, 평균, 중앙값, 20백분위수를 구합니다. 파이썬 `agg`에서는 백분위수를 문자열로 지정할 수 없어 `lambda`를 씁니다.

```python
import numpy as np
reserve_tb.groupby('hotel_id').agg({'total_price': ["max", "min", "mean", "median",
                                                   lambda x: np.percentile(x, q=20)]})
```

R에서는 `quantile(total_price, 0.2)`입니다.

### Q8. 분산과 표준편차

R `var`, `sd` / 파이썬 `var`, `std`를 씁니다. 데이터가 1건뿐인 그룹은 분산이 NA가 되므로 R은 `coalesce(var(total_price), 0)`, 파이썬은 `fillna(0)`으로 0을 넣습니다.

### Q9. 최빈값

연속적인 수치는 같은 값이 거의 없어서 그대로 최빈값을 구하면 의미가 없습니다. 반올림 등으로 범주화한 뒤 구합니다. 여기서는 예약 금액을 1000원 단위로 반올림했습니다.

```python
reserve_tb['total_price'].round(-3).mode()   # 10000, 20000, 40000
```

```r
names(which.max(table(round(reserve_tb$total_price, -3))))   # "10000"
```

R은 `table`로 값별 빈도를 센 뒤 가장 큰 것의 이름을 꺼냅니다. 파이썬 `mode()`는 최빈값이 여러 개면 모두 돌려주기 때문에 결과가 세 개 나왔습니다.

## 4. 실습2: 연습문제

강의 문제 외에 파이썬 노트북 끝에 연습문제 두 개가 있었습니다.

- **체크인 연도가 2016년인 예약 추출**: `checkin_date`를 '2016-01-01' ~ '2016-12-31'로 필터링합니다.
- **호텔 기준 10% 샘플링**: Q4와 같은 방식으로 호텔 ID를 샘플링합니다.

```python
target = pd.Series(reserve_tb['hotel_id'].unique()).sample(frac=0.1)
reserve_tb[reserve_tb['hotel_id'].isin(target)]
```
