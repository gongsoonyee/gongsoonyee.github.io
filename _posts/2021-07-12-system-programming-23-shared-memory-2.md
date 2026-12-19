---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 23차 Shared Memory (2)"
date: 2021-07-12 13:00:00 +0900
description: "시스템프로그래밍 23차. 공유 메모리에 정수·배열·구조체 포인터를 매핑하는 예제, shmdt와 shmctl(IPC_RMID), 공유 구조체로 통신하는 producer/consumer 프로그램을 정리하고, 같은 내용을 직접 돌려 본 shared memory 실습을 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 7월 12일

23차는 shared memory의 두 번째 시간으로, 세그먼트에 다양한 자료구조를 올리는 예제와 정리용 system call, 그리고 **producer/consumer** 예제를 다룹니다.

## 1. Q&A: 메시지 큐 비우기

메시지 큐를 한 번에 비우는 함수는 없습니다. `msgctl(IPC_STAT)`으로 `msg_qnum`을 얻은 뒤, `msgrcv(..., 0, 0)`를 그 횟수만큼 호출하면 됩니다.

## 2. 복습

`shmget`/`shmctl`은 세그먼트 할당·관리, `shmat`/`shmdt`는 붙이기·떼기입니다. 세부 사항은 22차를 참고하세요.

## 3. 자료구조 매핑 예

`shmat`이 돌려준 주소를 어떤 포인터로 받느냐에 따라 세그먼트에 원하는 자료구조를 올릴 수 있습니다. 세 예제 모두 세그먼트를 붙인 뒤 fork합니다.

| 매핑          | 예제 흐름                                                                     |
| ------------- | ----------------------------------------------------------------------------- |
| 정수 포인터   | 원래 프로세스가 5를 씀 → 부모가 읽음 → 자식이 10을 씀 → 부모가 10을 읽음      |
| 배열 포인터   | `int *p_arr`에 연결하고 `*(p_arr+i)`로 접근. 자식이 배열을 채우고 부모가 읽음 |
| 구조체 포인터 | 사용자 정의 구조체 포인터를 연결. 자식이 쓰고 부모가 읽음                     |

## 4. shmdt와 shmctl

- `shmdt(shmaddr)`: 붙인 세그먼트를 호출 프로세스에서 뗍니다. 성공 0, 실패 -1. 떼어도 세그먼트 자체는 남아 있습니다.

```c
int shmctl(int shmid, int cmd, struct shmid_ds *buf);
```

`msgctl`과 비슷하게 `IPC_STAT`(정보 조회), `IPC_SET`(설정 변경), `IPC_RMID`(삭제)를 지원합니다. 예제는 key=1234 세그먼트를 만들고, 다른 프로그램에서 같은 key로 열어 `IPC_RMID`로 삭제합니다.

## 5. Producer / Consumer 예제

두 프로그램이 공유 구조체 하나로 통신합니다. 구조체에는 `written` 플래그와 `text` 문자열이 있습니다.

- **producer.c**: 반복 — 키보드에서 `fgets`로 문자열 입력 → 구조체에 쓰기(`strcpy`, `written = 1`) → "end"면 종료 → `shmdt`
- **consumer.c**: 반복 — `written == 1`이면 text 출력 → 잠시 대기 → `written = 0` → "end"면 종료. 끝나면 `shmdt`, `shmctl(IPC_RMID)`

`written` 플래그가 "새 데이터가 있다"는 신호 역할을 해서, 별도의 송수신 호출 없이도 통신이 됩니다.

## 6. 실습: Shared Memory

실습에서는 네 함수의 원형과 역할을 다시 정리하고, 강의 예제를 직접 돌려 봤습니다.

```c
#include <sys/ipc.h>
#include <sys/shm.h>
int   shmget(key_t key, size_t size, int shmflg);           // key로 공유 메모리를 얻고 segment id 반환
void *shmat(int shmid, const void *shmaddr, int shmflg);    // 공유 메모리에 붙임(attach)
int   shmdt(const void *shmaddr);                           // 공유 메모리에서 뗌(detach)
int   shmctl(int shmid, int cmd, struct shmid_ds *buf);     // 공유 메모리 제어(정보 조회, 삭제 등)
```

| 예제                        | 내용                    |
| --------------------------- | ----------------------- |
| `fork_int`                  | 공유 메모리에 정수 하나 |
| `fork_arr`                  | 공유 메모리에 배열      |
| `fork_str`                  | 공유 메모리에 구조체    |
| `producer.c` / `consumer.c` | 생산자-소비자           |
