---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 조별보고서_Linux·Solaris 스케줄러"
date: 2021-05-13 14:00:00 +0900
description: "운영체제론 조별 보고서. 리눅스 스케줄러의 변천(O(N), O(1), CFS)과 vruntime·RB 트리, 스케줄링 클래스와 sched_class·__schedule() 코드 분석, 그리고 여러 스케줄링 클래스를 동시에 운용하는 솔라리스 스케줄러를 조사·비교했습니다."
categories: [ Study ]
tags: [ 대학교, 운영체제, 리눅스, C ]
math: true
---

2021년 5월 13일 · @gongsoonyee

조별로 **리눅스와 솔라리스의 CPU 스케줄러**를 조사·비교한 보고서입니다. 리눅스 부분은 커널 소스(v4.14의 `kernel/sched/sched.h`, `core.c`, `rt.c`) 분석을 포함하며, 제가 개인적으로 조사한 CFS·vruntime·RB 트리·nice 값 초안이 1장의 바탕이 되었습니다. 보고서는 세 번 고쳐 냈는데(오탈자 수정, 중복 문단 삭제와 레이아웃 정리), 아래는 마지막 판 기준입니다.

## 1. 리눅스와 스케줄러의 변천

리눅스는 1991년 리누스 토발스가 유닉스를 바탕으로 개발한 공개 OS입니다. 보고서에서는 장점으로 유닉스 호환과 보안을, 단점으로 기술 지원 부족을 들었습니다.

| 버전 | 스케줄러 | 특징 |
|---|---|---|
| 1.2 | RR | 단순하고 빠름 |
| 2.2 | 스케줄링 클래스 도입 | 실시간/비실시간 정책, SMP 지원 |
| 2.4 | $$O(N)$$ 스케줄러 | 프로세스가 많을수록 비효율, 대화형 응답이 느림 |
| 2.6 | $$O(1)$$ 스케줄러 | active/expired 두 큐, 우선순위별 실행 큐에서 바로 다음 작업 선택. 대신 커널에서 다루기 어려움 |
| 2.6.23~ | CFS | 공평한 CPU 시간 분배 |

2.4의 $$O(N)$$ 스케줄러는 모든 프로세스의 남은 시간을 다음처럼 다시 계산하기 때문에 프로세스 수에 비례해 느려집니다.

```c
p->counter = (p->counter>>1) + NICE_TO_TICKS(p->nice);
```

## 2. CFS (Completely Fair Scheduler)

CFS의 목표는 정해진 시간 단위로 볼 때 태스크들에게 공평하게 CPU 시간을 나눠 주는 것입니다. 시분할, 선점형, 우선순위 기반(정적/동적)이 기본 원리입니다.

- **타임슬라이스**: 너무 길면 대화형 성능이 떨어지고, 너무 짧으면 전환 오버헤드가 늘어납니다.
- **우선순위**: 0~99는 실시간 태스크로 RT 스케줄러가, 100~139는 일반 태스크로 CFS가 맡습니다. 일반 태스크의 nice 값은 −20~19(기본 0)이고 작을수록 우선순위가 높습니다.
- **vruntime**: 정규화된 실행 시간입니다. vruntime이 가장 작은 태스크를 다음에 실행하며, 우선순위가 높을수록 vruntime이 천천히 쌓이도록 weight를 적용합니다.
- **RB 트리**: 태스크를 vruntime 순으로 담는 자가 균형 이진 탐색 트리입니다. 가장 긴 경로가 가장 짧은 경로의 2배를 넘지 않아 연산이 $$O(\log n)$$입니다.

CFS의 기본 성능은 $$O(\log N)$$으로 $$O(1)$$보다 이론상 느리지만, corner case를 공정하게 처리한다는 장점이 있습니다. 실시간 태스크는 POSIX `SCHED_FIFO`/`SCHED_RR`로 따로 다룹니다.

## 3. 리눅스 스케줄링 클래스

기본 클래스는 5개이고, 우선순위 순서는 Stop → Deadline → RT → CFS → Idle입니다. Stop과 Idle은 커널 전용입니다.

| 클래스 | 정책 |
|---|---|
| Deadline | `SCHED_DEADLINE` |
| RT | `SCHED_RR`(같은 우선순위끼리 0.1초 단위 RR), `SCHED_FIFO`(weight·time slice 없음, 스스로 잠들거나 끝날 때까지 실행) |
| CFS | `SCHED_NORMAL`, `SCHED_BATCH`, `SCHED_IDLE` |

## 4. 리눅스 코드 분석

- **`struct sched_class`**: `*next`를 제외한 필드가 모두 함수 포인터입니다(`enqueue_task`, `dequeue_task`, `yield_task`, `check_preempt_curr`, `pick_next_task`, `put_prev_task`, `load_balance`, `set_curr_task`, `task_tick`). 클래스마다 이 함수들을 자기 방식으로 구현해 스케줄러를 모듈화합니다.
- **클래스 연결**: `.next`로 다음 우선순위 클래스를 가리키고, `for_each_class()`가 stop부터 idle까지 순서대로 돕니다.
- **선점 경로**: `check_preempt_curr()`가 선점 가능 여부를 검사하고, 조건이 맞으면 `set_tsk_need_resched()` → `schedule()` → `__schedule()`로 이어집니다.
- **`__schedule()`의 흐름**
  1. runqueue lock을 잡고 clock 갱신
  2. 현재 태스크가 시그널을 기다리는 중이면 TASK_RUNNING을 유지하고, 아니면 `DEQUEUE_SLEEP`으로 runqueue에서 뺌
  3. `pick_next_task`로 다음 태스크를 고르고 `TIF_NEED_RESCHED`를 지움
  4. prev/next 사이 컨텍스트 스위칭
  5. `balance_callback`으로 로드 밸런싱

위 해설은 v4.14 커널의 `sched_class`, `stop_sched_class`, `for_each_class`, `__schedule` 코드를 직접 읽으며 정리한 것입니다.

## 5. 솔라리스 스케줄러

솔라리스는 썬 마이크로시스템즈의 OS입니다(SunOS 4가 솔라리스 1, 이후 솔라리스 2). 장점으로 확장성, 관리 용이성, 신뢰성, 다양한 네트워크 프로토콜을, 단점으로 OS·I/O 오버헤드를 들었습니다.

| 클래스 | 특징 |
|---|---|
| TS (Time Sharing) | 기본 클래스. CPU 사용량에 따라 우선순위를 동적으로 조정하는 다단계 피드백 큐 |
| IA (Interactive) | TS 개선판. GUI에서 포커스를 가진 창의 프로세스에 자원을 더 줌 |
| RT (Real Time) | 고정 우선순위·고정 시간. 사용자가 요청하지 않으면 우선순위가 바뀌지 않음 |
| SYS (System) | 커널 스레드용. 타임 퀀텀이 끝나도 블록되거나 끝날 때까지 실행 |
| FSS (Fair Share) | 우선순위가 아니라 할당 지분(share)으로 공정성 확보 |
| FX (Fixed Priority) | 시스템이 동적으로 조정하지 않는 고정 우선순위 선점 |

솔라리스는 리눅스와 반대로 **숫자가 작을수록 우선순위가 낮습니다.** 코드 측면에서는 클래스별 데이터 구조 `xxproc_t`(예: `tsproc_t`)를 커널 스레드의 `t_cldata`로 참조하고, 클래스 함수는 스레드 작업과 클래스 작업으로 나뉘어 `sclass_t`에 담깁니다.

## 6. 정리

| | 리눅스 | 솔라리스 |
|---|---|---|
| 구조 | `sched_class` 함수 포인터로 Stop/Deadline/RT/CFS/Idle을 모듈화하고 우선순위 순으로 선택 | TS/IA/RT/SYS/FSS/FX 클래스를 동시에 운용 |
| 일반 태스크 | CFS(vruntime + RB 트리, $$O(\log n)$$) | TS(다단계 피드백 큐) |
| 우선순위 번호 | 작을수록 높음 | 작을수록 낮음 |

리눅스는 $$O(N)$$ → $$O(1)$$ → CFS로 발전하며 공정성과 확장성을 함께 챙겼고, 솔라리스는 여러 스케줄링 클래스를 한 시스템에서 동시에 지원한다는 점이 다른 OS와 가장 큰 차이입니다.
