---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 8차 R 데이터처리"
date: 2020-10-25 12:00:00 +0900
description: "전산통계학 8차. R 리스트의 생성과 [ ]·[[ ]]·$의 차이, 데이터프레임의 접근·함수·merge, apply 계열과 split·subset·sort·order·table 같은 데이터 처리 함수, tapply로 약물별 평균을 구한 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R]
image: assets/images/2020-10-25-computational-statistics-08-r-data-processing/results-table.png
---

2020년 10월 25일

8차는 서로 다른 자료형을 담는 **리스트**와 스프레드시트 형태의 **데이터프레임**, 그리고 이들을 처리하는 함수를 다룹니다.

## 1. 리스트

리스트는 key마다 서로 다른 자료형을 저장하는 key-value 자료구조입니다.

```r
l <- list(1, "a", TRUE)
names(l) <- c("n", "s", "b")          # 이름 = key
l <- list(key1 = value1, key2 = value2)
l[1]       # 부분 리스트 반환
l[[1]]     # 저장된 값 반환
l$key1     # [[ ]]와 동일
unlist(l)  # 모든 value를 하나의 벡터로 (자료형 우선순위 적용)
```

핵심은 `[ ]`는 **부분 리스트**를, `[[ ]]`와 `$`는 **저장된 값**을 돌려준다는 차이입니다.

- 변경: `l$key <- 새값`처럼 값에 직접 접근하는 것이 편합니다. 부분 리스트로 대입하면 값 하나만 저장됩니다.
- 추가: 새 key나 index에 대입합니다.
- 제거: 기존 key나 index에 `NULL`을 대입합니다.
- 병합: `c(list1, list2)`

실습에서는 day/month/year를 key로 가진 `calendar`와 `calendar2`를 만들고, `calendar2$year`에서 1900을 뺀 `year1900` 벡터를 만들었습니다.

## 2. 데이터프레임

행은 자료 값, 열은 변수(속성)입니다. 각 열은 같은 길이, 같은 자료형의 벡터입니다.

```r
df <- data.frame(name = c("a","b"), score = c(90, 80))
df$score      # 열 벡터
df[1]         # 부분 데이터프레임
df[1, 2]      # 행, 열 index
df[, "score"]
```

| 함수                                      | 설명                                      |
| ----------------------------------------- | ----------------------------------------- |
| `dim`, `nrow`, `ncol`                     | 차원, 행 / 열 수                          |
| `head(x, n)`, `tail(x, n)`                | 앞 / 뒤 n행 (기본 6)                      |
| `colnames`, `rownames`                    | 열 / 행 이름                              |
| `class`, `is.data.frame`, `as.data.frame` | 타입 확인 변환                            |
| `str(x)`                                  | 구조, 자료형, 자료 수 등 구성 확인        |
| `summary(x)`                              | 변수별 요약 통계량 (문자 / Factor는 빈도) |

- 행·열 추가는 `rbind`/`cbind`, 제거는 부분 추출 후 다시 저장합니다.
- `merge(df1, df2)`는 공통 열의 같은 값끼리 병합합니다. 공통 열이 없으면 **카테시안 곱**이 됩니다.

## 3. 데이터 처리 함수

| 함수                      | 설명                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `apply(data, margin, f)`  | margin=1이면 각 행, margin=2이면 각 열에 f 적용                                       |
| `lapply(data, f)`         | 각 열 / 원소에 f 적용, **리스트** 반환                                                |
| `sapply(data, f)`         | lapply와 같지만 결과를 효율적인 자료형(보통 벡터)으로 반환. 결과 길이가 다르면 리스트 |
| `tapply(data, factor, f)` | factor 그룹별로 f 적용                                                                |

f에는 함수 이름을 넣거나 `function(...) { }`로 직접 정의해 넣습니다.

- `split(data, factor)`: 범주별로 나눠 리스트로 돌려줍니다.
- `subset(data, condition)`: 조건을 만족하는 자료만 돌려줍니다.
- `sort(data, decreasing=)`: 정렬된 **값**을, `order(data, decreasing=)`: 정렬 순서의 **index**를 돌려줍니다.
- `table(data)`: 범주별 개수(도수분포표)를 셉니다.

## 4. 실습

약물 3종(M1~M3)을 피험자 5명(S1~S5)에게 실험한 결과표(MEDICINE, SUBJECT, EFFECT, PROBLEM)를 데이터프레임으로 저장하고 다음을 구합니다.

1. 약물별 평균 효과 발생률
2. 약물별 평균 문제 발생률
3. 평균 문제 발생률이 높은 약물부터 순서대로 출력

15행 표를 `data.frame(MEDICIN=..., SUBJECT=..., EFFECT=..., PROBLEM=...)`으로 직접 입력한 뒤, `tapply`로 약물별 평균을 구하고 `sort`로 내림차순 정렬했습니다.

![데이터프레임으로 입력한 Results_Table 출력]({{ '/assets/images/2020-10-25-computational-statistics-08-r-data-processing/results-table.png' | relative_url }})

```r
tapply(Results_Table$EFFECT,  Results_Table$MEDICIN, mean)
tapply(Results_Table$PROBLEM, Results_Table$MEDICIN, mean)
sort(tapply(Results_Table$PROBLEM, Results_Table$MEDICIN, mean), decreasing = TRUE)
```

출력 결과는 다음과 같습니다.

| 약물 | 평균 효과 발생률 | 평균 문제 발생률 |
| ---- | ---------------- | ---------------- |
| M1   | 0.566            | 0.396            |
| M2   | 0.274            | 0.286            |
| M3   | 0.390            | 0.454            |

`sort(..., decreasing = TRUE)`의 출력은 M3 0.454, M1 0.396, M2 0.286으로, 평균 문제 발생률이 높은 순서는 M3 > M1 > M2입니다.

![약물별 평균 문제 발생률 내림차순 정렬 R 출력]({{ '/assets/images/2020-10-25-computational-statistics-08-r-data-processing/sort-problem-mean.png' | relative_url }})
