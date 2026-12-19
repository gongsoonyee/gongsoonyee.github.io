---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 7차 R 데이터구조"
date: 2020-10-18 12:00:00 +0900
description: "전산통계학 7차. R 벡터의 생성·접근·함수·연산과 재사용 규칙, 집합 연산과 필터링, 행렬의 생성과 행렬곱·전치·solve 같은 행렬 함수, Cars93 벡터와 음주·흡연 행렬 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R]
image: assets/images/2020-10-18-computational-statistics-07-r-data-structures/cars93-price-results.png
math: true
---

2020년 10월 18일

7차는 R의 가장 기본 자료구조인 **벡터**와, 벡터에 행·열 수를 정한 **행렬**을 다룹니다. 벡터는 같은 자료형 스칼라의 1차원 배열이고, index는 1부터 시작합니다.

## 1. 벡터의 생성

- `c(...)`: Combine 함수로 벡터를 만듭니다. `names(v) <- c(...)`로 원소에 이름을 붙입니다.
- `num1:num2`: 연속된 숫자, `seq(from, to, by)`: 규칙이 있는 수열입니다.
- `rep(vector, times, each)`: `times`는 전체를 반복하고, `each`는 원소마다 반복합니다.

한 벡터에는 한 자료형만 저장됩니다. 자료형이 섞이면 상위 자료형으로 바뀝니다.

$$\text{Character} > \text{Numeric} > \text{Logical}$$

Numeric과 Logical이 섞이면 TRUE는 1, FALSE는 0이 됩니다.

`NA`는 결측값으로 자리를 차지하므로 계산에 영향을 줍니다. `NULL`은 존재하지 않는 값이라 자리를 차지하지 않습니다.

## 2. 벡터의 접근과 변경

```r
v[1]       # 1번째 원소 (index는 1부터)
v["b"]     # 이름으로 접근
v[2:3]     # 여러 index를 벡터로 지정해 추출
v <- c(0, v, 9)   # 앞/뒤에 원소 추가
v <- v[2:(length(v)-1)]  # 범위 추출로 앞/뒤 제거
```

## 3. 벡터 함수

`x <- c(1,2,3,4,5)`일 때의 결과입니다.

| 함수                | 결과                  | 의미        |
| ------------------- | --------------------- | ----------- |
| `sum(x)`            | 15                    | 합          |
| `cumsum(x)`         | 1 3 6 10 15           | 누적합      |
| `length(x)`         | 5                     | 원소 개수   |
| `max(x)` / `min(x)` | 5 / 1                 | 최대 / 최소 |
| `prod(x)`           | 120                   | 곱          |
| `range(x)`          | 1 5                   | 범위        |
| `rev(x)`            | 5 4 3 2 1             | 역순        |
| `unique(x)`         | 1 2 3 4 5             | 중복 제거   |
| `summary(x)`        | Min, Median, Mean ... | 요약 통계량 |

> 자료에는 역순 함수가 `sev`로 적혀 있지만 R의 함수 이름은 `rev`입니다.

## 4. 벡터의 연산

- 벡터와 스칼라: 모든 원소에 원소별(element-wise)로 연산합니다.
- 벡터와 벡터: 같은 index끼리 연산합니다. 길이가 배수 관계면 짧은 벡터가 반복되고(recycling), 배수가 아니면 가능한 만큼 반복된 뒤 **경고 메시지**가 나옵니다.

## 5. 집합 연산과 비교

| 함수             | 뜻                     |
| ---------------- | ---------------------- |
| `union(x,y)`     | 합집합                 |
| `intersect(x,y)` | 교집합                 |
| `setdiff(x,y)`   | 차집합                 |
| `identical(x,y)` | 두 벡터가 같은지       |
| `e %in% v`       | 원소가 벡터에 있는지   |
| `v1 == v2`       | 원소별 비교            |
| `all(...)`       | 모두 만족하면 TRUE     |
| `any(...)`       | 하나라도 만족하면 TRUE |

## 6. 벡터의 필터링

```r
x[x > 3]               # 조건 만족 원소 추출
x[x > 3] <- 0          # 조건 만족 원소 변경
subset(x, x > 3)       # NA까지 제외하고 반환
which(x > 3)           # 조건 만족 원소의 index
ifelse(x > 3, "Y", "N")  # 조건에 따라 일괄 변경
```

## 7. 행렬

행렬은 행·열 수를 정한 하나의 벡터이므로 한 자료형만 저장합니다. 각 행과 열도 벡터이고, 변수(열)–관측치(행)를 표현하기 좋습니다.

```r
m <- matrix(1:6, nrow=2, ncol=3, byrow=TRUE)  # byrow=TRUE: 행 방향 채움
rownames(m) <- c("r1","r2"); colnames(m) <- c("a","b","c")
m[1, ]     # 1행 벡터
m[, 2]     # 2열 벡터
m[1, 2]    # 원소 (이름으로도 접근 가능)
m[5]       # 벡터처럼 index 접근
m <- rbind(m, c(7,8,9))   # 행 추가
m <- cbind(m, c(0,0,0))   # 열 추가
```

벡터의 길이는 nrow × ncol입니다. 한쪽만 지정하면 나머지는 자동으로 계산됩니다. 행이나 열을 지우려면 index 범위로 추출해 다시 저장합니다.

| 함수                 | 의미                      |
| -------------------- | ------------------------- |
| `M + x`, `M1 + M2`   | 원소별 연산               |
| `M1 %*% M2`          | 행렬곱                    |
| `t(M)`               | 전치                      |
| `solve(M1, M2)`      | $$M_1X=M_2$$의 해 $$X$$   |
| `row(M)`, `col(M)`   | 원소별 행 / 열 index 행렬 |
| `nrow`, `ncol`       | 행 / 열 수                |
| `rowSums`, `colSums` | 행 / 열 합                |

## 8. 실습

1. MASS 패키지 `Cars93`의 `Price` 열을 새 벡터로 저장하고, 원소 개수·평균·총합과 15.0을 넘는 원소의 개수를 구합니다.
2. 한 반 80명의 음주·흡연 여부를 조사한 2×2 행렬 두 개를 만들어 출력합니다. "sum" 행과 열은 `rbind`/`cbind` 같은 함수로 추가합니다.

1번은 `length`, `mean`, `sum`과 조건을 만족하는 원소 개수 세기를, 2번은 행렬에 합계 행·열을 붙이는 방법을 연습하는 문제입니다. 작성한 코드와 출력은 다음과 같습니다.

```r
library(MASS)
x <- Cars93$Price
length(x)              # 93
sum(x)/length(x)       # 19.50968
sum(x)                 # 1814.4
length(which(x>15.0))  # 60
```

`Price`는 93개, 평균은 19.50968, 총합은 1814.4이고, 15.0을 넘는 원소는 60개입니다. 평균은 `mean(x)` 대신 `sum(x)/length(x)`로 구했습니다.

![Cars93 Price 벡터의 개수·평균·총합과 15.0 초과 원소 수 R 출력]({{ '/assets/images/2020-10-18-computational-statistics-07-r-data-structures/cars93-price-results.png' | relative_url }})

```r
temp <- c(25,17,15,23)
m <- matrix(temp, nrow=2, byrow=TRUE)
rownames(m) <- c("smoke","non-smoke")
colnames(m) <- c("drink","non-drink")
m2 <- rbind(m, c(40,40))
m2 <- cbind(m2, c(42,38,80))
rownames(m2) <- c("smoke","non-smoke","sum")
colnames(m2) <- c("drink","non-drink","sum")
```

|           | drink | non-drink | sum |
| --------- | ----- | --------- | --- |
| smoke     | 25    | 17        | 42  |
| non-smoke | 15    | 23        | 38  |
| sum       | 40    | 40        | 80  |

![합계 행·열을 붙인 음주·흡연 행렬 R 출력]({{ '/assets/images/2020-10-18-computational-statistics-07-r-data-structures/smoke-drink-matrix-sum.png' | relative_url }})

출력은 문제의 그림과 같지만, 합계 40·40과 42·38·80을 손으로 계산해 `rbind`/`cbind`에 넣었습니다. "함수를 이용하여 추가"하라는 조건에 맞추려면 `m2 <- rbind(m, sum=colSums(m))`, `m2 <- cbind(m2, sum=rowSums(m2))`처럼 합계도 함수로 구하는 편이 맞습니다.
