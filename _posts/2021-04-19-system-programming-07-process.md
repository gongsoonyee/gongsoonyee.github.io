---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 7차_Process"
date: 2021-04-19 13:00:00 +0900
description: "시스템프로그래밍 7차. 프로그램과 프로세스의 차이, context switching으로 여러 프로세스가 동시에 도는 것처럼 보이는 원리, pid/ppid, fork로 자식 프로세스를 만들고 wait로 기다리는 방법을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 리눅스, C ]
---

2021년 4월 19일 · @gongsoonyee

7차부터 과목의 두 번째 축인 **프로세스**로 넘어갑니다.

## 1. Program vs Process

- **Program**: 하고 싶은 일을 기술한 것. 디스크에 있는 실행(또는 소스) 파일입니다.
- **Process**: 그 일을 실제로 수행하는 **실행 중인 프로그램**(task)입니다. CPU, RAM, 디스크 자원을 씁니다.

프로세스 = 코드(프로그램) + 실행 시간 데이터(전역/지역/동적) + CPU 레지스터입니다. `ps aux`로 현재 프로세스들을 볼 수 있습니다.

## 2. Unix의 다중 프로세스와 context switching

시스템용 프로세스, 사용자 프로세스, 여러 사용자가 있으니 프로세스 수는 CPU 수보다 훨씬 많습니다. OS 스케줄러는 한 번에 하나를 CPU에 올리고, 정책에 따라 아주 짧은 주기로 다른 프로세스와 교체합니다. 이것이 **context switching**이고, context는 프로세스 실행 상태의 스냅샷입니다. 교체가 충분히 빨라서 모든 프로세스가 동시에 실행되는 것처럼 보입니다.

앞으로 다룰 프로세스 주제는 process ID, 관련 system call(생성·변환·동기화·종료), 파일 관련 문제, IPC(signal, pipe, 고급 IPC)입니다.

## 3. Process ID

모든 프로세스에는 고유한 **pid**와, 자신을 만든 부모의 **ppid**가 있습니다.

```c
#include <unistd.h>
pid_t getpid(void);
pid_t getppid(void);
```

`pid_t`는 `<sys/types.h>`에 정의된 부호 있는 정수형입니다. 같은 프로그램을 셸에서 연속 실행하면 pid는 매번 바뀌지만 ppid는 그대로입니다. 부모가 둘 다 같은 셸이기 때문입니다.

## 4. fork

```c
pid_t fork(void);
```

부모의 메모리 이미지를 복사해 자식 프로세스를 만듭니다. 자식은 부모와 같은 코드를 가지며, 둘 다 `fork()` 호출 **다음 지점부터** 실행을 이어 갑니다.

- 자식에게는 0, 부모에게는 자식의 pid, 실패 시 -1을 반환합니다.
- 이 반환값으로 분기해서 부모와 자식이 서로 다른 코드를 실행하게 합니다.

```c
pid_t pid = fork();
if (pid == 0)      { /* child */ }
else if (pid > 0)  { /* parent */ }
else               { /* fork 실패 */ }
```

## 5. wait

부모가 먼저 끝나고 자식은 아직 실행 중인 경우가 생길 수 있어서 동기화가 필요합니다.

```c
#include <sys/wait.h>
pid_t wait(int *status);
```

자식 하나가 끝날 때까지 호출자를 멈춥니다. 끝난 자식의 pid를 반환하고, 기다릴 자식이 없으면 -1입니다. status에는 자식의 종료 상태가 담깁니다. 예제에서는 자식이 `sleep(3)`을 해도 부모가 `wait` 지점에서 자식 종료를 기다린 뒤에 출력합니다.
