---
layout: post
title: "[데이터처리] 3차_데이터 구조 전처리 (2)"
date: 2022-09-15 15:00:00 +0900
description: "데이터처리 3차. 마스터 테이블 결합, 조건에 따라 결합 대상을 바꾸는 추천 후보 생성, lag/shift와 rolling으로 과거 데이터를 붙이는 방법, 키 없이 모든 조합을 만드는 상호결합(cross join)을 R과 파이썬으로 정리하고 실습3을 담았습니다."
categories: [ Study ]
tags: [ 대학교, 데이터 분석, R, Python ]
---

2022년 9월 15일 · @gongsoonyee

3차의 주제는 **결합**입니다. 분석에 필요한 정보는 보통 여러 테이블에 흩어져 있기 때문에, 이를 이어 붙이는 일은 전처리에서 가장 자주 하는 작업입니다. 호텔 예약 데이터의 예약(`reserve`), 호텔(`hotel`), 고객(`customer`) 테이블로 Q1~Q6을 풀었습니다. 강의자료의 코드와 그림은 이미지라 코드는 실습 노트북을 기준으로 정리했습니다.

## 1. 마스터 테이블에서 정보 얻기

가장 흔한 결합은 레코드 테이블에 **마스터 테이블**을 붙이는 것입니다. 마스터 테이블은 마스터 데이터를 모아 둔 테이블로, 예를 들어 고객 마스터에는 고객별 이름·연령·성별·주소가 들어 있습니다. 결합 종류(inner/left/right/full join)는 벤 다이어그램 그림으로 설명되었습니다.

**Q1.** 예약 테이블과 호텔 테이블을 결합해, 숙박인원이 1명이고 비즈니스호텔인 예약만 추출합니다.

```python
pd.merge(reserve_tb.query('people_num == 1'),
         hotel_tb.query('is_business'),
         on='hotel_id', how='inner')
```

```r
inner_join(reserve_tb %>% filter(people_num == 1),
           hotel_tb %>% filter(is_business == 'True'),
           by = 'hotel_id')
```

- **R**: 기본 `merge` 함수도 있지만 dplyr의 join 함수가 가독성과 속도 면에서 낫습니다. `inner_join` 외에 `left_join`, `right_join`, `full_join`이 있고, 키가 여러 개면 `by = c("key1", "key2")`로 지정합니다. 결합 조건은 등호로만 줄 수 있습니다.
- **파이썬**: pandas `merge`를 씁니다. `on`에 결합 키(여러 개면 리스트), `how`에 `'inner'`, `'left'`, `'right'`, `'outer'`를 줍니다. cross join은 지원하지 않습니다.

실습에서는 결합한 뒤 거르는 방법과 **먼저 거른 뒤 결합하는 방법**을 비교했습니다. 결합 전에 행을 줄이면 중간 데이터가 작아져서 더 효율적입니다.

## 2. 조건에 따라 결합할 마스터 테이블 변경하기

호텔 예약 사이트에서 호텔마다 다른 호텔을 추천한다고 해 봅시다. 호텔 A의 추천 후보는 A를 뺀 모든 호텔이므로 전체 조합은 (호텔 수) × (호텔 수 − 1)입니다. 호텔이 1000개만 돼도 약 100만 건입니다. 같은 지역 호텔만 후보로 삼으면 줄어들지만, 호텔이 적은 지역은 후보가 모자랍니다. 그래서 **후보가 부족하면 지역 범위를 넓히는** 조건부 결합이 필요합니다.

**Q2.** 같은 소지역(`small_area_name`)의 후보 호텔이 20개 이상이면 소지역 호텔을, 20개 미만이면 같은 대지역(`big_area_name`)의 호텔을 추천 후보로 붙입니다.

풀이는 세 단계입니다.

1. 소지역별 호텔 수(자기 자신 제외, `n() - 1`)를 세고, 20 이상이면 소지역명, 아니면 대지역명을 `join_area_id`로 정합니다.
2. 후보 쪽 테이블은 호텔을 대지역 기준으로 한 번, 소지역 기준으로 한 번 만들어 세로로 이어 붙입니다(R `bind_rows`, 파이썬 `pd.concat`).
3. `join_area_id`로 결합하고, 자기 자신(`hotel_id == rec_hotel_id`)은 뺍니다.

```r
small_area_mst <- hotel_tb %>%
  group_by(big_area_name, small_area_name) %>%
  summarise(hotel_cnt = n() - 1) %>% ungroup() %>%
  mutate(join_area_id = if_else(hotel_cnt >= 20, small_area_name, big_area_name))
```

조건에 따라 값을 고르는 함수는 R `if_else(조건, 참일 때, 거짓일 때)`, 파이썬 `np.where(조건, 참일 때, 거짓일 때)`입니다. 중간 테이블이 크므로 다 쓴 객체는 파이썬 `del` + `gc.collect()`, R `rm()`으로 메모리에서 지웠습니다.

## 3. 과거 데이터에서 정보 얻기

분석 테이블 대부분에는 시간 열이 있고, 과거 데이터는 기초 분석에도 예측 모델에도 유용합니다. 예를 들어 고객이 다음에 예약할 호텔의 가격대를 예측하려면, 각 예약 시점에서 그 고객의 지난 1년간 평균 예약 금액을 붙여 두면 설명변수로 쓸 수 있습니다. 다만 시간 데이터는 버그를 만들기 쉬우니 주의해야 합니다.

### Q3. n건 전의 데이터

모든 예약에 같은 고객의 2건 전 예약 금액을 붙입니다. 없으면 결측으로 둡니다.

```python
# result: customer_id별로 묶어 reserve_datetime 순으로 정렬한 테이블
result['before_price'] = result['total_price'].groupby('customer_id').shift(periods=2)
```

```r
# customer_id로 group_by 한 뒤
mutate(before_price = lag(total_price, n=2, order_by=reserve_datetime, default=NA))
```

- R `lag(열, n)`은 n건 전 값을, 반대 함수 `lead`는 n건 뒤 값을 줍니다. `order_by`로 정렬 기준을, `default`로 값이 없을 때의 값을 정합니다.
- 파이썬에는 lag가 없지만 행을 아래로 n칸 미는 `shift(periods=n)`로 같은 효과를 냅니다. 값이 없으면 NaN입니다. `sort_values`의 `axis=0`은 열 값으로 행을 정렬합니다.

### Q4. 과거 n건의 합계

자신을 포함한 같은 고객의 최근 3건 예약 금액 합계를 구하고, 3건 미만이면 결측으로 둡니다.

- R: `RcppRoll::roll_sum(total_price, n=3, align='right', fill=NA)`
- 파이썬: `rolling(window=3, min_periods=3).sum()`

R의 `align`은 창의 위치를 정합니다.

| align | 대상 |
|---|---|
| `right` | 대상 레코드를 포함한 **앞부분** |
| `left` | 대상 레코드를 포함한 **뒷부분** |
| `center` | 대상 레코드를 가운데로 앞뒤 |

`roll_sum`은 건수가 n에 못 미치면 NA이고, `fill`로 다른 값을 채울 수 있습니다. 파이썬 `rolling`은 `min_periods` 이상일 때만 계산합니다.

> 강의자료에는 패키지 이름이 "RccpRoll"로 되어 있지만 `RcppRoll`이 맞습니다.

### Q5. 과거 n건의 평균

이번에는 **자신을 빼고** 1~3건 전 예약 금액의 평균을 구합니다. 과거 예약이 3건 미만이면 있는 만큼으로 평균을 내고, 하나도 없으면 결측입니다.

- 파이썬: `rolling`은 자기 행을 기준으로만 창을 잡으므로, `rolling(window=3, min_periods=1).mean()`을 구한 뒤 `shift(1)`로 한 칸 밀어 자신을 제외합니다.
- R: `lag`로 1·2·3건 전 값을 각각 구해(없으면 `default=0`) 더하고, 분모는 `row_number()`로 정합니다. 몇 번째 예약인지가 3보다 크면 3, 아니면 `row_number() - 1`입니다.

실습 노트북에서는 날짜를 문자열 그대로 정렬하면 안 되는 이유도 짚었습니다. 문자열 정렬은 `"1"`, `"10"`, `"2"` 순서가 되므로 `as.POSIXct(x, format='%Y-%m-%d %H:%M:%S')`로 일시형으로 바꾼 뒤 정렬합니다.

## 4. 상호결합

결합 키 없이 양쪽 테이블의 **모든 조합**을 만드는 것이 상호결합(cross join)입니다. 집계나 학습 데이터 생성에 씁니다.

예를 들어 고객별 월 사용 금액을 집계하면, 어떤 달에 예약이 없던 고객은 그 달의 행 자체가 생기지 않습니다. 금액이 0이 아니라 아예 빠져 버리는 것입니다. 이를 막으려면 고객 ID × 대상 월을 먼저 상호결합해 틀을 만들고, 거기에 예약을 붙입니다.

**Q6.** 고객별로 2017년 1~3월의 월별 합계 사용 금액을 구하고, 사용이 없는 달은 0으로 합니다(체크인 날짜 기준).

```python
customer_tb['join_key'] = 0
month_mst['join_key'] = 0
customer_mst = pd.merge(customer_tb[['customer_id', 'join_key']], month_mst, on='join_key')
```

```r
month_mst <- data.frame(year_month =
  format(seq(as.Date('2017-01-01'), as.Date('2017-03-01'), by='months'), format='%Y%m'))
customer_mst <- merge(customer_tb %>% select(customer_id), month_mst)   # 키 없는 merge = cross join
# 이후 예약을 left join → group_by(customer_id, year_month) → summarise(price_sum = sum(total_price))
#      → replace_na(list(price_sum = 0))
```

- **R**: dplyr join은 상호결합을 지원하지 않으므로 기본 `merge`에 키를 **지정하지 않고** 호출합니다. 연월 마스터는 `seq(..., by='month')`와 `format`으로 만듭니다.
- **파이썬**: 상호결합 함수가 없으므로 양쪽에 같은 값(0)을 가진 열을 추가하고 그 열로 내부 결합합니다. 연월 마스터는 `relativedelta`로 월을 더하고 `strftime`으로 문자열을 만듭니다.

## 5. 실습3: 숙제와 정리

실습은 위 Q1~Q6을 그대로 R과 파이썬으로 구현했고, R 노트북에서는 몇 가지를 더 다뤘습니다.

- `lag`/`lead`, `cumsum`, `roll_sum`의 `align` 차이를 작은 벡터로 직접 비교
- **NA와 NaN의 차이**: NA는 결측값(logical), NaN은 수학적으로 정의되지 않는 값(numeric)
- **숙제(R)**: 자신을 제외한 과거 5건의 평균 금액을 구하되, 과거 예약이 2건 이하이면 값을 두지 않는(NaN) 문제

같은 실습 시간에 나온 지도 그리기 R 스크립트는 다음 글(4차 ggmap)에서 정리합니다.
