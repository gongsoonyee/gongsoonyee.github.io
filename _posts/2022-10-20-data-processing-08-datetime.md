---
layout: post
title: "[데이터처리] 7차_일시형 전처리"
date: 2022-10-20 15:00:00 +0900
description: "데이터처리 7차. 문자열을 일시형·날짜형으로 바꾸고 연·월·일·요일을 꺼내는 법, 일시 차이 계산과 증감, 계절·평일/휴일 변환을 R과 파이썬으로 정리하고, 카페 매출 데이터 퀴즈와 서울 지하철 승하차 데이터 중간고사 문제를 담았습니다."
categories: [ Study ]
tags: [ 대학교, 데이터 분석, R, Python ]
math: true
---

2022년 10월 20일 · @gongsoonyee

데이터 내용 전처리의 마지막 주제는 **일시형**, 즉 날짜와 시간 데이터입니다. 일시형 값 하나에서 연·월·일·시각 같은 요소는 물론, 월에서 계절, 일에서 월초/월말, 시각에서 아침·점심·저녁·밤, 날짜에서 요일이나 평일/휴일까지 다양한 정보를 꺼낼 수 있습니다. 호텔 예약 데이터로 Q1~Q6을 풀었고, 같은 주에 본 퀴즈와 중간고사도 함께 정리합니다. 강의자료의 코드 화면은 이미지라 코드는 파이썬 실습 노트북 기준입니다(R 실습 노트북 내용은 옮기지 못했습니다).

## 1. 일시형과 날짜형으로 변환

일시형에는 Timestamp, DateTime 같은 자료형이 있습니다. 데이터를 읽었을 때 이미 일시형이면 괜찮지만, 문자열이나 UNIX time 수치로 저장된 경우가 많아 먼저 일시형으로 바꿔야 합니다. 날짜 정보만 가지는 **날짜형**도 있는데, 휴일 데이터와 결합하는 것처럼 날짜 단위 처리에 유용합니다.

**Q1.** `reserve_datetime`을 일시형과 날짜형으로, `checkin_date`와 `checkin_time`을 합쳐 일시형으로, `checkin_date`를 날짜형으로 바꿉니다.

```python
pd.to_datetime(reserve_tb['reserve_datetime'], format="%Y-%m-%d %H:%M:%S")
pd.to_datetime(reserve_tb['checkin_date'] + reserve_tb['checkin_time'], format="%Y-%m-%d%H:%M:%S")
```

- **R**: `as.POSIXct(문자열, format=...)`로 POSIXct형, `as.POSIXlt`(또는 `strptime`)로 POSIXlt형, `as.Date`로 Date형을 만듭니다. lubridate 패키지의 `parse_date_time`, `parse_date_time2`(POSIXct), `fast_strptime`(POSIXlt)도 있으며, 데이터가 많을 때는 더 빠른 `parse_date_time2`와 `fast_strptime`이 좋습니다.
- **파이썬**: pandas `to_datetime`은 `datetime64[ns]`형으로 바꾸며, `format`에 문자열과 일시의 대응 관계를 지정합니다.

## 2. 연·월·일·시각·요일 꺼내기

**Q2.** `reserve_datetime`에서 연, 월, 일, 시, 분, 초를 꺼내고 '연-월-일 시:분:초' 문자열로 바꿉니다. 파이썬은 `.dt` 접근자를 씁니다.

```python
dt = pd.to_datetime(reserve_tb['reserve_datetime'], format="%Y-%m-%d %H:%M:%S")
dt.dt.year; dt.dt.month; dt.dt.day
dt.dt.dayofweek
dt.dt.hour; dt.dt.minute; dt.dt.second
dt.dt.strftime('%Y-%m-%d %H:%M:%S')
```

> 실습 노트북 주석에는 `dayofweek`가 "0=일요일"로 적혀 있지만, pandas에서는 0이 월요일, 6이 일요일입니다.

## 3. 일시의 차이

웹에서 상품을 사기까지 걸린 시간, 예약일과 숙박일 사이의 일수처럼 두 일시의 차이를 구할 일은 자주 생깁니다. 이때 아래 단위를 어떻게 다룰지가 문제입니다. 12:45:59와 12:46:00의 차이를 분 단위로 볼 때, 초를 버려 46 − 45 = 1분으로 볼지 (60 − 59)/60 ≈ 0.0167분으로 볼지는 상황에 따라 다릅니다. 다만 **연·월 단위는 아래 단위를 버리고** 계산합니다. 월과 연은 길이가 일정하지 않아 단위로 나눌 수 없기 때문입니다.

> 강의자료에는 "윤달의 영향"이라고 되어 있지만, 연도의 날짜 수를 바꾸는 것은 윤년(2월 29일)입니다. 월의 날짜 수는 원래 28~31일로 다릅니다.

**Q3.** 예약 일시와 체크인 일시의 연·월·일·시·분·초 차이를 구합니다. 연과 월은 아래 단위를 무시한 차이로, 시·분·초는 단위로 환산한 차이로 구합니다.

- **연 차이**: 연도 요소끼리 뺍니다.
- **월 차이**: 월 요소끼리 빼면 안 됩니다. 2017년 3월과 2015년 5월은 3 − 5 = −2가 아니라, 연도를 월로 바꿔 $$(2017\times12+3)-(2015\times12+5)=22$$개월입니다.
- **일·시·분·초 차이**: 파이썬은 두 일시를 뺀 뒤 `astype('timedelta64[D]')`, `[h]`, `[m]`, `[s]`로 단위를 바꿉니다. R은 `difftime(a, b, units=...)`를 쓰며, 지정한 단위 아래의 요소까지 고려한 값(소수)을 돌려줍니다.

강의자료는 파이썬의 timedelta 단위 변환이 R과 다른 결과를 낸다고 설명합니다.

> 강의자료에는 "소수점 이하를 버린 결과가 반환된다"고 하면서 2일 3시간을 일 단위로 바꾸면 3일이 된다는 예를 들고 있어 서로 맞지 않습니다. 버림이라면 2일이 됩니다. 어느 쪽이든 R `difftime`(2.125일)과는 결과가 다르다는 점이 요지입니다.

## 4. 일시의 증감

예약일로부터 30일 전까지의 예약 횟수를 세는 것처럼 날짜를 옮길 일도 많습니다.

**Q4.** 예약 일시에 1일, 1시간, 1분, 1초를 더하고, 예약 날짜에도 1일을 더합니다.

```python
import datetime
dt + datetime.timedelta(days=1)
dt + datetime.timedelta(hours=1)
dt + datetime.timedelta(minutes=1)
dt + datetime.timedelta(seconds=1)
dt.dt.date + datetime.timedelta(days=1)   # 날짜형
```

- **파이썬**: 시간 간격 자료형인 `timedelta`를 권장합니다. `days`, `hours`, `minutes`, `seconds`를 함께 지정할 수도 있습니다.
- **R**: POSIXct형이나 Date형에 수치를 직접 더할 수 있고, lubridate의 `weeks`, `days`, `hours`, `minutes`, `seconds` 함수를 쓰면 자료형과 상관없이 단위를 지정할 수 있습니다.

## 5. 계절로 변환

**Q5.** 예약 월로부터 계절을 만듭니다(3~5월 봄, 6~8월 여름, 9~11월 가을, 12~2월 겨울).

파이썬 실습에서는 월 숫자를 받아 3–5는 spring, 6–8은 summer, 9–11은 autumn, 그 외는 winter를 돌려주는 `to_season()` 함수를 만들어 적용하고, `pd.Categorical(..., categories=['spring', 'summer', 'autumn', 'winter'])`로 계절 순서가 있는 범주형으로 만들었습니다.

R에서는 POSIXct형과 Date형은 dplyr에서 쓸 수 있어 `mutate` 안에서 바로 변환하지만, POSIXlt형은 dplyr에서 쓸 수 없어 `sapply`를 씁니다.

## 6. 평일과 휴일로 변환

사람의 활동을 다루는 분석에서 평일/휴일 구분은 매우 중요합니다. 토·일요일뿐 아니라 공휴일도 가려야 하는데, 공휴일 규칙은 복잡하고 해마다 바뀌는 반면 개수는 많지 않으므로 **휴일 마스터를 직접 만드는 편이 간단**합니다.

**Q6.** `checkin_date`에 휴일 마스터(`holiday_mst.csv`: 휴일 플래그, 휴일 전날 플래그)를 붙입니다.

```python
pd.merge(reserve_tb, holiday_mst, left_on='checkin_date', right_on='target_day')
```

## 7. 퀴즈: 카페 매출 데이터

카페 주문 데이터(`Cafe_Sales.csv`: order_id, order_date, category, item, price)를 pandas로 분석하는 4문항 퀴즈였습니다. 아래는 제가 푼 내용입니다.

**Q1. 결측치 제거.** `cafe.isnull().sum()`으로 확인하니 `order_date`만 171개 결측이었고, `dropna(axis=0)` 후 62,410행이 남았습니다.

**Q2. 판매량 TOP 5.**

```python
cafe1['item'].value_counts()[0:5]
# 또는 cafe1.groupby("item")["order_id"].count().sort_values(ascending=False)[0:5]
```

카푸치노 4,636, 비엔나커피 4,629, 카페라떼 4,587, 아메리카노 4,540, 바닐라라떼 4,516건입니다.

**Q3. TOP 5 메뉴의 매출액.**

```python
top5 = cafe1['item'].value_counts()[0:5].keys().tolist()
cafe1[cafe1['item'].isin(top5)].groupby("item")["price"].sum()
```

| 메뉴 | 매출액(원) |
|---|---|
| 비엔나커피 | 23,145,000 |
| 바닐라라떼 | 22,580,000 |
| 카푸치노 | 18,544,000 |
| 카페라떼 | 18,348,000 |
| 아메리카노 | 18,160,000 |

판매량 1위는 카푸치노지만, 매출 1위는 비엔나커피였습니다.

**Q4. 계절별 coffee 판매 실적.** `pd.to_datetime`으로 바꾼 `order_date`의 월을 5절의 `to_season()`과 같은 함수로 계절로 바꿔 `pd.Categorical`(spring, summer, autumn, winter 순)로 만든 뒤, `category == 'coffee'`만 골라 `groupby(["order_date", "item"])["price"].sum()`을 구했습니다. 가을이 가장 높았고(카라멜마끼아또 9,290,000원, 비엔나커피 9,075,000원 등) 봄이 가장 낮았습니다(카페라떼 2,964,000원 등). 겨울 일부 행은 저장된 출력이 잘려 확인할 수 없었습니다.

풀면서 `cafe1`이 원본의 슬라이스라 `SettingWithCopyWarning`이 났고(결과에는 영향 없음), 계절 값을 `order_date` 열에 덮어쓰는 방식이라 그 뒤로는 원래 날짜 정보가 남지 않습니다.

> 메뉴명은 데이터에 "바니라라떼"로 표기되어 있어 여기서는 바닐라라떼로 적었습니다.

## 8. 중간고사: 서울 지하철 승하차 데이터

중간고사는 코딩 시험으로, 2021년 서울 지하철 호선별·역별 승하차 인원 데이터 6문항이었습니다. 아래는 풀이 노트북에 기록된 풀이와 결과입니다.

| 문항 | 요구사항 | 풀이 | 결과 |
|---|---|---|---|
| 1 | 월별 12개 파일 합치기, `전체승객수 = 승차 + 하차`, 행 수 | `pd.concat([...], ignore_index=True)` | 219,279행 |
| 2 | 3호선에서 하차 총승객수가 가장 많은 역 | 3호선만 `groupby('역명')` 합계 후 정렬 | 고속터미널 (13,013,525명) |
| 3 | 4호선 하루 평균 승차 총승객수 상위 3개 역 | `groupby('역명').mean()` | 수유(강북구청) 28,495.5, 혜화 26,113.3, 쌍문 24,505.2 |
| 4 | 서울역의 노선별 전체승객수 평균·표준편차·최소·최대 | `agg({'전체승객수': ["mean", "std", "min", "max"]})` | 노선별 요약표 |
| 5 | 1호선 주중 vs 휴일(토·일·공휴일) 하차 평균 비교 | 공휴일 csv와 outer merge, `dayofweek > 4`이거나 공휴일이면 휴일 | 주중 19,851.0 / 휴일 11,729.5 |
| 6 | 분기별 각 노선의 전체승객 비율 | 분기 범주를 만들고 분기 합계로 나눠 ×100 후 `groupby(['분기', '노선명'])` 합계 | 분기 합계 1Q 930,184,301 / 2Q 1,063,622,276 / 3Q 936,925,095 / 4Q 1,077,902,546 |

5번은 이번 차시의 요일 추출과 휴일 마스터 결합을, 6번은 계절 변환과 같은 방식의 분기 변환을 그대로 응용한 문제였습니다. 6번 풀이는 분기별 합계를 `to_quarter()` 함수 안에 숫자로 직접 넣어 매핑하는 방식이었습니다.
