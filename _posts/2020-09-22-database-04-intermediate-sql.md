---
cover: "[데이터베이스] 데이터베이스"
layout: post
title: "[데이터베이스] 4차 중급 SQL"
date: 2020-09-22 12:00:00 +0900
description: "데이터베이스 4차. 내부 조인과 외부 조인, 조인 조건과 조인 종류의 구분, 뷰와 실체화 뷰, 뷰 갱신의 한계, 트랜잭션의 ACID 성질, 무결성 제약조건과 참조 무결성, 날짜·시간 타입, grant·revoke와 역할을 정리하고 Oracle 계정 실습과 조인·서브쿼리 퀴즈를 함께 적었습니다."
categories: [Study]
tags: [대학교, 데이터베이스]
image: assets/images/2020-09-22-database-04-intermediate-sql/quiz3-q2-natural-join.png
---

2020년 9월 22일

4차는 **중급 SQL**입니다. 3차의 기본 질의 위에 외부 조인, 뷰, 트랜잭션, 무결성 제약조건, 권한 관리를 더합니다.

## 1. 조인 식

조인은 카티션 곱과 비슷하지만, 조건을 만족하는 튜플만 합칩니다. 보통 from 절에 씁니다.

예제는 `course`와 `prereq`(선수과목) 두 테이블입니다. prereq에는 CS-315의 정보가 없고, course에는 CS-347이 없습니다. 그래서 그냥 자연조인하면 CS-315와 CS-347이 결과에서 빠집니다.

### 외부 조인

**외부 조인**은 짝이 없어 빠지는 튜플을 null로 채워 보존합니다.

| 조인                                     | 보존하는 쪽                                     |
| ---------------------------------------- | ----------------------------------------------- |
| `course natural left outer join prereq`  | 왼쪽(course): CS-315가 prereq_id = null로 남음  |
| `course natural right outer join prereq` | 오른쪽(prereq): CS-347이 title 등 = null로 남음 |
| `course natural full outer join prereq`  | 양쪽 모두                                       |

### 조인 조건과 조인 종류

- **조인 조건**: 어떤 튜플끼리 짝지을지, 결과에 어떤 속성이 들어갈지 정합니다. `natural`, `on <조건>`, `using (A1, ...)`이 있습니다.
- **조인 종류**: 짝이 없는 튜플을 어떻게 할지 정합니다. `inner join`, `left/right/full outer join`이 있습니다. 지금까지의 일반 조인은 `inner`입니다.

```sql
course inner join prereq on course.course_id = prereq.course_id
course left outer join prereq on course.course_id = prereq.course_id
course full outer join prereq using (course_id)
```

`on`을 쓴 첫 번째 질의는 자연조인과 달리 course_id가 결과에 **두 번** 나옵니다. `natural`은 조인 종류가 아니라 조인 조건이라는 점도 기억해 둡니다. 슬라이드에서는 `natural inner join`, `natural join`, 조건 없는 `inner join`, `join`, `inner join ... using`, `inner join ... on`을 하나씩 실행해 보며 어느 것이 에러이고 결과가 어떻게 다른지 비교했습니다.

## 2. 뷰

**뷰**는 특정 사용자에게 데이터 일부를 숨기는 가상 릴레이션입니다. 직원에게는 교수의 이름과 학과만 보여 주고 연봉은 숨기는 식입니다.

```sql
create view faculty as
    select ID, name, dept_name from instructor;

select name from faculty where dept_name = 'Biology';

create view departments_total_salary(dept_name, total_salary) as
    select dept_name, sum(salary) from instructor group by dept_name;
```

- 뷰는 새 릴레이션을 만드는 게 아니라 **질의문을 저장**해 두는 것입니다. 뷰를 쓰는 질의는 실행할 때 뷰의 정의 질의로 대체됩니다.
- Oracle에서는 관리자가 `grant create view to ...`로 뷰 생성 권한을 줘야 합니다.
- 뷰로 다른 뷰를 정의할 수 있습니다. 예를 들어 2009년 가을 물리학과 수업과 분반 정보인 `physics_fall_2009`를 만들고, 그중 Watson 건물 수업만 고른 `physics_fall_2009_watson`을 다시 만듭니다. 뷰를 펼치면 정의 질의를 서브쿼리로 넣은 것과 같습니다.
- **실체화 뷰(materialized view)**는 결과를 실제 테이블로 저장합니다. 원천 릴레이션이 바뀌면 같이 갱신해야 합니다.

### 뷰 갱신

```sql
insert into faculty values ('30765', 'Green', 'Music');
```

faculty 뷰에 삽입하면 instructor에 `('30765', 'Green', 'Music', null)`이 들어갑니다. 연봉만 null이 될 뿐 문제는 없습니다.

하지만 instructor와 department를 조인한 `instructor_info` 뷰(ID, name, building)에 "Taylor 건물의 교수"를 삽입한다고 하면 곤란해집니다. Taylor 건물에 학과가 여럿이면 어느 학과에 넣을지, 하나도 없으면 무엇을 넣을지 정할 수 없습니다. 그래서 대부분의 DBMS는 **원천 릴레이션이 하나인 단순한 뷰**만 갱신을 허용합니다.

## 3. 트랜잭션

트랜잭션은 데이터베이스에서 일의 단위이고, 네 가지 성질(ACID)을 가집니다.

| 성질                | 뜻                                                                  |
| ------------------- | ------------------------------------------------------------------- |
| 원자성(Atomicity)   | 전부 수행되거나 전혀 수행되지 않음. `commit work` / `rollback work` |
| 일관성(Consistency) | 수행 후에도 데이터베이스의 일관성이 유지됨                          |
| 고립성(Isolation)   | 동시에 수행되어도 서로의 존재를 모르는 것처럼 동작                  |
| 지속성(Durability)  | 성공한 변경은 영구히 반영됨                                         |

## 4. 무결성 제약조건

데이터에 결함이 생기지 않도록 일관성을 지키는 조건입니다. "잔고는 1만 달러 이상", "시급은 4달러 이상", "고객 전화번호는 null이 아님" 같은 것들입니다.

단일 릴레이션의 제약조건은 네 가지입니다.

- `not null`
- `primary key`
- `unique (A1, ..., Am)`: 이 속성들이 후보키가 됩니다. 주키와 달리 후보키는 null을 허용합니다.
- `check (P)`: 술어 P를 만족해야 합니다.

```sql
check (semester in ('Fall', 'Winter', 'Spring', 'Summer'))
```

### 참조 무결성

한 릴레이션의 속성 값이 다른 릴레이션에 반드시 있어야 한다는 조건입니다. A가 S의 주키이고 R의 A 값이 모두 S에 나와야 한다면, A는 R의 **외래키**입니다.

```sql
dept_name varchar(20),
foreign key (dept_name) references department
    on delete cascade
    on update cascade
```

기본 동작은 위반을 일으킨 연산을 **거부**하는 것입니다. `cascade`를 쓰면 department의 학과가 지워지거나 바뀔 때 참조하는 튜플도 함께 지워지거나 바뀝니다. `cascade` 대신 `set null`, `set default`도 쓸 수 있습니다.

## 5. 날짜와 시간 타입

| 타입        | 예                                  |
| ----------- | ----------------------------------- |
| `date`      | `date '2005-7-27'`                  |
| `time`      | `time '09:00:30.75'`                |
| `timestamp` | `timestamp '2005-7-27 09:00:30.75'` |
| `interval`  | `interval '1' day`                  |

날짜·시간 값에 interval을 더하거나 빼서 계산할 수 있습니다.

## 6. 권한

권한에는 데이터 권한(읽기, 삽입, 갱신, 삭제)과 스키마 권한(색인·테이블 생성, 속성 추가·삭제, 릴레이션 삭제)이 있습니다.

```sql
grant select on instructor to U1, U2, U3;
revoke select on branch from U1, U2, U3;
```

- 받는 쪽에는 사용자 ID, `public`(모든 사용자), 역할을 쓸 수 있습니다.
- 권한을 주는 사람은 그 권한을 이미 갖고 있어야 합니다.
- 권한 종류는 `select`, `insert`, `update`, `delete`, `all privileges`입니다. Oracle의 권한 목록은 `select * from system_privilege_map;`으로 볼 수 있습니다.
- 같은 권한을 두 사람에게서 받았다면, 한쪽이 취소해도 권한이 남습니다. 취소된 권한에 기대어 다른 사람에게 준 권한도 함께 취소됩니다.

### 역할

같은 권한을 여러 사용자에게 한꺼번에 주려면 **역할(role)**로 묶습니다. 역할을 다른 역할에 부여하면 권한이 상속됩니다.

```sql
create role instructor;
grant select on takes to instructor;
grant instructor to Amit;

create role teaching_assistant;
grant teaching_assistant to instructor;   -- instructor가 TA의 권한을 상속

create role dean;
grant instructor to dean;
grant dean to Satoshi;                     -- 역할 체인
```

### 뷰에 대한 권한

뷰에 대한 권한은 원천 릴레이션에 대한 권한을 뜻하지 않습니다. 지질학과 교수만 보이는 `geo_instructor` 뷰에 select 권한을 받은 `geo_staff`는 뷰는 조회할 수 있지만, `instructor`를 직접 조회하면 에러가 납니다. 다른 사용자의 객체는 `user1.instructor`처럼 소유자 이름을 붙여 접근합니다.

## 7. 실습

### Oracle 사용자 계정과 권한

DBA 계정에서 일반 사용자 계정을 만들고 권한을 주는 실습입니다.

1. DBA 계정에서 일반 사용자 계정 생성 (`create user`)
2. 그 계정에 `connect`, `resource` 권한 부여 (`grant`)
3. 부여된 권한과 사용자 계정 목록 확인
4. 새 계정으로 접속을 전환한 뒤 현재 사용자 확인

6절의 `grant` 문을 실제로 써 보는 실습입니다. SQL\*Plus에서 실행한 명령은 다음과 같습니다(아이디와 비밀번호는 가렸습니다).

```sql
SHOW USER;                                    -- USER is "SYS"
CREATE USER <이니셜> IDENTIFIED BY ********;  -- User created.
GRANT connect, resource TO <이니셜>;          -- Grant succeeded.
SELECT GRANTED_ROLE FROM DBA_ROLE_PRIVS
WHERE GRANTEE = '<이니셜>';                   -- CONNECT, RESOURCE
SELECT USERNAME FROM DBA_USERS;               -- 18 rows selected.
CONN <이니셜>/********;                       -- Connected.
SHOW USER;                                    -- USER is "<이니셜>"
```

- `DBA_ROLE_PRIVS`에서 새 계정에 CONNECT, RESOURCE 두 역할이 부여된 것을 확인했습니다.
- `DBA_USERS`에는 새 계정과 SYS, SYSTEM, HR 등을 포함해 18개 계정이 나왔습니다.

### SQL Quiz 3: 조인·집합·서브쿼리

3차 실습의 사무용 기기 스키마(PRODUCT, PC, LAPTOP, PRINTER)로 푼 12문제입니다. 문제와 힌트를 정리하고, 몇 문제는 실행 결과를 함께 붙였습니다.

| #   | 문제                                                                                          | 힌트                     |
| --- | --------------------------------------------------------------------------------------------- | ------------------------ |
| 1   | HD 1GB 이상 Laptop의 속도와 제조업체                                                          | 카티션 곱/조인, 조건 2개 |
| 2   | 유형이 PC이고 속도 > 170인 제조업체와 모델 번호, 모델 번호 내림차순                           | natural join, order by   |
| 3   | 제조업체 'D'이고 모델 번호 < 2003인 Laptop의 모델 번호, 화면, 가격                            | natural join             |
| 4   | 속도 ≥ 140인 PC와 Laptop의 제조업체와 모델 번호                                               | natural join + union     |
| 5   | 유형 laptop, 속도 > 130인 제조업체 수와 최대 속도                                             | count, max               |
| 6   | PC 1005와 Printer 3003의 가격 합계                                                            | union, sum               |
| 7   | PC 제조업체별 평균 속도와 최저 가격                                                           | group by, avg, min       |
| 8   | RAM ≤ 16, 속도 > 120인 Laptop의 RAM, 속도, 제조업체 수                                        | group by, count          |
| 9   | 속도 160 이상 PC의 제조업체                                                                   | 다중 행 서브쿼리, in     |
| 10  | Printer와 PC를 모두 만드는 제조업체 (중복 없이)                                               | in 또는 exists, distinct |
| 11  | 화면 ≥ 11이고 어떤 PC보다 빠른 Laptop의 모델 번호와 가격                                      | any                      |
| 12  | 어떤 Laptop보다 RAM이 크고 CD가 '8x'인 PC의 모델 번호, HD, 평균 가격 (평균 가격 > 2000달러만) | any, having              |

그중 2번(natural join), 10번(IN 서브쿼리), 12번(ANY·HAVING)을 SQL\*Plus에서 실행한 결과입니다.

![2번: natural join과 order by로 속도 170 초과 PC의 제조업체와 모델 번호 조회]({{ '/assets/images/2020-09-22-database-04-intermediate-sql/quiz3-q2-natural-join.png' | relative_url }})

![10번: IN 서브쿼리로 Printer와 PC를 모두 만드는 제조업체 조회]({{ '/assets/images/2020-09-22-database-04-intermediate-sql/quiz3-q10-in-subquery.png' | relative_url }})

![12번: ANY 서브쿼리와 HAVING으로 평균 가격 2000달러 초과 PC 조회]({{ '/assets/images/2020-09-22-database-04-intermediate-sql/quiz3-q12-any-having.png' | relative_url }})
