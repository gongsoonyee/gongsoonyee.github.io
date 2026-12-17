---
cover: "[데이터베이스] 데이터베이스"
layout: post
title: "[데이터베이스] 기말고사_문제 정리"
date: 2020-10-27 12:00:00 +0900
description: "데이터베이스 기말고사. SQL과 관계 대수 질의, 함수 종속의 폐포와 후보키, 무손실 분해 판별, BCNF 판정과 분해 문제를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 데이터베이스 ]
image: assets/images/2020-10-27-database-final-exam/q3-closure-derivation.jpg
math: true
---

2020년 10월 27일 · @gongsoonyee

데이터베이스 시리즈의 마지막 글로, 기말고사 문제를 정리합니다. 범위는 3·6차(SQL, 관계 대수)와 7·8차(스키마, 함수 종속, 정규화)입니다.

## 1. SQL과 관계 대수

works(employee_name, company_name, …)와 employee(employee_name, city, …) 릴레이션에 대한 질의 문제입니다.

**(a)** First Bank Corporation에서 일하는 직원의 이름 (SQL)

```sql
select employee_name
from works
where company_name = 'First Bank Corporation';
```

**(b)** 같은 도시에 사는 직원의 이름 (SQL). employee를 P, R 두 별칭으로 불러 `P.city = R.city`로 비교했습니다.

```sql
select P.employee_name
from employee P, employee R
where P.city = R.city;
```

**(c)** (a)를 관계 대수로

$$\Pi_{employee\_name}(\sigma_{company\_name=\text{"First Bank Corporation"}}(works))$$

**(d)** (b)를 관계 대수로. 도시가 같다는 조건으로 선택한 뒤 이름을 추출하는 형태로 썼습니다.

$$\Pi_{employee.name}(\sigma_{employee.city=employee.city}(employee))$$

같은 릴레이션을 두 번 쓰는 질의라서, 제대로 쓰려면 6차의 재명명 $$\rho$$로 employee를 두 이름으로 나눈 뒤 두 city를 비교해야 합니다.

**(e)** 주어진 질의가 무엇을 구하는지 설명하는 서술형 문제입니다. 제가 쓴 답은 "직원 튜플과 매니저가 존재할 때, 두 직원이 같은 도시, 같은 도로에 살고 직원 튜플과 매니저의 이름이 같은 경우, 위의 조건에 해당하는 직원의 이름을 선택"입니다. 즉 자기 매니저와 같은 도시, 같은 도로에 사는 직원의 이름을 구하는 질의입니다.

## 2. 스키마 작성

section의 릴레이션 스키마를 적는 문제이고, 제가 쓴 답은 다음 한 줄입니다. 7차에서 본 것처럼 약성 개체 section의 스키마는 강성 개체 course의 주키(course_id)를 포함합니다.

```
section(course_id, sec_id, sem, year)
```

## 3. 폐포, 후보키, BCNF

R = (A, B, C, D, E, F)와 다음 함수 종속이 주어진 문제입니다.

$$F = \{A \to BCD,\ BC \to DE,\ B \to D,\ D \to A\}$$

**(a) B+ 구하기**

1. result = B
2. B → D로 BD
3. D → A로 ABD
4. A → BCD로 ABCD
5. BC → DE로 ABCDE

$$B^+ = ABCDE$$

![Q3 답안: B+를 구하며 단계마다 얻은 속성 집합을 상자로 표시하고, AF가 수퍼키임을 보인 풀이]({{ '/assets/images/2020-10-27-database-final-exam/q3-closure-derivation.jpg' | relative_url }})

**(b) AF가 후보키임을 보이기**

A → BCD와 BC → DE에서 A+ = ABCDE이므로, (AF)+ = ABCDEF가 되어 AF는 수퍼키입니다. 속성 F는 어떤 함수 종속의 우변에도 없으니 F 없이는 R 전체를 결정할 수 없고, 속성 F의 폐포는 F 자신뿐이므로 F만으로도 안 됩니다. 따라서 AF의 진부분집합은 수퍼키가 아니고, AF는 후보키입니다.

**(c) R은 BCNF인가?**

아닙니다. 예를 들어 A → BCD는 자명하지 않은데, A+ = ABCDE에 F가 없으므로 A는 수퍼키가 아닙니다.

## 4. 무손실 분해 판별

같은 F에서 두 가지 분해가 무손실인지 묻는 문제입니다. 8차의 조건, 즉 두 스키마의 공통 속성이 어느 한쪽의 수퍼키인지를 봅니다.

**(a) r1(A, B, C), r2(A, D, E)**

$$r_1 \cap r_2 = \{A\},\qquad A \to BC$$

A가 r1의 수퍼키이므로 무손실 분해입니다.

**(b) r1(A, B, C), r2(C, D, E)**

$$r_1 \cap r_2 = \{C\}$$

C+ = C라서 C는 어느 쪽의 수퍼키도 아니므로 무손실 분해가 아닙니다. 여기에 CD → E → A, CD → A → BC이므로 CD → ABCDE는 가능하지만 C 하나만으로는 불가능하다는 설명을 덧붙였습니다.

## 5. BCNF 판정과 분해

영화 릴레이션 R(title, year, studioName, president, presAddr)과 다음 함수 종속이 주어진 문제입니다.

$$title\ year \to studioName,\quad studioName \to president,\quad president \to presAddr$$

**(a) 키 찾기**

이행법칙으로 title year → president, title year → presAddr를 얻고, 결합법칙으로 이를 title year → studioName와 묶으면 title year → studioName president presAddr가 됩니다. 따라서 title year → title year studioName president presAddr이고, title year가 모든 속성을 결정하므로 (title, year)가 키입니다.

**(b) BCNF 판정과 분해**

studioName → president는 자명하지 않고 studioName이 수퍼키가 아니므로 R은 BCNF가 아닙니다. 시험에서 저는 다음과 같이 분해했습니다.

- R1 = (title, year)
- R2 = (title, studioName, president, presAddr)

> 시험이 끝나고 다시 따져 보니 이 분해는 틀렸습니다. R1 ∩ R2 = {title}인데 title은 어느 쪽의 수퍼키도 아니므로 무손실 분해가 아니고, R2에는 studioName → president와 president → presAddr가 그대로 남습니다. 위반하는 함수 종속을 따라 나누면 R1 = (title, year, studioName), R2 = (studioName, president), R3 = (president, presAddr)가 BCNF 분해입니다.
