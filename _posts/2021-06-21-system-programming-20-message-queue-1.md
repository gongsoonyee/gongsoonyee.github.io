---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 20차 Message Queue (1)"
date: 2021-06-21 13:00:00 +0900
description: "시스템프로그래밍 20차. 고급 IPC 개요와 message queue의 개념, msgget·msgsnd·msgrcv의 원형과 플래그, 메시지 구조체와 msgtyp 규칙, send/recv 예제를 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
math: true
---

2021년 6월 21일

20차부터 고급 IPC입니다. 첫 주제는 type으로 메시지를 골라 받을 수 있는 **message queue**입니다.

## 1. 고급 IPC 개요

IPC = 통신(정보 송수신) + 동기화(공유 정보 보호)입니다.

| 구분     | 방법                                                                                                       |
| -------- | ---------------------------------------------------------------------------------------------------------- |
| 기본 IPC | signal, pipe(통신), record locking(동기화)                                                                 |
| 고급 IPC | message queue(큐로 통신), semaphore(동기화, 이번 학기에는 생략), shared memory(메모리로 통신), 이후 socket |

## 2. Message Queue 개념

- `msgget()`(큐 생성/열기, 관리는 `msgctl()`), `msgsnd()`(삽입), `msgrcv()`(읽고 삭제)
- 파이프는 순서가 고정된 FIFO지만, 메시지는 type이 있어서 특정 type만 골라 받을 수 있습니다.

## 3. msgget

```c
int msgget(key_t key, int msgflg);
```

- 파일의 open/creat에 해당합니다. key는 파일 이름처럼 큐를 식별하는 정수로, 직접 정합니다.
- msgflg = 권한에 `IPC_CREAT`(없으면 생성)를 OR
- 반환값 queue id는 파일 디스크립터에 해당하며 `msgsnd`/`msgrcv`에 넘깁니다.

예를 들어 `msgget(100, 0600 | IPC_CREAT)`로 큐를 만듭니다. `IPC_CREAT` 없이 key=111을 열면 그런 큐가 없으므로 -1입니다. 중요한 점은 이 큐를 만든 프로그램이 끝나도 key=100 큐는 **사라지지 않는다**는 것입니다. 명시적으로 지울 때까지 남아 있어서, 같은 key로 다른 프로그램이 접근할 수 있습니다.

## 4. 메시지 구조체

```c
struct q_entry {
    long mtype;          // 양수 type, 수신자가 골라 읽는 데 사용
    char mtext[MAXLEN];  // 고정 크기 데이터
};
```

## 5. msgsnd

```c
int msgsnd(int msqid, const void *msgp, size_t msgsz, int msgflg);
```

- msgsz는 구조체 전체가 아니라 메시지 **데이터** 크기입니다(예: `strlen(msg_data)`).
- 큐가 가득 차면 블록됩니다. `IPC_NOWAIT`이면 -1을 반환하고 `errno = EAGAIN`
- 반환: 성공 0, 실패 -1

## 6. msgrcv

```c
ssize_t msgrcv(int msqid, void *msgp, size_t msgsz, long msgtyp, int msgflg);
```

메시지를 받아서 큐에서 제거합니다. msgsz는 기대하는 최대 데이터 크기이고, 받은 메시지 크기(실패 시 -1)를 반환합니다.

- `IPC_NOWAIT`: 큐가 비어도 기다리지 않음
- `MSG_NOERROR`: 실제 크기가 msgsz보다 크면 잘라냄(없으면 -1)

**msgtyp 규칙**

| msgtyp | 받는 메시지                                                            |
| ------ | ---------------------------------------------------------------------- |
| 0      | type과 상관없이 큐의 첫 메시지                                         |
| 양수   | 그 type의 첫 메시지                                                    |
| 음수   | type이 $$\lvert \text{msgtyp} \rvert$$ 이하인 메시지 중 가장 작은 type |

## 7. 예제

- `send.c`: key=100 큐에 `argv[1]`(텍스트), `argv[2]`(type)로 메시지를 보냅니다.
- `recv.c`: 자식이 `msgtyp = -3`으로 계속 수신해서 type 1, 2, 3 순서로 읽습니다. 큐가 비면 `msgrcv`에서 블록된 채 백그라운드에 남아 있다가, send가 보낼 때마다 받아서 출력합니다.
- type 4 메시지는 4가 3보다 커서 읽히지 않고 큐에 남습니다.

수정판에서는 `argv[1]`로 msgtyp을 지정하고, 적절한 type으로 "exit"를 보내면 수신자가 끝나게 했습니다. 9개(type별 3개)를 보내 놓고 msgtyp을 바꿔 가며 실험하는데, 결과 비교는 21차에서 이어집니다.
