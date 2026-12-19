---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 8차 Process System Calls"
date: 2021-04-26 13:00:00 +0900
description: "시스템프로그래밍 8차. fork/wait 복습과 exec 계열(execl, execv, execlp, execvp)이 프로세스의 프로그램을 교체하는 방식, fork + exec 조합을 정리하고, mkdir -p 구현과 fork·execvp·waitpid를 다룬 실습 5를 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 4월 26일

8차는 `fork`로 복사만 하는 데서 한 걸음 나아가, 프로세스 안의 프로그램을 **교체**하는 exec 계열 system call을 다룹니다.

## 1. 복습: fork와 wait

- `fork`: 호출자(부모)가 자신의 복사본(자식)을 만들고, 둘 다 fork 직후부터 진행합니다. 반환값으로 구분합니다(자식 0, 부모는 자식 pid).
- 부모와 자식은 독립적으로 진행됩니다. 자식 쪽 코드가 다시 `wait`이나 `fork`를 재귀적으로 호출하지 않도록 분기를 잘 나눠야 합니다.
- `wait`: 부모가 그 지점에서 멈추고, 자식이 끝나면 다시 진행합니다. 끝난 자식의 pid, 자식이 없으면 -1을 반환합니다.

## 2. exec 계열

같은 코드를 복사하는 것만으로는 쓸모가 적어서 Unix는 exec 계열을 제공합니다. exec는 새 프로세스를 만들지 않고, **호출한 프로세스의 프로그램을 새 프로그램으로 교체**합니다.

| 함수               | 형태                                                        |
| ------------------ | ----------------------------------------------------------- |
| `execl`            | `execl(char *path, char *arg0, ..., char *argn, (char *)0)` |
| `execv`            | `execv(char *path, char *argv[])`                           |
| `execlp`, `execvp` | 경로 대신 프로그램 이름을 받아 `PATH`에서 찾음              |

```c
execl("/bin/ls", "ls", "-l", (char *)0);
printf("execl failed to run ls\n");   // 실패했을 때만 실행됨
```

exec가 성공하면 원래 코드로 돌아오지 않으므로, 그 다음 줄은 실패했을 때만 실행됩니다. `execv`라면 `argv[] = {"ls", "-l", (char *)0}`처럼 배열로 넘깁니다.

## 3. fork와 exec 조합

exec만 쓰면 원래 프로그램이 사라집니다. 그래서 fork로 새 프로세스를 만든 뒤 **자식에서** exec하면, 원래 프로세스는 유지하면서 다른 프로그램을 실행할 수 있습니다.

```c
pid_t pid = fork();
if (pid < 0)        { /* fork 실패 */ }
else if (pid == 0)  { execl("/bin/ls", "ls", "-l", (char *)0); /* 실패 시에만 아래 실행 */ }
else                { wait(NULL); /* 부모는 ls 종료 대기 */ }
```

흐름은 fork 전 원래 프로세스 → fork 후 부모·자식 → 자식이 exec로 `ls`가 됨 → `ls`가 끝나면 부모가 wait에서 깨어남입니다. 셸이 명령을 실행하는 방식이 바로 이것입니다.

## 4. 실습: mkdir -p 구현, fork, exec

**상위 디렉터리까지 만드는 mkdir.** 일반 `mkdir`은 상위 디렉터리가 없으면 실패합니다. `errno`로 "상위 디렉터리 없음" 오류를 구분하고, 상위부터 차례로 만들도록 구현했습니다. 쓰인 함수는 다음과 같습니다.

- `char *strrchr(const char *s, int c)`: s에서 c가 **마지막으로** 나오는 위치(없으면 NULL). 처음 위치는 `strchr`
- `char *strdup(const char *s)`: s를 복사한 새 문자열의 포인터

**exec 이름의 규칙.** 함수 이름에 붙은 글자로 인자 전달 방식을 알 수 있습니다.

| 글자 | 의미                                     |
| ---- | ---------------------------------------- |
| `l`  | argv를 `char *`로 하나씩 나열            |
| `v`  | `char *[]` 배열로 한 번에                |
| `e`  | 환경변수를 함께 전달                     |
| `p`  | `PATH`를 참조하므로 절대경로가 필요 없음 |

`execve`를 제외한 나머지는 `execve`를 감싼 함수입니다. 실패하면 -1을 반환하지만, 보통은 부모가 status와 `WIFEXITED`, `WIFSIGNALED` 같은 매크로로 오류를 처리합니다.

**fork + exec 실습.** `pid == 0`인 쪽(자식)에서 `execvp`로 정해진 명령을 실행하고, exec 뒤의 `perror`는 실패했을 때만 실행되게 했습니다. 부모는 `waitpid`로 자식이 끝날 때까지 기다린 뒤 자식 정보를 출력합니다. `execvp`는 입력 문자열을 `strtok`으로 잘라 실행하는 용도로 많이 쓰이는데, 이번 실습은 정해진 명령만 실행했습니다.
