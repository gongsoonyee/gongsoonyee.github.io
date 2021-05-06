---
layout: post
title: "[운영체제론] 초청 강연_임베디드 시스템과 리눅스"
date: 2021-05-06 14:00:00 +0900
description: "운영체제론 초청 강연. 32bit 임베디드 시스템에 OS가 필요한 이유, 개발 시스템과 타깃 시스템의 관계에서 리눅스가 갖는 장점, 저사양 IoT용 OpenWrt, XIP와 임베디드 장치의 부팅 순서를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 운영체제, 리눅스, C ]
---

2021년 5월 6일 · @gongsoonyee

학기 중 초청 강연으로 "왜 리눅스가 모바일·IoT OS의 핵심이 되었는가"를 들었습니다. 수업에서 데스크톱 리눅스 커널을 다뤘다면, 이 강연은 같은 리눅스가 작은 장치에서 어떻게 쓰이는지를 보여 줍니다.

## 1. 단순 시스템과 32bit 시스템

| | 단순(8~16bit) | 32bit |
|---|---|---|
| 메모리 | 8KB flash, 256B RAM, 128B EEPROM | 4MB~TB NOR/NAND flash, 32MB~4GB RAM |
| 앱 | 단일 작업 | 다중 앱·멀티태스킹, 자원 관리 |
| 주변장치 | UART, SPI, GPIO, ADC, PWM, Timer, INT | + Ethernet MII, SDRAM, I2S/I2C, NAND/SDHC, PCIe, USB, DMA |
| SW | 단순 C 코드, 함수 호출로 작업 전환, IO 직접 제어 | 복잡한 프로토콜 구현 필요 |

8~16bit 시스템은 OS 없이 단일 작업과 단순한 드라이버로 충분합니다. 하지만 32bit 시스템은 TCP/IP, USB, NAND 같은 복잡한 프로토콜을 다뤄야 합니다. 경량 TCP/IP 구현(uC/IP)만 해도 약 1.1MB, 120개 파일입니다. 프로토콜과 앱이 늘어나면 멀티태스킹과 라이브러리·패키지를 제공하는 OS가 필요해집니다.

## 2. 개발 시스템과 타깃 시스템

| 관계 | 방식 |
|---|---|
| Dev = Target | edit/compile/run/debug를 한 기계에서 |
| Dev ≠ Target | 개발 PC에서 컴파일하고 바이너리를 타깃에 복사해 실행(시뮬레이터 활용) |
| Dev ≈ Target | 프로세서·IO는 다르지만 OS가 같음. 크로스 컴파일하고, 초기 실행·디버그는 개발 시스템에서 |

리눅스는 세 번째 방식을 가능하게 합니다. 프로세서에 독립적이고 이식성이 높아 IoT부터 슈퍼컴퓨터까지 돌아가며, 다양한 하드웨어 지원, 풍부한 프로토콜 스택, GPL 소스 패키지를 갖추고 있습니다. 그래서 타깃 장치가 없어도 개발 PC의 리눅스에서 앱을 먼저 개발·테스트할 수 있습니다.

## 3. OpenWrt

OpenWrt는 저전력 32bit 프로세서, 32/64MB 정도의 DRAM, 8/16MB 정도의 flash를 가진 장치용 경량 리눅스입니다. kernel(~4.14) + uClibc/musl + busybox + 소형 패키지로 이루어지며, 50개 이상의 플랫폼과 수천 종의 기기에 포팅되어 있습니다.

예로 든 MT7620(MediaTek의 MIPS 24KEc SoC)은 SDHC, USB, PCIe, WLAN, Ethernet, SPI, NAND, GPIO를 모두 리눅스에서 지원합니다. 저가 SoC와 오픈소스의 조합이 효율적인 IoT 플랫폼이 된 사례입니다(예: VoCore).

## 4. OS 부팅과 XIP

**XIP(eXecute In Place)**는 저장장치의 코드를 RAM에 복사하지 않고 그 자리에서 실행하는 것입니다. 그러려면 CPU 메모리 맵에 주소/데이터 버스로 직접 연결되어 있고, 랜덤 읽기가 빠르며, 이미지가 수정되지 않아야 합니다.

| XIP 가능 | XIP 불가 |
|---|---|
| ROM, NOR flash(비휘발), RAM(휘발) | HDD, SSD, NVMe |

부팅은 이렇게 진행됩니다.

1. ROM/flash에서 XIP 코드 실행
2. 부트로더를 RAM에 복사
3. 부트로더가 커널을 RAM에 복사(압축 해제)하고 엔트리로 점프
4. 커널이 dev FS와 스토리지를 마운트하고 init 실행

임베디드 장치에서는 flash에서 u-boot가 실행되어 커널 압축을 풀고 커널을 시작합니다. 강연에서는 표준 구성과 Qualcomm 구성의 플래시 레이아웃 예시도 보여 주었는데, 세부 내용은 여기서 다루지 않습니다.
