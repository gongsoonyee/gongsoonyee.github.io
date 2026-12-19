---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 5차 Other I/O Primitives"
date: 2021-04-05 13:00:00 +0900
description: "시스템프로그래밍 5차. lseek로 read/write 포인터를 옮기는 법, 파일 끝에 쓰는 두 가지 방법(SEEK_END, O_APPEND), unlink/remove로 파일 삭제, fcntl로 파일 상태 플래그를 읽고 쓰는 법을 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 4월 5일

5차는 `open`, `creat`, `read`, `write`, `close`에 이어 나머지 I/O primitive인 `lseek`, `unlink`/`remove`, `fcntl`을 다룹니다.

## 1. 출발점: write는 처음부터 덮어쓴다

파일을 열면 read/write 포인터가 파일 처음에 있으므로, `write`는 처음부터 덮어씁니다. 포인터를 원하는 위치로 옮기는 것이 `lseek`입니다.

## 2. lseek

```c
off_t lseek(int fd, off_t offset, int whence);
```

- 반환: 새 위치, 오류면 -1. 먼저 파일을 열어야 합니다.
- offset: 이동할 바이트 수(`off_t`로 캐스팅, 음수 가능)
- whence(`<unistd.h>`): `SEEK_SET`(처음 기준), `SEEK_CUR`(현재 위치 기준), `SEEK_END`(끝 기준)

11바이트 파일 `a b c d e f g h i j 0`에서 같은 위치를 두 가지로 가리킬 수 있습니다.

| SEEK_SET 기준                   | SEEK_END 기준                    |
| ------------------------------- | -------------------------------- |
| `lseek(fd, (off_t)3, SEEK_SET)` | `lseek(fd, (off_t)-8, SEEK_END)` |
| `lseek(fd, (off_t)9, SEEK_SET)` | `lseek(fd, (off_t)-2, SEEK_END)` |

`SEEK_SET`에 15처럼 파일 끝을 넘는 위치도 지정할 수 있습니다.

## 3. 파일 끝에 쓰기

1. `lseek(fd, 0, SEEK_END)`로 끝으로 이동한 뒤 `write`
2. `open`할 때 `O_APPEND` 플래그를 주고 `write`

## 4. unlink / remove

pathname으로 지정한 파일을 삭제합니다. 성공 0, 실패 -1입니다.

## 5. fcntl

```c
int fcntl(int fd, int cmd, ...);
```

- `F_GETFL`: 파일 상태 플래그 읽기
- `F_SETFL`: 세 번째 인자 값으로 플래그 설정

읽어 온 플래그는 마스크로 해석합니다.

- `flags & O_ACCMODE` → 접근 모드(`O_RDONLY`/`O_WRONLY`/`O_RDWR`)
- `flags & O_APPEND` → append 모드 여부

## 6. 다음 주제: 다중 사용자 환경의 파일 관리

Unix는 여러 사용자가 함께 쓰는 시스템이라 파일마다 소유권(uid, gid)이 있습니다. Tom의 파일에 Sam이 Tom의 허락 없이 접근하면 안 되듯, 소유자가 파일마다 권한 수준을 지정해야 합니다. Unix에는 9가지 권한이 있고, 다음 차시에서 자세히 다룹니다.
