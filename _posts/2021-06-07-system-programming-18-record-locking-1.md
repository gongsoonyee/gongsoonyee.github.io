---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 18차 Record Locking (1)"
date: 2021-06-07 13:00:00 +0900
description: "시스템프로그래밍 18차. Mini Shell 과제의 조건과 구현(strtok 파싱, cd·exit, fork·execvp·wait), mkfifo로 만드는 named pipe(FIFO)와 open 블로킹, 익명 파이프 단원 요약, 그리고 record locking이 필요한 이유를 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 6월 7일

18차는 파이프 단원을 named pipe로 마무리하고, 동기화 수단인 **record locking**을 소개합니다. record locking의 세부 사용법은 다음 차시에 같은 슬라이드로 이어지므로, 여기서는 도입부만 다룹니다.

## 1. Assignment #2: Mini Shell 조건

- skeleton 코드를 수정하되, 채점을 위해 함수 인터페이스(인자, 반환형)는 바꾸지 않습니다. 함수 내부 자료구조는 자유입니다.
- 버퍼 크기는 고정으로 가정하고 예외 상황은 고려하지 않습니다: 입력 최대 100바이트, 인자 최대 5개, 인자당 최대 20바이트
- pipe 명령은 구현하지 않아도 됩니다(다음 과제가 될 수 있음).

과제(5월 23일 마감)의 뼈대는 무한 루프 안에서 (1) 입력을 문자열로 받고 (2) 명령과 인자로 쪼갠 뒤 (3) 실행하는 구조입니다. `main()`과 `user_in()`은 주어졌고, 제가 채운 것은 (2)의 `parse_cmd()`와 (3)의 `execute_cmd()`입니다.

- `user_in()`: `Command> ` 프롬프트를 띄우고 `getchar()`로 한 글자씩 `in_buf`에 모읍니다. `\n`을 만나면 `\0`으로 바꿔 끝내고 `parse_cmd()`를 부르며, Ctrl+D(EOF)면 `EOF`를 돌려줘 셸이 끝납니다.
- `parse_cmd()`: 인자는 공백으로 구분된다고 했으므로 `strtok(in_buf, " ")`으로 잘라 `parse_args[i]`에 차례로 복사했습니다.
- `execute_cmd()`: `exit`이면 셸을 끝내고, `cd`는 자식 프로세스에서 바꾸면 셸 자신의 디렉터리가 그대로이므로 셸 프로세스에서 `chdir()`을 직접 부릅니다. 나머지 명령은 `fork()` 후 자식에서 `execvp()`로 실행하고 부모는 `wait()`로 기다립니다.

```c
char *temp[MAX_NUM_ARGS+1];
for(i=0;i<MAX_NUM_ARGS;i++){
	if(strlen(parse_args[i])==0) break;
	temp[i]=parse_args[i];
}
temp[i]=NULL;                 /* execvp의 인자 배열은 NULL로 끝나야 함 */

pid_t pid = fork();
if (pid<0){
	printf("ERROR : error during fork\n"); exit(0);
} else if(pid==0){
	execvp(temp[0],temp);     /* PATH에서 명령을 찾아 실행 */
	exit(1);                  /* exec가 실패했을 때만 여기에 옴 */
}
wait(NULL);
```

`parse_args`는 `char [5][20]` 2차원 배열이라 `execvp`에 바로 넘길 수 없어서, 각 줄을 가리키는 포인터 배열 `temp`를 따로 만들었습니다. 슬라이드의 `main()`은 `while(num_args = user_in() != EOF)`처럼 괄호가 빠져 있어 `num_args`에 비교 결과(0 또는 1)가 들어가므로, 제 코드에서는 `while((num_args = user_in()) != EOF)`로 고쳐 썼습니다. 채점은 이 셸로 서로 다른 명령 10개를 실행해 보는 방식이었습니다.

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

| 주제          | 핵심                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------- |
| 생성          | 부모-자식 사이. `pipe()`로 read/write 디스크립터 생성, `fork()`로 상속(안 쓰는 쪽은 닫는 것이 좋음) |
| 크기          | 고정. `F_GETPIPE_SZ`/`F_SETPIPE_SZ`. 비면 read, 가득 차면 write가 블록                              |
| 반대쪽이 닫힘 | read는 0 반환 / write는 -1 + `SIGPIPE`(기본 동작 종료)                                              |
| Non-blocking  | `fcntl(fd, F_SETFL, O_NONBLOCK)` → -1, `errno = EAGAIN`                                             |
| 여러 파이프   | `select()`와 `fd_set` 매크로(준비된 디스크립터만 남음)                                              |

## 4. Record Locking 도입

record locking은 파일 안의 지정한 범위(record)에 대한 동시 접근을 막는 방법입니다. 왜 필요한지 두 가지 예를 듭니다.

- **예약 시스템**: 남은 좌석이 1개일 때 A와 B가 동시에 n=1을 읽고 각자 예약해서 n=0을 씁니다. 실제로는 n=-1, 즉 한 명은 예약에 실패해야 합니다.
- **은행 시스템**: 잔액 100달러에 A는 20달러, B는 10달러를 동시에 입금합니다. 130달러가 되어야 하는데 나중에 쓴 쪽이 이겨 110달러가 됩니다.

잠금에는 write lock(배타적)과 read lock(공유)이 있고, `fcntl(fd, F_GETLK | F_SETLK | F_SETLKW, struct flock *)`과 `l_type`, `l_whence`/`l_start`/`l_len`으로 다룹니다. 자세한 내용은 19차에서 정리합니다.
