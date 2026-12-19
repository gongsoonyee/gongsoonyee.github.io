---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 12차 Signal (3)"
date: 2021-05-24 13:00:00 +0900
description: "시스템프로그래밍 12차. signal을 보내는 kill, raise, alarm과 alarm이 sleep과 다른 점을 정리하고, 중간고사 형식·범위와 예제 문제 풀이, 전반부 단원 요약을 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
math: true
---

2021년 5월 24일

12차는 signal을 **보내는** 쪽의 system call을 마무리하고, 중간고사 대비 복습을 합니다.

## 1. kill

`kill(pid, sig)`는 지정한 프로세스에 signal을 보냅니다.

- 예 1: 자식은 `SIGINT` 핸들러를 등록하고 `sleep` 중이고, 부모가 `kill(child, SIGINT)`를 보냅니다.
- 예 2: 부모와 자식이 `SIGUSR1`을 주고받습니다. 자식은 1초 `sleep` → 부모에게 `SIGUSR1` → `pause()`, 부모는 `pause()` → 1초 `sleep` → 자식에게 `SIGUSR1` 순서입니다. `pause()`는 signal이 올 때까지 멈춥니다.

## 2. raise

`raise(sig)`는 자기 자신에게 signal을 보냅니다. 예제에서는 자식이 자신에게 `SIGINT`를 보냅니다.

## 3. alarm

`alarm(sec)`는 sec초 뒤 자신에게 `SIGALRM`을 보냅니다. `sleep()`은 그 자리에서 멈추지만, `alarm()`은 예약만 하고 **계속 진행**합니다. 그래서 제한 시간 안에 끝내야 하는 작업에 유용합니다.

예제는 5초 안에 입력이 없으면 `SIGALRM`이 발생하고, 입력이 있으면 기회를 다시 주는 방식으로 최대 5회 반복합니다.

## 4. 중간고사 형식과 범위

| 유형        | 배점            |
| ----------- | --------------- |
| True/False  | 2점 × 15 = 30점 |
| 단순 객관식 | 5점 × 6 = 30점  |
| 복합 객관식 | 8점 × 5 = 40점  |

범위는 준비 단원(셸, 명령어, gcc, vi), File I/O(open/read/write/lseek/unlink/fcntl, 권한, 링크), Process(fork/wait/execl/exit, 프로세스 간 변수·파일), Signal(sigaction, sigprocmask, kill/raise/alarm)입니다.

## 5. 예제 문제와 해설

- (T/F) `creat("text", 0644)`가 성공하면 모든 사용자가 항상 읽을 수 있다 → **F**. 실제 권한은 `mode & ~umask`이므로 umask에 따라 달라집니다.
- (T/F) `getpid()` 값은 프로그램을 실행할 때마다 바뀔 수 있다 → **T**. 새 프로세스마다 새 PID가 할당됩니다(실행 중에는 바뀌지 않음).
- (T/F) fork 성공 후 전역 변수를 부모와 자식이 공유한다 → **F**. 메모리가 복사되어 따로 존재합니다.
- (객관식) fork 시 자식이 상속받지 **않는** 것은? (A) user ID (B) process ID (C) open fd (D) 전역 변수 → **(B)**. 모든 프로세스는 고유한 PID를 가집니다.
- (객관식) 다음 코드에서 원래 프로세스를 포함한 총 프로세스 수는?

```c
for (i = 0; i < 3; i++) fork();
```

→ **(C) 8**. 반복할 때마다 모든 프로세스가 fork하므로 수가 2배가 되어 $$2^3 = 8$$입니다.

## 6. 전반부 단원 요약

| 단원     | 핵심                                                                                                            |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| 준비     | 셸(사용자↔커널 인터페이스이자 하나의 프로세스), vi(두 모드), gcc(4단계), Makefile(파일 의존성)                  |
| 파일     | creat/unlink/stat, open/close/fcntl, 접근 모드, read/write, lseek(offset), 권한(0XXX)과 umask, 하드/심볼릭 링크 |
| 프로세스 | pid/ppid, fork/exit, wait, execl, fork+execl, 변수는 공유 안 함, 파일은 공유                                    |
| 시그널   | 한 방향 알림, sigaction(SIG_DFL/SIG_IGN/사용자 함수), sigprocmask, kill/raise/alarm                             |
