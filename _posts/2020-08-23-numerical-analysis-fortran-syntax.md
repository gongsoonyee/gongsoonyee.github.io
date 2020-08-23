---
layout: post
title: "[팁·노트] 포트란(Fortran 90) 문법 해설"
date: 2020-08-23 12:00:00 +0900
description: "수치해석 과제에 쓰는 Fortran 90의 기본 문법을 정리했습니다. 프로그램 구조, 자료형과 KIND, 암시적 타입과 IMPLICIT NONE, 입출력, 논리·관계 연산, IF문, 서브루틴을 다룹니다."
categories: [ Development, Study ]
tags: [ 대학교, 개발 기초, Fortran ]
image: assets/images/2020-08-23-numerical-analysis-fortran-syntax/fortran-logo.png
---

2020년 8월 23일 · @gongsoonyee

수치해석 과제를 Fortran으로 하게 되어, 자주 쓰는 Fortran 90 문법을 정리했습니다. 특히 **암시적 타입 규칙**(이름이 i~n으로 시작하면 정수)과 `IMPLICIT NONE`은 꼭 알아 두어야 실수를 줄일 수 있습니다.

## 1. 기본 규칙

- 주석은 `!`로 시작하고, **대소문자를 구분하지 않습니다**.
- 사용하는 문자: 알파벳, 숫자, `_`, `+ - * /`, 거듭제곱 `**`, 대입 `=`, 각종 기호, 빈칸
- C와 달리 문장 끝에 `;` 같은 기호를 붙이지 않습니다. 한 줄이 길면 `&`로 다음 줄에 이어 씁니다.

```fortran
a = b &
    + c        ! a = b + c 와 같음
```

- 문장은 실행문(연산·대입)과 비실행문(변수 선언 등)으로 나뉘고, 문장 앞에 레이블 번호를 붙일 수 있습니다.

## 2. 프로그램 구조

1. **선언 영역**: `PROGRAM program_name`, 변수 선언
2. **실행 영역**: 계산과 명령
3. **종료 영역**: `STOP`(실행 정지), `END PROGRAM`(컴파일할 문장의 끝)

서브루틴과 모듈도 같은 구조를 따릅니다.

```fortran
PROGRAM hello
  IMPLICIT NONE
  INTEGER :: n
  n = 3
  WRITE (*,*) 'n =', n
  STOP
END PROGRAM hello
```

## 3. 자료형

### 정수와 실수

- `INTEGER (KIND = n) :: vars` 형태로 선언합니다. `SELECTED_INT_KIND(range)`로 필요한 kind를 확인할 수 있습니다(4 = 4바이트, 8 = 8바이트).
- `REAL (KIND = n)`도 마찬가지이며, `SELECTED_REAL_KIND(p, r)`는 요청한 정밀도를 지원하지 못하면 -1, 범위를 지원하지 못하면 -2, 둘 다 안 되면 -3을 돌려줍니다.

### 암시적 타입과 IMPLICIT NONE

타입을 선언하지 않은 변수는 **이름이 i, j, k, l, m, n으로 시작하면 정수, 나머지는 실수**로 취급됩니다.

```fortran
icon = 3.15    ! icon은 i로 시작하므로 정수 → 3이 저장됨
```

의도하지 않은 타입 변환을 막으려면 프로그램 맨 앞에 `IMPLICIT NONE`을 써서 선언하지 않은 변수를 에러로 처리하게 합니다.

### 그 밖의 자료형

- `COMPLEX`: 복소수
- `LOGICAL :: T = .TRUE., F = .FALSE.`
- `CHARACTER(len=n)`: 길이를 주면 문자열, 주지 않으면 문자 하나

### 변환 함수

| 함수 | 동작 |
|---|---|
| `INT(x)` | 소수점 이하 버림 |
| `NINT(x)` | 반올림 |
| `REAL(i)` | 정수 → 실수 |

## 4. 입출력

```fortran
WRITE (unit, format) list
READ  (unit, format) list
```

`*`를 쓰면 표준 장치와 list-directed(자유) 형식을 뜻합니다. 목록의 항목은 쉼표로 구분합니다. 예: `WRITE (*,*) a, b`

## 5. 연산

- 사칙연산은 C와 같고, 거듭제곱은 `**`입니다.
- 논리 연산: `.AND.`, `.OR.`, `.NOT.`, `.EQV.`(같으면 참), `.NEQV.`(다르면 참, XOR)
- 관계 연산: 기호와 문자 표기 둘 다 쓸 수 있습니다.

| 의미 | 기호 | 문자 |
|---|---|---|
| 같다 | `==` | `.EQ.` |
| 다르다 | `/=` | `.NE.` |
| 크다 | `>` | `.GT.` |
| 작다 | `<` | `.LT.` |
| 크거나 같다 | `>=` | `.GE.` |
| 작거나 같다 | `<=` | `.LE.` |

## 6. IF문

```fortran
IF (expr1) THEN
   ...
ELSE IF (expr2) THEN
   ...
ELSE
   ...
END IF

IF (expr) statement                  ! 한 문장이면 THEN, END IF 생략

name: IF (...) THEN ... END IF name  ! 이름 레이블
```

## 7. 서브루틴

function은 결과를 하나만 돌려줍니다. 여러 값을 돌려주거나 인자 값을 바꾸려면 subroutine을 씁니다. Fortran은 인자를 참조로 넘기므로 아래 `iswap`은 호출한 쪽의 변수 값을 실제로 바꿉니다.

```fortran
subroutine iswap(a, b)
  integer a, b, tmp
  tmp = a
  a = b
  b = tmp
  return
end

! 호출: CALL iswap(x, y)
```

**키워드**: Fortran 90, IMPLICIT NONE, KIND, SELECTED_REAL_KIND, INT/NINT/REAL, WRITE/READ, .EQV./.NEQV., IF THEN ELSE, subroutine
