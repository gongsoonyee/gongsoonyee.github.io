---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제3 SR latch·4bit adder"
date: 2021-10-16 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제3. NAND 게이트로 S-R 래치를 만들고, 4bit 가산기를 데이터플로우(assign)와 구조적(전가산기 4개) 두 방식으로 구현해 시뮬레이션 결과가 같음을 확인했습니다."
categories: [Study]
tags: [대학교, Verilog]
image: assets/images/2021-10-16-microprocessor-interface-03-sr-latch-4bit-adder/sr-latch-waveform.png
---

2021년 10월 16일

과제3은 S-R latch, 4 bit adder with carry, full_adder_4bit 세 설계의 Verilog 코드와 시뮬레이션 결과를 제출하는 과제였습니다. 같은 기능을 게이트 수준, 데이터플로우, 구조적 모델링으로 각각 표현해 보는 것이 핵심입니다.

## 1. S-R latch (게이트 수준)

NAND 게이트 2개를 교차 결합한 active-low 입력(`Sbar`, `Rbar`) 래치입니다.

```verilog
module SR_latch(Q, Qbar, Sbar, Rbar);
  output Q, Qbar; input Sbar, Rbar;
  nand n1(Q, Sbar, Qbar);
  nand n2(Qbar, Rbar, Q);
endmodule
```

- 테스트벤치에서는 `SR_latch m1(q, qbar, ~set, ~reset);`처럼 active-high 입력을 반전해 연결했습니다. 입력은 `set=0, reset=0` → `#5 reset=1` → `#5 reset=0` → `#5 set=1` 순서로 바꾸고 `$monitor`로 출력했습니다.
- 파형에서 처음에는 q/qbar가 미정(빨간선)이었다가, reset=1이 되는 5ps에 q=0, qbar=1로 확정되었습니다. reset을 내려도 상태가 유지되었고, set=1이 되는 15ps에 q=1, qbar=0으로 바뀌었습니다. 게이트만으로 만든 회로가 상태를 기억하는 것을 확인했습니다.

![S-R latch 시뮬레이션 파형. 5ps에 reset으로 q=0, 15ps에 set으로 q=1]({{ '/assets/images/2021-10-16-microprocessor-interface-03-sr-latch-4bit-adder/sr-latch-waveform.png' | relative_url }})

## 2. 4bit adder with carry (데이터플로우)

연결 연산자로 캐리와 합을 한 번에 받는 한 줄짜리 데이터플로우 설계입니다.

```verilog
assign {cout, sum} = a + b + cin;
```

테스트벤치는 50ps 간격으로 입력을 바꿨습니다.

| a    | b    | cin | 기대 sum | 기대 cout |
| ---- | ---- | --- | -------- | --------- |
| 0000 | 0000 | 0   | 0000     | 0         |
| 0101 | 1010 | 0   | 1111     | 0         |
| 1111 | 0001 | 0   | 0000     | 1         |
| 0000 | 1111 | 1   | 0000     | 1         |
| 0110 | 0001 | 1   | 1000     | 0         |

파형에서 sum은 `0000 → 1111 → 0000 → 0000 → 1000`, cout은 세 번째와 네 번째 구간에서 1로, 기대값과 일치했습니다.

![add4_carry 시뮬레이션 파형]({{ '/assets/images/2021-10-16-microprocessor-interface-03-sr-latch-4bit-adder/add4-carry-waveform.png' | relative_url }})

## 3. full_adder_4bit (구조적 설계)

1bit 전가산기를 먼저 만들고, 4개를 캐리 `c1, c2, c3`로 이어 리플 캐리 가산기를 구성했습니다.

- 1bit 전가산기: `always @(a or b or cin)` 블록에서 `sum = a^b^cin`, `cout = (a&b)|(a&cin)|(b&cin)`
- 4bit 연결:

```verilog
full_adder FA0(a[0],b[0],cin,sum[0],c1);
full_adder FA1(a[1],b[1],c1,sum[1],c2);
full_adder FA2(a[2],b[2],c2,sum[2],c3);
full_adder FA3(a[3],b[3],c3,sum[3],cout);
```

테스트벤치는 2절과 같은 입력 시퀀스를 썼고, 파형 결과도 2절과 같았습니다(마지막 구간 a=0110, b=0001, cin=1 → sum=1000, cout=0).

![full_adder_4bit 시뮬레이션 파형. add4_carry와 같은 결과]({{ '/assets/images/2021-10-16-microprocessor-interface-03-sr-latch-4bit-adder/full-adder-4bit-waveform.png' | relative_url }})

## 4. 정리

같은 4bit 덧셈을 데이터플로우(`assign`)와 구조적(전가산기 인스턴스) 두 방식으로 구현해 결과가 같음을 확인했고, 게이트 수준 래치에서 상태 유지(메모리) 동작을 시뮬레이션으로 확인했습니다.
