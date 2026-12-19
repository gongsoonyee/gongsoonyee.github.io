---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제1 Ripple Carry Counter"
date: 2021-10-02 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제1. ModelSim 사용법(프로젝트 생성부터 파형 확인까지)을 정리하고, T 플립플롭을 D 플립플롭으로 구성해 4bit 리플 캐리 카운터를 Verilog로 설계·시뮬레이션했습니다."
categories: [Study]
tags: [대학교, Verilog]
image: assets/images/2021-10-02-microprocessor-interface-01-ripple-carry-counter/ripple-counter-waveform.png
---

2021년 10월 2일

| 과제  | 주제                     | 내용                                      |
| ----- | ------------------------ | ----------------------------------------- |
| 과제1 | Ripple Carry Counter     | ModelSim 사용법, 4bit 리플 카운터         |
| 과제2 | Verilog 기본 문법        | 숫자 표기, 변수 선언, 모듈·포트           |
| 과제3 | SR latch 4bit adder      | 게이트/데이터플로우/구조적 모델링         |
| 과제4 | ALU mod-5 카운터         | 시프트 기능 추가, JK FF 동기 카운터       |
| 과제5 | Vending Machine FSM      | SR-FF, Level-to-pulse, Mealy 자판기       |
| 과제6 | 절차적 할당 task         | 클럭 생성, 시각별 값 추적, function/task  |
| 과제7 | Blocking vs Non-blocking | 스와핑, begin-end 지연                    |
| 과제8 | Clock Divider            | UART 보레이트 클럭 생성                   |
| 과제9 | UART 송수신기            | UART 설계 강의, 송신기·수신기·최상위 모듈 |

## 1. ModelSim 사용법

과제는 모두 Verilog로 설계하고 ModelSim으로 시뮬레이션합니다. 먼저 ModelSim에서 프로젝트를 만들고 파형을 확인하기까지의 절차를 정리합니다.

1. **프로젝트 생성**: `File > New > Project`에서 프로젝트 위치와 이름을 입력합니다. 다음 창에서 `Create New File`, `Add Existing File`, `Create New Folder` 중 하나를 고릅니다. 기존 Verilog/VHDL 코드가 있으면 Add Existing File, 없으면 새 파일을 만들어 설계 코드와 테스트벤치를 작성합니다.
2. **파일 작성**: Create New File에서 파일 이름과 타입(Verilog, SystemVerilog, VHDL 등)을 지정합니다. Project 창의 파일을 더블클릭(또는 우클릭 > Edit)하면 편집 창이 열리고, 코드를 입력한 뒤 `Ctrl+S`로 저장합니다.
3. **컴파일**: `Compile > Compile All`(여러 파일) 또는 `Compile Selected`를 실행합니다. 성공하면 파일 상태가 물음표에서 초록색 체크로 바뀌고 터미널에 성공 메시지가 나옵니다.
4. **테스트벤치**: 같은 방법으로 테스트벤치 파일을 추가·작성·컴파일합니다. 이미 컴파일된 파일은 다시 컴파일할 필요가 없습니다.
5. **시뮬레이션**: `Simulation > Start Simulation`에서 테스트벤치 모듈을 고르고 OK를 누릅니다. `Add > To Wave > All items in region`으로 파형 창을 열고, `Simulate > Run > Run -all`을 실행하면 파형이 그려집니다. 확대해서 설계가 의도대로 동작하는지 확인합니다.

## 2. 과제: 4bit Ripple Carry Counter

### 2.1 계층적 설계

`ripple_carry_counter` → `T_FF` → `D_FF`의 3단 계층으로 설계했습니다.

- T_FF 4개를 직렬로 연결합니다. 첫 단은 `clk`을, 이후 단은 앞 단의 출력 `q[i-1]`을 클럭으로 씁니다.
- T_FF는 D_FF의 출력을 반전해 D 입력으로 되돌려(`not n1(d, q)`) 클럭마다 토글합니다.
- D_FF는 `posedge reset`에서 비동기 리셋되고, `negedge clk`에서 동작합니다.

```verilog
module ripple_carry_counter(q, clk, reset);
  output [3:0] q; input clk, reset;
  T_FF tff0(q[0], clk,  reset);
  T_FF tff1(q[1], q[0], reset);
  T_FF tff2(q[2], q[1], reset);
  T_FF tff3(q[3], q[2], reset);
endmodule

module D_FF(q, d, clk, reset);
  output q; input d, clk, reset; reg q;
  always @(posedge reset or negedge clk)
    if (reset) q <= 1'b0; else q <= d;
endmodule
```

### 2.2 테스트벤치

테스트벤치 `stimulus`는 다음과 같이 구성했습니다.

- `always #5 clk = ~clk;`로 주기 10의 클럭을 만듭니다.
- `reset = 1`로 시작해 `#15` 뒤 해제하고, `#180` 뒤 다시 reset을 1로 올렸다가 `#10` 뒤 해제, `#20` 뒤 `$finish`합니다.
- `$monitor($time, " Output q = %d", q);`로 출력을 확인합니다.

### 2.3 시뮬레이션 결과

reset을 해제한 뒤 클럭 하강 에지마다 `q`가 `0000 → 0001 → 0010 → … → 1010 …`으로 1씩 증가했습니다. 각 비트 `q[0]`~`q[3]`의 주기가 한 단계마다 2배가 되는 전형적인 리플 카운터 파형을 확인했습니다.

![ModelSim에서 본 4bit 리플 캐리 카운터 파형. reset 해제 후 q가 0000부터 1씩 증가]({{ '/assets/images/2021-10-02-microprocessor-interface-01-ripple-carry-counter/ripple-counter-waveform.png' | relative_url }})

## 3. 정리

T 플립플롭을 D 플립플롭으로 만들고 이를 직렬 연결하는 계층적 모듈 설계와, ModelSim에서 컴파일부터 파형 확인까지의 시뮬레이션 흐름을 익혔습니다.
