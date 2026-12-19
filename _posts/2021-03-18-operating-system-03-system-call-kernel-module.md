---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 3차 시스템 콜과 커널 모듈"
date: 2021-03-18 14:00:00 +0900
description: "운영체제론 3차. 커널과 커널 프로그래밍의 특징, 시스템 콜의 역할, 커널에 새 시스템 콜을 추가하는 7단계 절차와 커널 모듈 개발 과정을 정리하고, hello 시스템 콜을 추가하고 모듈을 적재·제거해 본 과제3을 담았습니다."
categories: [Study]
tags: [대학교, 운영체제, 리눅스, C]
image: assets/images/2021-03-18-operating-system-03-system-call-kernel-module/test-sys-hello-retval.png
---

2021년 3월 18일

3차는 본격적인 커널 프로그래밍의 시작입니다. 커널에 기능을 넣는 두 가지 길, 즉 **시스템 콜 추가**와 **커널 모듈**을 다룹니다.

## 1. 커널과 커널 프로그래밍

커널은 시스템을 통제하는 OS의 핵심으로 보안, 자원 관리, 하드웨어 추상화를 맡습니다. 커널 프로그래밍은 시스템 콜이나 인터럽트를 처리하는 코드를 다루며, 목적은 커널 core 기능(system call, 자료구조) 추가이고 수단은 커널 모듈 구현입니다.

커널 프로그램은 응용과 다른 주소 공간을 씁니다(32bit 기준 4GB 중 커널 1GB, 사용자 3GB). 일반 C 라이브러리를 쓸 수 없어서 대신 커널 함수를 씁니다.

| 커널 함수                        | 용도                      |
| -------------------------------- | ------------------------- |
| `printk`                         | 커널 로그 출력            |
| `kmalloc`, `vmalloc`             | 커널 메모리 할당          |
| `copy_from_user`, `copy_to_user` | 사용자 공간과 데이터 복사 |

## 2. 시스템 콜

user process는 커널 자료구조나 하드웨어에 직접 접근할 수 없으므로, 소프트웨어 인터럽트로 커널에 서비스를 요청하는 통신 채널이 필요합니다. 이것이 시스템 콜입니다.

응용은 보통 POSIX API(`open`, `close`, `read`, `write` 등, 이식성을 위한 유닉스 계열 표준 인터페이스)를 통해 시스템 콜을 씁니다. 예를 들어 `printf()` → `write()`(API) → system call interface → `sys_write()`(커널 구현) 순서로 내려갑니다.

## 3. 새 시스템 콜 추가 절차

1. 커널 소스를 `/usr/src/linux-$(uname -r)`로 옮기고 `/lib/modules/.../source`, `build`에 심볼릭 링크
2. `[kernel src]/hello/hello.c`와 `hello/Makefile` 작성
3. 최상위 Makefile의 `core-y`에 `hello/` 추가
4. `include/linux/syscalls.h`의 `#endif` 앞에 함수 선언 추가
5. `arch/x86/entry/syscalls/syscall_64.tbl` 맨 아래에 등록(번호를 기억해 둠)
6. 커널 이미지를 빌드하고 재부팅

```bash
sudo make bzImage -j $(nproc)
sudo cp arch/x86/boot/bzImage /boot/vmlinuz-$(uname -r)
sudo reboot
```

7. 사용자 프로그램에서 번호로 호출해 확인

```c
long int i = syscall(441);   // hello의 시스템 콜 번호
printf("SYSCALL::SYS_HELLO::RETVAL=%ld\n", i);
```

반환값이 0이면 정상이고, `dmesg`에 `SYSCALL HELLO IS CALLED!`가 찍힙니다.

## 4. 커널 모듈 프로그래밍

시스템 콜을 하나 추가할 때마다 커널 전체를 다시 빌드하는 것은 부담입니다. 커널 모듈은 모듈만 컴파일해 두고 필요할 때 **동적으로 적재·제거**합니다. 자주 쓰지 않는 기능을 메모리에 상주시키지 않아도 되고, 확장성과 재사용성이 높습니다.

- 이벤트 구동형이며 `main()`이 없습니다.
- 적재/제거 규칙과 유틸리티가 필요합니다.
- 적재되면 모든 특권을 가지므로 신중하게 작성해야 합니다.

개발 과정은 작성(초기화 루틴·종료 루틴 + `module_init`/`module_exit`) → Makefile → 컴파일 → 로드 → 확인 → 제거입니다.

```bash
lsmod                          # 설치된 모듈 확인
sudo insmod {modulename}.ko    # 모듈 설치
sudo rmmod {modulename}        # 모듈 제거
dmesg                          # 커널 로그 확인
```

## 5. 과제3: 시스템 콜 추가와 커널 모듈 사용

강의 내용을 직접 수행하고 결과를 보고하는 과제였습니다.

**시스템 콜 동작 확인.** 위 절차대로 441번 hello 시스템 콜을 추가하고 커널을 다시 빌드한 뒤, 테스트 프로그램으로 호출했습니다.

```bash
gcc test_sys_hello.c -o test_sys_hello
./test_sys_hello     # 반환값 확인
dmesg                # 커널 로그에서 호출 메시지 확인
```

![test_sys_hello 실행 결과: SYSCALL::SYS_HELLO::RETVAL=0]({{ '/assets/images/2021-03-18-operating-system-03-system-call-kernel-module/test-sys-hello-retval.png' | relative_url }})

반환값은 `SYSCALL::SYS_HELLO::RETVAL=0`으로 정상이었고, `dmesg` 끝부분에는 호출할 때마다 `SYSCALL HELLO IS CALLED!`가 찍혀, 744.205310초와 1369.124611초 두 줄이 보였습니다.

**모듈 사용.** `lsmod`로 설치된 모듈을 보고, `insmod`로 모듈을 넣은 뒤 `dmesg`로 초기화 메시지를, `rmmod`로 뺀 뒤 종료 메시지를 확인했습니다. 적재한 `mymodule`은 `lsmod` 목록 맨 위에 크기 16384, 사용 수 0으로 나타났습니다.

![mymodule을 insmod, rmmod한 뒤의 dmesg 출력]({{ '/assets/images/2021-03-18-operating-system-03-system-call-kernel-module/mymodule-insmod-rmmod-dmesg.png' | relative_url }})

`insmod` 직후에는 초기화 루틴의 `Loading My Module..........`보다 먼저 경고가 몇 줄 찍힙니다. 커널 트리 밖에서 빌드한 모듈(out-of-tree)이고, `MODULE_LICENSE`를 지정하지 않았고(`'unspecified'`), 서명도 없어서 커널이 tainted 상태로 표시된다는 내용입니다. 모듈 동작에는 문제가 없고, `rmmod` 후에는 종료 루틴의 `Removing My Module.........`이 찍혔습니다.
