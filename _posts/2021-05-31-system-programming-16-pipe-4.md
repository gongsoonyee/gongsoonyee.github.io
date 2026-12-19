---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 16차 Pipe (4)"
date: 2021-05-31 13:00:00 +0900
description: "시스템프로그래밍 16차. 파이프 크기와 블로킹, 디스크립터가 닫혔을 때의 read/write 동작과 SIGPIPE, O_NONBLOCK으로 하는 non-blocking 입출력, select로 여러 파이프를 동시에 감시하는 방법을 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 5월 31일

16차는 파이프 단원의 네 번째 시간입니다. 이 글은 Pipe (1)~(3) 내용의 복습에서 시작해 **블로킹을 다루는 방법**까지 정리합니다.

## 1. 복습: 파이프 크기와 블로킹

```c
int size = fcntl(p[0], F_GETPIPE_SZ);
int set  = fcntl(p[1], F_SETPIPE_SZ, new_size);
```

- 파이프가 가득 차면 `write`가 반환하지 않고 멈춥니다(read로 공간이 생기면 반환).
- 파이프가 비면 `read`가 멈춥니다(write로 데이터가 생기면 반환).

## 2. 디스크립터가 닫히면

디스크립터는 `close()`나 프로세스 종료로 닫힙니다.

| 상황                     | 결과                                             |
| ------------------------ | ------------------------------------------------ |
| **write 쪽이 모두 닫힘** | 블록된 `read()`가 0을 반환                       |
| **read 쪽이 모두 닫힘**  | write하는 프로세스가 커널로부터 `SIGPIPE`를 받음 |

첫 번째 예제는 부모가 `read`에서 기다리다가 자식이 `exit()`하면 `read`가 반환되는 모습입니다. 두 번째 예제는 4,096바이트 파이프를 'x'로 가득 채운 뒤 read 쪽을 닫습니다. `SIGPIPE`의 기본 동작은 종료이고, 사용자 함수로 처리하면 `write()`가 -1을 반환합니다.

## 3. Non-blocking read/write

블로킹 대신 오류로 처리하고 싶을 때, 또는 여러 파이프를 차례로 확인하고 싶을 때 씁니다.

```c
fcntl(p[1], F_SETFL, O_NONBLOCK); // non-blocking write
fcntl(p[0], F_SETFL, O_NONBLOCK); // non-blocking read
```

파이프가 가득 차거나 비어 있으면 멈추지 않고 -1을 반환하며 `errno = EAGAIN`(`<errno.h>`, 자원을 잠시 쓸 수 없으니 나중에 다시 시도)이 됩니다.

예제에서 부모는 3초 간격으로 msg1을 3번, 마지막에 msg2를 씁니다. 자식은 계속 `read`를 시도해 성공하면 출력하고, 0이면 write 쪽이 닫힌 것으로 보고, -1이면 "pipe empty"를 출력합니다. 출력 패턴은 실행마다 달라질 수 있습니다.

## 4. 여러 파이프 처리: select

부모가 여러 자식의 파이프를 모두 감시해야 할 때는 (1) non-blocking read + 반환값 확인 루프, 또는 (2) `select()`를 씁니다.

```c
int select(int nfds, fd_set *readfds, fd_set *writefds, fd_set *exceptfds, struct timeval *timeout);
```

- 기본적으로 블록되며, 등록한 디스크립터 중 하나가 준비되거나 timeout이 지나면 반환합니다.
- `nfds`: 가장 큰 디스크립터 번호 + 1
- 반환 후에는 **준비된 디스크립터만 집합에 남습니다.** 그래서 원래 집합을 따로 보관해 두고 매번 복사해서 넘겨야 합니다.
- 반환값: 준비된 디스크립터 수 / 오류 -1 / timeout 0

> 강의자료에는 nfds를 "디스크립터 수 + 3"으로 잡아도 된다고 되어 있는데, 이는 0/1/2(stdin/stdout/stderr) 다음부터 디스크립터가 빈틈없이 할당된 경우에만 맞습니다. 일반적으로는 가장 큰 번호 + 1을 씁니다.

| 매크로     | 기능        |
| ---------- | ----------- |
| `FD_ZERO`  | 집합 비우기 |
| `FD_SET`   | 추가        |
| `FD_CLR`   | 제거        |
| `FD_ISSET` | 포함 여부   |

예제는 자식 3개와 파이프 3개를 둡니다. 부모는 `pip[i][0]` 3개를 master 집합에 넣고 `select`로 기다리다가, 준비된 것만 `read`합니다. 끝난 자식은 `waitpid(-1, &status, WNOHANG)`으로 확인하며, -1이면 더 기다릴 자식이 없다는 뜻입니다.
