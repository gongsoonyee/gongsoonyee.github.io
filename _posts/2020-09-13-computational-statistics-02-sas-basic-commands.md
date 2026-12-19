---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 2차 SAS 기본 명령어"
date: 2020-09-13 12:00:00 +0900
description: "전산통계학 2차. SAS 라이브러리, INPUT으로 자료를 읽는 다섯 가지 형태, SET·MERGE·KEEP·DROP, IF-THEN-ELSE 조건문과 연산자·내장 함수, 성적 자료로 가중 총점과 등급을 매기는 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, SAS]
image: assets/images/2020-09-13-computational-statistics-02-sas-basic-commands/work-scores-output.png
---

2020년 9월 13일

2차는 SAS의 **DATA step**에서 쓰는 기본 명령어를 다룹니다. 자료를 읽고, 합치고, 필요한 변수만 남기고, 조건에 따라 새 변수를 만드는 방법입니다.

## 1. SAS 라이브러리

SAS는 여러 자료를 동시에 다루므로 테이블 이름으로 자료에 접근합니다.

- 작업 중인 테이블은 기본적으로 **Work 라이브러리**에 임시로 저장됩니다.
- 영구히 저장하려면 `LIBNAME`으로 라이브러리를 만듭니다. 공유 폴더를 설정했다면 기본 경로는 `/folders/myfolders/`입니다.

```sas
LIBNAME [라이브러리이름] "경로";
RUN;
```

## 2. INPUT 명령어

| 예시                      | 설명                                  |
| ------------------------- | ------------------------------------- |
| `INPUT a b c d;`          | 변수 이름을 지정하는 일반 형태        |
| `INPUT a1-a5;`            | 연속된 변수 이름에 저장               |
| `INPUT str $ num1 num2;`  | 문자 자료는 반드시 `$`                |
| `INPUT a 1-2 b 3-5 c 10;` | 문자열에서 원하는 **위치(열)**를 저장 |
| `INPUT a 4. b 5. c 2.;`   | 문자열에서 원하는 **길이**만큼 저장   |

앞의 세 가지는 공백을 기준으로 값을 자동으로 나눕니다. 뒤의 두 가지는 위치와 길이가 기준이라 공백도 범위에 포함되므로 주의해야 합니다.

문자 자료의 기본 길이는 8입니다. 더 긴 문자열은 `length`로 미리 길이를 할당합니다.

```sas
DATA class;
  length classname $ 12;
  INPUT classname $ number;
...
```

실습에서는 `2020001KOR45` 같은 수업 코드를 위치로 잘라 code, classname, number로 나누었습니다.

## 3. SET MERGE KEEP DROP

- **SET**: 기존 자료를 새 이름으로 복사하거나 일부 변수만 추출합니다. 여러 자료를 SET하면 **행 방향**으로 이어 붙이므로 열이 같아야 하고, 다르면 missing value가 생깁니다.
- **MERGE**: 모든 변수를 포함해 서로 관련된 내용에 따라 병합합니다.
- **KEEP / DROP**: SET과 함께 써서 특정 변수만 남기거나 뺍니다. `(KEEP= ...)`처럼 데이터셋 옵션으로도 쓸 수 있습니다.

```sas
DATA new;
  SET old1 old2;      /* 행 방향 결합 */
RUN;
DATA new;
  MERGE d1 d2;        /* 변수 병합 */
RUN;
DATA new;
  SET old;
  KEEP v1 v2;         /* 또는 DROP v3; */
RUN;
```

실습에서는 score1.txt와 score2.txt(GEN, KOR, MAT, ENG, SCI)를 SET으로 합친 뒤 pass.txt(GEN, PASS)를 MERGE했습니다. 한글은 한 글자의 길이가 3이므로, 세 글자를 저장하려면 `length`를 지정해야 합니다.

## 4. 조건문과 연산자

```sas
IF 조건1 THEN 문장1;
ELSE IF 조건2 THEN 문장2;
ELSE 문장3;
```

- 산술: `+` `-` `*` `/` `**`(거듭제곱)
- 비교: `=` `^=`/`~=` `>` `<` `>=` `<=`
- 논리: `&`(AND) `|`(OR) `^()`/`~()`(NOT)

## 5. 내장 함수

내장 함수는 `변수 = 함수(매개변수, ...)` 형태로 씁니다.

| 분류     | 함수                                                                                                                    |
| -------- | ----------------------------------------------------------------------------------------------------------------------- |
| 통계     | `MEAN` `SUM` `STD` `VAR` `CV` `RANGE` `STDERR` `MAX` `MIN`                                                              |
| 수학     | `COS/SIN/TAN` `ABS` `MOD(X,Y)` `SIGN` `SQRT` `CEIL` `FLOOR` `INT` `ROUND(X,단위)` `EXP` `GAMMA` `LOG` `LOG10`           |
| 확률분포 | `PROBBNML(P,N,M)`(이항) `POISSON(λ,M)` `PROBBETA` `PROBGAM` `PROBNORM` `PROBCHI(X,DF)` `PROBT(X,DF)` `PROBF(X,DF1,DF2)` |

실습에서는 score1로 총합과 평균을 구하고, 수학 점수로 등급(90점 이상 A, 80점 이상 B, 70점 이상 C, 나머지 D)을 붙였습니다. 마무리 실습은 다음 순서였습니다.

1. score1과 score2를 합칩니다.
2. pass.txt의 합격/불합격을 변수 추가 없이 `T`/`F`로 바꿉니다.
3. 병합한 뒤 TOTAL, AVG 변수를 추가합니다.
4. AVG가 80 이상이면 PRIZE = YES, 아니면 NO로 둡니다.

## 6. 실습

과제는 두 성적 파일을 합쳐 가중 총점과 등급을 매기는 것입니다.

1. score1과 score2를 합칩니다(변수명은 GEN, KOR, MAT, ENG, SCI로 통일).
2. 국어:수학:영어:과학 = 2:4:2:2 비율로 1,000점 만점인 TOTAL을 계산합니다.
3. TOTAL이 800 이상이면 GREAT, 600 이상이면 GOOD, 400 이상이면 OK, 그 밖에는 FAIL인 NOTE 변수를 만듭니다.
4. MAT, TOTAL, NOTE만 남깁니다.

두 파일은 `INFILE`과 `INPUT GEN$ KOR MAT ENG SCI;`로 읽었습니다.

```sas
DATA SCORES;
  SET score1 score2;
  TOTAL = 2*KOR + 4*MAT + 2*ENG + 2*SCI;
  IF TOTAL >= 800 THEN NOTE = "GREAT";
  ELSE IF TOTAL >= 600 THEN NOTE = "GOOD";
  ELSE IF TOTAL >= 400 THEN NOTE = "OK";
  ELSE NOTE = "FAIL";
  DROP GEN KOR ENG SCI;
RUN;
```

- `SET`으로 두 자료를 세로로 이어 붙입니다.
- 각 과목이 100점 만점이므로 가중치 2·4·2·2를 곱하면 1,000점 만점이 됩니다.
- `IF-ELSE IF`로 800·600·400점 기준 등급을 매깁니다.
- `DROP`으로 GEN, KOR, ENG, SCI를 지워 MAT, TOTAL, NOTE만 남깁니다.

출력된 WORK.SCORES는 두 파일을 합친 600행이고, NOTE별 인원은 다음과 같습니다.

![WORK.SCORES 출력 결과 앞부분: MAT, TOTAL, NOTE]({{ '/assets/images/2020-09-13-computational-statistics-02-sas-basic-commands/work-scores-output.png' | relative_url }})

| NOTE               | 인원 |
| ------------------ | ---- |
| GREAT (800점 이상) | 16   |
| GOOD (600점 이상)  | 163  |
| OK (400점 이상)    | 265  |
| FAIL               | 156  |
