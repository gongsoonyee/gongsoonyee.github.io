---
cover: "[데이타통신공학] 데이터 통신"
layout: post
title: "[데이타통신공학] 5차 Analog Transmission"
date: 2021-10-05 09:00:00 +0900
description: "데이타통신공학 5차. 디지털-아날로그 변환(ASK, FSK, PSK, QPSK, QAM)과 성상도, 아날로그-아날로그 변환(AM, FM, PM)의 대역폭 공식과 예제를 정리했습니다."
categories: [Study]
tags: [대학교, 네트워크]
math: true
---

2021년 10월 5일

5차는 **아날로그 전송**입니다. 디지털-아날로그 변환은 디지털 데이터에 따라 반송파(carrier)의 특성 하나를 바꾸는 것이며, 무엇을 바꾸느냐에 따라 ASK(진폭), FSK(주파수), PSK(위상), QAM(진폭+위상)으로 나뉩니다. 아날로그 데이터를 대역통과 채널로 보내기 위한 AM, FM, PM도 함께 다룹니다.

## 1. 디지털-아날로그 변환의 기본 관계

아날로그 전송에서는 signal element 하나에 1비트 이상을 실을 수 있으므로 baud rate가 bit rate보다 작거나 같습니다.

$$S = N \times \frac{1}{r}\ \text{baud},\qquad r = \log_2 L$$

(N: bit rate, r: signal element당 비트 수, L: 신호 요소 종류 수)

- 예 5.1: $$r=4$$, $$S=1000$$이면 $$N = S \times r = 4000$$ bps입니다.
- 예 5.2: $$N=8000$$, $$S=1000$$이면 $$r = 8$$, $$L = 2^8 = 256$$입니다.

## 2. ASK (Amplitude Shift Keying)

반송파의 진폭만 바꾸고 주파수·위상은 고정합니다. 반송파는 1개입니다.

- 대역폭: $$B = (1+d)\times S$$ (d: 변조·필터링 과정에 따른 factor)
- Binary ASK(BASK)는 on-off keying(OOK)이라고도 하며 unipolar NRZ로 구현합니다. Multilevel ASK도 있습니다.
- 예 5.3: 200–300 kHz(폭 100 kHz) 대역, $$d=1$$이면 $$f_c = 250$$ kHz, $$100\text{k} = 2S$$에서 $$S = 50$$ kbaud, bit rate 50 kbps입니다.
- 예 5.4: 전이중(full-duplex)이면 대역을 둘로 나눠 반송파 2개를 쓰므로, 방향마다 50 kHz, 25 kbps가 됩니다.

## 3. FSK (Frequency Shift Keying)

데이터가 바뀔 때 신호 요소 사이에서 주파수를 바꾸며, 여러 반송파를 씁니다.

- 대역폭: $$B = (1+d)\times S + 2\Delta f$$. $$2\Delta f$$는 두 반송파 주파수의 차이이며 최소 $$S$$ 이상이어야 합니다.
- 예 5.5: 같은 100 kHz 대역, $$d=1$$, $$2\Delta f = 50$$ kHz이면 $$2S = 50$$ kHz에서 $$S = 25$$ kbaud, 25 kbps입니다.
- 예 5.6 (MFSK): 3비트씩 묶어 3 Mbps, $$f_c = 10$$ MHz이면 $$L = 2^3 = 8$$, $$S = 3\text{M}/3 = 1$$ Mbaud, 반송파 간격 1 MHz, $$B = 8 \times 1\text{ MHz} = 8$$ MHz입니다.

## 4. PSK (Phase Shift Keying)

반송파의 위상을 바꿉니다. ASK보다 잡음에 강하고, 반송파가 1개라 FSK보다 유리해서 가장 흔히 쓰입니다. 대역폭은 ASK와 같습니다(반송파를 나누느라 대역을 낭비하지 않음).

- BPSK는 polar NRZ로 구현합니다.
- **QPSK**는 두 BPSK(in-phase, quadrature)를 결합해 신호 요소 4종($$L=4$$, $$r = 2$$)을 만듭니다. baud rate와 필요 대역폭이 줄어듭니다.
- 예 5.7: 12 Mbps QPSK, $$d=0$$이면 $$S = 12/2 = 6$$ Mbaud, $$B = S = 6$$ MHz입니다.

## 5. Constellation diagram

신호 요소의 진폭과 위상을 평면 위의 점으로 표시하고, 그 점이 실어 나르는 비트를 옆에 적는 그림입니다. X축은 in-phase 반송파, Y축은 quadrature 반송파입니다. 다중 레벨 ASK·PSK·QAM을 나타낼 때 유용하며, 예 5.8에서 OOK, BPSK, QPSK의 성상도를 그림으로 보였습니다.

## 6. QAM (Quadrature Amplitude Modulation)

PSK는 작은 위상 차이를 구분하는 데 한계가 있습니다. QAM은 두 반송파(I, Q)의 진폭 레벨을 각각 다르게 써서 ASK와 PSK를 조합합니다. 4-QAM, 16-QAM, 32-QAM, 64-QAM 등이 있습니다.

## 7. 아날로그-아날로그 변환

아날로그 데이터는 그 자체로 아날로그 신호지만, 매체가 대역통과이거나 대역통과 채널만 쓸 수 있다면 변조가 필요합니다. B는 변조 신호(원 신호)의 대역폭입니다.

| 방식 | 필요 대역폭              | 비고                                    |
| ---- | ------------------------ | --------------------------------------- |
| AM   | $$B_{AM} = 2B$$          | 음성·음악 신호 대역폭은 보통 5 kHz      |
| FM   | $$B_{FM} = 2(1+\beta)B$$ |                                         |
| PM   | $$B_{PM} = 2(1+\beta)B$$ | 변조 신호의 대역폭과 최대 진폭으로 결정 |
