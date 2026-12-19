---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제9 UART 송수신기"
date: 2021-11-27 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제9. RS-232C·비동기 통신과 UART 구조(송신기, 수신기, 보레이트 생성기, 레지스터)를 정리하고, Verilog로 UART 송수신 FSM과 최상위 모듈을 완성해 송신 시프트와 수신 데이터 복원을 시뮬레이션했습니다."
categories: [Study]
tags: [대학교, Verilog]
image: assets/images/2021-11-27-microprocessor-interface-09-uart/uart-transmitter-waveform.png
---

2021년 11월 27일

마지막 과제는 **UART**(Universal Asynchronous Receiver Transmitter)입니다. 먼저 강의에서 다룬 직렬 통신과 UART의 구조를 정리하고, 이어서 과제로 완성한 UART 최상위 모듈, 송신기, 수신기와 시뮬레이션 결과를 정리합니다.

## 1. 직렬 통신 배경

### 1.1 RS-232C

RS-232C는 모뎀 동작을 제어하기 위한 25핀 인터페이스입니다. 컴퓨터와 모뎀을 연결하는 데 쓰였습니다.

| 신호          | 뜻                              |
| ------------- | ------------------------------- |
| `TxD` / `RxD` | 송신 / 수신 데이터              |
| `RTS` / `CTS` | Request To Send / Clear To Send |
| `DSR`         | Data Set Ready                  |
| `DCD`         | Data Carrier Detect             |
| `DTR`         | Data Terminal Ready             |

### 1.2 비동기 vs 동기 통신

| 구분   | 특징                                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 비동기 | 키보드처럼 데이터가 불규칙하게 발생해 선로가 오래 IDLE 상태로 있음. 수신기가 문자마다 다시 동기화해야 하므로 데이터를 START/STOP 비트로 감쌈. 110, 300, 1200, 4800, 9600, 19200 bps 등 저속 |
| 동기   | 큰 블록을 8비트 요소 사이의 지연 없이 고속으로 전송. synch, start frame, end frame 문자가 필요                                                                                              |

**USART**(Universal Synchronous/Asynchronous Receiver Transmitter)는 UART나 USRT로 프로그래밍할 수 있는 장치로, Intel 8251A가 예입니다.

## 2. UART 구조

UART는 송신기, 수신기, 보레이트 생성기, 레지스터/버스 인터페이스로 이루어집니다. 예를 들어 문자 U(`1010101`)를 even parity(1의 개수가 짝수)로 보내는 직렬 전송 흐름이 소개되었습니다.

| 레지스터      | 뜻                                               |
| ------------- | ------------------------------------------------ |
| `TDR` / `TSR` | Transmit Data Register / Transmit Shift Register |
| `RDR` / `RSR` | Receive Data Register / Receive Shift Register   |
| `SCCR`        | Serial Communications Control Register           |
| `SCSR`        | Serial Communications Status Register            |

RDR, TDR, SCCR, SCSR는 메모리 맵 방식으로 접근합니다. RDR·SCSR·SCCR는 데이터 버스로 읽혀 나가고, TDR·SCCR은 버스에서 값을 받아 로드합니다.

송신기와 수신기는 모두 **조합 always 블록**(FSM의 다음 상태와 제어 신호 결정)과 **순차 always 블록**(sysclk로 레지스터 갱신) 두 개로 구성합니다.

## 3. 과제: UART 최상위 모듈

과제는 강의자료의 Complete UART 코드에서 `< ?? >`로 비워 둔 부분을 채우고, 송신기·수신기를 설계해 시뮬레이션하는 것이었습니다.

- 포트: `sci_sel, r_w, clk, rst_b, RxD, ADDR2[1:0], DBUS[7:0](inout), sci_irq, TxD`
- 하위 모듈: `UART_Receiver`, `UART_Transmitter`, 그리고 과제8의 `CLK_Divider`
- 상태 플래그 `TDRE, RDRF, OE, FE`와 제어 비트 `TIE, RIE`는 `clk`에서 갱신합니다. set 신호로 세트하고, clr/load 신호로 클리어합니다.

레지스터 맵과 버스 인터페이스, 인터럽트는 다음과 같이 채웠습니다.

```verilog
assign SCSR = {TDRE, RDRF, 4'b0000, OE, FE};   // status
assign SCCR = {TIE, RIE, 3'b000, baudsel};      // control
assign sci_irq = (RIE & (RDRF | OE)) | (TIE & TDRE);
assign DBUS = (sci_read == 1'b0) ? 8'bz :
              (ADDR2 == 2'b00) ? RDR : (ADDR2 == 2'b01) ? SCSR : SCCR;
```

- 인터럽트 `sci_irq`는 SCCR의 `RIE`가 세트되어 있을 때 RDRF 또는 OE가 1이면, `TIE`가 세트되어 있을 때 TDRE가 1이면 발생합니다.
- CPU가 `sci_sel=1`로 UART를 선택하면 `ADDR2`로 레지스터를 고릅니다. 읽기는 00: RDR, 01: SCSR, 그 외: SCCR입니다.
- 쓰기에서 ADDR2=00이면 `loadTDR`, ADDR2=10이면 `loadSCCR`입니다. 읽기에서 ADDR2=00(RDR 읽기)이면 `clrRDRF`로 수신 플래그를 지웁니다.

## 4. 송신기 (`UART_TxD`)

동작 순서는 다음과 같습니다.

1. MCU가 `TDRE=1`(TDR이 비어 있음)을 기다렸다가 TDR에 바이트를 쓰고 TDRE를 클리어합니다.
2. UART가 TDR을 TSR로 옮기고 TDRE를 다시 세트합니다.
3. start bit `0`을 1비트 시간 동안 내보낸 뒤, TSR을 오른쪽으로 시프트하며 데이터 8비트를 LSB부터 내보내고, 마지막에 stop bit `1`을 보냅니다.

FSM은 3상태입니다.

| 상태    | 동작                                                                 |
| ------- | -------------------------------------------------------------------- |
| `IDLE`  | `TDRE==0`(보낼 데이터 있음)이면 `loadTSR` 후 SYNCH                   |
| `SYNCH` | bclk 상승 에지에서 `start`(TSR[0]=0, 스타트 비트) 후 TDATA           |
| `TDATA` | bclk 상승마다 `shiftTSR`, 비트 카운터 `bct`가 9가 되면 `clr` 후 IDLE |

FSM은 sysclk로 돌아가므로, 비트 클럭의 상승 에지는 `bclk_rising = bclk & ~bclk_delayed`로 검출합니다. TSR은 9bit이며 순차 블록의 핵심은 다음과 같습니다.

```verilog
if (loadTSR)  TSR = {TDR, 1'b1};
if (start)    TSR[0] = 1'b0;          // start bit
if (shiftTSR) TSR = {1'b1, TSR[8:1]}; // 오른쪽 시프트, 1 채움
TxD = TSR[0];
```

## 5. 수신기 (`UART_Receiver`)

수신기는 보레이트의 8배인 `BclkX8`로 RxD를 샘플링합니다. start bit를 검출하면 나머지 비트를 RSR로 시프트해 넣고, 데이터와 stop bit 수신이 끝나면 RSR을 RDR로 옮기고 SCSR의 `RDRF`를 세트합니다. MCU는 RDRF를 확인하고 RDR을 읽은 뒤 플래그를 지웁니다.

| 상태             | 동작                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `IDLE`           | RxD=0이 되면 Start_Detected                                                                                               |
| `Start_Detected` | RxD=0이 4번 샘플(`ct1==3`, 반 비트)될 때까지 유지되면 비트 중앙으로 보고 Receive_Data. 중간에 1이 되면 잡음으로 보고 IDLE |
| `Receive_Data`   | 8샘플마다(`ct1==7`, 비트 중앙) `RSR = {RxD, RSR[7:1]}`로 시프트. `ct2==8`(8비트 수신 완료)이면 stop bit 판정              |

stop bit 시점에는 세 경우를 구분합니다.

- `RDRF`가 아직 1이면(이전 데이터를 CPU가 읽지 않음) **Overrun Error** → `setOE`
- RxD가 1이 아니면(stop bit 오류) **Framing Error** → `setFE`
- 정상이면 `load_RDR`, `setRDRF`

## 6. 테스트벤치

**송신기 `UART_TxD_tb`**는 송신기와 분주기를 함께 인스턴스화하고, 보낼 데이터 `8'b11000101`을 넣은 뒤 리셋 펄스를 줍니다.

```verilog
initial begin
  #0 sysclk = 0; rst_b = 1; TDRE = 0; loadTDR = 1; DBUS = 8'b11000101; sel = 3'b000;
  #1 rst_b = 0; #1 rst_b = 1;
end
always #1 sysclk = ~sysclk;
```

`TDRE=0`(데이터 있음)이므로 송신 FSM이 바로 동작하고, `sel=3'b000`은 가장 빠른 보레이트입니다.

**수신기 `Receiver_tb`**는 RDRF=0, RxD=1(idle)로 초기화한 뒤 `always @(posedge bclk)`에서 `case (count)`로 RxD에 한 비트씩 내보냅니다.

| count | 0   | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | default              |
| ----- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | -------------------- |
| RxD   | 0   | 1   | 0   | 0   | 1   | 1   | 1   | 1   | 0   | 1   | 1 (count=0으로 리셋) |

0은 start bit, 1~8은 데이터(LSB부터 `1,0,0,1,1,1,1,0`), 9는 stop bit입니다. 따라서 RSR에는 `8'b01111001`이 들어가야 합니다.

## 7. 시뮬레이션 결과

- **송신기**: `TDR=11000101`을 로드한 뒤 `state`가 01 → 10으로 바뀌고, `bct`가 0001~1001로 증가하면서 TSR이 매 비트 오른쪽으로 시프트(앞쪽에 1이 채워짐)되었습니다. TxD로 스타트 비트와 데이터 비트가 순서대로 나갔고, 전송이 끝나면 다시 반복 송신했습니다.

![UART 송신기 시뮬레이션 파형. bct가 증가하며 TSR이 오른쪽으로 시프트되고 TxD로 비트가 나감]({{ '/assets/images/2021-11-27-microprocessor-interface-09-uart/uart-transmitter-waveform.png' | relative_url }})

- **수신기**: RSR이 `1xxxxxxx → 01xxxxxx → … → 01111001`로 채워지고, 수신 완료 시 **RDR = 01111001**이 로드되었습니다. 보낸 데이터와 일치하며, `setOE`와 `setFE`는 0이었습니다.

![UART 수신기 시뮬레이션 파형. RSR이 한 비트씩 채워지고 수신 완료 시 RDR = 01111001]({{ '/assets/images/2021-11-27-microprocessor-interface-09-uart/uart-receiver-waveform.png' | relative_url }})

## 8. 정리

분주기, 송신 FSM, 8배 오버샘플링으로 비트 중앙을 읽는 수신 FSM, 상태/제어 레지스터를 묶어 UART를 구현하고, 송신 시프트와 수신 데이터 복원을 파형으로 확인했습니다. 과제1의 리플 카운터에서 시작해 FSM, 분주기를 거쳐 하나의 주변장치 인터페이스를 완성하는 것으로 과제가 마무리되었습니다.
