---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 22차 Shared Memory (1)"
date: 2021-07-05 13:00:00 +0900
description: "시스템프로그래밍 22차. 여러 프로세스가 메모리 일부를 함께 쓰는 shared memory의 개념, shmget으로 세그먼트를 만들고 shmat으로 붙여 포인터로 쓰는 방법, fork 후 부모와 자식이 같은 공유 메모리에 접근하는 예제를 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 7월 5일

22차는 고급 IPC의 두 번째 주제인 **shared memory**입니다. 다음 과제(Assignment #3)는 셸에 pipe, cd 같은 기능을 추가하는 것이라는 안내도 있었습니다.

## 1. 개념

지금까지의 IPC를 정리하면 signal은 단방향, pipe·message queue·shared memory는 양방향 통신, record locking은 동기화입니다.

프로세스마다 OS가 관리하는 자기 메모리 공간이 있는데, 그 **일부를 여러 프로세스가 공유**할 수 있습니다. 관련 system call은 두 쌍입니다.

| system call         | 역할                                   |
| ------------------- | -------------------------------------- |
| `shmget` / `shmctl` | 세그먼트 할당·관리                     |
| `shmat` / `shmdt`   | 프로세스에 붙이기(attach)·떼기(detach) |

`msgsnd`/`msgrcv` 같은 명시적인 송수신은 없습니다. 세그먼트에 놓인 자료구조에 한 프로세스가 쓰면 다른 프로세스가 그냥 읽습니다.

## 2. shmget

```c
int shmget(key_t key, size_t size, int shmflg);
```

- key: 세그먼트를 식별하는 양의 정수(파일·큐 이름 같은 역할)
- size: 페이지 크기의 배수(보통 4KB, `getpagesize()`로 확인)
- shmflg: 권한에 `IPC_CREAT`를 OR
- 반환: segment id(`shmat`, `shmctl`에 사용)

## 3. shmat / shmdt

```c
void *shmat(int shmid, const void *shmaddr, int shmflg);
int   shmdt(const void *shmaddr);
```

`shmat`은 세그먼트를 호출 프로세스의 주소 공간에 붙입니다. shmaddr은 `NULL`을 권장하는데, 그러면 커널이 빈 주소를 골라 줍니다. `SHM_RDONLY`를 주면 읽기 전용입니다. 성공하면 붙인 주소를, 실패하면 `(void *)-1`을 반환합니다.

반환된 주소에 자기 자료구조의 포인터를 연결해서 씁니다.

```c
int *p = (int *) shmat(shm_id, NULL, 0);
*p = 5;   // 지역 변수처럼 읽고 쓰기
```

## 4. fork 예제

세그먼트를 얻어 붙인 **뒤에** fork하면 자식도 같은 공유 메모리에 접근합니다. 9차에서 본 것처럼 일반 변수는 fork 후 따로 존재하지만, 공유 메모리는 다릅니다.

흐름은 (1) 원래 프로세스가 5를 씀 → (2) 부모가 5를 읽음 → (3) 자식이 10을 씀 → (4) 부모가 10을 읽음입니다.
