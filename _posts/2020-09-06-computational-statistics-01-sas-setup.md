---
cover: "[전산통계학] SAS R"
layout: post
title: "[전산통계학] 1차 SAS 설치 및 실행"
date: 2020-09-06 12:00:00 +0900
description: "전산통계학 1차. 통계 프로그래밍 언어가 필요한 이유, SAS University Edition과 SAS Studio 설치·실행, 자료의 구조와 DATA·INPUT·CARDS·INFILE로 자료를 만드는 방법을 정리했습니다."
categories: [Study]
tags: [대학교, 데이터 분석, SAS]
---

2020년 9월 6일

| 차시 | 주제                                  | 실습                      |
| ---- | ------------------------------------- | ------------------------- |
| 1차  | SAS 설치 및 실행                      | SAS 실습자료              |
| 2차  | SAS 기본 명령어                       | DATA step 총점 등급       |
| 3차  | SAS 프로시저 기술통계량               | FISH CLASS 기술통계량     |
| 4차  | SAS 그래프                            | HOLIDAY SHOES 막대그래프  |
| 5차  | SAS 상관 회귀분석                     | BASEBALL 상관 회귀분석    |
| 6차  | R 설치 및 실행                        |                           |
| 7차  | R 데이터구조                          | Cars93 벡터 음주흡연 행렬 |
| 8차  | R 데이터처리                          | 데이터프레임 tapply       |
| 9차  | R 프로그래밍 구조                     | 카드게임 시뮬레이션       |
| 10차 | R 프로그래밍 (수학 함수와 시뮬레이션) | 주사위게임 시뮬레이션     |
| 11차 | R 그래프                              | cats 그래프               |
| 12차 | R 확률분포 1                          | 포아송 이항분포           |
| 13차 | R 확률분포 2                          | 정규분포 데이터 분석      |
| 14차 | R 통계분석                            | 상관분석 t검정            |
| 이론 | 기술통계 추정 검정                    |                           |
| 기말 | 기말 실습시험                         |                           |

1차 실습자료는 SAS 실습 전체(설치·실행, 기본 명령어, 프로시저와 기술통계량, 그래프, 통계분석)를 한 권에 묶은 문서입니다. 이 글에서는 그중 **설치·실행과 자료 만들기**를 정리하고, 나머지는 2~5차 글에서 차례로 다룹니다.

## 1. 왜 통계 프로그래밍 언어인가

SPSS 같은 패키지는 정해진 결과만 보여 줍니다. SAS와 R 같은 통계 프로그래밍 언어는 사용자가 **원하는 결과를 직접 얻기 위해** 만들어졌습니다.

SAS는 SAS 연구소의 통계분석 패키지입니다. C나 Java를 몰라도 쓸 수 있고, 대용량 자료 처리 성능이 높습니다.

## 2. 설치

1. SAS University Edition(`unvbasicvapp*.ova`)을 내려받습니다.
2. VirtualBox를 설치합니다.
3. VirtualBox의 File > Import Application으로 `.ova` 파일을 가져옵니다.
4. `SASUniversityEdition/myfolders` 폴더를 만들고, VirtualBox 설정에서 공유 폴더로 지정합니다. 자동 마운트를 켜고 읽기 전용은 해제합니다.

공유 폴더를 설정하면 SAS 안에서의 기본 경로는 `/folders/myfolders/`가 됩니다.

## 3. 실행

가상 머신을 실행한 뒤 브라우저에서 `http://localhost:10080`에 접속하면 **SAS Studio**가 열립니다. 코드는 F3으로 실행합니다.

## 4. 자료의 구조와 기본 규칙

- 자료는 **행 = 관측치**, **열 = 속성(변수)**입니다.
- SAS 프로그램 파일의 확장자는 `.sas`이고, 모든 명령문은 `;`로 끝납니다.
- 문자 변수는 변수 이름 뒤에 `$`를 붙입니다.
- 한 줄에 관측치가 여러 개 있으면 `INPUT` 끝에 `@@`를 붙입니다.

## 5. 자료 만들기

자료는 직접 입력하거나(`CARDS`) 외부 파일에서 읽어(`INFILE`) 만듭니다.

```sas
DATA fruit;                       /* 직접 입력 */
  INPUT fruit $ number price;
  CARDS;
APPLE 30 1700
BANANA 40 2500
;
RUN;

DATA scores;                      /* 외부 파일 */
  INFILE "/folders/myfolders/a.txt" DELIMITER="|" FIRSTOBS=2;
  INPUT CLASS NAME $ KOR ENG MAT SCI;
RUN;
```

| `INFILE` 옵션 | 뜻                 | 기본값 |
| ------------- | ------------------ | ------ |
| `DELIMITER=`  | 값을 나누는 구분자 | 공백   |
| `FIRSTOBS=`   | 읽기 시작할 줄     | 1      |
