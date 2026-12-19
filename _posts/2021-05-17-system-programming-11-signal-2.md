---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 11차 Signal (2)"
date: 2021-05-17 13:00:00 +0900
description: "시스템프로그래밍 11차. sigaction의 oldact로 동작을 바꿨다 되돌리는 법, 정리 작업을 하는 핸들러, sigsetjmp/siglongjmp로 특정 지점에 되돌아가는 법, sigprocmask로 signal을 블록하고 sigpending으로 확인하는 법을 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 5월 17일

11차는 `sigaction`을 실제로 쓸모 있게 활용하는 예제들과, signal을 버리지 않고 잠시 미뤄 두는 **블록**을 다룹니다.

## 1. 복습: sigaction

`sigaction(signum, act, oldact)`에서 `sa_handler`는 `SIG_DFL` / `SIG_IGN` / 함수 포인터이고, `sa_mask`는 핸들러 실행 중 블록할 집합입니다.

## 2. 동작을 바꿨다가 되돌리기

중요한 작업을 하는 동안만 `SIGINT`를 무시하고, 나머지 구간은 원래 동작을 따르게 할 수 있습니다. oldact로 현재 동작을 저장해 두는 것이 핵심입니다.

```c
sigaction(SIGINT, NULL, &oldact); // 현재 동작 저장
act.sa_handler = SIG_IGN;
sigaction(SIGINT, &act, NULL);    // 새 동작 설정
/* critical job */
sigaction(SIGINT, &oldact, NULL); // 이전 동작 복원
/* non-critical job */
```

## 3. 쓸모 있는 핸들러

`SIGINT`를 받았을 때 그냥 죽는 대신, 임시 파일을 삭제(`unlink`)하고 종료하는 핸들러를 만들 수 있습니다.

## 4. sigsetjmp / siglongjmp

`<setjmp.h>`의 두 함수로 signal을 받으면 프로그램의 특정 지점으로 되돌아갈 수 있습니다(goto와 비슷).

- `int sigsetjmp(sigjmp_buf env, int savesigs)`: 돌아올 위치를 env에 저장합니다. savesigs가 0이 아니면 현재 signal 설정도 저장합니다. 처음 호출하면 0, `siglongjmp`로 돌아왔을 때는 0이 아닌 값을 반환합니다.
- `void siglongjmp(sigjmp_buf env, int val)`: 마지막 `sigsetjmp`가 저장한 환경으로 돌아가며, val이 `sigsetjmp`의 반환값이 됩니다.

예제는 전역 `sigjmp_buf`에 위치를 저장하고 `SIGINT` 핸들러에서 `siglongjmp`를 호출합니다. Ctrl+C를 누를 때마다 저장 지점부터 다시 실행됩니다.

## 5. sigprocmask: signal 블록

**무시와 블록은 다릅니다.** `SIG_IGN`으로 무시한 signal은 버려지지만, 블록한 signal은 대기열에 남았다가 블록을 풀 때 처리됩니다.

```c
int sigprocmask(int how, const sigset_t *set, sigset_t *oldset);
```

| how           | 동작                          |
| ------------- | ----------------------------- |
| `SIG_SETMASK` | 현재 블록 집합을 set으로 교체 |
| `SIG_BLOCK`   | set을 추가                    |
| `SIG_UNBLOCK` | set을 제거                    |

oldset에는 기존 블록 집합이 돌아옵니다. 예제에서는 `SIGINT`를 블록한 채 첫 번째 `sleep`을 하는데, 그동안 누른 Ctrl+C는 보류되었다가 블록을 풀 때 처리됩니다. 두 번째 `sleep` 중의 `SIGINT`는 바로 처리됩니다.

## 6. sigpending

블록된 상태에서 `SIGINT`가 대기 중(pending)인지 `sigpending()`으로 확인한 뒤 블록을 해제하는 예제도 다뤘습니다.
