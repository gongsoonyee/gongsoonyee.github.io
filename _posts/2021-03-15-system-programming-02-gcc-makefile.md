---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 2차 gcc, Makefile"
date: 2021-03-15 13:00:00 +0900
description: "시스템프로그래밍 2차. gcc의 전처리·컴파일·어셈블·링크 4단계와 Makefile로 바뀐 파일만 다시 빌드하는 원리를 정리하고, vim·make·strace·sar를 써 보고 cat을 구현한 실습 2를 담았습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 3월 15일

2차도 준비 단원입니다. Linux에서 C 코드를 실행 파일로 만드는 **gcc**와, 여러 파일로 된 프로젝트의 빌드를 자동화하는 **Makefile**을 다룹니다.

## 1. Hello World 빌드

Windows의 Visual Studio에서는 프로젝트 생성 → 파일 추가·편집 → 빌드(.exe) → 실행·디버깅 순서로 작업합니다. 내부적으로는 소스(.c) → 전처리 → 컴파일(오브젝트 파일) → 링크(실행 파일) 과정을 거칩니다.

Linux에서는 vi로 `test.c`를 쓰고 `gcc`로 컴파일합니다. 기본 결과 파일 이름은 `a.out`입니다.

```bash
gcc test.c          # a.out 생성
gcc test.c -o exec  # 실행 파일 이름 지정
./exec              # 실행
```

## 2. 컴파일 4단계

| 단계          | 옵션     | 하는 일                                          |
| ------------- | -------- | ------------------------------------------------ |
| Preprocessing | `gcc -E` | 주석 제거, 헤더(.h) 코드 포함                    |
| Compiling     | `gcc -S` | 중간 표현인 어셈블리 코드(.s) 생성               |
| Assembling    | `gcc -c` | 오브젝트 코드(.o, 바이너리) 생성                 |
| Linking       | `gcc`    | 모든 오브젝트와 라이브러리를 묶어 실행 파일 생성 |

옵션을 주면 각 단계에서 멈춰 중간 결과를 볼 수 있습니다.

## 3. Makefile이 필요한 이유

`test_header.h`, `foo1.c`, `foo2.c`, `foo3.c`, `test.c`처럼 여러 파일로 된 프로젝트를 `gcc`로 한 번에 빌드하면 모든 파일에 4단계를 매번 수행합니다. 커널처럼 파일이 수천~수만 개(강의자료 기준 Linux 커널 72,307개)면 빌드에 몇 시간이 걸립니다.

해결책은 각 파일을 `.o`까지 만들어 두고, **수정된 파일만** 다시 `.o`로 만든 뒤 전체를 다시 링크하는 것입니다.

```bash
gcc foo1.o foo2.o foo3.o test.o
```

## 4. Makefile 규칙

이 과정을 자동화하는 것이 Makefile입니다. 규칙은 다음 형식입니다.

```make
TARGET: DEPENDENCES
	COMMAND
```

- `make`(또는 `make test`): target을 만들기 위한 command를 의존성을 따라 재귀적으로 실행합니다.
- `make foo1.o`처럼 하위 target만 지정할 수도 있습니다.
- `make clean`: 빌드 결과물을 지우는 명령을 실행합니다.

## 5. 실습: vim, gcc, make, strace, sar, cat 구현

- **vim**: 터미널 편집기로 nano는 기능이 제한적이라 vim(또는 emacs)을 권장합니다. vimrc를 편집해 보기 좋게 설정할 수 있습니다.
- **GCC**: GNU Compiler Collection. 컴파일러는 한 언어로 쓴 코드를 다른 언어로 옮기고(대표: C/C++), 인터프리터는 고수준 언어를 중간 언어로 바꿔 바로 실행합니다(대표: Python).
- **make**: 소스 파일이 많아질 때 gcc 명령과 의존 구조를 관리하는 GNU 빌드 자동화 도구입니다. 대안으로 CMake, Gradle 등이 있습니다. 실습에서는 주어진 코드로 지정된 의존 구조를 갖는 Makefile을 작성했습니다.
- **strace**: 실행 파일이 어떤 system call을 어떤 순서로 호출하는지 보여 줍니다.

```bash
strace -T ./a.out    # system call마다 걸린 시간
strace -tt ./a.out   # 호출 시각
```

- **sar**: 시스템 동작 상태를 확인하는 도구입니다. 무한 루프를 돌리면서 상태 변화를 관찰했습니다.
- **cat 구현**: cat은 concatenate에서 온 이름으로 여러 파일의 내용을 이어 붙여 출력합니다. 이번 주는 버퍼를 쓰는 방식으로 직접 구현하고, 텍스트 파일 여러 개로 테스트했습니다.
