---
cover: "[데이터베이스] 데이터베이스"
layout: post
title: "[데이터베이스] 8차 관계형 데이터베이스 설계"
date: 2020-10-20 12:00:00 +0900
description: "데이터베이스 8차. 중복과 손실 분해, 원자적 도메인과 제1정규형, 함수 종속과 F의 폐포, 암스트롱의 공리, 속성 집합의 폐포와 그 활용, 무손실 조인 분해와 종속성 보존, BCNF와 3NF의 정의와 분해, 다중값 종속과 제4정규형, 설계 과정을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터베이스]
math: true
---

2020년 10월 20일

8차는 **정규화**입니다. 7차에서 E-R 다이어그램으로 만든 스키마가 좋은 설계인지 판별하고, 좋지 않으면 어떻게 쪼갤지를 **함수 종속**으로 따집니다. 수업에서 가장 이론적인 차시입니다.

## 1. 좋은 설계와 나쁜 설계

instructor와 department를 하나로 합친 `inst_dept(ID, name, salary, dept_name, building, budget)`를 생각해 봅시다. 같은 학과 교수가 여러 명이면 그 학과의 building과 budget이 교수 수만큼 반복해서 저장됩니다. **정보 중복**입니다.

그렇다면 inst_dept를 어떻게 instructor와 department로 쪼갤 수 있을까요? "dept_name이 정해지면 building과 budget이 정해진다"는 사실, 즉 함수 종속 dept_name → building, budget을 이용하면 (dept_name, building, budget)을 별도 스키마로 떼어낼 수 있습니다.

하지만 아무렇게나 쪼개면 안 됩니다.

- employee(ID, name, street, city, salary)
- → employee1(ID, name), employee2(name, street, city, salary)

이름이 kim인 직원이 둘이면, 두 테이블을 다시 조인할 때 원래 없던 튜플이 생깁니다. 튜플은 늘었지만 "Perryridge의 Main 거리에 사는 kim의 ID가 57766인지 98776인지" 알 수 없게 되므로, 사실은 정보를 잃은 것입니다. 이런 분해를 **손실 분해(lossy decomposition)**라고 합니다.

반대로 R = (A, B, C)를 R1 = (A, B), R2 = (B, C)로 쪼갠 뒤 다시 자연조인했을 때 원래 r이 그대로 나오면 **무손실 조인 분해**입니다.

## 2. 원자적 도메인과 제1정규형

속성의 도메인이 더 이상 쪼개지지 않으면 **원자적**이라고 합니다. name 같은 복합 속성은 원자적이지 않고, CS101 같은 식별번호도 CS와 101로 쪼갤 수 있습니다.

릴레이션 스키마 R의 모든 속성의 도메인이 원자적이면 R은 **제1정규형(1NF)**입니다. 모든 릴레이션은 기본적으로 1NF를 만족해야 합니다.

원자성은 도메인을 어떻게 해석하느냐의 문제이기도 합니다.

- 학생에게 CS0012, EE1127 같은 학번(roll number)을 주고 앞 두 글자가 소속 학과를 뜻한다면, 이 도메인은 더 이상 원자적이지 않습니다. 학과를 알려면 응용 프로그램에서 학번을 쪼개야 하고, 학생이 학과를 옮기면 프로그램을 다시 짜야 하니 좋은 방법이 아닙니다.
- course_id(CS-101, BIO-301)는 응용 프로그램이 이를 쪼개거나 학과 약어로 해석하지 않는 한 원자적이라고 볼 수 있습니다.

좋은 설계를 판별하는 방법론은 **함수 종속**과 **다중값 종속**이라는 두 이론에 기대고 있습니다. R이 좋은 설계가 아니면, 각각이 좋은 설계이면서 무손실인 더 작은 스키마 {R1, ..., Rn}으로 분해합니다.

## 3. 함수 종속

R의 속성 부분집합 α, β에 대해, 릴레이션 r(R)의 어떤 두 튜플이든 α 값이 같으면 β 값도 같을 때 **함수 종속 α → β**가 성립한다고 합니다. α를 결정자, β를 종속자라고 부릅니다.

$$t_1[\alpha] = t_2[\alpha] \Rightarrow t_1[\beta] = t_2[\beta]$$

이 조건은 $$t_1[\alpha] \neq t_2[\alpha] \vee t_1[\beta] = t_2[\beta]$$와 같습니다. 예를 들어 r(A, B)에 (1, 4), (1, 5), (3, 7)이 있으면, A = 1인 두 튜플의 B가 달라 A → B는 성립하지 않습니다. B는 모든 값이 다르므로 B → A는 성립합니다.

### 키와 함수 종속

- K가 R의 수퍼키이면 K → R로 쓸 수 있습니다.
- 함수 종속은 수퍼키로는 나타낼 수 없는 제약도 표현합니다. inst_dept에서 dept_name → building은 성립하지만 dept_name → salary는 성립하지 않습니다. dept_name은 수퍼키가 아니지만, 함수 종속으로는 이 제약을 적을 수 있습니다.

### 함수 종속의 쓰임

- 릴레이션 r이 주어진 함수 종속을 모두 만족하면 r은 **적법(legal)**합니다.
- R 위의 모든 적법한 릴레이션이 F를 만족하면, F는 R에서 **지켜진다(hold)**고 합니다.
- 어떤 인스턴스는 **우연히** 함수 종속을 만족할 수 있습니다. 동명이인이 없는 instructor 인스턴스에서는 name → ID가 우연히 성립하지만, 이것을 제약으로 볼 수는 없습니다.
- 모든 인스턴스에서 성립하는 함수 종속은 **자명(trivial)**합니다. ID, name → ID나 name → name처럼, β ⊆ α이면 α → β는 자명합니다.

### F의 폐포

A → B와 B → C가 있으면 A → C를 끌어낼 수 있습니다. 함수 종속 집합 F에서 논리적으로 끌어낼 수 있는 모든 함수 종속의 집합을 **F의 폐포 F+**라고 합니다. F+는 F를 포함합니다.

"닫혀 있다"는 말은 정수가 +, −, ×에 닫혀 있고 ÷에는 닫혀 있지 않다는 것과 같은 뜻입니다.

## 4. BCNF와 3NF

### BCNF

F+의 모든 함수 종속 α → β에 대해 다음 중 하나가 성립하면 R은 **보이스-코드 정규형(BCNF)**입니다.

1. α → β가 자명하다 (β ⊆ α)
2. α가 R의 수퍼키다

inst_dept의 dept_name → building, budget은 자명하지도 않고 dept_name이 수퍼키도 아니므로, inst_dept는 BCNF가 아닙니다.

**BCNF 분해**: 자명하지 않은 α → β 때문에 BCNF가 아니면, R을 다음 두 스키마로 나눕니다.

$$(\alpha \cup \beta),\qquad (R - (\beta - \alpha))$$

inst_dept라면 α = dept_name, β = {building, budget}이므로 (dept_name, building, budget)과 (ID, name, salary, dept_name)으로 나뉩니다.

### 종속성 보존

R을 R1, R2로 분해한 뒤에도 R의 함수 종속을 각 릴레이션 안에서 검사할 수 있으면 **종속성 보존**이라고 합니다. R1의 속성만으로 이루어진 함수 종속은 R1에서, R2의 속성만으로 이루어진 함수 종속은 R2에서 검사하면 됩니다.

그런데 BCNF와 종속성 보존을 함께 만족하기는 어렵습니다. 그래서 좀 더 약한 정규형인 3NF가 필요합니다.

### 3NF

F+의 모든 α → β에 대해 다음 중 하나가 성립하면 R은 **제3정규형(3NF)**입니다.

1. α → β가 자명하다 (β ⊆ α)
2. α가 R의 수퍼키다
3. β − α의 각 속성이 R의 어떤 후보키에 포함된다 (속성마다 다른 후보키여도 됨)

세 번째 조건이 종속성 보존을 위한 조건입니다. 1·2번은 BCNF 조건과 같으니, BCNF이면 반드시 3NF입니다.

> 강의자료의 3NF 조건 1번은 β ∈ α로 적혀 있었지만, BCNF와 마찬가지로 β ⊆ α입니다.

### BCNF도 완벽하지 않다

`inst_info(ID, child_name, phone)`에서 교수는 자녀도 여럿, 전화번호도 여럿일 수 있습니다.

| ID    | child_name | phone        |
| ----- | ---------- | ------------ |
| 99999 | David      | 512-555-1234 |
| 99999 | David      | 512-555-4321 |
| 99999 | William    | 512-555-1234 |
| 99999 | William    | 512-555-4321 |

ID → child_name도, ID, child_name → phone도 성립하지 않습니다. 성립하는 함수 종속은 모두 자명한 것뿐이라 inst_info는 BCNF입니다. 그런데 전화번호 981-992-3443을 하나 추가하려면 (99999, David, 981-992-3443)과 (99999, William, 981-992-3443) 두 튜플을 넣어야 합니다. 이런 **삽입 이상**은 inst_child(ID, child_name)와 inst_phone(ID, phone)으로 쪼개야 해결되고, 이를 위해 더 높은 정규형(4NF)이 필요합니다(7절).

### 정규화의 목표

1. R이 좋은 설계인지 판별합니다.
2. 좋지 않으면 다음을 만족하는 {R1, ..., Rn}으로 분해합니다.
   - 각 Ri가 좋은 설계일 것
   - 무손실 조인 분해일 것
   - 가능하면 종속성을 보존할 것

## 5. 함수 종속 이론

### 암스트롱의 공리

F+는 다음 세 규칙을 반복 적용해서 구할 수 있습니다.

| 규칙                    | 내용                      |
| ----------------------- | ------------------------- |
| 재귀법칙 (reflexivity)  | β ⊆ α이면 α → β           |
| 증가법칙 (augmentation) | α → β이면 γα → γβ         |
| 이행법칙 (transitivity) | α → β이고 β → γ이면 α → γ |

여기서 다음 규칙들이 추가로 유도됩니다.

| 규칙                            | 내용                        |
| ------------------------------- | --------------------------- |
| 결합법칙 (union)                | α → β이고 α → γ이면 α → βγ  |
| 분해법칙 (decomposition)        | α → βγ이면 α → β이고 α → γ  |
| 가이행법칙 (pseudotransitivity) | α → β이고 γβ → δ이면 αγ → δ |

### 예제

R = (A, B, C, G, H, I), F = {A → B, A → C, CG → H, CG → I, B → H}에서 다음을 끌어낼 수 있습니다.

- **A → H**: A → B, B → H에 이행법칙
- **AG → I**: A → C의 양쪽에 G를 붙여(증가법칙) AG → CG, 여기에 CG → I로 이행법칙
- **CG → HI**: CG → I의 양쪽에 CG를 붙여 CG → CGI, CG → H의 양쪽에 I를 붙여 CGI → HI, 그리고 이행법칙

### 속성 집합의 폐포

α가 주어졌을 때 F로 결정되는 모든 속성의 집합을 **α+**라고 합니다.

```
result := α;
while (result가 바뀌는 동안) do
    for each β → γ in F do
        if β ⊆ result then result := result ∪ γ;
```

같은 R과 F에서 (AG)+를 구하면 다음과 같습니다.

1. result = AG
2. result = ABCG (A → B, A → C)
3. result = ABCGH (CG → H, CG ⊆ ABCG)
4. result = ABCGHI (CG → I)

AG가 후보키인지 보려면 두 가지를 확인합니다.

- AG가 수퍼키인가? (AG)+ = ABCGHI ⊇ R이므로 그렇습니다.
- AG의 진부분집합이 수퍼키인가? A+ = ABCH, G+ = G로 둘 다 R을 포함하지 않습니다.

따라서 AG는 후보키입니다.

속성 집합의 폐포는 세 가지로 쓰입니다.

1. **수퍼키 판별**: α+가 R의 모든 속성을 포함하는지 봅니다.
2. **함수 종속 검사**: α → β가 성립하는지 보려면 β ⊆ α+인지 봅니다. F+ 전체를 구하는 것보다 훨씬 간단합니다.
3. **F+ 계산**: R의 모든 부분집합 γ에 대해 γ+를 구하고, S ⊆ γ+인 모든 S에 대해 γ → S를 출력합니다.

### 무손실 조인 분해의 조건

$$r = \Pi_{R_1}(r) \bowtie \Pi_{R_2}(r)$$

이면 무손실 분해입니다. R을 R1, R2로 나눈 것이 무손실이려면 다음 중 적어도 하나가 F+에 있어야 합니다.

$$R_1 \cap R_2 \to R_1 \quad \text{또는} \quad R_1 \cap R_2 \to R_2$$

즉 두 스키마의 공통 속성이 어느 한쪽의 수퍼키여야 합니다. 1절의 employee 분해는 공통 속성 name이 어느 쪽의 수퍼키도 아니라서 손실 분해이고, inst_dept를 instructor와 department로 나눈 것은 dept_name이 department의 수퍼키라서 무손실입니다.

### 종속성 보존의 조건

$$F_i$$를 F+ 중 $$R_i$$의 속성만으로 이루어진 함수 종속의 집합이라고 할 때, 다음이 성립하면 종속성 보존입니다.

$$(F_1 \cup F_2 \cup \cdots \cup F_n)^+ = F^+$$

$$F_1 \cup \cdots \cup F_n$$이 F와 같을 필요는 없고, 폐포가 같으면 됩니다. 예를 들어 F에 함수 종속이 10개 있고 F1에 5개, F2에 2개만 있어도, 두 집합의 합의 폐포가 F+와 같으면 종속성 보존입니다. 보존되지 않으면 함수 종속을 검사할 때마다 조인을 해야 해서 비용이 큽니다.

### 예제: R = (A, B, C), F = {A → B, B → C}

키는 A입니다. B → C에서 B가 수퍼키가 아니므로 R은 BCNF가 아닙니다. 두 가지로 나눠 봅니다.

**R1 = (A, B), R2 = (B, C)**

- 무손실: R1 ∩ R2 = {B}이고 B → BC, 즉 B가 R2의 수퍼키
- 종속성 보존: A → B는 R1에서, B → C는 R2에서 검사 가능
- R1, R2 모두 BCNF (A와 B가 각각의 수퍼키)

**R1 = (A, B), R2 = (A, C)**

- 무손실: R1 ∩ R2 = {A}이고 A → AB, 즉 A가 R1의 수퍼키
- 종속성 보존이 안 됨: B → C를 확인하려면 R1과 R2를 자연조인해야 함

이렇게 단순한 경우는 쉽게 판별할 수 있지만, 함수 종속이 많고 복잡하면 종속성 보존을 확인하기가 매우 어려워집니다.

## 6. BCNF 분해 알고리즘

### BCNF 판별

F+를 구하는 건 매우 복잡하므로, 단순화된 검사를 씁니다.

- 자명하지 않은 α → β가 BCNF를 위반하는지 보려면 α+를 구해 R의 모든 속성을 포함하는지(α가 수퍼키인지) 확인합니다.
- R이 BCNF인지 보려면 F+ 전체가 아니라 **F의 함수 종속만** 검사하면 충분합니다. F에 위반이 없으면 F+에도 없습니다.

> **주의**: 이 단순화된 검사는 R을 분해해서 만든 릴레이션에는 맞지 않을 수 있습니다. R = (A, B, C, D, E), F = {A → B, BC → D}를 R1 = (A, B), R2 = (A, C, D, E)로 나눴다고 합시다. F에는 R2의 속성만으로 된 함수 종속이 없으니 R2가 BCNF처럼 보입니다. 하지만 F+에는 AC → D가 있고(가이행법칙), AC는 R2의 수퍼키가 아니므로 R2는 BCNF가 아닙니다.

### 분해 방법

R = (A, B, C), F = {A → B, B → C}라면

1. BCNF를 위반하는 함수 종속 B → C로 R1 = (B, C)를 떼어냅니다.
2. R1의 수퍼키(B)와 나머지 속성으로 R2 = (A, B)를 만듭니다.

이 과정을 F의 모든 함수 종속에 대해 반복합니다(간략화된 알고리즘).

### 예제: class

```
class(course_id, title, dept_name, credits, sec_id, semester, year,
      building, room_number, capacity, time_slot_id)
```

함수 종속은 다음과 같고, 후보키는 {course_id, sec_id, semester, year}입니다.

- course_id → title, dept_name, credits
- building, room_number → capacity
- course_id, sec_id, semester, year → building, room_number, time_slot_id

1. course_id → title, dept_name, credits가 성립하는데 course_id는 수퍼키가 아닙니다. 그래서 class를 나눕니다.
   - course(course_id, title, dept_name, credits)
   - class-1(course_id, sec_id, semester, year, building, room_number, capacity, time_slot_id)
2. course는 BCNF입니다. class-1에서는 building, room_number → capacity가 성립하는데 {building, room_number}가 수퍼키가 아닙니다. 그래서 class-1을 나눕니다.
   - classroom(building, room_number, capacity)
   - section(course_id, sec_id, semester, year, building, room_number, time_slot_id)
3. classroom과 section은 모두 BCNF입니다.

결과가 대학 데이터베이스의 course, classroom, section 스키마와 같습니다.

### BCNF와 종속성 보존이 충돌하는 경우

R = (J, K, L), F = {JK → L, L → K}이고 후보키는 JK와 JL입니다.

- JK → L은 자명하지 않지만 JK가 수퍼키입니다.
- L → K는 자명하지 않고 L이 수퍼키가 아닙니다. 그래서 R은 BCNF가 아닙니다.

BCNF로 분해하면 R1 = (L, K), R2 = (J, L)이 되는데, 원래의 JK → L은 어느 릴레이션에서도 검사할 수 없습니다. 이를 살리려고 R2에 K를 다시 넣으면 R2 = (J, K, L)이 되어 중복 문제가 돌아옵니다. **종속성을 보존하는 BCNF 분해가 항상 가능하지는 않습니다.**

### 3NF가 필요한 이유

BCNF로 분해하면 종속성이 보존되지 않는데, 함수 종속 위반 검사가 중요한 상황이 있습니다. 이럴 때는 약간의 중복을 허용하는 대신, 자연조인 없이 각 릴레이션에서 함수 종속을 검사할 수 있는 3NF를 씁니다. 3NF로는 항상 무손실이면서 종속성을 보존하는 분해가 가능합니다.

위 예제의 L → K는 β − α = K가 후보키 JK에 포함되므로 3번 조건을 만족합니다. 따라서 R = (J, K, L)은 BCNF가 아니지만 3NF입니다.

**3NF 예제**: dept_advisor(s_ID, i_ID, dept_name), F = {s_ID, dept_name → i_ID; i_ID → dept_name}. 후보키는 (s_ID, dept_name)과 (s_ID, i_ID)입니다.

- s_ID, dept_name → i_ID: 자명하지 않지만 좌변이 수퍼키
- i_ID → dept_name: 자명하지 않고 i_ID는 수퍼키가 아니지만, dept_name − i_ID = dept_name이 후보키 (s_ID, dept_name)에 포함됨

그래서 dept_advisor는 3NF입니다.

### BCNF와 3NF 비교, 설계 목표

|      | 무손실 분해 | 종속성 보존             |
| ---- | ----------- | ----------------------- |
| 3NF  | 항상 가능   | 항상 가능               |
| BCNF | 항상 가능   | 가능하지 않을 수도 있음 |

관계형 데이터베이스 설계의 목표는 **BCNF, 무손실 조인 분해, 종속성 보존** 세 가지입니다. 셋을 동시에 달성하기 어려우면 BCNF 대신 3NF로 설계해 종속성 보존을 지킵니다. 참고로 SQL에는 수퍼키 말고는 함수 종속을 명세하는 방법이 없습니다.

> 강의자료는 이 부분을 "종속성 보전을 포기하고 3NF 형태로 설계"라고 적었는데, 앞의 BCNF·3NF 비교와 맞추면 BCNF를 포기하고 3NF로 설계해 종속성 보존을 지킨다는 뜻으로 읽는 것이 맞습니다.

## 7. 다중값 종속과 제4정규형

4절의 inst_info는 자명하지 않은 함수 종속이 하나도 없어 BCNF지만, 좋은 설계가 아니었습니다. 이 문제를 설명하는 것이 **다중값 종속(MVD)**입니다.

R의 속성 부분집합 α, β에 대해, 적법한 릴레이션 r(R)에서 $$t_1[\alpha] = t_2[\alpha]$$인 모든 튜플 $$t_1, t_2$$에 대해 다음을 만족하는 $$t_3, t_4$$가 r에 존재하면 α →→ β(α는 β를 다중으로 결정한다)라고 합니다.

$$t_3[\alpha] = t_4[\alpha] = t_1[\alpha],\quad t_3[\beta] = t_1[\beta],\quad t_3[R - \beta] = t_2[R - \beta],\quad t_4[\beta] = t_2[\beta],\quad t_4[R - \beta] = t_1[R - \beta]$$

같은 α 값에 대해 여러 β 값이 있고, 그 β 값들이 나머지 속성과 독립적으로 모든 조합으로 나타난다는 뜻입니다. inst_info에서는 ID →→ child_name, ID →→ phone_number가 성립합니다.

**제4정규형(4NF)**은 함수 종속과 다중값 종속을 함께 고려하는 정규형입니다. inst_info는 inst_child와 inst_phone으로 분해해야 합니다.

## 8. 그 밖의 정규형과 설계 과정

- **제5정규형(PJNF, project-join normal form)**: 다중값 종속을 일반화한 조인 종속을 다룹니다. 조인 종속을 추론하는 규칙이 없어 거의 쓰이지 않습니다.
- **제2정규형**: 역사적으로만 의미가 있습니다.

좋은 스키마를 설계하는 과정은 다음과 같습니다.

1. E-R 다이어그램을 테이블로 바꾸면서 릴레이션 스키마 R을 만듭니다.
2. 함수 종속으로 R이 BCNF 또는 3NF인지 판별합니다.
3. 만족하면 좋은 설계이고, 아니면 BCNF 분해나 3NF 분해로 더 작은 스키마로 나눕니다.
4. 데이터베이스의 모든 스키마에 대해 2~3을 반복합니다.
