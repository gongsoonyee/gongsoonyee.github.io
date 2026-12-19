---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 7차 프로세스 트리 순회·스도쿠 검증기"
date: 2021-04-08 14:00:00 +0900
description: "운영체제론 7차. task_struct의 children/sibling 리스트를 재귀로 순회해 프로세스 트리를 출력하는 커널 모듈 두 개(과제6)와, 27개 pthread로 9×9 스도쿠 해답을 검사하는 다중 스레드 검증기(과제7)를 정리했습니다."
categories: [Study]
tags: [대학교, 운영체제, 리눅스, C]
image: assets/images/2021-04-08-operating-system-07-process-tree-sudoku/list-tasks-dfs-dmesg.png
---

2021년 4월 8일

7차는 강의자료 없이 과제 두 개로 이루어져 있습니다. 하나는 커널 안에서 **프로세스 트리**를 순회하는 모듈이고, 다른 하나는 사용자 공간에서 **pthread**로 작업을 병렬화하는 프로그램입니다.

## 1. 과제6: 프로세스 트리 순회 커널 모듈

커널은 프로세스마다 `task_struct`를 두고, 부모-자식 관계를 4차에서 본 `list_head`로 연결합니다. 부모의 `children` 리스트에 자식들의 `sibling` 멤버가 이어져 있는 구조입니다. 이를 이용해 두 개의 모듈을 작성했습니다.

### 1-1. dfs: init부터 DFS

과제에서 주어진 의사코드는 `dfs(i): print i; for each s ∈ siblings of child of i: dfs(s)`입니다. `current`(모듈을 적재한 프로세스)에서 `parent`를 따라 PID 1(init/systemd)까지 올라간 뒤 재귀로 내려갑니다.

```c
void dfs(struct task_struct *task) {
    struct task_struct *cursor;
    printk(KERN_INFO "COMM: %-20s STATE: %ld\tPID: %d\n",
           task->comm, task->state, task->pid);
    list_for_each_entry(cursor, &(task->children), sibling)
        dfs(cursor);
}
// init: init_task = current; while (init_task->pid != 1) init_task = init_task->parent;
```

`list_for_each_entry`에 멤버 이름으로 `sibling`을 넘기는 것이 핵심입니다. 리스트 head는 부모의 `children`이지만, 각 노드는 자식 구조체 안의 `sibling` 멤버이기 때문입니다.

코드에는 `find_get_pid(1)` + `pid_task()`로 init 태스크를 구하는 줄도 있는데, 그 값은 곧바로 `current` 기반 탐색 결과로 덮어써집니다. 어느 쪽이든 같은 PID 1 태스크라 결과에는 차이가 없습니다.

`insmod` 후 `dmesg`를 보면 systemd, dbus-daemon, gnome-terminal, bash, sudo, insmod(STATE 0) 등이 PID와 함께 트리 순서대로 출력됩니다.

![list_tasks_dfs 모듈을 적재한 뒤 dmesg에 출력된 프로세스 트리의 뒷부분]({{ '/assets/images/2021-04-08-operating-system-07-process-tree-sudoku/list-tasks-dfs-dmesg.png' | relative_url }})

모듈을 적재한 `insmod` 자신만 STATE 0(실행 중)이고, 나머지는 STATE 1(대기)입니다. gnome-terminal → bash → sudo → insmod가 연달아 나오는 것도 DFS가 자식으로 먼저 내려가기 때문입니다.

### 1-2. ps lite: swapper부터 전체 출력

두 번째 모듈은 부모를 따라 `pid != 0`인 동안 올라가며 각 PID를 출력하고, 맨 위의 swapper(PID 0)에서부터 모든 자식을 재귀로 출력합니다.

```c
void print_data_for_process(struct task_struct *my_current) {
    struct task_struct *next_process = NULL;
    printk(">>>%s[%d]<<<\t\n", my_current->comm, my_current->pid);
    list_for_each_entry(next_process, &(my_current->children), sibling)
        print_data_for_process(next_process);
}
```

결과에는 `>>>kworker/0:4[235]<<<`, `>>>loop0[248]<<<`, `>>>card0-crtc0[637]<<<`처럼 커널 스레드까지 포함한 전체 프로세스가 나옵니다.

| 모듈    | 시작점               | 출력 범위                 |
| ------- | -------------------- | ------------------------- |
| dfs     | PID 1 (init/systemd) | 사용자 공간 프로세스 트리 |
| ps lite | PID 0 (swapper)      | 커널 스레드를 포함한 전체 |

## 2. 과제7: 다중 스레드 스도쿠 검증기

9×9 스도쿠 해답이 유효한지 **27개 스레드**(3×3 블록 9 + 열 9 + 행 9)로 나눠 검사하는 pthread 과제입니다. 스켈레톤의 `TODO: create thread / exit thread / wait for all created threads` 부분을 채웠습니다.

### 2-1. 검사 함수(스레드 본체)

`isColumnValid`, `isRowValid`, `is3x3Valid`는 1~9가 한 번씩만 나오는지 `validityArray[9]`로 확인합니다. 유효하면 전역 `valid[]`의 자기 칸에 1을 기록합니다.

| 검사     | `valid[]` 인덱스 |
| -------- | ---------------- |
| 3×3 블록 | `row + col/3`    |
| 행       | `9 + row`        |
| 열       | `18 + col`       |

3×3 블록 인덱스 `row + col/3`은 블록 시작점 (0,0)~(6,6)을 0~8에 일대일로 대응시킵니다. 범위 오류나 중복을 발견했을 때도, 정상적으로 끝났을 때도 `pthread_exit(param)`으로 종료합니다.

### 2-2. 스레드 생성과 대기

```c
if (i%3 == 0 && j%3 == 0) pthread_create(&threads[threadIndex++], NULL, is3x3Valid, data);
if (i == 0)               pthread_create(&threads[threadIndex++], NULL, isColumnValid, columnData);
if (j == 0)               pthread_create(&threads[threadIndex++], NULL, isRowValid, rowData);
...
for (i = 0; i < num_threads; i++) pthread_join(threads[i], NULL);
```

격자를 돌면서 블록 시작점에서는 블록 검사 스레드를, 첫 행에서는 열 검사 스레드를, 첫 열에서는 행 검사 스레드를 만듭니다. 모든 스레드를 `pthread_join`으로 기다린 뒤 `valid[]`에 0이 하나라도 있으면 invalid로 판정합니다.

### 2-3. 실행 결과

```bash
gcc -g -o sudoku_validator sudoku_validator.c -lpthread
```

![sudoku_validator 실행 결과: 스레드 27개 생성·종료 후 invalid 판정]({{ '/assets/images/2021-04-08-operating-system-07-process-tree-sudoku/sudoku-validator-27-threads.png' | relative_url }})

27개 스레드의 생성·종료 로그가 찍힌 뒤 `Sudoku solution is invalid!`가 출력됩니다. 코드에 들어 있는 퍼즐의 마지막 행이 `1, 8, 5, 4, 7, 3, 9, 1, 6`으로 1이 중복되어 있으므로, invalid 판정이 맞는 결과입니다.

독립적인 검사를 데이터 단위(행/열/블록)로 쪼개 스레드에 맡기고, `pthread_join`으로 전부 기다린 뒤 결과를 모으는 패턴을 익힌 과제였습니다.
