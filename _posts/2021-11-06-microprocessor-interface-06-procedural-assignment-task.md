---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제6 절차적 할당·task"
date: 2021-11-06 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제6. 교재 7장·8장 연습문제로 forever/always 클럭 생성, 지연과 fork-join의 시각별 값 추적, 재귀 function/task로 factorial 계산, reduction XOR parity task를 풀었습니다."
categories: [Study]
tags: [대학교, Verilog]
---

2021년 11월 6일

과제6은 교재 7.11 Exercises 1, 2, 3, 4, 6, 17(behavioral modeling)과 8.5 Exercises 1, 2, 4, 5(function, task)를 손으로 풀어 제출한 과제입니다.

## 1. 클럭 신호 만들기 (7.11-Q1, Q2)

주기 60의 진동 신호 `oscillate`는 `forever`로 30마다 반전해 만들었습니다.

```verilog
initial begin
  oscillate = 1'b0;
  forever #30 oscillate = ~oscillate;
end
initial #300 $finish;
```

종료 시각의 숫자는 손글씨에서 `#300`과 `#500` 중 어느 것인지 판독이 애매합니다.

Q2는 high와 low 구간 길이가 다른 클럭입니다(high 30, low 10). `always` 안에서 두 지연을 번갈아 씁니다.

```verilog
initial clock = 1'b0;
always begin
  #30 clock = ~clock;
  #10 clock = ~clock;
end
initial #3000 $finish;
```

## 2. 시각별 변수값 추적 (7.11-Q3, Q4, Q6, Q17)

지연이 들어간 블록에서 각 시각의 변수값을 추적하는 문제입니다.

| 문제            | 답                                                                                |
| --------------- | --------------------------------------------------------------------------------- |
| Q3              | 0: `a=0, b=x, c=x, d=xxx` / 10: `b=1` / 15: `c=0` / 35: `d=010`                   |
| Q4              | 0: `a=0, b=x, c=x, d=xxx` / 5: `c=0` / 10: `b=1` (d는 계속 xxx)                   |
| Q6              | 0: `b=1, c=0, d=x` / 10: `b=0` / 25: `d=1`                                        |
| Q17 (fork-join) | 0: x=0 / 5: y=1 / 20: b=1 / 25: a=0 / 65: x=1 / 70: m=1 / 75: a=1, p=1 / 105: b=x |

Q17의 총 실행 시간은 **105 ns**로 답했습니다.

## 3. function (8.5-Q1, Q2)

재귀 function으로 factorial을 구했습니다. 재귀 호출이 서로의 변수를 덮어쓰지 않도록 `automatic`으로 선언합니다.

```verilog
function automatic integer factorial;
  input [3:0] oper;
  begin
    if (oper >= 2) factorial = factorial(oper-1) * oper;
    else           factorial = 1;
  end
endfunction
// result = factorial(10); $display("Result of factorial(10) is %d", result);
```

답안에는 결과가 "Result of factorial(10) is 8628800"처럼 읽히게 적혀 있습니다.

> 10!은 3628800입니다. 손글씨의 첫 자리가 3을 쓴 것인지는 판독이 애매합니다.

Q2는 4bit 두 수를 곱하는 function입니다. 결과는 최대 8bit이므로 반환 폭을 `[7:0]`으로 잡았습니다.

```verilog
function [7:0] product;
  input [3:0] a, b;
  begin product = a * b; end
endfunction
// a=4'd15; b=4'd10; → "a*b = 150"
```

## 4. task (8.5-Q4, Q5)

Q4는 factorial을 재귀 task로 구현한 것입니다. task는 값을 반환하지 않으므로 결과를 `output` 인자로 돌려줍니다.

```verilog
task automatic factorial;
  output [31:0] x_fac; input [3:0] x;
  begin
    if (x >= 2) begin factorial(x_fac, x-1); x_fac = x_fac * x; end
    else x_fac = 1;
  end
endtask
// n = 4'd5; #delay factorial(n_fac, n);  → "10 Factorial of n: 120"
```

Q5는 3클럭 뒤에 parity를 계산해 돌려주는 task입니다. task 안에는 function과 달리 타이밍 제어(`@`)를 넣을 수 있습니다.

```verilog
always @(posedge clk) calc_parity(par, add);
task calc_parity;
  output p; input [15:0] a;
  begin
    repeat (3) @(posedge clk);
    p = ^a;            // reduction XOR
  end
endtask
```

클럭은 `forever #10 clk = ~clk`, 입력은 `add = 16'd11`로 두었습니다.

## 5. 정리

forever/always 기반 클럭 생성, 지연과 fork-join의 시각별 값 추적, `automatic` 재귀 function/task, reduction 연산을 연습했습니다.
