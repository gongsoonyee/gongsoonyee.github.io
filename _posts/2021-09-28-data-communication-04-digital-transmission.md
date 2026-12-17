---
cover: "[데이타통신공학] 데이터 통신"
layout: post
title: "[데이타통신공학] 4차_Digital Transmission"
date: 2021-09-28 09:00:00 +0900
description: "데이타통신공학 4차. line coding의 특성과 여러 방식(NRZ, Manchester, AMI, 2B1Q, 8B6T, MLT-3 등), 4B/5B block coding, B8ZS·HDB3 scrambling, PCM과 직렬/병렬 전송 모드를 정리하고, Chapter 4 연습문제(line coding 파형, 신호 변화 수) 풀이를 담았습니다."
categories: [ Study ]
tags: [ 대학교, 네트워크 ]
image: assets/images/2021-09-28-data-communication-04-digital-transmission/hw-p4-6-differential-manchester.jpg
math: true
---

2021년 9월 28일 · @gongsoonyee

4차는 **디지털 전송**입니다. 디지털 데이터를 디지털 신호로 바꾸는 방법(line coding은 필수, block coding과 scrambling은 선택), 아날로그 신호를 디지털 데이터로 바꾸는 방법(PCM, Delta Modulation), 그리고 비트를 링크에 싣는 전송 모드를 정리합니다.

## 1. 변조의 개념

변조(modulation)는 정보를 저장·전송하기 위해 전기적 신호로 바꾸는 것이고, 반대 과정이 복조(demodulation)입니다. 둘을 합친 장치가 모뎀(MoDem)입니다. 변조의 목적은 하나의 매체를 여러 사용자가 공유하거나(다중 접속), 신호의 특성을 매체의 물리적 특성에 맞추는 것입니다.

## 2. Line coding의 기본 특성

Line coding은 비트열을 디지털 신호로 바꾸는 과정입니다(송신 측 encode, 수신 측 decode).

- **Data element**는 정보를 나타내는 최소 단위(보내야 할 것), **Signal element**는 디지털 신호의 최소 단위(실어 나르는 것)입니다. $$r$$은 signal element 하나가 운반하는 data element 수입니다.
- Data rate $$N$$(bps)과 Signal rate $$S$$(baud)의 평균 관계는 $$S = c \times N \times \dfrac{1}{r}$$ (c: case factor)입니다.
- 디지털 신호의 실제 대역폭은 무한하지만 **effective bandwidth**는 유한합니다.

line coding이 신경 써야 할 문제는 세 가지입니다.

| 문제 | 내용 |
|---|---|
| Baseline wandering | 수신기는 수신 전력의 이동평균(baseline)과 비교해 비트를 판정하는데, 0이나 1이 길게 이어지면 baseline이 흔들림 |
| DC components | 전압이 한동안 일정하면 0 근처의 저주파 성분이 생겨, 저주파를 통과시키지 못하는 시스템에서 문제 |
| Synchronization | 송수신 비트 간격이 정확히 일치해야 함. 신호 안에 타이밍 정보를 넣는 것이 self-synchronization |

## 3. Line coding 방식

| 분류 | 방식 | 특징 |
|---|---|---|
| Unipolar | NRZ | 모든 레벨이 시간축 한쪽에 있고, 비트 중간에 0으로 돌아가지 않음 |
| Polar NRZ | NRZ-L | 전압 레벨이 비트 값을 결정 |
| | NRZ-I | 변화가 있으면 1, 없으면 0. NRZ-L/I 모두 평균 signal rate $$N/2$$ Bd, DC 성분 문제 있음 |
| Polar RZ | RZ | +, 0, − 세 값. 비트 중간에 0으로 돌아가 DC 성분이 없지만, 비트당 신호 변화가 2번이라 대역폭이 커서 지금은 쓰지 않음 |
| Biphase | Manchester | RZ + NRZ-L. 비트를 반으로 나누고 중간 전이로 동기화 |
| | Differential Manchester | RZ + NRZ-I. 다음 비트가 0이면 시작에서 전이, 1이면 전이 없음. Manchester류의 최소 대역폭은 NRZ의 2배 |
| Bipolar | AMI | 0은 0V, 1은 +/−를 번갈아 사용 (alternate mark inversion) |
| | Pseudoternary | 반대로 0을 번갈아 반전 |

Bipolar 방식은 NRZ와 signal rate가 같으면서 DC 성분이 없다는 장점이 있습니다.

### 3.1 Multilevel (mBnL)

m비트 패턴을 L레벨 신호 n개의 패턴으로 바꾸며, 조건은 $$2^m \le L^n$$입니다(B: L=2, T: L=3, Q: L=4).

- **2B1Q**: 2비트를 4레벨 신호 1개로 보냅니다. $$S = N/4$$로 NRZ-L보다 2배 빠르며, DSL에서 씁니다.
- **8B6T**: 8비트를 3레벨 신호 6개로 보냅니다. 데이터 패턴은 $$2^8 = 256$$개, 신호 패턴은 $$3^6 = 729$$개이고 남는 패턴은 동기화·오류 검출에 씁니다. 각 패턴의 가중치는 0 또는 +1이며, +1 패턴이 연속되면 두 번째를 반전해 DC 균형을 맞춥니다. 100BASE-4T에서 사용합니다.
- **4D-PAM5**: 5레벨(−2~2, 0은 FEC용)을 4개 채널로 동시에 보내 signal rate를 $$N/8$$로 낮춥니다. 구리선 4쌍을 쓰는 기가비트 LAN에서 사용합니다.

> 강의자료에는 3의 6제곱이 478, 잉여 패턴이 222개로 되어 있지만 $$3^6 = 729$$이고 잉여 패턴은 473개가 맞습니다.

### 3.2 MLT-3

3레벨(+V, 0, −V)과 세 가지 전이 규칙을 씁니다.

1. 다음 비트가 0이면 전이하지 않습니다.
2. 다음 비트가 1이고 현재 레벨이 0이 아니면 0으로 갑니다.
3. 다음 비트가 1이고 현재 레벨이 0이면, 마지막으로 0이 아니었던 레벨의 반대로 갑니다.

## 4. Block coding

동기화와 오류 검출을 위해 중복을 더하는 방식입니다. m비트 블록을 n비트 블록($$m<n$$)으로 바꾸며, 분할·치환·결합의 3단계를 거칩니다(mB/nB coding).

**4B/5B**는 NRZ-I의 긴 0 문제를 풀기 위해 인코딩 전에 적용합니다. 각 5비트 코드는 앞쪽 0이 1개 이하, 뒤쪽 0이 2개 이하라서 연속된 0이 3개를 넘지 않습니다. 동기화 문제는 해결하지만 DC 성분 문제는 남습니다.

## 5. Scrambling

장거리 통신에서 biphase는 대역폭이 넓고, block coding + NRZ는 DC 성분 문제가 있습니다. Bipolar AMI는 대역폭이 좁고 DC 성분도 없지만, 0이 길게 이어지면 동기화가 깨집니다. 그래서 긴 0 열을 다른 패턴으로 치환합니다.

| 방식 | 치환 규칙 |
|---|---|
| B8ZS | 0 8개를 `000VB0VB`로 치환 (V: AMI 규칙 위반 펄스, B: 규칙을 지키는 펄스). bit rate는 그대로, DC 균형 유지 |
| HDB3 | 0 4개를 `000V` 또는 `B00V`로 치환. 치환 후 0이 아닌 펄스 수가 짝수가 되도록 선택 |

## 6. 아날로그-디지털 변환

### 6.1 PCM

PCM은 아날로그 신호를 디지털 **데이터**로 바꿉니다(디지털 신호가 아님). Sampling → Quantization → Encoding 순서입니다.

- **Sampling**: $$T_s$$마다 표본을 얻습니다(PAM), $$f_s = 1/T_s$$. ideal / natural / flat-top sampling이 있습니다.
- **Nyquist theorem**: 표본화율은 원 신호 최고 주파수의 2배 이상이어야 합니다.
- **Quantization**: 범위를 L개 구간으로 나누고 각 구간의 중간값으로 근사합니다. 양자화 오차는 $$-\Delta/2 \le \text{error} \le \Delta/2$$입니다.
- **Encoding**: 표본 하나를 $$n_b = \log_2 L$$ 비트 코드워드로 나타냅니다.

### 6.2 Delta Modulation

PCM이 표본마다 여러 비트를 쓰는 것과 달리, DM은 표본마다 **1비트**만 보냅니다. 변조기는 입력 아날로그 신호를 직전까지 만든 계단 모양 근사 신호와 비교해, 입력이 더 크면 1을 보내고 계단을 δ만큼 올리고, 작으면 0을 보내고 δ만큼 내립니다. 복조기는 받은 비트열로 같은 계단 신호를 다시 만들고(지연 장치와 누산), 저역 통과 필터로 매끄럽게 해 아날로그 신호를 복원합니다. δ를 신호 변화에 맞춰 바꾸는 방식이 adaptive DM입니다.

## 7. 전송 모드

- **Parallel**은 클럭마다 여러 비트를, **Serial**은 클럭마다 1비트를 보냅니다. 직렬 전송은 asynchronous, synchronous, isochronous로 나뉩니다.
- **Asynchronous**: 바이트마다 start bit(0) 1개와 stop bit(1) 1개 이상을 붙이고, 바이트 사이에 gap이 있을 수 있습니다. 바이트 수준에서만 비동기이고 비트 단위로는 동기화되어 있습니다.
- **Synchronous**: start/stop bit나 gap 없이 비트를 연속으로 보내며, 비트를 바이트로 묶는 것은 수신기의 책임입니다.

## 8. 과제: Chapter 4 연습문제

### 8.1 signal rate (P4-1)

데이터율 1Mbps, c = 1/2일 때 $$S = c \times N \times \frac{1}{r}$$로 r = 1, 1/2, 2, 4/3인 네 경우를 구하면 0.5Mbaud, 1Mbaud, 250kbaud, 375kbaud입니다.

### 8.2 라인 코딩별 신호 변화 횟수 (P4-3, P4-6, P4-8)

8비트 데이터 네 가지(0000 0000, 1111 1111, 0101 0101, 0011 0011)를 직접 파형으로 그리고, 신호 레벨이 바뀐 횟수를 세어 평균으로 대역폭을 가늠하는 문제입니다. 직전 신호는 양(+)이었다고 가정했습니다.

| 방식 | 0000 0000 | 1111 1111 | 0101 0101 | 0011 0011 | 평균 | 대역폭 ∝ |
|---|---|---|---|---|---|---|
| NRZ-L | 0 | 0 | 8 | 4 | 3 | $$\frac{3}{8}N$$ |
| Differential Manchester | 16 | 8 | 12 | 12 | 12 | $$\frac{3}{2}N$$ |
| MLT-3 | 0 | 8 | 4 | 2 (0001 1000) | 3.5 | $$\frac{7}{16}N$$ |

MLT-3의 네 번째는 0011 0011 대신 0001 1000으로 그려서 평균도 그 값으로 계산했는데, 다른 방식과 같은 0011 0011로 다시 그려야 하는 부분입니다. 차등 맨체스터는 비트마다 가운데 전이가 있어서 변화 횟수가 NRZ-L의 4배이고, MLT-3는 1이 와도 +V → 0 → −V → 0처럼 한 단계씩만 움직여 같은 1111 1111에서도 한 주기가 4비트로 길어집니다. 3.2절의 세 가지 전이 규칙이 대역폭을 줄이는 원리가 여기서 드러납니다.

![차등 맨체스터 방식으로 0000 0000과 1111 1111을 그린 파형: 신호 변화 16번과 8번]({{ '/assets/images/2021-09-28-data-communication-04-digital-transmission/hw-p4-6-differential-manchester.jpg' | relative_url }})

![MLT-3 방식으로 1111 1111, 0101 0101, 0001 1000을 그린 파형: 신호 변화 8번, 4번, 2번]({{ '/assets/images/2021-09-28-data-communication-04-digital-transmission/hw-p4-8-mlt3.jpg' | relative_url }})

### 8.3 표본화와 PCM (P4-15, P4-16, P4-17, P4-19)

| 문제 | 조건 | 답 |
|---|---|---|
| P4-15 a | 대역폭 200kHz 저역 통과 신호 | $$f_{max} = 200$$kHz → 400,000 samples/s |
| P4-15 b | 대역폭 200kHz, 최저 주파수 100kHz인 대역 통과 신호 | $$f_{max} = 300$$kHz → 600,000 samples/s |
| P4-16 | 200kHz 저역 통과 신호, 양자화 레벨 1024 | $$n_b = 10$$, bit rate = 400k × 10 = 4Mbps, SNR<sub>dB</sub> = 6.02 × 10 + 1.76 = 61.96dB, PCM 최소 대역폭 = 10 × 200kHz = 2MHz |
| P4-17 | 대역폭 200kHz, 신호 레벨 4 | Nyquist: 2 × 200k × $$\log_2 4$$ = 800kbps |
| P4-19 | 대역폭 1MHz 기저대역 채널 | NRZ-L($$B = N/2$$) 2Mbps, Manchester($$B = N$$) 1Mbps, MLT-3($$B = N/3$$) 3Mbps, 2B1Q($$B = N/4$$) 4Mbps |

P4-19를 보면 같은 1MHz 채널이라도 라인 코딩에 따라 데이터율이 4배까지 차이 납니다. 맨체스터는 동기화가 쉬운 대신 대역폭을 가장 많이 쓰고, 2B1Q는 신호 하나에 2비트를 실어 가장 적게 씁니다.
