---
cover: "[마이크로프로세서인터페이스] Verilog"
layout: post
title: "[마이크로프로세서인터페이스] 과제7 Blocking vs Non-blocking"
date: 2021-11-13 10:00:00 +0900
description: "마이크로프로세서인터페이스 과제7. blocking과 non-blocking 할당으로 두 레지스터를 스와핑해 결과를 비교하고, begin-end 블록에서 blocking 할당의 지연이 누적되는 것을 시뮬레이션으로 확인했습니다."
categories: [Study]
tags: [대학교, Verilog]
image: assets/images/2021-11-13-microprocessor-interface-07-blocking-nonblocking/blocking-waveform.png
---

2021년 11월 13일

과제7은 두 가지를 시뮬레이션으로 확인하는 과제였습니다. 첫째는 blocking(`=`)과 non-blocking(`<=`) 할당으로 두 레지스터의 값을 맞바꾸는 것이고, 둘째는 `begin-end` 블록 안에서 지연이 붙은 blocking 할당이 어떻게 실행되는지 보는 것입니다.

## 1. Blocking vs Non-blocking 스와핑

같은 클럭 에지에 동작하는 always 블록 두 개로 `a`와 `b`를 서로 바꾸려는 코드입니다.

```verilog
// blocking                         // non-blocking
always @(posedge clock) a = b;      always @(posedge clock) a <= b;
always @(posedge clock) b = a;      always @(posedge clock) b <= a;
// 초기값 a=0, b=1 (output reg 선언 시 초기화)
```

테스트벤치는 주기 10의 클럭(`#5 clock=0; #5 clock=1;`)을 만들고, `negedge`마다 `active_cycle`을 늘려 25사이클 뒤 `$stop`했습니다. `$monitor`로 a, b를 출력했습니다.

| 할당         | 결과                                                               | 이유                                                                                   |
| ------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Blocking     | 첫 에지 이후 a, b가 같은 값(파형상 둘 다 1)으로 고정 → 스와핑 실패 | 두 always 블록이 같은 에지에서 차례로 실행되어, 뒤에 실행되는 쪽이 이미 바뀐 값을 읽음 |
| Non-blocking | 매 상승 에지마다 a와 b가 값을 맞바꾸며 토글 → 스와핑 성공          | 우변을 먼저 모두 읽어 두고 갱신은 동시에 일어남                                        |

![Blocking 스와핑 파형: 첫 에지 이후 a와 b가 모두 1로 고정]({{ '/assets/images/2021-11-13-microprocessor-interface-07-blocking-nonblocking/blocking-waveform.png' | relative_url }})

![Non-blocking 스와핑 파형: 매 상승 에지마다 a와 b가 맞바뀜]({{ '/assets/images/2021-11-13-microprocessor-interface-07-blocking-nonblocking/nonblocking-waveform.png' | relative_url }})

## 2. begin-end 블록 + blocking + 지연

```verilog
always @(posedge clock) begin
  x = 0;
  #10 y = 1;
  #20 z = {x, y};
  #40 w = {y, x};
end
```

테스트벤치는 `#5 clock = ~clock`으로 클럭을 만들고 110 시점에 `$stop`했습니다.

![begin-end 블록 지연 파형: z=01, w=10이 차례로 정해짐]({{ '/assets/images/2021-11-13-microprocessor-interface-07-blocking-nonblocking/begin-end-delay-waveform.png' | relative_url }})

파형에서 x=0(첫 에지 직후), y=1(약 +10), z=`01`(약 35ps), w=`10`(약 75ps)으로 값이 정해졌습니다. `begin-end` 안에서는 각 지연이 앞 문장이 끝난 시점부터 시작되므로 10 → 30 → 70처럼 **누적**되어 순차적으로 실행됩니다.

이 부분의 과제 제목은 `[fork join : begin end]`입니다. 모듈 이름은 `forkjoin`(출력 `x`, `y`와 2비트 `z`, `w`, 입력 `clock`)으로 지었지만, 안의 코드는 위와 같은 `begin-end` 블록으로 작성했고, `fork ... join` 버전은 따로 만들지 않았습니다.

## 3. 정리

같은 에지에서 여러 always 블록이 서로의 값을 읽을 때, blocking은 실행 순서에 따라 결과가 달라지는 레이스가 생기고 non-blocking은 동시 갱신이라 스와핑이 된다는 것을 확인했습니다. 순차 블록에서 지연이 앞 문장의 완료 시점부터 누적된다는 것도 확인했습니다.
