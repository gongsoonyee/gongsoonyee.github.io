---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제5_Vending Machine FSM"
date: 2021-10-30 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제5. SR 플립플롭, 레벨 입력을 한 클럭 펄스로 바꾸는 Level_to_pulse 회로, 동전을 받아 상품과 거스름돈을 내주는 Mealy FSM 자판기를 Verilog로 구현하고 시뮬레이션했습니다."
categories: [ Study ]
tags: [ 대학교, Verilog ]
image: assets/images/2021-10-30-microprocessor-interface-05-vending-machine-fsm/srff-waveform.png
---

2021년 10월 30일 · @gongsoonyee

과제5는 SR-FF, Level_to_pulse, Vending Machine 세 프로젝트의 Verilog 코드, 테스트벤치, 시뮬레이션 결과를 제출하는 과제였습니다. 마지막 자판기는 현재 상태와 입력으로 출력을 정하는 **Mealy FSM**으로 설계했습니다.

## 1. SR-FF

클럭 상승 에지에서 `s`, `r`을 클럭과 NAND한 값을 저장하고, 출력단은 NAND를 교차 결합한 구조입니다.

```verilog
always @(posedge clk) begin
  out1 <= !(s & clk);
  out2 <= !(r & clk);
end
assign q    = !(out1 & qbar);
assign qbar = !(out2 & q);
```

- 테스트벤치: `#1 clk = !clk`로 클럭을 만들고, 4 단위마다 (s, r)을 (0,1) → (1,0) → (0,0) → (0,1) → (1,1) → (1,0) → (0,0) → (1,0)으로 바꿨습니다.
- 결과: 처음에는 q/qbar가 미정(빨간선)이었다가 reset 입력으로 q=0, set 구간에서 q=1이 되고, (0,0)에서는 값을 유지하는 SR 동작을 확인했습니다.

![SR-FF 시뮬레이션 파형]({{ '/assets/images/2021-10-30-microprocessor-interface-05-vending-machine-fsm/srff-waveform.png' | relative_url }})

## 2. Level_to_pulse

입력 레벨 `l`이 0에서 1로 바뀐 직후 한 클럭 동안만 펄스 `p`를 내는 에지 검출 회로입니다. 이전 클럭의 `l` 값을 `state`에 저장해 두고, "지금은 1이고 이전에는 0"일 때만 `p`를 1로 만듭니다.

```verilog
always @(l, state) begin
  p <= ~state & l;
  next_state <= l;
end
always @(posedge clk) state = next_state;
```

- 테스트벤치: `#5 clk = ~clk`, `l`을 0 → (#20) 1 → (#50) 0 → (#40) 1 → (#10) 0 → (#10) 1로 바꿨습니다.
- 결과: `l`이 올라간 시점부터 다음 클럭 상승 에지까지 `p`가 1이 되는 짧은 펄스를 확인했습니다.

![Level_to_pulse 시뮬레이션 파형]({{ '/assets/images/2021-10-30-microprocessor-interface-05-vending-machine-fsm/level-to-pulse-waveform.png' | relative_url }})

## 3. Vending Machine (`mealyVender`)

입력은 동전 N(5¢), D(10¢), Q(25¢)이고, 출력은 DC(상품 배출), DN(5¢ 거스름), DD(10¢ 거스름)입니다. 상품 가격은 30¢로 정했습니다.

- 상태(4bit `state`): `IDLE, GOT_5c, GOT_10c, GOT_15c, GOT_20c, GOT_25c, RETURN_20c, RETURN_15c, RETURN_10c, RETURN_5c`
- 순차 블록: `posedge clk or negedge reset`에서 상태를 갱신하고, `!reset`이면 IDLE로 돌아갑니다.
- 조합 블록: 현재 상태와 입력으로 다음 상태 `next`와 출력을 정합니다. 예를 들면 다음과 같습니다.

```verilog
GOT_10c: if (Q) begin DC = 1; next = RETURN_5c; end   // 35¢ → 배출 + 5¢ 반환
         else if (D) next = GOT_20c;
         else if (N) next = GOT_15c;
         else next = GOT_10c;
RETURN_20c: begin DD = 1; next = RETURN_10c; end      // 10¢씩 두 번 반환
RETURN_5c:  begin DN = 1; next = IDLE; end
```

거스름돈이 10¢보다 많으면 `RETURN_20c → RETURN_10c`처럼 반환 상태를 거치며 여러 클럭에 나눠 동전을 내줍니다.

- 테스트벤치: `#50 clk = ~clk`, reset 해제 후 100 단위마다 N → D → N → Q를 넣고 이후로는 입력을 넣지 않았습니다.
- 결과: 누적 금액이 5 → 15 → 20¢이 된 뒤 Q를 넣어 45¢이 되는 시점에 DC가 1이 되고, 이어서 다음 클럭에 DD(10¢), 그다음 클럭에 DN(5¢)이 1이 되어 거스름돈 15¢을 돌려주는 것을 확인했습니다(`GOT_20c` → `RETURN_15c` → `RETURN_5c`).

![Vending Machine 시뮬레이션 파형. Q 입력과 함께 DC, 이어서 DD와 DN이 한 클럭씩 1]({{ '/assets/images/2021-10-30-microprocessor-interface-05-vending-machine-fsm/vending-machine-waveform.png' | relative_url }})

## 4. 정리

플립플롭, 에지 검출(level → pulse), Mealy FSM 자판기를 Verilog로 구현하고 시뮬레이션으로 동작을 확인했습니다.
