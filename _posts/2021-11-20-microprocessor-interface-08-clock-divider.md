---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제8 Clock Divider"
date: 2021-11-20 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제8. 시스템 클럭을 13분주, 선택 가능한 2의 거듭제곱 분주, 8분주의 3단으로 나눠 UART용 보레이트 클럭(bclkX8, bclk)을 만드는 Clock Divider를 설계하고 시뮬레이션했습니다."
categories: [Study]
tags: [대학교, Verilog]
image: assets/images/2021-11-20-microprocessor-interface-08-clock-divider/clock-divider-waveform.png
math: true
---

2021년 11월 20일

과제8은 `Clock_divider`와 테스트벤치 `Clock_divider_tb`를 설계하고 시뮬레이션하는 과제였습니다. 이 분주기는 다음 과제의 UART에서 보레이트 클럭을 만드는 데 그대로 쓰입니다.

## 1. 구조: 3단 분주

- 입력: 시스템 클럭 `sysclk`, 비동기 active-low 리셋 `rst_b`, 보레이트 선택 `sel[2:0]`
- 출력: `bclkX8`(보레이트의 8배), `bclk`(보레이트)

| 카운터 | 분주      | 동작                                                                                    |
| ------ | --------- | --------------------------------------------------------------------------------------- |
| `ctr1` | ÷13       | `sysclk` 상승 에지마다 0~12(`4'b1100`)를 순환, `clkdiv13 = ctr1[3]`                     |
| `ctr2` | ÷2 ~ ÷256 | `clkdiv13` 에지마다 증가. `sel`로 `ctr2[0]`~`ctr2[7]` 중 한 비트를 골라 `bclkX8`로 사용 |
| `ctr3` | ÷8        | `bclkX8` 에지마다 증가, `bclk = ctr3[2]`                                                |

카운터의 n번째 비트는 카운터 클럭을 $$2^{n+1}$$분주한 신호라는 점을 이용합니다. `ctr2` 부분은 다음과 같습니다.

```verilog
always @(posedge clkdiv13 or negedge rst_b)
  if (rst_b == 1'b0) ctr2 = 8'b0000_0000;
  else begin
    ctr2 = ctr2 + 1;
    case (sel)              // select baud rate
      3'b000: bclkX8 = ctr2[0];
      3'b001: bclkX8 = ctr2[1];
      // ... 3'b111: bclkX8 = ctr2[7];
      default: bclkX8 = ctr2[0];
    endcase
  end
```

코드 구조로 정리하면 보레이트 클럭의 주파수는 다음과 같습니다.

$$f_{bclk} = \frac{f_{sysclk}}{13 \cdot 2^{sel+1} \cdot 8}$$

## 2. 테스트벤치

- `always #5 sysclk <= ~sysclk`로 주기 10의 시스템 클럭을 만들고 `sel = 3'b001`로 두었습니다.
- `#10` 뒤 `rst_b = 0`으로 리셋하고, `#10` 뒤 해제, `#5000` 뒤 `$finish`했습니다.

## 3. 시뮬레이션 결과

- `ctr1`은 `sysclk`마다 빠르게 순환하고, `ctr2`는 `00000010 → 00000011 → 00000100 …`처럼 천천히 증가했습니다.
- `sel=001`이므로 `bclkX8`은 `ctr2[1]`을 따라 토글했고, `ctr3`가 `001 → … → 100`으로 증가하면서 `ctr3[2]`인 `bclk`가 1로 바뀌는 구간을 확인했습니다.

![Clock_divider 시뮬레이션 파형. 위는 ctr2가 00000010에서 증가하는 초반, 아래는 ctr3가 100이 되며 bclk가 1로 바뀌는 구간]({{ '/assets/images/2021-11-20-microprocessor-interface-08-clock-divider/clock-divider-waveform.png' | relative_url }})

## 4. 정리

카운터 비트를 다음 단의 클럭으로 쓰는 다단 분주기로, 시스템 클럭에서 UART용 보레이트 클럭(`bclkX8`, `bclk`)을 만드는 방법을 구현했습니다.
