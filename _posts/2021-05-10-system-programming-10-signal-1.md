---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 10차 Signal (1)"
date: 2021-05-10 13:00:00 +0900
description: "시스템프로그래밍 10차. 가장 원시적인 IPC인 signal의 개념과 기본 동작, sigset_t 시그널 집합 함수, sigaction으로 핸들러를 등록하는 방법을 정리하고, kill과 sigaction으로 SIGINT를 처리한 실습 6을 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 5월 10일

10차부터 프로세스 간 통신(IPC)에 들어갑니다. 첫 주제는 가장 원시적인 IPC인 **signal**입니다.

## 1. Signal 개요

signal은 프로세스에 무언가 일어났음을 알리는 **한 방향 알림**입니다.

- 보내는 주체: 커널, HW/SW 예외, 사용자 인터럽트, 다른 프로세스, 자기 자신
- 받은 프로세스의 처리: 종료(대개 기본값), 무시, 사용자 정의 동작

예를 들어 키보드에서 `Ctrl+C`를 누르면 (1) 커널이 인터럽트 문자를 인식하고 (2) 프로세스들에 `SIGINT`를 보내며 (3) 일반 실행 파일은 종료되고 셸은 무시합니다.

## 2. 여러 가지 signal

signal은 복잡한 정보를 담지 못하고, 이름이 곧 목적입니다(`<signal.h>`). 대부분 커널이 특정 오류를 알릴 때 씁니다. 기본 동작은 (i) 종료, (ii) 종료 + core dump, (iii) 무시, (iv) 정지, (v) 재개 중 하나입니다. 예로 `SIGINT`(인터럽트 키), `SIGQUIT`(`Ctrl+\`, core dump와 함께 종료), `SIGUSR1/2`(사용자 정의)가 있습니다.

## 3. Signal 처리와 signal set

처리 방식은 (1) 기본 동작, (2) 무시하고 계속 진행, (3) 사용자 정의 동작 세 가지입니다. 처리할 signal 목록은 **signal set**(`sigset_t`)으로 표현하며, 보통 system call 인자로 넘깁니다.

| 함수                       | 기능             |
| -------------------------- | ---------------- |
| `sigemptyset(&set)`        | 빈 집합          |
| `sigfillset(&set)`         | 모든 signal 포함 |
| `sigaddset(&set, signo)`   | 추가             |
| `sigdelset(&set, signo)`   | 제거             |
| `sigismember(&set, signo)` | 포함 여부        |

## 4. sigaction

```c
int sigaction(int signum, const struct sigaction *act, struct sigaction *oldact);
```

signum에 대한 동작을 act로 바꾸고, 기존 동작을 oldact로 돌려줍니다. signal이 도착하기 **전에** 호출해야 효과가 있습니다.

| 필드          | 의미                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------- |
| `sa_handler`  | `SIG_DFL`(기본), `SIG_IGN`(무시), 사용자 정의 함수 포인터                                |
| `sa_mask`     | 핸들러 실행 중 블록할 signal 집합                                                        |
| `sa_flags`    | 처리 방식을 바꾸는 플래그. 예: `SA_RESETHAND`(핸들러를 한 번 호출한 뒤 `SIG_DFL`로 복원) |
| `sa_restorer` | 응용에서는 사용하지 않음                                                                 |

## 5. 예제

기본적으로 `SIGINT`는 프로세스를 종료합니다. 사용자 함수 `catchint()`를 핸들러로 등록하면 Ctrl+C를 눌렀을 때 종료하는 대신 그 함수가 실행됩니다.

```c
static struct sigaction act;
act.sa_handler = catchint;     // 사용자 정의 함수
sigfillset(&(act.sa_mask));    // 핸들러 실행 중 모든 signal 블록
sigaction(SIGINT, &act, NULL);
```

`act.sa_handler = SIG_IGN`이면 무시, `SIG_DFL`이면 기본 동작으로 되돌립니다. 여러 signal(예: `SIGINT`와 `SIGQUIT`)을 함께 무시할 수도 있습니다.

## 6. 실습: kill과 sigaction

실습에서는 signal을 "프로세스에 사건 발생을 비동기적으로 알리는 소프트웨어 인터럽트이며, signal handler가 처리한다"고 정리했습니다.

```c
#include <sys/types.h>
#include <signal.h>
int kill(pid_t pid, int sig);
```

pid 값에 따라 signal을 받는 대상이 달라집니다.

1. 양수: 그 pid의 프로세스
2. -1이 아닌 음수: 프로세스 그룹 ID가 pid의 절댓값인 그룹의 모든 프로세스
3. 0: 호출한 프로세스와 같은 그룹의 모든 프로세스
4. -1: 호출 프로세스가 보낼 권한이 있는 모든 프로세스

> 실습 자료에는 2번이 "pid의 절댓값 프로세스가 속한 그룹"으로 되어 있지만, 정확히는 프로세스 그룹 ID가 그 값인 그룹입니다.

`sigaction`의 oldact는 이전 핸들러 정보를 받으며, 필요 없으면 0(NULL)을 넘깁니다. 실습 과제는 Ctrl+C(`SIGINT`)를 받으면 메시지를 출력하고 종료하는 프로그램을 작성하는 것이었습니다.
