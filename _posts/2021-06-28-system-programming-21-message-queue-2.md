---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 21차 Message Queue (2)"
date: 2021-06-28 13:00:00 +0900
description: "시스템프로그래밍 21차. msgtyp이 양수·0·음수일 때 수신 결과를 실험으로 비교하고, msgctl의 IPC_STAT으로 큐 상태를 조회하고 IPC_RMID로 큐를 삭제하는 방법을 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
math: true
---

2021년 6월 28일

21차는 20차의 msgtyp 실험 결과를 정리하고, 큐를 관리하는 `msgctl`을 다룹니다.

## 1. 복습

- `msgget(key, perm | IPC_CREAT)` → queue id(파일 디스크립터에 해당)
- `msgsnd(qid, &msg, data_size, flag)`: 가득 차면 블록, `IPC_NOWAIT`이면 -1/`EAGAIN`
- `msgrcv(qid, &msg, max_size, msgtyp, flag)`: `IPC_NOWAIT`, `MSG_NOERROR`
- msgtyp: 0 → 맨 앞 메시지, 양수 → 그 type의 첫 메시지, 음수 → type이 $$\lvert \text{msgtyp} \rvert$$ 이하인 메시지(작은 type 우선)

## 2. msgtyp 실험

수정된 recv.c(`argv[1]`로 msgtyp 지정, "exit" 메시지로 종료)를 백그라운드로 띄우고, type별 3개씩 9개 메시지를 보냈습니다.

| msgtyp        | 결과                                                          |
| ------------- | ------------------------------------------------------------- |
| 양수(2, 3, 1) | 해당 type만 받음                                              |
| 0             | type과 상관없이 들어온 순서대로 받고, 다른 type을 보내도 받음 |
| -2            | type 1, 2만 받음                                              |
| -1            | type 1만 받음                                                 |

## 3. msgctl

```c
int msgctl(int msqid, int cmd, struct msqid_ds *buf);
```

| cmd        | 동작         |
| ---------- | ------------ |
| `IPC_STAT` | 큐 정보 조회 |
| `IPC_SET`  | 설정 변경    |
| `IPC_RMID` | 큐 삭제      |

`struct msqid_ds`(`<sys/msg.h>`)에는 소유권·권한, 시간 정보, 프로세스 정보, 큐 상태가 담깁니다. 자주 보는 필드는 다음과 같습니다.

- `msg_qnum`: 현재 큐에 있는 메시지 수
- `msg_qbytes`: 큐에 허용된 최대 바이트 수
- `msg_lspid`: 마지막으로 `msgsnd`한 프로세스의 PID

실험은 9개 전송 → `IPC_STAT` → 9개 모두 수신 → 다시 `IPC_STAT` 순서로, 메시지 수가 줄어드는 것을 확인했습니다.

**IPC_RMID.** key=100 큐를 `IPC_CREAT` 없이 열어서 삭제하면, 그 큐에서 블록되어 있던 `msgrcv()`가 반환됩니다.
