---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 1차 Shell, vi"
date: 2021-03-08 13:00:00 +0900
description: "시스템프로그래밍 1차. 커널·셸·유틸리티의 관계와 셸의 종류, vi 편집기의 두 가지 모드를 정리하고, VirtualBox에 Ubuntu를 설치해 실습 환경을 만든 실습 1을 함께 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 3월 8일

| 차시 | 주제                     | 실습                     |
| ---- | ------------------------ | ------------------------ |
| 1차  | Shell, vi                | 실습1 실습 환경 구축     |
| 2차  | gcc, Makefile            | 실습2 vim·gcc·make       |
| 3차  | Directory, File          |                          |
| 4차  | File I/O Primitives      | 실습3 파일 system call   |
| 5차  | Other I/O Primitives     |                          |
| 6차  | Permission, Link, stat   | 실습4 mode·umask·chmod   |
| 7차  | Process                  |                          |
| 8차  | Process System Calls     | 실습5 mkdir -p·fork·exec |
| 9차  | Process & Variables      |                          |
| 10차 | Signal (1)               | 실습6 Signal             |
| 11차 | Signal (2)               |                          |
| 12차 | Signal (3) 중간고사 복습 |                          |
| 16차 | Pipe (4)                 |                          |
| 18차 | Record Locking (1)       |                          |
| 19차 | Record Locking (2)       |                          |
| 20차 | Message Queue (1)        |                          |
| 21차 | Message Queue (2)        |                          |
| 22차 | Shared Memory (1)        |                          |
| 23차 | Shared Memory (2)        | Shared Memory 실습       |
| 24차 | Socket (1)               |                          |
| 25차 | Socket (2)               |                          |
| 26차 | Socket (3)               |                          |

1차는 본격적인 시스템 프로그래밍에 앞선 준비 단원으로, 매일 쓰게 될 **셸**과 **vi 편집기**를 다룹니다.

## 1. 셸의 구조

| 구성 요소 | 역할                                                                       |
| --------- | -------------------------------------------------------------------------- |
| Kernel    | 하드웨어와 직접 상호작용하고 system call 인터페이스를 제공                 |
| User      | 하드웨어를 직접 조작할 수 없고, 프로그램·스크립트를 실행하거나 명령을 입력 |
| Shell     | 사용자 명령을 해석하고, 내장 유틸리티를 제공하며, 다른 유틸리티를 실행     |
| Utilities | 수많은 명령어 프로그램                                                     |

셸은 사용자와 커널 사이에서 명령을 해석해 실행하는 프로그램입니다. 명령이 셸 자체에 내장된 것(built-in)이면 직접 실행하고, 그렇지 않으면 해당 유틸리티를 실행해 제어를 넘깁니다. 기말 프로젝트에서 이런 셸 프로그램을 직접 구현하게 된다는 예고도 있었습니다.

## 2. 셸 사용 예

로그인하면 셸이 실행되어 명령 프롬프트에서 입력을 기다립니다. 셸은 백그라운드에서 계속 실행되고 있는 하나의 프로세스입니다.

- `echo`: 한 줄 텍스트 출력(bash 내장 명령)
- `man`: 온라인 매뉴얼. 가장 유용한 명령입니다.
- `cd`(디렉터리 이동), `ls`(목록 보기), `cat`(파일 내용을 표준 출력으로)

## 3. 셸의 종류

| 셸     | 특징                      |
| ------ | ------------------------- |
| `sh`   | Bourne shell, 가장 기본   |
| `csh`  | C shell                   |
| `ksh`  | Korn shell, sh 확장       |
| `tcsh` | csh 확장                  |
| `bash` | Linux 표준, sh·ksh와 호환 |

사용자의 로그인 셸은 `/etc/passwd`에 기록되어 있고 `chsh`로 바꿀 수 있습니다.

## 4. vi 편집기

Unix의 대표 편집기는 vi(vim)와 emacs이고, 수업에서는 vi를 씁니다. vi는 하위 편집기 ex의 전체 화면 인터페이스로, 두 가지 모드로 동작합니다.

- **명령 모드**(기본): 커서 이동, 화면 스크롤, 패턴 검색, 삭제, 잘라내기·붙여넣기, 실행 취소 같은 명령을 입력합니다. `i`를 누르면 입력 모드로 바뀝니다.
- **입력 모드**: 입력한 내용이 그대로 들어갑니다. `esc`로 명령 모드에 돌아옵니다.

저장과 종료는 명령 모드에서 `:w`(저장), `:q`(종료), `:wq`(저장 후 종료)로 합니다.

다음 시간에는 작성한 코드를 실행 파일로 바꾸는 컴파일러를 다룹니다.

## 5. 실습: 실습 환경 구축

실습은 Linux 기반으로 진행하며, VirtualBox 가상머신에 Ubuntu 18.04(desktop amd64)를 설치해 사용합니다.

1. VirtualBox에서 "새로 만들기" → 종류 Linux, 버전 Ubuntu (64-bit)
2. 메모리: PC 메모리가 8GB면 2048MB, 16GB면 4096MB
3. 새 가상 하드 디스크 → VDI → 고정 크기 권장(공간이 부족하면 동적 할당), 20GB 이상
4. 가상머신 광학 디스크에 내려받은 iso를 넣고 시작
5. 언어 English → Install Ubuntu → 키보드 기본값 → **Minimal installation** → Erase disk and install Ubuntu → 계정 입력 → 설치 후 재시작

전체 화면이 이상하면 "장치 > 게스트 확장 CD 이미지 삽입"으로 게스트 확장을 설치합니다. 셸은 bash를 쓰고, 패키지 매니저는 `apt`입니다. gcc 등은 `build-essential` 패키지에 들어 있으므로 먼저 설치합니다.

```bash
sudo apt install build-essential
```
