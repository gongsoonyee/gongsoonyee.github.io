---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제2 Verilog 기본 문법"
date: 2021-10-09 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제2. 교재 Ch03·Ch04 연습문제로 Verilog 숫자 표기, 변수 선언, display 출력 예측, 시프트 레지스터 모듈의 포트 정의와 인스턴스화를 풀었습니다."
categories: [Study]
tags: [대학교, Verilog]
math: true
---

2021년 10월 9일

과제2는 교재 Ch03(기본 개념) Exercises 1, 4, 5와 Ch04(모듈과 포트) Exercises 3, 4를 푸는 문제였습니다. 문제지 인쇄본에 손으로 답을 적어 제출했습니다.

## 1. 숫자 표기 (Ch03-1)

| 문제               | 답                | 설명                              |
| ------------------ | ----------------- | --------------------------------- |
| 123을 8bit 2진수로 | `8'b0111_1011`    | $$123 = 2^6+2^5+2^4+2^3+2^1+2^0$$ |
| 16bit 16진 unknown | `16'hx`           |                                   |
| 4bit −2 (2의 보수) | `-4'd2 = 4'b1110` |                                   |
| unsized hex 1234   | `32'h1234`        | unsized 숫자는 기본 32bit로 해석  |

## 2. 변수 선언 (Ch03-4)

net, reg, integer, time, 배열, 메모리, parameter를 선언하는 문제입니다.

```verilog
wire [7:0] a_in;
reg  [31:0] address = 32'd3;
integer count;
time snap_shot;
integer delays [0:19];
reg [63:0] MEM [0:255];
parameter cache_size = 512;
```

## 3. 출력 예측 (Ch03-5)

| 문제                                       | 예측한 출력                         |
| ------------------------------------------ | ----------------------------------- |
| `latch = 4'd12`를 2진으로 출력             | `The current value of latch = 1100` |
| `in_reg = 3'd2`를 시간과 함께 출력         | `0 In register value = 010`         |
| `` `define MEM_SIZE 1024``를 16진으로 출력 | `The maximum memory size is 400`    |

## 4. 모듈과 포트 (Ch04-3, Ch04-4)

4bit 병렬 시프트 레지스터 `shift_reg`의 포트만 정의하고, 최상위 모듈 `stimulus`에서 이를 인스턴스화했습니다.

```verilog
module shift_reg(reg_out, reg_in, clock);
  output [3:0] reg_out;
  input  [3:0] reg_in;
  input  clock;
endmodule
```

```verilog
module stimulus;
  reg [3:0] REG_IN;
  reg CLK;
  wire [3:0] REG_OUT;
  shift_reg sr1(REG_OUT, REG_IN, CLK);   // ordered list 연결
endmodule
```

포트는 모듈 정의의 순서대로 연결(ordered list)했습니다.

> 답안에는 `shift_reg` 모듈 끝이 `end module`로 띄어 쓰여 있지만, Verilog 키워드는 `endmodule`이 맞습니다.

## 5. 정리

sized/unsized 숫자와 2의 보수 표기, 여러 데이터 타입의 선언, 포트 순서 연결을 연습했습니다.
