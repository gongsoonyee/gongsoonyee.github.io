---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 12차 R 확률분포 1"
date: 2020-11-22 12:00:00 +0900
description: "전산통계학 12차. 확률분포의 분류, 경우의 수와 난수 함수, R의 d·p·q·r 함수 체계, 이항·기하·포아송 분포 계산과 dgeom이 실패 횟수를 받는다는 점, 포아송·이항 확률을 비교한 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R]
image: assets/images/2020-11-22-computational-statistics-12-r-discrete-distributions/dpois-dbinom-console.png
math: true
---

2020년 11월 22일

12차는 R로 **이산 확률분포**를 계산합니다. 확률분포는 확률변수 $$X$$가 특정 값을 가질 확률 $$P(X=x)$$를 나타내는 함수입니다.

## 1. 확률분포의 분류

- **이산**: 값의 수를 셀 수 있습니다. 이항(Binomial), 기하(Geometric), 포아송(Poisson)
- **연속**: 셀 수 없는 연속 변수입니다. 지수(Exponential), 카이제곱(Chi-squared), 정규(Normal), t-분포 (13차)

## 2. 경우의 수와 난수

```r
choose(5, 3)            # 10 = 5C3
combn(vector, size)     # 가능한 모든 조합 생성
runif(size, min, max)   # 균일 난수
set.seed(num)           # 매번 동일한 난수
sample(vector, size, replace=T/F)
```

## 3. d / p / q / r 함수 체계

R의 분포 함수는 접두어와 분포 이름의 조합입니다.

| 접두어            | 의미                             | 값                                              |
| ----------------- | -------------------------------- | ----------------------------------------------- |
| `d` (Density)     | 확률(밀도)                       | $$P[X=x]$$                                      |
| `p` (Probability) | 누적확률                         | $$P[X\le q]$$ (`lower.tail=FALSE`면 $$P[X>q]$$) |
| `q` (Quantile)    | 누적확률 $$p$$에 해당하는 분위값 | $$P[X\le\,?]=p$$                                |
| `r` (Random)      | 분포를 따르는 난수 n개           |                                                 |

## 4. 이항분포

성공 확률이 $$p$$인 베르누이 시행(성공/실패)을 $$n$$번 반복할 때 성공 횟수의 분포입니다.

$$P(x)=\binom{n}{x}p^x(1-p)^{n-x}$$

직접 구현하면 `choose(n, x) * p^x * (1-p)^(n-x)`이고, 함수는 `dbinom(x, size, prob)`, `pbinom(q, size, prob, lower.tail)`, `qbinom(p, size, prob)`, `rbinom(n, size, prob)`입니다.

```r
# 동전 20번, p = 0.5
dbinom(x=11, size=20, prob=0.5)                  # 정확히 11번 앞면
pbinom(q=7, size=20, prob=0.5, lower.tail=TRUE)  # 최대 7번
rbinom(n=10, size=20, prob=0.5)                  # 난수 10개 (0~size 범위의 성공 횟수)
```

## 5. 기하분포

성공 확률이 $$p$$인 베르누이 시행을 처음 성공할 때까지 반복한 횟수의 분포입니다.

$$P(x)=p(1-p)^{x-1}$$

정의가 두 가지입니다. 시행 횟수 $$X$$(1, 2, 3, …)로 보거나, 첫 성공 전 실패 횟수 $$X-1$$(0, 1, 2, …)로 봅니다. **R은 후자를 씁니다.** 그래서 4번째 시도에 첫 성공할 확률은 `x=3`을 넣어 구합니다.

```r
# 3점슛 성공률 0.55
dgeom(x=3, prob=0.55)                  # 4번째 시도에 첫 성공
pgeom(q=2, prob=0.55, lower.tail=TRUE) # 최대 3번 안에 성공
qgeom(p=0.99, prob=0.55)               # 누적 99%가 되는 시도 횟수 (pgeom과 역관계)
```

## 6. 포아송분포

단위 시간이나 구간 안에서 사건 발생의 기댓값이 $$\lambda$$일 때, 사건이 $$N$$번 일어날 확률의 분포입니다. 한 달간 도로의 신호위반 건수, 1년간 비행기 사고 수, 8시간 근무 중 걸려 오는 전화 수가 예입니다.

$$\lambda=\frac{\text{전체 사건 발생 횟수}}{\text{정해진 구간}}$$

함수는 `dpois(x, lambda)`, `ppois(q, lambda, lower.tail)`, `qpois`, `rpois(n, lambda)`입니다.

```r
dpois(x=3, lambda=2)                     # 4쪽당 오타 8개 → 1쪽 λ=2, 오타 3개
ppois(q=2, lambda=3, lower.tail=TRUE)    # 하루 평균 3명, 2명 이하 가입
ppois(q=44, lambda=30, lower.tail=FALSE) # 평균 30점, 45점 이상
```

마지막 예처럼 "이상"은 $$P[X\ge45]=1-P[X\le44]=P[X>44]$$로 바꿔 `lower.tail=FALSE`로 구합니다.

수업 실습 문제는 다음과 같았습니다.

1. 5번 슛에 평균 2골을 넣는 선수가 10번의 기회에서 3골 이상 넣어 팀이 이길 확률
2. 100개 중 결함이 15개 이하일 확률이 0.2보다 작아지는 결함률 $$P$$를 반복문으로 찾기
3. 28일 동안 평균 6번 지진이 나는 지역을 7일 방문할 때 지진이 정확히 3번 일어날 확률

## 7. 실습

1. 하루 1,000개를 생산하고 평균 결함률이 3%인 공장(포아송 가정)에서, 하루 결함이 100개 나올 확률이 매우 낮음을 확률 계산으로 보입니다.
2. 가위바위보에서 손 모양별 승률이 가위 32%, 바위 76%, 보 66%일 때, 30판 중 **정확히 16번** 이길 확률이 가장 높은 손 모양을 찾습니다.

1번은 $$\lambda=1000\times0.03=30$$이므로 $$P(X=100)$$을 구합니다.

$$P(X=100)=\frac{e^{-30}30^{100}}{100!}$$

```r
a <- dpois(x=100, lambda=30)
```

2번은 $$P(X=16)=\binom{30}{16}p^{16}(1-p)^{14}$$를 세 확률에 대해 계산하고, `max`로 가장 큰 경우를 이름과 함께 출력합니다.

```r
s <- dbinom(16, 30, 0.32)
r <- dbinom(16, 30, 0.76)
p <- dbinom(16, 30, 0.66)
srp <- c(s, r, p)
if(max(srp)==s){ sprintf("scissor, %f", s)
} else if(max(srp)==r){ sprintf("rock, %f", r)
} else { sprintf("paper, %f", p) }
```

실행 결과는 다음과 같습니다.

![dpois와 dbinom 계산 결과 RStudio 콘솔 출력]({{ '/assets/images/2020-11-22-computational-statistics-12-r-discrete-distributions/dpois-dbinom-console.png' | relative_url }})

- 1번: `a`는 **5.167582e-24**로, 하루 결함 100개는 사실상 일어나지 않습니다.
- 2번: 가위 0.007946146, 바위 0.003789719, 보 0.05200438이 나와 `"paper, 0.052004"`가 출력되었습니다.

승률이 가장 높은 바위가 아니라 보가 나온 것은 "정확히 16번"의 확률을 묻기 때문입니다. 이항분포는 평균 $$30p$$ 근처에서 확률이 가장 크므로, $$16/30\approx0.53$$에 가장 가까운 $$p=0.66$$(평균 19.8번)이 가장 큰 값을 가집니다. 바위($$p=0.76$$)는 평균이 22.8번이라 16번은 오히려 적은 쪽에 속합니다.
