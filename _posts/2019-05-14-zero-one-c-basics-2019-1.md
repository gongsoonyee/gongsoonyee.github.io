---
layout: post
title: "0&1 2019-1학기 C언어 기초 스터디"
date: 2019-05-14 20:00:00 +0900
description: "한양대학교 ERICA 컴퓨터 전공 학회 0&1의 2019년 1학기 C언어 기초반 백준 그룹 문제집을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C ]
image: assets/images/2019-05-14-zero-one-c-basics-2019-1/zerone-logo.png
---

2019년 5월 14일 · @gongsoonyee

한양대학교 ERICA 컴퓨터 전공 학회 **0&1**에서 열린 2019년 1학기 C언어 기초 스터디에 참여했습니다.

## 백준 그룹

스터디 문제는 백준 온라인 저지 그룹에 모여 있습니다.

- **그룹:** [2019 0&1 C언어 기초](https://acmicpc.net/group/4804)
- **설명:** 0&1 2019년도 C언어 기초반

## 스터디 자료: 문자열

### 아스키 코드

아스키 코드는 영문 대소문자 52개, 숫자 10개, 특수 문자 32개, 널 문자 1개로 이루어져 있습니다. `char`로 입력받은 문자는 내부적으로 아스키 코드 값을 가지고 있어서, `%d`로 출력하면 그 값이 나옵니다.

```c
char A;
scanf("%c", &A);
printf("%d", A); // 입력한 문자의 아스키 코드 값 출력
```

### 대소문자 변환

소문자 `a`의 아스키 코드 값이 대문자 `A`보다 크다는 점을 이용합니다.

- 대문자 → 소문자: `문자 + ('a' - 'A')`
- 소문자 → 대문자: `문자 - ('a' - 'A')`

### 문자와 문자열

```c
char c = 'a';            // 문자
char s[10] = "abcdefg";  // 문자열
```

문자열은 **널 문자로 끝나는 문자들의 연결**입니다. 널 문자는 아스키 코드 0번이고, 숫자 0과 구분하려고 `'\0'`으로 씁니다.

그래서 아래처럼 배열 크기만큼 문자를 꽉 채우면 널 문자가 들어갈 자리가 없어서, `%s`로 출력할 때 문자열의 끝을 찾지 못합니다.

```c
char abc[10] = "abcde12345"; // 10글자 + '\0' = 11칸이 필요
printf("%s", abc);
```

### 문자열 길이: strlen()

`<string.h>`의 `strlen()`은 널 문자를 빼고 길이를 셉니다.

```c
#include <string.h>

char abc[10] = "abcde";
int a = strlen(abc);
printf("문자열의 길이는 %d입니다.", a); // 문자열의 길이는 5입니다.
```

이 내용은 아래 5. 문자열 문제집의 11654 아스키 코드, 2744 대소문자 바꾸기, 2743 단어 길이 재기 같은 문제에 바로 쓰입니다.

## 문제집

주제별 문제집 7개, 총 42문제가 있습니다.

| 문제집 | 문제 수 |
|---|---|
| 1. 입출력과 연산자 | 7 |
| 2. 조건문과 반복문 | 6 |
| 3. 반복문 조건문 심화 | 7 |
| 4. 배열 | 6 |
| 5. 문자열 | 7 |
| 6. 이중배열 | 4 |
| 7. 함수 | 5 |

### 1. 입출력과 연산자

| 번호 | 문제 |
|---|---|
| 2557 | [Hello World](https://www.acmicpc.net/problem/2557) |
| 10718 | [We love kriii](https://www.acmicpc.net/problem/10718) |
| 10171 | [고양이](https://www.acmicpc.net/problem/10171) |
| 1000 | [A+B](https://www.acmicpc.net/problem/1000) |
| 1001 | [A-B](https://www.acmicpc.net/problem/1001) |
| 10869 | [사칙연산](https://www.acmicpc.net/problem/10869) |
| 1008 | [A/B](https://www.acmicpc.net/problem/1008) |

### 2. 조건문과 반복문

| 번호 | 문제 |
|---|---|
| 9498 | [시험 성적](https://www.acmicpc.net/problem/9498) |
| 2480 | [주사위 세개](https://www.acmicpc.net/problem/2480) |
| 2741 | [N 찍기](https://www.acmicpc.net/problem/2741) |
| 2742 | [기찍 N](https://www.acmicpc.net/problem/2742) |
| 10871 | [X보다 작은 수](https://www.acmicpc.net/problem/10871) |
| 2576 | [홀수](https://www.acmicpc.net/problem/2576) |

### 3. 반복문 조건문 심화

| 번호 | 문제 |
|---|---|
| 2562 | [최댓값](https://www.acmicpc.net/problem/2562) |
| 10886 | [0 = not cute / 1 = cute](https://www.acmicpc.net/problem/10886) |
| 2438 | [별 찍기 - 1](https://www.acmicpc.net/problem/2438) |
| 2439 | [별 찍기 - 2](https://www.acmicpc.net/problem/2439) |
| 2442 | [별 찍기 - 5](https://www.acmicpc.net/problem/2442) |
| 10990 | [별 찍기 - 15](https://www.acmicpc.net/problem/10990) |
| 2446 | [별 찍기 - 9](https://www.acmicpc.net/problem/2446) |

### 4. 배열

| 번호 | 문제 |
|---|---|
| 10039 | [평균 점수](https://www.acmicpc.net/problem/10039) |
| 10807 | [개수 세기](https://www.acmicpc.net/problem/10807) |
| 5597 | [과제 안 내신 분..?](https://www.acmicpc.net/problem/5597) |
| 1453 | [피시방 알바](https://www.acmicpc.net/problem/1453) |
| 3052 | [나머지](https://www.acmicpc.net/problem/3052) |
| 2920 | [음계](https://www.acmicpc.net/problem/2920) |

### 5. 문자열

| 번호 | 문제 |
|---|---|
| 11654 | [아스키 코드](https://www.acmicpc.net/problem/11654) |
| 2743 | [단어 길이 재기](https://www.acmicpc.net/problem/2743) |
| 9086 | [문자열](https://www.acmicpc.net/problem/9086) |
| 11721 | [열 개씩 끊어 출력하기](https://www.acmicpc.net/problem/11721) |
| 2744 | [대소문자 바꾸기](https://www.acmicpc.net/problem/2744) |
| 2902 | [KMP는 왜 KMP일까?](https://www.acmicpc.net/problem/2902) |
| 10808 | [알파벳 개수](https://www.acmicpc.net/problem/10808) |

### 6. 이중배열

| 번호 | 문제 |
|---|---|
| 2738 | [행렬 덧셈](https://www.acmicpc.net/problem/2738) |
| 10798 | [세로읽기](https://www.acmicpc.net/problem/10798) |
| 2563 | [색종이](https://www.acmicpc.net/problem/2563) |
| 9626 | [크로스워드 퍼즐](https://www.acmicpc.net/problem/9626) |

### 7. 함수

| 번호 | 문제 |
|---|---|
| 9316 | [Hello Judge](https://www.acmicpc.net/problem/9316) |
| 2739 | [구구단](https://www.acmicpc.net/problem/2739) |
| 2609 | [최대공약수와 최소공배수](https://www.acmicpc.net/problem/2609) |
| 10872 | [팩토리얼](https://www.acmicpc.net/problem/10872) |
| 10987 | [모음의 개수](https://www.acmicpc.net/problem/10987) |
