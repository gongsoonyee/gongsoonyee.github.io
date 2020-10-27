---
layout: post
title: "[데이터베이스] 기말고사_문제 정리"
date: 2020-10-27 12:00:00 +0900
description: "데이터베이스 기말고사. SQL과 관계 대수 질의, 함수 종속의 폐포와 후보키, 무손실 분해 판별, BCNF 판정과 분해 문제를 남아 있는 답안을 바탕으로 다시 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 데이터베이스 ]
math: true
---

2020년 10월 27일 · @gongsoonyee

데이터베이스 시리즈의 마지막 글로, 기말고사 문제를 정리합니다. 문제지는 남아 있지 않고 손글씨 답안 사진만 있어서, 문제는 답안에서 거꾸로 추정했습니다. 사진이 흐린 부분은 읽히는 데까지만 적습니다. 범위는 3·6차(SQL, 관계 대수)와 7·8차(스키마, 함수 종속, 정규화)입니다.

## 1. SQL과 관계 대수

works(employee_name, company_name, …)와 employee(employee_name, city, …) 릴레이션에 대한 질의 문제입니다.

**(a)** First Bank Corporation에서 일하는 직원의 이름 (SQL)

```sql
select employee_name
from works
where company_name = 'First Bank Corporation';
```

**(b)** 같은 도시에 사는 직원을 찾는 SQL입니다. employee를 P, R 두 별칭으로 불러 `P.city = R.city`로 비교하는 데까지는 읽히고, 뒷부분은 사진에서 확인되지 않습니다.

```sql
select P.employee_name
from employee P, employee R
where P.city = R.city ...
```

**(c)** (a)를 관계 대수로

$$\Pi_{employee\_name}(\sigma_{company\_name=\text{"First Bank Corporation"}}(works))$$

**(d)** (b)를 관계 대수로 옮긴 것입니다. 도시가 같다는 조건으로 선택한 뒤 이름을 추출하는 형태인데, 정확한 첨자는 확인되지 않습니다. 같은 릴레이션을 두 번 쓰므로 6차의 재명명 $$\rho$$가 필요한 문제입니다.

**(e)** 직원과 매니저가 같은 도시에 사는 경우를 설명하는 서술형 문제로 보이고, 세부 문장은 확인되지 않습니다.

## 2. 스키마 작성

section의 릴레이션 스키마를 적는 문제로 보이고, 답안에는 다음 한 줄이 남아 있습니다. 7차에서 본 것처럼 약성 개체 section의 스키마는 강성 개체 course의 주키(course_id)를 포함합니다.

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

C+ = C라서 C는 어느 쪽의 수퍼키도 아니므로 무손실 분해가 아닙니다. 답안에는 C와 D를 함께 쓰면 R 전체를 결정할 수 있지만 C 하나만으로는 안 된다는 설명이 붙어 있습니다.

## 5. BCNF 판정과 분해

영화 릴레이션 R(title, year, studioName, president, presAddr)과 다음 함수 종속이 주어진 문제입니다.

$$title\ year \to studioName,\quad studioName \to president,\quad president \to presAddr$$

**(a) 키 찾기**

이행법칙으로 title year → president, title year → presAddr를 얻습니다. 따라서 (title, year)가 키입니다.

**(b) BCNF 판정과 분해**

studioName → president는 자명하지 않고 studioName이 수퍼키가 아니므로 R은 BCNF가 아닙니다. 답안에는 다음과 같이 분해했습니다.

- R1 = (title, year, studioName)
- R2 = (studioName, president, presAddr)

> R2에도 president → presAddr가 남아 있습니다. R2의 키는 studioName이고 president는 수퍼키가 아니므로 R2는 아직 BCNF가 아닙니다. 완전한 BCNF 분해라면 R2를 (studioName, president)와 (president, presAddr)로 한 번 더 나눠야 했습니다.
