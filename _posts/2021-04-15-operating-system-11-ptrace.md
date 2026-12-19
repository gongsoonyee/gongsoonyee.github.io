---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 11차 ptrace"
date: 2021-04-15 14:00:00 +0900
description: "운영체제론 11차. ptrace의 주요 request와 다른 프로세스에 attach해 메모리를 읽고 쓰는 흐름을 정리하고, PTRACE_SYSCALL로 간단한 strace를 만든 과제8과, 실행 중인 프로세스의 명령어 즉시값을 POKEDATA로 바꾼 프로세스 해킹 과제9를 담았습니다."
categories: [Study]
tags: [대학교, 운영체제, 리눅스, C]
image: assets/images/2021-04-15-operating-system-11-ptrace/my-ptrace-syscall-trace.png
---

2021년 4월 15일

11차는 디버거와 strace의 기반이 되는 system call인 **ptrace**입니다. ptrace는 두 번에 걸쳐 다뤘습니다. 첫 번째 시간(시스템 콜 추적)은 과제8의 예제 위주로 정리하고, 강의 내용은 두 번째 시간(프로세스 해킹)을 기준으로 정리합니다.

## 1. ptrace 원형과 request

```c
long ptrace(enum __ptrace_request request, pid_t pid, void *addr, void *data);
```

추적하는 쪽을 tracer, 추적당하는 쪽을 tracee라고 합니다.

| request             | 설명                                                       |
| ------------------- | ---------------------------------------------------------- |
| `PTRACE_ATTACH`     | pid 프로세스에 붙어 tracee로 만들고, tracee에 SIGSTOP 전송 |
| `PTRACE_DETACH`     | tracee에서 떨어지며 재개시킴(`sig`=0이면 시그널 없이)      |
| `PTRACE_PEEKDATA`   | tracee 메모리 `addr`의 워드를 읽어 반환값으로 돌려줌       |
| `PTRACE_POKEDATA`   | 워드 `data`(long)를 tracee 메모리 `addr`에 기록            |
| `PTRACE_SINGLESTEP` | 명령 1개를 실행한 뒤 다시 정지                             |

## 2. 추적 흐름

1. tracee는 이미 실행 중(또는 exec로 디버그할 명령을 실행)
2. tracer가 `PTRACE_ATTACH` → `waitpid()`
3. tracee가 정지(SIGSTOP)하면 tracer가 상태를 조사·수정(PEEK/POKE)
4. `PTRACE_SINGLESTEP` 등으로 재개하고 필요한 만큼 반복
5. `PTRACE_DETACH`로 끝냄

부모-자식 관계가 없는 독립된 두 프로세스 사이에서도 이렇게 추적할 수 있다는 점이 첫 번째 시간(자식을 추적)과 다릅니다.

## 3. 프로젝트 개요: Process Hacking (Basic)

`tracee.c`를 어셈블리(`tracee.s`)로 바꿔 보면, `my_flag` 값 `0xabcd`(10진 43981)가 메모리 변수가 아니라 **명령어의 즉시값**으로 들어 있습니다. 관련 레지스터는 `rax`(범용)와 `rip`(다음에 실행할 명령어 주소)입니다.

어셈블리 50번째 줄의 `movl`이 실행된 직후 rax는 0xabcd이고 rip는 다음 명령어를 가리킵니다. 그 명령어 바이트 안의 abcd를 다른 값으로 POKE하는 것이 목표입니다. 생각해 볼 점은 이때 `my_flag` 변수 자체는 바뀌지 않는다는 것입니다. 바뀌는 것은 rip가 가리키는 **코드 영역**의 값입니다.

## 4. 과제8: 시스템 콜 추적

첫 번째 ptrace 시간의 예제 4개를 실행하고 결과를 보고하는 과제였습니다.

### 4-1. 예제 1~3

| 예제              | 결과                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `which_syscall`   | 자식 프로세스의 시스템 콜 번호를 차례로 출력(`SYSCALL NO: 234, 14, 5, 12, 0, 1, 8, 231 ...`)                       |
| `ptrace_regs`     | `write` 호출 시 레지스터 인자 출력: `Write called with 1 94237458060560 82` → `ls` 출력 → `Write returned with 82` |
| `print_something` | `strace`로 `execve`, `brk`, `openat`, `mmap`, `mprotect`, `write(1, "A", 1)`, `exit_group(65)` 등의 호출 순서 확인 |

### 4-2. 예제 4: my_ptrace.c

TODO를 채워 간단한 strace를 만드는 예제입니다. `fork` 후 자식은 `PTRACE_TRACEME`로 추적을 허용하고 `/bin/ls`를 실행합니다. 부모는 매 시스템 콜마다 자식을 멈추고 레지스터에서 `orig_rax`(시스템 콜 번호)를 읽어 이름과 함께 출력합니다.

```c
if (child == 0) {
    ptrace(PTRACE_TRACEME, 0, 0, 0);
    execl("/bin/ls", "ls", NULL);
} else {
    while (waitpid(child, &status, 0) && !WIFEXITED(status)) {
        ptrace(PTRACE_GETREGS, child, 0, &regs);           // 전체 레지스터
        fprintf(stderr, "[SYSCALL]:%-20s\t%5lld\n",
                get_syscode(regs.orig_rax), regs.orig_rax);
        ptrace(PTRACE_SYSCALL, child, 0, 0);                // 다음 시스템 콜에서 정지
    }
}
```

`get_syscode()`는 `syscode_case(x)` 매크로(`case x: return #x`)로 번호를 이름 문자열로 바꿉니다. 결과로 `SYS_execve 59`, `SYS_brk 12`, `SYS_access 21`, `SYS_openat 257`, …, `SYS_write 1`, `SYS_exit_group 231`이 출력됩니다. `PTRACE_SYSCALL`은 시스템 콜 진입과 복귀 때 각각 멈추므로 같은 호출이 두 번씩 찍힙니다.

![my_ptrace로 ls의 시스템 콜을 추적한 출력의 끝부분]({{ '/assets/images/2021-04-15-operating-system-11-ptrace/my-ptrace-syscall-trace.png' | relative_url }})

끝부분을 보면 `ls`가 `getdents`(78)로 디렉터리 항목을 읽고, `write`(1)의 진입과 복귀 사이에 실제 `ls` 출력이 찍힌 뒤 `exit_group`(231)으로 끝나는 순서가 그대로 보입니다.

> 참고: 제 코드에는 `orig_rax = ptrace(PTRACE_PEEKUSER, child, 8*orig_rax, NULL);` 줄도 들어 있습니다. 초기화되지 않은 `orig_rax`를 오프셋으로 쓰고 결과도 쓰지 않는 줄이라(출력은 `regs.orig_rax` 사용) 동작에는 영향이 없지만 필요 없는 코드입니다.

`PTRACE_TRACEME` / `PTRACE_SYSCALL` / `PTRACE_GETREGS` 조합으로 strace의 핵심을 구현하고, x86-64에서 시스템 콜 번호가 `orig_rax`에 담긴다는 것을 확인했습니다.

## 5. 과제9: 프로세스 해킹

3절의 Process Hacking 프로젝트를 실제로 수행한 과제입니다.

**1단계: tracee 실행과 PID 확인.**

```
$ ./tracee                      # (해킹 전) Tracee exits with flag: abcd
$ ps -C tracee                  # PID 16212
$ sudo ./tracer 16212
```

**2단계: 레지스터 확인.** tracer가 보여 주는 `[ CURRENT REGISTER STATE ]`에서 `rax: abcd`, `rip: 55a83c600728`을 확인했습니다. rax에 플래그 값이 올라온 순간이고, rip는 다음 명령어를 가리키고 있습니다.

**3단계: PEEK → POKE.**

```
p  → peekdata hexaddr: 55a83c600728
     PEEKDATA: 8be4740000abcd3d
P  → poke hexaddr: 55a83c600728
     hexword: 8be4740000aaaa3d     # abcd → aaaa 로 교체
     poke_data called pid:16212, ... word:8be4740000aaaa3d
q
```

![tracee 실행, ps로 PID 확인, tracer로 레지스터를 보고 PEEK·POKE한 전체 과정]({{ '/assets/images/2021-04-15-operating-system-11-ptrace/tracer-peek-poke-session.png' | relative_url }})

rip 주소에서 읽은 8바이트 워드 안의 즉시값 `abcd`를 `aaaa`로 바꿔 다시 기록했습니다. 변수(`my_flag`)의 메모리가 아니라 rip가 가리키는 **코드 영역**의 명령어 바이트를 바꿔 프로세스 동작을 조작할 수 있다는 것을 확인한 과제입니다. POKE까지 마친 뒤 `q`로 tracer를 종료했습니다.
