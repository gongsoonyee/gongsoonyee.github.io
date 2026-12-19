---
cover: "[데이터베이스] 데이터베이스"
layout: post
title: "[데이터베이스] 3차 SQL 소개"
date: 2020-09-15 12:00:00 +0900
description: "데이터베이스 3차. SQL 데이터 정의(create·drop·alter table), select-from-where 기본 구조와 자연조인의 함정, 재명명·문자열·정렬, 집합 연산, 널 값과 3값 논리, 집계 함수와 group by·having, 중첩 하위 질의, 삽입·삭제·갱신을 정리하고 SQL 기초 실습 세 가지를 함께 적었습니다."
categories: [Study]
tags: [대학교, 데이터베이스]
---

2020년 9월 15일

3차는 **SQL**입니다. 분량이 가장 많은 차시로, 테이블을 만드는 DDL부터 조회(select), 집계, 하위 질의, 데이터 변경까지 SQL의 기본을 한 번에 다룹니다. 예제는 모두 2차의 대학 데이터베이스(instructor, teaches, course, section, student, takes, department)를 씁니다. 실습은 Oracle에서 진행했습니다.

## 1. SQL의 구성

- **DDL**: 스키마 구조를 정의합니다. 무결성 제약조건과 뷰 정의도 DDL에 포함됩니다.
- **DML**: 데이터베이스에 질의하고 데이터를 바꿉니다.
- 그 밖에 트랜잭션 제어, 내장 SQL, 인증(권한)이 있습니다.

## 2. 데이터 정의

DDL로는 릴레이션의 스키마, 각 속성의 도메인, 무결성 제약조건을 정하고, 그 밖에 색인, 보안·권한, 물리적 저장 구조도 정할 수 있습니다.

### 기본 타입

| 타입                       | 뜻                                             |
| -------------------------- | ---------------------------------------------- |
| `char(n)`                  | 길이 n인 고정 길이 문자열                      |
| `varchar(n)`               | 최대 길이 n인 가변 길이 문자열                 |
| `int`, `smallint`          | 정수, 작은 정수 (기계 종속)                    |
| `numeric(p,d)`             | 전체 p자리, 소수점 아래 d자리인 고정 소수점 수 |
| `real`, `double precision` | 부동 소수점, 배정도 부동 소수점                |
| `float(n)`                 | 최소 n자리 정밀도의 부동 소수점                |

`numeric(3,1)`이면 44.5는 들어가지만 444.5는 자릿수를 넘어 들어가지 않습니다.

### 테이블 생성과 무결성 제약조건

```sql
create table instructor (
    ID        char(5),
    name      varchar(20) not null,
    dept_name varchar(20),
    salary    numeric(8,2),
    primary key (ID),
    foreign key (dept_name) references department);
```

- `not null`: null을 허용하지 않습니다.
- `primary key (A1, ..., An)`: 주키로 선언하면 자동으로 not null이 됩니다.
- `foreign key (Am, ..., An) references r`: 이 속성 값이 릴레이션 r의 주키 값으로 존재해야 합니다.

`takes` 테이블처럼 여러 속성을 묶어 주키와 외래키를 선언할 수도 있습니다.

```sql
create table takes (
    ID        varchar(5),
    course_id varchar(8),
    sec_id    varchar(8),
    semester  varchar(6),
    year      numeric(4,0),
    grade     varchar(2),
    primary key (ID, course_id, sec_id, semester, year),
    foreign key (ID) references student,
    foreign key (course_id, sec_id, semester, year) references section);
```

학생은 같은 학기에 같은 과목의 여러 분반을 동시에 들을 수 없으므로, `sec_id`는 주키에서 빠져도 됩니다. 주키는 `course_id varchar(8) primary key`처럼 속성을 선언할 때 함께 적을 수도 있습니다.

### 삭제와 변경

| 명령                    | 효과                                           |
| ----------------------- | ---------------------------------------------- |
| `drop table student`    | 테이블과 내용을 모두 삭제                      |
| `delete from student`   | 내용만 삭제, 테이블은 유지                     |
| `alter table r add A D` | 속성 A(도메인 D)를 추가. 기존 튜플의 값은 null |
| `alter table r drop A`  | 속성 A를 삭제. 지원하지 않는 DBMS가 많음       |

## 3. 질의의 기본 구조

```sql
select A1, A2, ..., An
from r1, r2, ..., rm
where P
```

결과는 언제나 릴레이션입니다. 처리 순서는 **from → where → select**입니다. from 절로 카티션 곱을 만들고, where 조건으로 거른 뒤, select 절의 속성만 남깁니다.

### select 절

관계 대수의 **추출**에 해당합니다. SQL에서 이름은 대소문자를 구분하지 않습니다(`Name` ≡ `NAME` ≡ `name`).

- SQL은 결과에 중복을 허용합니다. 중복을 없애려면 `select distinct`를 씁니다. `select all`은 중복을 그대로 두고, 아무것도 안 쓰면 all과 같습니다.
- `select *`는 모든 속성입니다.
- 산술 연산도 쓸 수 있습니다: `select ID, name, salary/12 from instructor`

### from 절과 where 절

from 절은 관계 대수의 **카티션 곱**, where 절은 **선택**에 해당합니다. `from instructor, teaches`만 쓰면 가능한 모든 쌍이 나와 결과가 지나치게 많아지므로, 보통 where 조건과 함께 씁니다. 조건은 `and`, `or`, `not`으로 묶습니다.

```sql
select name, course_id
from instructor, teaches
where instructor.ID = teaches.ID;
```

### 자연조인과 그 함정

```sql
select name, course_id
from instructor natural join teaches;
```

자연조인은 이름이 같은 속성의 값이 같은 튜플끼리 합치고, 공통 속성은 하나만 남깁니다. 그래서 결과에서 `instructor.name`처럼 원래 릴레이션 이름을 붙여 부를 수 없습니다. 위 질의는 앞의 where 조인과 결과가 같습니다.

문제는 **이름만 같고 의미가 다른 속성**입니다. 교수 이름과 그 교수가 가르치는 과목명을 구하려고 이렇게 쓰면 틀립니다.

```sql
-- 잘못된 버전
select name, title
from instructor natural join teaches natural join course;
```

두 번째 자연조인에서 공통 속성이 `course_id`뿐 아니라 `dept_name`까지 됩니다. 그러면 "교수가 소속된 학과의 과목"만 남고, 교수가 다른 학과에서 가르친 과목은 빠집니다. instructor의 dept_name(교수 소속)과 course의 dept_name(과목 개설 학과)은 이름만 같을 뿐 뜻이 다릅니다.

```sql
-- 올바른 버전 1
select name, title
from instructor natural join teaches, course
where teaches.course_id = course.course_id;

-- 올바른 버전 2: 조인 속성을 직접 지정
select name, title
from (instructor natural join teaches) join course using (course_id);
```

## 4. 추가 기본 연산

**재명명**: `as`로 릴레이션이나 속성 이름을 바꿉니다. 같은 테이블을 두 번 쓸 때 특히 필요합니다.

```sql
select distinct T.name
from instructor as T, instructor as S
where T.salary > S.salary and S.dept_name = 'Comp. Sci.';
```

`as`는 생략할 수 있고, Oracle에서는 릴레이션 별칭에 `as`를 쓰지 않습니다.

**문자열 매칭**: `like`와 두 특수 문자를 씁니다. `%`는 임의의 부분 문자열, `_`는 문자 하나입니다. 패턴은 대소문자를 구분합니다.

| 패턴       | 매칭         |
| ---------- | ------------ |
| `'Intro%'` | Intro로 시작 |
| `'%Comp%'` | Comp를 포함  |
| `'___'`    | 정확히 3글자 |
| `'___%'`   | 3글자 이상   |

`%` 자체를 찾으려면 이스케이프 문자를 지정합니다: `like '100 \%' escape '\'`. 그 밖에 `||`로 문자열 합치기, 대소문자 변환, 길이, 부분 문자열 추출도 있습니다.

**정렬**: `order by name`, 내림차순은 `desc`(기본은 `asc`), 여러 속성도 가능합니다(`order by dept_name, name`).

**between**과 **튜플 비교**

```sql
where salary between 90000 and 100000          -- >= 90000 and <= 100000
where (instructor.ID, dept_name) = (teaches.ID, 'Biology')
```

## 5. 집합 연산

`union`, `intersect`, `except`는 각각 합집합, 교집합, 차집합이고 **자동으로 중복을 제거**합니다. 중복을 남기려면 `union all`처럼 `all`을 붙입니다.

```sql
(select course_id from section where semester = 'Fall' and year = 2009)
union
(select course_id from section where semester = 'Spring' and year = 2010);
```

## 6. 널 값

null은 "알 수 없음" 또는 "존재하지 않음"을 뜻합니다.

- null이 들어간 산술 연산의 결과는 null입니다: `5 + null` → null
- null 검사는 `is null`로 합니다: `where salary is null`
- null과의 비교(`5 < null`, `null = null`)는 **unknown**입니다.

그래서 SQL은 true, false, unknown의 3값 논리를 씁니다.

| 연산                                   | 결과    |
| -------------------------------------- | ------- |
| unknown or true                        | true    |
| unknown or false / unknown or unknown  | unknown |
| true and unknown / unknown and unknown | unknown |
| false and unknown                      | false   |
| not unknown                            | unknown |

where 절의 조건이 unknown이면 false처럼 처리되어 결과에서 빠집니다.

> `salary = null`은 "값을 안다"는 뜻이라 의미상 맞지 않는 표현이고, null 검사는 `is null`로 해야 합니다. 강의자료에는 Oracle이 이를 허용한다는 메모가 있었는데, Oracle에서도 `= null` 비교는 unknown이 되어 행이 선택되지 않습니다.

## 7. 집계 함수

`avg`, `min`, `max`, `sum`, `count`는 열의 값들을 모아 값 하나를 돌려줍니다.

```sql
select avg(salary) from instructor where dept_name = 'Comp. Sci.';
select count(distinct ID) from teaches where semester = 'Spring' and year = 2010;
select count(*) from course;
```

### group by와 having

```sql
select dept_name, avg(salary)
from instructor
group by dept_name
having avg(salary) > 42000;
```

- select 절에서 집계 함수 밖에 있는 속성은 **반드시 group by에도** 있어야 합니다. `select dept_name, ID, avg(salary) ... group by dept_name`은 에러입니다. 한 학과 그룹 안에 ID가 여러 개라 하나로 나타낼 수 없기 때문입니다.
- **where**는 그룹을 만들기 전에, **having**은 그룹을 만든 뒤에 적용됩니다.

### 널과 집계

- `count(*)`를 뺀 모든 집계 함수는 null 값을 무시합니다.
- 값이 모두 null이면 `count`는 0, 나머지 집계 함수는 null입니다. `sum`도 0이 아니라 null입니다.

## 8. 중첩 하위 질의

질의 안에 또 다른 select-from-where를 넣을 수 있습니다. 집합 멤버십, 집합 비교, 집합 크기 확인에 많이 씁니다.

**집합 멤버십**: `in`, `not in`

```sql
select distinct course_id
from section
where semester = 'Fall' and year = 2009 and
      course_id in (select course_id from section
                    where semester = 'Spring' and year = 2010);
```

**집합 비교**: `some`, `all`

- `F <comp> some r`: r에 조건을 만족하는 튜플이 **하나라도** 있으면 참
- `F <comp> all r`: r의 **모든** 튜플이 조건을 만족하면 참

```sql
-- 생물학과의 어떤 교수보다 연봉이 높은 교수
select name from instructor
where salary > some (select salary from instructor where dept_name = 'Biology');

-- 생물학과의 모든 교수보다 연봉이 높은 교수
select name from instructor
where salary > all (select salary from instructor where dept_name = 'Biology');
```

`(5 = some {0, 5})`는 참이고, `(5 ≠ some {0, 5})`도 0 ≠ 5이므로 참입니다. 반면 `(5 < all {6, 10})`은 참, `(5 < all {0, 5, 6})`은 거짓입니다.

**빈 릴레이션 검사**: `exists r`는 r이 비어 있지 않으면 참입니다. 하위 질의에서 바깥 질의의 이름(아래의 S)을 쓰는 것을 **연관된(correlated) 하위 질의**라고 합니다.

```sql
select course_id
from section as S
where semester = 'Fall' and year = 2009 and
      exists (select * from section as T
              where semester = 'Spring' and year = 2010
                and S.course_id = T.course_id);
```

`not exists`와 `except`를 함께 쓰면 "모든 ~를 수강한 학생" 같은 질의를 표현할 수 있습니다. X − Y = ∅이면 X ⊆ Y라는 성질을 씁니다.

```sql
select distinct S.ID, S.name
from student as S
where not exists ((select course_id from course where dept_name = 'Biology')
                  except
                  (select T.course_id from takes as T where S.ID = T.ID));
```

**중복 검사**: `unique`는 하위 질의 결과에 중복 튜플이 없으면 참입니다(결과가 없어도 참). `unique` 없이 쓰려면 `1 >= (select count(...) ...)`로 바꿀 수 있습니다. 강의자료에는 교재의 이 부분 예제에 오류가 있다는 메모가 있었습니다.

**from 절의 하위 질의**: select-from-where의 결과도 릴레이션이므로 from 절에 넣을 수 있습니다.

```sql
select dept_name, avg_salary
from (select dept_name, avg(salary) as avg_salary
      from instructor group by dept_name)
where avg_salary > 42000;
```

**with 절**: 그 질의 안에서만 쓰는 임시 릴레이션을 만듭니다.

```sql
with max_budget (value) as (select max(budget) from department)
select budget
from department, max_budget
where department.budget = max_budget.value;
```

**스칼라 하위 질의**: 결과가 값 하나일 때는 select 절에도 쓸 수 있습니다. 아래는 학과별 교수 수를 출력합니다.

```sql
select dept_name,
       (select count(*) from instructor
        where department.dept_name = instructor.dept_name) as num_instructors
from department;
```

## 9. 데이터베이스 변경

**삭제**

```sql
delete from instructor where dept_name = 'Finance';
delete from instructor where salary < (select avg(salary) from instructor);
```

두 번째 질의는 지우는 동안 평균 연봉이 계속 바뀌는 문제가 있습니다. 그래서 먼저 평균을 구해 지울 튜플을 모두 찾은 다음, 한꺼번에 지웁니다.

**삽입**

```sql
insert into course values ('CS-437', 'Database Systems', 'Comp. Sci.', 4);
insert into student select ID, name, dept_name, 0 from instructor;
```

select 결과는 삽입하기 전에 모두 계산되어야 합니다. 그렇지 않으면 `insert into table1 select * from table1`처럼 자기 자신을 넣는 질의가, 주키 제약이 없을 때 끝없이 튜플을 늘리게 됩니다.

**갱신**: 10만 달러 넘는 연봉은 3%, 나머지는 5% 올린다고 합시다.

```sql
update instructor set salary = salary * 1.03 where salary > 100000;
update instructor set salary = salary * 1.05 where salary <= 100000;
```

두 문장의 순서를 바꾸면, 10만 달러보다 조금 적어서 5% 올린 뒤 10만을 넘은 사람이 다시 3% 오릅니다. 갱신에서는 순서가 중요하고, `case`를 쓰면 순서 문제를 피할 수 있습니다.

```sql
update instructor
set salary = case
               when salary <= 100000 then salary * 1.05
               else salary * 1.03
             end;
```

스칼라 하위 질의로 갱신할 수도 있습니다. 아래는 모든 학생의 이수 학점을 다시 계산합니다. 수강 과목이 없는 학생은 `sum`이 null이 되므로, 0으로 만들려면 `case when sum(credits) is not null then sum(credits) else 0 end`로 바꿉니다.

```sql
update student S
set tot_cred = (select sum(credits)
                from takes natural join course
                where S.ID = takes.ID and
                      takes.grade <> 'F' and takes.grade is not null);
```

## 10. 실습

실습은 SQL 문과 결과를 캡처해 제출하는 방식이었습니다. 답안은 캡처 이미지로만 남아 있어 여기서는 문제와 쓰인 SQL 문법만 정리합니다.

### Phonebook 테이블 DML

Phonebook 테이블에 자기 이름으로 레코드 2개를 추가(`insert`)하고, 이름을 바꾸고(`update`), 이름 열의 표시 제목을 `student name`으로 바꾼 뒤(별칭), 두 레코드를 지우는(`delete`) 순서의 실습입니다.

### SQL Quiz 1: 기본 SELECT

사무용 기기 스키마(PRODUCT, PC, LAPTOP, PRINTER)를 DDL과 데이터 스크립트로 만든 뒤 7문제를 풀었습니다.

1. 제품 테이블 전체를 "제조업체", "모델 번호", "모델 유형" 별칭으로 출력 → `as`
2. 제품 유형을 중복 없이 → `distinct`
3. 가격 1600달러 미만 PC의 모델 번호, 속도, HD 용량 → `where`
4. Laptop 모델 번호와 가격을 가격 오름차순으로 → `order by ... asc`
5. 6배속이나 8배속 CD이면서 2000달러 미만인 PC → `in` 또는 `or`
6. 속도 110~130 Laptop을 여러 열 기준 내림차순으로 → `between`, `order by ... desc`
7. Printer에서 두 번째 글자가 a인 type → `like '_a%'`

### SQL Quiz 2: 함수와 집계

1. 제품 유형을 중복 없이, 첫 글자만 대문자로 → `INITCAP`
2. 모든 PC의 HD 용량 제곱을 오름차순으로 → `POWER`
3. PC 최대 속도 → `MAX`
4. 제조업체별 Laptop 평균 화면 크기 → `AVG`, `group by`
5. RAM 크기별 평균 가격이 2500 미만인 RAM 크기와 평균 가격 → `having`
6. 평균 속도가 130보다 큰 Laptop의 모델 번호, HD 용량, 평균 속도 → `group by`, `having`
