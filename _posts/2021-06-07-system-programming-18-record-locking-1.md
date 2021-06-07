---
layout: post
title: "[시스템프로그래밍] 18차_Record Locking (1)"
date: 2021-06-07 13:00:00 +0900
description: "시스템프로그래밍 18차. Mini Shell 과제의 조건, mkfifo로 만드는 named pipe(FIFO)와 open 블로킹, 익명 파이프 단원 요약, 그리고 record locking이 필요한 이유를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 리눅스, C ]
---

2021년 6월 7일 · @gongsoonyee

18차는 파이프 단원을 named pipe로 마무리하고, 동기화 수단인 **record locking**을 소개합니다. record locking의 세부 사용법은 다음 차시에 같은 슬라이드로 이어지므로, 여기서는 도입부만 다룹니다.

## 1. Assignment #2: Mini Shell 조건

- skeleton 코드를 수정하되, 채점을 위해 함수 인터페이스(인자, 반환형)는 바꾸지 않습니다. 함수 내부 자료구조는 자유입니다.
- 버퍼 크기는 고정으로 가정하고 예외 상황은 고려하지 않습니다: 입력 최대 100바이트, 인자 최대 5개, 인자당 최대 20바이트
- pipe 명령은 구현하지 않아도 됩니다(다음 과제가 될 수 있음).

## 2. Named Pipe (FIFO)

일반 파이프는 (1) 부모-자식 관계의 프로세스만 연결할 수 있고, (2) 관련 프로세스가 살아 있는 동안만 유지된다는 단점이 있습니다. Named pipe는 파일처럼 이름을 가지고 프로세스가 끝나도 남아 있으며, 파일처럼 `open`해서 씁니다.

```c
int mkfifo(const char *pathname, mode_t mode); // 실제 권한 = mode & ~umask, 성공 0 / 실패 -1
```

예제는 현재 디렉터리에 FIFO `sysprog`를 만들고(이미 있으면 그냥 진행) `O_RDWR`로 엽니다. `ls -l`로 보면 종류가 `p`, 권한이 0600입니다.

FIFO의 `open()`은 다른 프로세스가 반대쪽으로 open할 때까지 **블록**됩니다. 블록이 풀리는 경우는 셋입니다.

1. 다른 프로세스가 읽기/쓰기로 open(예제 reader.c / writer.c)
2. `O_RDWR`로 open(자신이 읽기·쓰기를 모두 함)
3. `O_NONBLOCK`으로 open. 쓰기용으로 열 때 읽는 쪽이 없으면 -1을 반환하고 `errno = ENXIO`

receiver.c / sender.c 예제로 서로 관계없는 두 프로그램이 FIFO로 통신하는 것을 확인했습니다.

## 3. 익명 파이프 단원 요약

| 주제 | 핵심 |
|---|---|
| 생성 | 부모-자식 사이. `pipe()`로 read/write 디스크립터 생성, `fork()`로 상속(안 쓰는 쪽은 닫는 것이 좋음) |
| 크기 | 고정. `F_GETPIPE_SZ`/`F_SETPIPE_SZ`. 비면 read, 가득 차면 write가 블록 |
| 반대쪽이 닫힘 | read는 0 반환 / write는 -1 + `SIGPIPE`(기본 동작 종료) |
| Non-blocking | `fcntl(fd, F_SETFL, O_NONBLOCK)` → -1, `errno = EAGAIN` |
| 여러 파이프 | `select()`와 `fd_set` 매크로(준비된 디스크립터만 남음) |

## 4. Record Locking 도입

record locking은 파일 안의 지정한 범위(record)에 대한 동시 접근을 막는 방법입니다. 왜 필요한지 두 가지 예를 듭니다.

- **예약 시스템**: 남은 좌석이 1개일 때 A와 B가 동시에 n=1을 읽고 각자 예약해서 n=0을 씁니다. 실제로는 n=-1, 즉 한 명은 예약에 실패해야 합니다.
- **은행 시스템**: 잔액 100달러에 A는 20달러, B는 10달러를 동시에 입금합니다. 130달러가 되어야 하는데 나중에 쓴 쪽이 이겨 110달러가 됩니다.

잠금에는 write lock(배타적)과 read lock(공유)이 있고, `fcntl(fd, F_GETLK | F_SETLK | F_SETLKW, struct flock *)`과 `l_type`, `l_whence`/`l_start`/`l_len`으로 다룹니다. 자세한 내용은 19차에서 정리합니다.
