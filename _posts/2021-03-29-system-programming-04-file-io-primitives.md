---
layout: post
title: "[시스템프로그래밍] 4차_File I/O Primitives"
date: 2021-03-29 13:00:00 +0900
description: "시스템프로그래밍 4차. 파일 접근 system call인 open, creat, close, read, write의 원형과 반환값, 파일 디스크립터의 의미를 정리하고, 버퍼 없는 cat과 ls, cp를 직접 구현한 실습 3을 담았습니다."
categories: [ Study ]
tags: [ 대학교, 리눅스, C ]
---

2021년 3월 29일 · @gongsoonyee

4차는 파일을 다루는 가장 기본적인 system call, 즉 **파일 I/O primitive**입니다.

## 1. system call로 파일 접근

파일 메타데이터는 커널이 관리하므로 커널 인터페이스인 system call이 필요합니다. 사용 방식은 두 가지입니다.

1. C 라이브러리 함수가 내부에서 system call을 호출
2. system call을 직접 호출

파일 접근 primitive로는 `open`/`creat`/`close`, `read`/`write`, `unlink`/`remove`가 있습니다.

## 2. open

```c
int open(const char *pathname, int flags [, mode_t mode]);
```

- 반환: 성공 시 파일 디스크립터, 실패 시 -1
- flags(`<fcntl.h>`): `O_RDONLY`, `O_WRONLY`, `O_RDWR`, `O_CREAT`(없으면 생성). 비트 OR로 조합합니다(`O_CREAT | O_RDWR`).
- 세 번째 인자는 새로 만드는 파일의 권한으로, 뒤 강의에서 다룹니다.
- 파일 이름은 절대·상대 경로 모두 됩니다.

파일 디스크립터는 프로그램 안에서 고유한 정수입니다. 예를 들어 `text`를 열면 3, 이어서 `text2`를 열면 4가 됩니다(0, 1, 2는 표준 입출력이 이미 쓰고 있음). `O_CREAT`를 주면 없던 `text2`를 새로 만들 수 있습니다.

## 3. creat와 close

- `creat(name, mode)`: 새 파일을 만듭니다. 성공 시 fd, 실패 시 -1. `open`과 기능이 겹치므로 보통 `open`을 씁니다.
- `close(fd)`: 성공 0, 실패 -1. 프로세스가 끝나면 자동으로 닫히지만 명시적으로 닫는 습관이 좋습니다.

## 4. read

```c
ssize_t read(int fd, void *buf, size_t n);
```

fd가 가리키는 파일에서 n바이트를 `buf`로 읽습니다. 반환값은 **실제로 읽은 바이트 수**(n 이하)이고, EOF면 0, 오류면 -1입니다.

## 5. write

```c
ssize_t write(int fd, const void *buf, size_t n);
```

`buf`의 n바이트를 파일에 쓰고, 실제로 쓴 바이트 수(오류면 -1)를 반환합니다.

- `O_CREAT`만 주고 연 `text3`에 `write`하면 오류가 납니다. 쓰려면 `O_RDWR`나 `O_WRONLY`로 열어야 합니다.
- 기존 파일에 쓰면 **처음부터 덮어씁니다.**

파일 끝에 덧붙이는 방법, 큰 파일을 조금씩 읽는 방법 등은 다음 차시에서 다룹니다.

## 6. 실습: 파일 system call, cat/ls/cp 구현

먼저 네 가지 system call의 원형을 복습했습니다.

```c
int open(const char *pathname, int flags);
int open(const char *pathname, int flags, mode_t mode);
int close(int fd);
ssize_t read(int fd, void *buf, size_t count);
ssize_t write(int fd, void *buf, size_t count);
```

> 실습 자료에는 `write`의 두 번째 인자가 `void *buf`로 되어 있지만, 실제 원형은 `const void *buf`입니다.

그다음 세 가지 명령을 직접 구현했습니다.

- **cat**: 지난주에는 버퍼를 썼고, 이번에는 버퍼 없이 구현
- **ls**: 지정한 디렉터리의 내용을 출력. 원래 ls는 인자가 없으면 현재 디렉터리를 보여 주지만, 이번 구현은 디렉터리를 지정했을 때만 동작하도록 함
- **cp**: 파일 복사

구현 코드는 슬라이드 그림으로만 남아 있어 옮기지 못했습니다.
