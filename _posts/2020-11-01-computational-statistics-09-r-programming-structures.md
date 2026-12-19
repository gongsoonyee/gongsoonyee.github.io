---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 9차 R 프로그래밍 구조"
date: 2020-11-01 12:00:00 +0900
description: "전산통계학 9차. R 함수 정의와 가변 길이 파라미터, 조건문과 반복문, 전역변수 수정과 교체함수, 사용자 정의 이항 연산자와 부울 연산, 입출력·문자열 함수, 카드 뒤집기 게임 시뮬레이션 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R]
image: assets/images/2020-11-01-computational-statistics-09-r-programming-structures/cardgame-code-and-output.png
---

2020년 11월 1일

9차는 R로 **프로그램을 짜는 구조**를 다룹니다. 함수, 조건문과 반복문, 연산자, 입출력과 문자열 처리입니다.

## 1. R 프로그래밍의 특징

R은 통계 언어의 확장성을 위해 개발되었고, 통계 패키지가 많아 방법론 구현이나 빅데이터 시스템 개발이 간편합니다. 객체지향과 함수형 특징을 모두 가지며, 명시적인 반복문 대신 처리 함수(apply 계열 등)로 반복하는 스타일을 권장합니다.

함수형 프로그래밍은 수행이 빠르고, 코드가 단순해 디버깅이 쉽고, 병렬화하기 좋습니다.

## 2. 함수

```r
f <- function(a, b = 2) {      # b: 기본 파라미터
  return(a + b)                # return 없이 마지막 값만 적어도 반환
}
f(1); f(a = 1, b = 5)

g <- function(...) {           # 가변 길이 파라미터 → 리스트로 받음
  args <- unlist(list(...))    # 벡터가 들어오면 unlist로 벡터화
  sum(args)
}
```

- 일부 파라미터만 넣을 때는 어떤 파라미터인지 이름으로 구분해야 합니다.
- 함수 안에 선언한 함수는 밖에서 보이지 않습니다(메모리 절약).
- 함수도 객체이므로 이름만 입력하면 코드가 출력됩니다.
- 여러 값을 돌려주려면 리스트 같은 자료구조를 씁니다.

조건문은 `if / else if / else`입니다.

## 3. 반복문

```r
for (e in v) { ... }     # 벡터를 하나씩 대입, 다른 자료구조는 벡터화
while (cond) { ... }
repeat { ...; if (cond) break }   # 무한 반복
```

`break`는 반복을 빠져나가고(`return`으로도 가능), `next`는 다음 반복으로 넘어갑니다.

## 4. 기타 함수 기능

- 함수 안에서 전역변수를 `<<-`로 수정하면 바깥에 반영됩니다.
- **교체함수**: `names(x) <- ...`처럼 함수 호출 결과에 대입하는 함수로, `value` 파라미터를 가집니다.
- `edit(function)`: 콘솔에서 에디터를 열어 함수를 수정하고, 결과를 변수에 저장합니다.

## 5. 산술 부울 연산

| 연산                                                  | 설명               |
| ----------------------------------------------------- | ------------------ |
| `+ - * /`, `x^y`                                      | 사칙연산, 거듭제곱 |
| `x %% y`                                              | 나머지             |
| `x %/% y`                                             | 정수 나눗셈        |
| `log(x, base)`, `log2`, `log10`, `exp`, `sin/cos/tan` | 수학 함수          |

자신만의 이항 연산자도 만들 수 있습니다.

```r
"%+%" <- function(a, b) return(a^2 + b^2)
```

- `&`, `|`는 벡터의 원소별로, `&&`, `||`는 첫 번째 원소만(스칼라) 계산합니다. `!x`는 NOT입니다.
- TRUE = 1, FALSE = 0이므로 산술 연산이 가능합니다.

## 6. 입출력과 문자열

- `readline("comment")`: 키보드로 한 줄을 입력받아 character로 저장합니다.
- `print(...)`: 출력합니다. `source`로 실행할 때 필요합니다.

| 함수                                | 설명              |
| ----------------------------------- | ----------------- |
| `nchar(x)`                          | 길이              |
| `paste(..., sep=" ", collapse=" ")` | 이어 붙이기       |
| `substr(x, start, end)`             | 부분 문자열       |
| `strsplit(x, split="")`             | 분할, 리스트 반환 |

## 7. 예시 데이터셋 class_data 만들기

배운 함수로 가상의 성적 자료를 만듭니다.

- `NUM`: `"STUXXX"` 형식으로, 가장 큰 번호의 자릿수에 맞춰 0을 채웁니다(문자열 처리).
- `KOR, MAT, ENG, SCI, SOC`: `sample(data, size, replace=T/F)`로 무작위 점수를 줍니다. 20%는 80~100점, 60%는 30~79점, 20%는 0~29점입니다.
- `AVG, TOT`: 다섯 과목의 평균과 총합(데이터 처리 함수 이용)
- `P/F`: MAT이 60 이상이면 PASS, 아니면 FAIL

## 8. 실습

카드 뒤집기 게임을 구현합니다.

1. 1~50이 적힌 카드를 섞고, Alice부터 번갈아 한 장씩 뽑습니다.
2. Alice는 짝수면 +2, 홀수면 −1점, Bob은 짝수면 +0, 홀수면 +1점을 받습니다.
3. 50장을 모두 뽑으면 게임이 끝납니다.
4. 게임을 10번 반복해 Alice의 평균 점수를 출력합니다.

```r
cardgame <- function(n){
  Alice <- rep(0, n); Bob <- rep(0, n)
  for(i in 1:n){
    carddeck <- 1:50
    for(j in 1:25){
      cardA <- sample(carddeck, 1, replace=F)
      if(cardA %% 2 == 1) Alice[i] <- Alice[i] - 1 else Alice[i] <- Alice[i] + 2
      carddeck <- carddeck[-(which(cardA == carddeck))]
      cardB <- sample(carddeck, 1, replace=F)
      if(cardB %% 2 == 1) Bob[i] <- Bob[i] + 1
      carddeck <- carddeck[-(which(cardB == carddeck))]
    }
  }
  return(mean(Alice))
}
print(cardgame(10))
```

- 한 게임은 두 사람이 25번씩 번갈아 뽑는 것(총 50장)으로 구현했습니다.
- 뽑은 카드는 `which()`로 위치를 찾아 덱에서 지워 비복원 추출을 흉내 냈습니다.
- n번 반복한 Alice 점수의 평균을 돌려줍니다.

![RStudio에서 작성한 cardgame 함수와 실행 결과]({{ '/assets/images/2020-11-01-computational-statistics-09-r-programming-structures/cardgame-code-and-output.png' | relative_url }})

`cardgame(10)`을 실행해 보니 Alice의 평균 점수는 **10.1**이었습니다. Alice가 뽑는 25장 중 짝수는 평균 12.5장이므로 이론적인 기댓값은 $$3 \times 12.5 - 25 = 12.5$$점이고, 10번만 반복한 값이라 무작위 변동이 큽니다.
