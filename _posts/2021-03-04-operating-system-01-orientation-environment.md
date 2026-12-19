---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 1차 오리엔테이션·실습 환경 구성"
date: 2021-03-04 14:00:00 +0900
description: "운영체제론 1차. 실습 진행 방식과, VirtualBox에 Ubuntu 18.04를 설치하고 리눅스 커널 5.10.8 소스를 받아 직접 빌드·설치하는 실습 환경 구성 과정을 정리했습니다."
categories: [Study]
tags: [대학교, 운영체제, 리눅스, C]
---

2021년 3월 4일

| 차시 | 주제                             | 과제                                                      |
| ---- | -------------------------------- | --------------------------------------------------------- |
| 1차  | 오리엔테이션·실습 환경 구성      |                                                           |
| 2차  | 커널 빌드                        | 과제2 커널 빌드 결과 확인                                 |
| 3차  | 시스템 콜과 커널 모듈            | 과제3 시스템 콜 추가·모듈 사용                            |
| 4차  | 커널 연결 리스트                 | 과제4 생일 목록 커널 모듈                                 |
| 6차  | Simple Shell                     | 과제5 간단한 UNIX 쉘                                      |
| 7차  | 프로세스 트리 순회·스도쿠 검증기 | 과제6 프로세스 트리 순회, 과제7 다중 스레드 스도쿠 검증기 |
| 11차 | ptrace                           | 과제8 시스템 콜 추적, 과제9 프로세스 해킹                 |
| 12차 | 다중 스레드 정렬                 | 과제10 다중 스레드 합병 정렬                              |
| 기말 | 스케줄러 구현                    | 기말대체과제                                              |
| 특강 | 임베디드 시스템과 리눅스         |                                                           |
| 조별 | Linux·Solaris 스케줄러           | 조별 보고서                                               |

운영체제론 실습은 리눅스 커널을 직접 빌드하고 고쳐 보는 과제 중심 수업입니다. 1차는 진행 방식과 실습 환경 구성을 다룹니다.

## 1. 실습 진행 방식

| 단계                   | 내용                                                          |
| ---------------------- | ------------------------------------------------------------- |
| 프로젝트 설명(약 20분) | 이론 시간 내용 요약, 구현용 예제 코드 설명, PBL 프로젝트 설명 |
| 프로젝트 수행          | 팀별 논의·수행                                                |
| 결과물 평가            | 팀별 결과 평가 및 이해도 확인 질문                            |

## 2. 실습 환경 구성 순서

1. Ubuntu 18.04(bionic) 이미지 다운로드
2. VirtualBox 다운로드. 가상화가 꺼져 있으면 BIOS(CMOS)에서 Virtualization Technology를 enable합니다.
3. Ubuntu 설치
   - 종류 Linux / 버전 Ubuntu(64-bit), RAM 2048MB 이상(4096MB 권장)
   - 새 가상 하드디스크: VDI, 동적 할당, 40GB(커널 빌드에 공간이 많이 필요)
   - "Erase disk and install Ubuntu"로 설치
4. 커널 압축본 다운로드(kernel.org 또는 wget)
5. 커널 빌드·설치

## 3. 커널 빌드·설치 명령

```bash
wget https://cdn.kernel.org/pub/linux/kernel/v5.x/linux-5.10.8.tar.xz
tar xvf linux-5.10.8.tar.xz
cd linux-5.10.8
cp -v /boot/config-$(uname -r) .config          # 현재 OS의 설정 재사용
sudo apt-get install build-essential libncurses-dev bison flex libssl-dev libelf-dev
make menuconfig                                   # 커널 설정
make -j $(nproc)                                  # 전체 CPU 수만큼 병렬 컴파일
sudo make modules_install                         # 모듈 설치
sudo make install                                 # 커널 설치
sudo reboot
uname -mrs                                        # → Linux 5.10.8 x86_64
```

재부팅 후 `uname -mrs` 결과가 `Linux 5.10.8 x86_64`이면 새 커널로 부팅된 것입니다. 다음 실습 주제는 커널 모듈 프로그래밍입니다.
