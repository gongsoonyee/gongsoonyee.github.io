---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 19차 Record Locking (2)"
date: 2021-06-14 13:00:00 +0900
description: "시스템프로그래밍 19차. write lock과 read lock, fcntl과 struct flock으로 잠금을 걸고 푸는 방법, F_SETLKW와 F_SETLK의 차이와 예제에서 얻는 교훈을 정리하고, 고급 IPC 일정과 msgget을 소개했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 6월 14일

19차는 18차에서 도입한 **record locking**을 `fcntl`로 실제로 거는 방법을 다루고, 고급 IPC의 첫 주제인 message queue를 시작합니다.

## 1. 두 종류의 잠금

예약 시스템이나 은행 시스템처럼 여러 프로세스가 같은 record를 동시에 읽고 쓰면 잘못된 결과가 나옵니다(18차 참고). 이를 막는 잠금은 두 가지입니다.

| 잠금                       | 잠근 프로세스               | 다른 프로세스                              |
| -------------------------- | --------------------------- | ------------------------------------------ |
| **Write lock** (exclusive) | 그 record를 읽고 쓸 수 있음 | 접근도, 어떤 잠금도 할 수 없음             |
| **Read lock** (shared)     | 읽기                        | 읽기와 read lock은 가능, write lock은 불가 |

## 2. fcntl로 잠금

```c
int fcntl(int fd, int cmd, struct flock *ldata);
```

- **fd**: write lock은 `O_WRONLY`/`O_RDWR`, read lock은 `O_RDONLY`/`O_RDWR`로 연 파일이어야 합니다.
- **cmd**

| cmd        | 동작                                 |
| ---------- | ------------------------------------ |
| `F_GETLK`  | 잠금 정보 조회                       |
| `F_SETLK`  | 잠금 설정·해제. 불가능하면 바로 반환 |
| `F_SETLKW` | 잠금 설정. 불가능하면 sleep하며 대기 |

- **struct flock**
  - `l_type`: `F_RDLCK`, `F_WRLCK`, `F_UNLCK`(해제)
  - `l_whence` + `l_start` + `l_len`: 대상 record. 예: `SEEK_CUR` 기준 `l_start = 7`, `l_len = 5`
  - `l_pid`: `F_GETLK`일 때 잠금을 건 프로세스의 pid

## 3. 사용 예

```c
fd = open("file", O_RDWR);
ldata.l_type = F_WRLCK; ldata.l_whence = SEEK_SET;
ldata.l_start = 5; ldata.l_len = 5;
fcntl(fd, F_SETLKW, &ldata);   // 배타적 접근
/* ... record 읽기/쓰기 ... */
ldata.l_type = F_UNLCK;
fcntl(fd, F_SETLK, &ldata);    // 해제
```

## 4. F_SETLKW + F_WRLCK 예제에서 얻는 점

부모가 잠근 동안 자식은 `fcntl(F_SETLKW)`에서 기다리므로 "[child]"를 출력하지 못합니다. 여기서 네 가지를 확인할 수 있습니다.

1. 부모와 자식은 독립적입니다.
2. 잠금은 파일 read/write 포인터를 바꾸지 않는다.
3. record가 겹칠 때만 잠금의 영향을 받는다.
4. 부모가 잠금을 풀지 않고 종료해도 잠금은 제거된다.

## 5. F_SETLK + F_WRLCK

이미 잠금이 걸려 있으면 기다리지 않고 바로 -1을 반환하며 `errno`가 `EACCES` 또는 `EAGAIN`이 됩니다. 이때 `F_GETLK`로 잠금을 건 프로세스(부모)가 누구인지 확인할 수 있습니다.

## 6. 고급 IPC 일정

IPC의 목적은 **통신**(정보 송수신)과 **동기화**(공유 정보 보호)입니다. 지금까지 본 signal, pipe는 통신, record locking은 파일 기반 동기화였습니다. 앞으로는 (1) message passing(큐로 통신), (2) semaphore(동기화), (3) shared memory(메모리로 통신)를 다루고, 그 뒤 socket을 세 차례 다룹니다.

## 7. Message passing 도입

- `msgget()`(큐 생성), `msgsnd()`(삽입), `msgrcv()`(읽고 삭제)
- 파이프는 순서가 바뀌지 않는 FIFO지만, 메시지는 type을 가지므로 특정 type만 골라 받을 수 있습니다.
- `msgget(key, msgflg)`는 파일의 open/creat에 해당합니다. key는 커널이 큐를 식별하는 번호(파일 이름 같은 역할)이고, msgflg는 권한에 `IPC_CREAT`(없으면 생성), `IPC_EXCL`(이미 있으면 -1, `EEXIST`)을 비트 OR로 조합합니다. 반환값은 queue id입니다.
