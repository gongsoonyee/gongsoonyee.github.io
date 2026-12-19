---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 12차 다중 스레드 정렬"
date: 2021-04-22 14:00:00 +0900
description: "운영체제론 12차. 정렬과 분할 정복, 합병 정렬의 3단계, pthread_create·pthread_exit·pthread_join 사용법과 멀티스레딩 설계 고려사항을 정리하고, 두 스레드가 반씩 정렬하고 세 번째 스레드가 병합하는 다중 스레드 정렬 과제10을 소개했습니다."
categories: [Study]
tags: [대학교, 운영체제, 리눅스, C]
image: assets/images/2021-04-22-operating-system-12-multithread-sort/mthread-sort-four-runs.png
---

2021년 4월 22일

12차는 7차의 스도쿠 검증기에 이어 다시 **pthread**를 다룹니다. 이번에는 합병 정렬을 여러 스레드로 나눠 수행합니다.

## 1. 정렬과 분할 정복

정렬은 레코드를 키 값 기준 오름차순이나 내림차순으로 재배열하는 것입니다. 알고리즘에 따라 시간 복잡도가 O(n), O(n log n), O(n²)처럼 크게 달라지며, 데이터가 커질수록 그 차이가 실제 시간 차이로 크게 벌어집니다.

분할 정복은 큰 문제를 잘게 쪼개 해결하는 방법으로 합병 정렬과 퀵 정렬이 대표적이고, 재귀 함수로 쉽게 구현됩니다. 합병 정렬은 Divide → Conquer → Merge 3단계이며, merge 단계에서는 두 부분 배열의 앞에서부터 작은 값을 `tmp[k] = data[i]; k++; i++;` 식으로 차례로 복사합니다.

## 2. pthread API

```c
#include <pthread.h>
int  pthread_create(pthread_t *thread, const pthread_attr_t *attr,
                    void *(*start_routine)(void *), void *arg); // 스레드 생성
void pthread_exit(void *retval);                                 // 스레드 스스로 종료
int  pthread_join(pthread_t thread, void **retval);              // 종료 대기
```

실습에서는 `attr`에 NULL을 주고, `arg`에는 함수에 넘길 인자의 주소를 줍니다.

## 3. 멀티스레딩 설계 고려사항

교재 4.2.1절의 다섯 가지입니다.

| 고려사항      | 내용                               |
| ------------- | ---------------------------------- |
| 태스크 인식   | 병행 가능한 태스크로 분할          |
| 균형          | 각 태스크가 균등한 작업량을 갖도록 |
| 데이터 분리   | 데이터도 코어별로 나눔             |
| 데이터 종속성 | 종속성이 있으면 동기화 필요        |
| 시험·디버깅   | 단일 스레드보다 훨씬 어려움        |

## 4. 프로젝트 흐름

- `[0, mid]`는 Thread 1, `[mid+1, DATA_SIZE-1]`은 Thread 2가 각각 합병 정렬합니다(데이터 병렬).
- Thread 3이 두 결과를 merge합니다(태스크 병렬).
- `merge_sort()`, `merge()`는 앞선 예제와 같은 함수를 씁니다.

생각해 볼 점은 Thread 1, 2의 종료를 기다리는 `pthread_join`의 위치입니다. 반드시 **Thread 3을 만들기 전에** 와야 합니다. 그렇지 않으면 아직 정렬이 끝나지 않은 절반들을 병합하게 되어 정렬되지 않은 결과가 나옵니다. 강의자료에는 이런 "잘못된 구현 결과" 예시도 함께 실려 있었습니다.

## 5. 과제10: 다중 스레드 정렬

4절의 프로젝트를 `mthread_sort.c`로 구현했습니다. 데이터는 1~16을 섞어 둔 16개 정수(`{5, 16, 4, 7, 1, 3, 2, 6, 8, 13, 11, 9, 10, 12, 15, 14}`)이고, 각 스레드에 넘길 구간은 구조체로 묶었습니다.

```c
struct range {
    char *t_name;   // 출력용 스레드 이름
    int index;      // 시작 인덱스 (merge_range에서는 mid)
    int end;        // 끝 인덱스
    int *data;
};

// first_half = {"thread_1", 0, mid}, second_half = {"thread_2", mid+1, DATA_SIZE-1}
// merge_range = {"thread_3", mid, DATA_SIZE-1}
pthread_create(&tid[0], NULL, sort_thread, &first_half);
pthread_create(&tid[1], NULL, sort_thread, &second_half);

pthread_join(tid[0], NULL);      // 두 정렬 스레드가 끝난 뒤에야
pthread_join(tid[1], NULL);

pthread_create(&tid[2], NULL, merge_thread, &merge_range);   // 병합 스레드 생성
pthread_join(tid[2], NULL);
```

`sort_thread`는 자기 구간에 `merge_sort(data, index, end)`를 호출하고, `merge_thread`는 `merge(data, 0, mid, DATA_SIZE-1)`로 앞쪽 `[0, mid]`와 뒤쪽 `[mid+1, 15]`를 합칩니다. 각 스레드는 시작할 때 `t_print`로 이름, PID, `pthread_self()` 값을 찍습니다. 4절에서 말한 대로 Thread 1, 2의 `pthread_join`을 Thread 3 생성 앞에 두었습니다.

![mthread_sort를 네 번 실행한 결과]({{ '/assets/images/2021-04-22-operating-system-12-multithread-sort/mthread-sort-four-runs.png' | relative_url }})

네 번 실행해서 네 번 모두 `1 2 3 ... 16`으로 정렬되었습니다. 결과에서 두 가지를 볼 수 있습니다.

- **thread_1과 thread_2의 출력 순서가 실행마다 다릅니다.** 네 번 중 세 번은 나중에 만든 thread_2가 먼저 찍혔습니다. 두 정렬 스레드는 동시에 돌기 때문에 어느 쪽이 먼저 스케줄될지 정해져 있지 않습니다. 그래도 병합은 둘 다 끝난 뒤에 하므로 결과는 항상 같습니다.
- **모든 스레드의 PID는 같고, thread_3의 tid는 매번 thread_2의 tid와 같았습니다.** 스레드는 한 프로세스 안에서 만들어지므로 PID를 공유합니다. 그리고 thread_3은 앞의 두 스레드가 끝난 뒤에 만들어지기 때문에, 이미 종료된 스레드의 `pthread_t` 값이 다시 쓰였습니다.

다음 실습 주제는 식사하는 철학자 문제입니다.
