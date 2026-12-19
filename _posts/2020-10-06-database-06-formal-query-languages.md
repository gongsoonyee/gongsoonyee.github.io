---
cover: "[데이터베이스] 데이터베이스"
layout: post
title: "[데이터베이스] 6차 정규 관계형 질의 언어"
date: 2020-10-06 12:00:00 +0900
description: "데이터베이스 6차. 관계 대수의 기본 연산 6가지(선택·추출·합집합·차집합·카티션 곱·재명명), 교집합·자연조인·세타 조인·배정·외부 조인 같은 추가 연산, 일반화된 추출과 집계 함수, SQL과 관계 대수의 대응, 튜플 관계 해석과 도메인 관계 해석을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터베이스]
math: true
---

2020년 10월 6일

6차는 SQL 밑에 깔린 **정규 질의 언어**입니다. 2차에서 연산자만 소개했던 관계 대수를 자세히 보고, 비절차적 언어인 관계 해석 두 가지를 봅니다.

## 1. 관계 대수의 기본 연산

관계 대수는 **절차적** 언어입니다. 각 연산은 릴레이션 한두 개를 받아 새 릴레이션을 돌려줍니다. 기본 연산은 6개입니다.

| 연산        | 표기                                       | 정의와 비고                                                                            |
| ----------- | ------------------------------------------ | -------------------------------------------------------------------------------------- |
| ① 선택      | $$\sigma_p(r)$$                            | $$\{t \mid t \in r \wedge p(t)\}$$. 술어는 $$\wedge, \vee, \neg$$와 비교 연산자로 구성 |
| ② 추출      | $$\Pi_{A_1,\dots,A_k}(r)$$                 | 나열한 속성만 남기고 중복 행 제거                                                      |
| ③ 합집합    | $$r \cup s$$                               | $$\{t \mid t \in r \vee t \in s\}$$. 속성 개수가 같고 도메인이 호환되어야 함           |
| ④ 차집합    | $$r - s$$                                  | $$\{t \mid t \in r \wedge t \notin s\}$$. 호환 조건은 합집합과 같음                    |
| ⑤ 카티션 곱 | $$r \times s$$                             | $$\{tq \mid t \in r \wedge q \in s\}$$. 속성 이름이 겹치면 재명명 필요                 |
| ⑥ 재명명    | $$\rho_x(E),\ \rho_{x(A_1,\dots,A_n)}(E)$$ | 식 E의 결과에 이름 x를, 속성에 이름 $$A_1, \dots, A_n$$을 붙임                         |

예를 들어 물리학과 교수는 $$\sigma_{dept\_name=\text{"Physics"}}(instructor)$$, 교수의 ID·이름·연봉은 $$\Pi_{ID,name,salary}(instructor)$$입니다.

2009년 가을 **또는** 2010년 봄에 개설된 과목은 합집합으로 구합니다.

$$\Pi_{course\_id}(\sigma_{semester=\text{Fall} \wedge year=2009}(section)) \cup \Pi_{course\_id}(\sigma_{semester=\text{Spring} \wedge year=2010}(section))$$

$$\cup$$ 대신 $$-$$를 쓰면 2009년 가을에는 있고 2010년 봄에는 없는 과목이 됩니다. 연산은 $$\sigma_{A=C}(r \times s)$$처럼 조합해서 씁니다.

### 재명명으로 최대 연봉 구하기

관계 대수에는 max가 없으므로, 재명명으로 같은 테이블을 한 번 더 불러와 비교합니다.

1. 다른 누군가보다 연봉이 **작은** 교수의 연봉을 구합니다.

$$\Pi_{instructor.salary}(\sigma_{instructor.salary < d.salary}(instructor \times \rho_d(instructor)))$$

2. 전체 연봉에서 1의 결과를 빼면, 누구보다도 작지 않은 연봉, 즉 최대 연봉만 남습니다.

$$\Pi_{salary}(instructor) - (\text{1의 결과})$$

연봉이 Lee 5000, Kim 10000, Park 7000이면 1의 결과는 {5000, 7000}이고, 남는 값은 10000입니다.

## 2. 추가 연산

기본 연산만으로 표현할 수 있지만, 자주 쓰여서 따로 이름을 붙인 연산들입니다.

**⑦ 교집합**

$$r \cap s = \{t \mid t \in r \wedge t \in s\} = r - (r - s)$$

**⑧ 자연조인**: 두 스키마의 공통 속성 값이 모두 같은 튜플 쌍을 합칩니다. $$R = (A, B, C, D)$$, $$S = (E, B, D)$$이면 결과 스키마는 $$(A, B, C, D, E)$$입니다.

$$r \bowtie s = \Pi_{r.A,\, r.B,\, r.C,\, r.D,\, s.E}(\sigma_{r.B=s.B \wedge r.D=s.D}(r \times s))$$

컴퓨터과학과 교수의 이름과 그 교수가 가르치는 과목명은 이렇게 씁니다.

$$\Pi_{name,title}(\sigma_{dept\_name=\text{"Comp. Sci."}}(instructor \bowtie teaches \bowtie course))$$

자연조인은 결합법칙과 교환법칙이 성립합니다.

$$(instructor \bowtie teaches) \bowtie course = instructor \bowtie (teaches \bowtie course),\qquad instructor \bowtie teaches = teaches \bowtie instructor$$

**세타 조인**: $$r \bowtie_\theta s = \sigma_\theta(r \times s)$$입니다. θ가 "="이면 **동등조인**이고, 동등조인에서 중복 속성을 하나 뺀 것이 자연조인입니다.

**⑨ 배정** $$\leftarrow$$: 복잡한 질의의 중간 결과를 임시 릴레이션 변수에 담아 식을 간단하게 씁니다.

**⑩ 외부 조인**: 짝이 없는 튜플을 null로 채워 정보 손실을 막습니다. null은 "모름" 또는 "없음"이고, null과의 비교는 거의 모두 false입니다.

instructor1에 (10101, Srinivasan), (12121, Wu), (15151, Mozart)가 있고 teaches1에 (10101, CS-101), (12121, FIN-201), (76766, BIO-101)이 있다고 합시다.

| 조인             | 결과                                    |
| ---------------- | --------------------------------------- |
| 자연조인         | 10101, 12121 두 행                      |
| 왼쪽 외부 조인   | 위 두 행 + (15151, Mozart, Music, null) |
| 오른쪽 외부 조인 | 위 두 행 + (76766, null, null, BIO-101) |
| 완전 외부 조인   | 위 네 행 모두                           |

## 3. 확장된 관계 대수

**⑪ 일반화된 추출**: 추출 리스트에 산술식을 쓸 수 있습니다.

$$\Pi_{ID,\, name,\, dept\_name,\, salary/12}(instructor)$$

**⑫ 집계 함수**: avg, min, max, sum, count를 씁니다. 왼쪽 아래 첨자가 그룹 기준 속성, 오른쪽 아래 첨자가 집계 함수입니다(교재에 따라 $$\gamma$$로도 씁니다).

$${}_{G_1,\dots,G_n}\mathcal{G}_{F_1(A_1),\dots,F_n(A_n)}(E)$$

r의 C열이 7, 7, 3, 10이면 $$\mathcal{G}_{sum(c)}(r) = 27$$입니다. 학과별 평균 연봉에 이름을 붙이려면 as로 재명명합니다.

$${}_{dept\_name}\mathcal{G}_{avg(salary)\ as\ avg\_sal}(instructor)$$

### SQL과 관계 대수

SQL 질의는 관계 대수로 옮길 수 있습니다.

```sql
select A1, ..., An from r1, ..., rm where P
```

$$\Pi_{A_1,\dots,A_n}(\sigma_P(r_1 \times \cdots \times r_m))$$

```sql
select A1, A2, sum(A3) from r1, ..., rm where P group by A1, A2
```

$${}_{A_1,A_2}\mathcal{G}_{sum(A_3)}(\sigma_P(r_1 \times \cdots \times r_m))$$

## 4. 튜플 관계 해석

관계 해석은 **비절차적** 언어입니다. 어떻게 구할지는 적지 않고, 결과 튜플이 만족할 조건만 적습니다. $$t[A]$$는 튜플 t의 속성 A 값입니다.

$$\{t \mid P(t)\}$$

연봉이 80000 넘는 교수는 다음과 같습니다.

$$\{t \mid t \in instructor \wedge t[salary] > 80000\}$$

ID만 원하면 "그런 교수 s가 존재하고 t의 ID가 s의 ID와 같다"고 씁니다.

$$\{t \mid \exists s \in instructor\ (t[ID] = s[ID] \wedge s[salary] > 80000)\}$$

## 5. 도메인 관계 해석

튜플 대신 각 속성 값(도메인 변수)을 변수로 씁니다. 질의 능력은 튜플 관계 해석과 같습니다.

$$\{\langle x_1, \dots, x_n \rangle \mid P(x_1, \dots, x_n)\}$$

연봉이 80000 넘는 교수와, 그 교수의 ID만 구하는 식입니다.

$$\{\langle i, n, d, s \rangle \mid \langle i, n, d, s \rangle \in instructor \wedge s > 80000\}$$

$$\{\langle i \rangle \mid \exists n, d, s\ (\langle i, n, d, s \rangle \in instructor \wedge s > 80000)\}$$

> 강의자료에는 두 번째 식이 $$\exists i, d, s$$로 적혀 있었습니다. 출력 변수가 i이므로 존재 한정해야 하는 것은 나머지 n, d, s입니다.

Watson 건물에 있는 학과 소속 교수의 이름은 department와 엮어 이렇게 씁니다.

$$\{\langle n \rangle \mid \exists i, d, s\ (\langle i, n, d, s \rangle \in instructor \wedge \exists b, a\ (\langle d, b, a \rangle \in department \wedge b = \text{"Watson"}))\}$$
