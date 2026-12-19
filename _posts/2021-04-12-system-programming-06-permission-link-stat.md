---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 6차 Permission, Link, stat"
date: 2021-04-12 13:00:00 +0900
description: "시스템프로그래밍 6차. 9비트 파일 권한과 8진수 표기, umask가 실제 권한을 거르는 방식, chmod/chown, 하드 링크와 심볼릭 링크, stat 계열 함수를 정리하고, umask·rename·chmod·mkdir을 다룬 실습 4를 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
math: true
---

2021년 4월 12일

6차는 지난 차시 끝에 예고한 **파일 권한**과, 하나의 파일을 여러 이름으로 부르는 **링크**, 파일 정보를 얻는 **stat**을 다룹니다.

## 1. 파일 권한

대상 3가지(owner, group, others) × 권한 3가지(read, write, execute) = 9비트이고, 8진수로 표현합니다. C에서 8진수 리터럴은 `0`으로 시작합니다.

| 값   | 의미    | 값   | 의미    | 값   | 의미     |
| ---- | ------- | ---- | ------- | ---- | -------- |
| 0400 | owner r | 0040 | group r | 0004 | others r |
| 0200 | owner w | 0020 | group w | 0002 | others w |
| 0100 | owner x | 0010 | group x | 0001 | others x |

값을 더해서 조합합니다. `0444`는 모두 읽기, `0754`는 owner rwx, group r-x, others r--입니다. 파일을 만들 때 `open(..., O_CREAT, mode)`의 mode로 권한을 지정합니다.

## 2. File creation mask (umask)

`0644`로 만든 `test_sys`와 `0666`으로 만든 `test_prog`가 실제로는 둘 다 `0600`이 되는 예가 나옵니다. 실제로 적용되는 권한은 mode에서 umask에 해당하는 비트를 끈 값이기 때문입니다.

$$\text{실제 권한} = \text{mode} \;\&\; \sim\text{umask}$$

umask가 `0077`이면 group·others가 r/w/x할 수 있는 파일은 만들어지지 않습니다. 실수로 권한이 열리는 것을 막는 장치입니다. 셸 명령 `umask`로 현재 값을 보고, `umask(mask)` system call로 바꿀 수 있습니다(이전 값을 반환).

## 3. chmod / chown

- `chmod(path, mode)`: 권한 변경. 성공 0, 실패 -1. 소유자나 root만 가능합니다.
- `chown(path, uid, gid)`: 소유자·그룹 변경. 소유자나 root만 가능하며, 한 번 넘기면 이전 소유자가 되돌릴 수 없습니다.

## 4. 링크

실제 파일 사본은 하나인데 여러 이름으로 부르는 방법입니다. 여러 사용자가 한 파일을 공유할 때 유용합니다.

|                    | Hard link                                  | Soft(symbolic) link               |
| ------------------ | ------------------------------------------ | --------------------------------- |
| 정체               | 파일 데이터 자체를 가리키는 또 하나의 이름 | 바로가기                          |
| 원래 이름을 지우면 | 하드 링크로 여전히 접근 가능               | dangling pointer가 되어 접근 불가 |
| i-node             | 만들 때마다 link count 증가                |                                   |
| 생성               | `link(old, new)`                           | `symlink(old, new)`               |

둘 다 성공 0, 실패 -1이고, 링크 삭제는 `unlink()`입니다.

## 5. stat

- `stat(path, &buf)`: 파일 정보를 `struct stat` 버퍼에 저장. 성공 0, 실패 -1
- `fstat`: 첫 인자로 파일 디스크립터를 받음
- `lstat`: 심볼릭 링크가 가리키는 파일이 아니라 **링크 자체**의 정보를 돌려줌

## 6. 실습: mode, umask, rename, unlink, chmod, mkdir, rmdir

```c
#include <sys/types.h>
#include <sys/stat.h>
mode_t umask(mode_t mask);   // 항상 성공, 이전 umask 반환
```

umask는 `creat`, `open`, `mkdir` 같은 생성 함수로 만든 파일에 과도한 권한이 붙는 것을 막기 위해 존재합니다.

```c
int unlink(const char *path);                         // <unistd.h>, 디렉터리는 삭제 불가
int rename(const char *oldpath, const char *newpath); // <stdio.h>
int chmod(const char *pathname, mode_t mode);         // <sys/stat.h>
int mkdir(const char *pathname, mode_t mode);
int rmdir(const char *pathname);
```

실패하면 -1을 반환하고 `errno`가 설정됩니다. 실습의 핵심은 `mkdir`에 0777을 줘도 umask 때문에 권한이 줄어든다는 점입니다. 그래서 `umask(0)`으로 마스크를 먼저 조정해 실제로 0777인 디렉터리를 만들고, `rmdir`로 지워 봤습니다.
