---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제4_ALU·mod-5 카운터"
date: 2021-10-23 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제4. 32bit ALU에 시프트(<<) 기능을 추가한 기능표와 MUX 블록 다이어그램을 그리고, JK 플립플롭으로 동기식 mod-5 카운터를 설계했습니다."
categories: [ Study ]
tags: [ 대학교, Verilog ]
image: assets/images/2021-10-23-microprocessor-interface-04-alu-mod5-counter/alu-block-diagram.jpg
math: true
---

2021년 10월 23일 · @gongsoonyee

과제4는 손으로 풀어 제출한 설계 문제 두 개입니다. 32bit ALU에 왼쪽 시프트(`<<`) 기능을 추가하는 문제와, JK 플립플롭으로 동기식 mod-5 카운터를 설계하는 문제입니다. 답안은 노트에 손으로 표와 회로를 그려 제출했습니다.

## 1. `<<` 기능을 추가한 32bit ALU

3비트 기능 선택 신호 $$F_2F_1F_0$$로 연산을 고르도록 기능표를 정했습니다.

| F2 | F1 | F0 | 기능 |
|---|---|---|---|
| 0 | 0 | 0 | A + B |
| 0 | 0 | 1 | A + 1 |
| 0 | 1 | 0 | A − B |
| 0 | 1 | 1 | A − 1 |
| 1 | 0 | x | A * B |
| 1 | 1 | 0 | A << 1 |
| 1 | 1 | 1 | B << 1 |

블록 다이어그램은 다음과 같이 구성했습니다.

- `+`, `−`, `*`, `<<` 연산기 4개를 둡니다.
- 덧셈기·뺄셈기 앞에는 두 번째 피연산자로 `B`와 `32'd1` 중 하나를 고르는 MUX를, 시프터 앞에는 `A`와 `B` 중 하나를 고르는 MUX를 두고, 모두 `F[0]`으로 선택합니다.
- 네 연산 결과를 4:1 MUX(00/01/10/11)에 넣고 `F[2:1]`로 골라 `R[31:0]`으로 출력합니다.

![손으로 그린 기능표와 32bit ALU 블록 다이어그램]({{ '/assets/images/2021-10-23-microprocessor-interface-04-alu-mod5-counter/alu-block-diagram.jpg' | relative_url }})

## 2. JK 플립플롭 동기식 mod-5 카운터

상태 `000 → 001 → 010 → 011 → 100 → 000`을 반복하는 카운터입니다.

1. 상태가 5개이므로 $$2^n \ge 5$$를 만족하는 플립플롭 $$n=3$$개가 필요합니다.
2. JK 여기표를 씁니다.

| 전이 | J | K |
|---|---|---|
| 0 → 0 | 0 | x |
| 0 → 1 | 1 | x |
| 1 → 0 | x | 1 |
| 1 → 1 | x | 0 |

3. 상태표를 작성하고, 쓰지 않는 상태 5·6·7은 don't care로 처리합니다.
4. K-map으로 간략화하면 다음 식을 얻습니다.

$$J_2 = Q_1Q_0,\quad K_2 = 1,\quad J_1 = Q_0,\quad K_1 = Q_0,\quad J_0 = \overline{Q_2},\quad K_0 = 1$$

논리회로는 JK 플립플롭 3개에 공통 클럭을 넣고, $$Q_1$$과 $$Q_0$$를 AND해 $$J_2$$에, $$\overline{Q_2}$$를 $$J_0$$에 피드백하며, $$K_0 = K_2 = 1$$로 고정한 형태입니다.

![부울 식과 JK 플립플롭 3개로 그린 mod-5 카운터 회로]({{ '/assets/images/2021-10-23-microprocessor-interface-04-alu-mod5-counter/mod5-counter-circuit.jpg' | relative_url }})

## 3. 정리

기능 선택 MUX로 ALU에 연산을 추가하는 구조와, 여기표·상태표·K-map을 이용한 동기 카운터 설계 절차를 연습했습니다.
