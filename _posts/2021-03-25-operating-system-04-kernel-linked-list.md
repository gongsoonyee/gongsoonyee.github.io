---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 4차 커널 연결 리스트"
date: 2021-03-25 14:00:00 +0900
description: "운영체제론 4차. 연결 리스트의 종류와 장단점, 사용자 구조체 안에 list_head를 넣는 리눅스 커널의 이중 원형 연결 리스트와 list.h 매크로, kmalloc/kfree를 정리하고, 생일 목록을 커널 리스트로 출력하는 모듈 과제4를 소개했습니다."
categories: [Study]
tags: [대학교, 운영체제, 리눅스, C]
image: assets/images/2021-03-25-operating-system-04-kernel-linked-list/bdlist-dmesg.png
math: true
---

2021년 3월 25일

4차는 커널 안에서 쓰는 자료구조, 그중에서도 커널 곳곳에 쓰이는 **연결 리스트**를 다룹니다. 실습은 생일 목록을 커널 리스트로 관리하는 모듈입니다.

## 1. 연결 리스트 기초

노드는 데이터 영역과 다음 노드를 가리키는 포인터 영역으로 이루어집니다.

- 장점: 동적 자료구조, 생성·삭제가 쉬움, 메모리 낭비가 적음, 다른 자료구조 구현에 활용
- 단점: 포인터용 추가 메모리, 탐색 $$O(n)$$

| 종류                  | 구조                                       |
| --------------------- | ------------------------------------------ |
| 단순 연결 리스트      | next만 가짐                                |
| 이중 연결 리스트      | prev/next                                  |
| 이중 원형 연결 리스트 | 이중 연결 + 처음과 마지막 노드가 서로 연결 |

## 2. 커널의 리스트 구현

`include/linux/types.h`에 정의된 구조는 단순합니다.

```c
struct list_head {
    struct list_head *next, *prev;
};
```

일반적인 리스트는 노드 안에 데이터를 넣지만, 커널은 반대로 **리스트 노드(`list_head`)를 사용자 데이터 구조체 안에 멤버로 넣습니다.** 덕분에 어떤 구조체든 같은 리스트 연산을 쓸 수 있습니다. 사용 순서는 ① `struct list_head`를 멤버로 가진 구조체 선언 → ② head 선언 → ③ `list.h` 연산 사용입니다.

## 3. list.h 주요 함수와 매크로

| 이름                                     | 역할                                                      |
| ---------------------------------------- | --------------------------------------------------------- |
| `LIST_HEAD(ptr)`                         | `ptr`이라는 list_head 정의 및 초기화                      |
| `list_add(new, head)`                    | 맨 앞에 추가                                              |
| `list_add_tail(new, head)`               | 맨 뒤에 추가                                              |
| `list_del(entry)`                        | entry 삭제                                                |
| `list_empty(head)`                       | 비어 있으면 참                                            |
| `list_for_each_entry(pos, head, member)` | 순회하며 각 노드를 포함한 구조체 포인터를 얻음            |
| `list_for_each_safe(pos, n, head)`       | 다음 노드를 임시 변수에 저장해 두어 순회 중 삭제해도 안전 |

## 4. 데이터 생성·삽입·출력·삭제

- 생성: `kmalloc(size, GFP_KERNEL)`로 페이지보다 작은 커널 메모리를 할당
- 삽입: `list_add_tail`
- 출력: `list_for_each_entry` 안에서 `printk`
- 삭제: `list_for_each_safe` 안에서 `printk` → `list_del` → `kfree`

참고로 inline 함수는 호출부에 코드가 복제되고, 매크로 함수는 전처리기가 코드를 그대로 치환합니다(`#define ADD(a,b) a + b`).

## 5. 과제4: 생일 목록 커널 모듈

실습 TODO는 생일 데이터를 가지는 구조체를 만들고, 커널 연결 리스트로 연결해 전부 출력하는 것이었습니다(스켈레톤 코드 제공, 생일 데이터는 임의). 강의자료가 안내한 흐름은 위 4절 그대로, `kmalloc`으로 노드를 만들어 `list_add_tail`로 잇고 `list_for_each_entry`로 출력한 뒤 `list_for_each_safe`로 해제하는 것입니다.

제가 채운 `bdlist.c`의 TODO 부분은 다음과 같습니다.

```c
struct birthday {
  int day;
  int month;
  int year;
  struct list_head list;
};

static LIST_HEAD(birthday_list);

struct birthday *createBirthday(int day, int month, int year) {
  struct birthday *temp;
  temp = kmalloc(sizeof(struct birthday), GFP_KERNEL);
  temp->day = day;
  temp->month = month;
  temp->year = year;
  INIT_LIST_HEAD(&temp->list);
  return temp;
}

int simple_init(void) {
  struct birthday *birthday, *temp;
  printk("INSTALL MODULE: bdlist\n");
  birthday = createBirthday(13, 4, 1987);
  list_add_tail(&birthday->list, &birthday_list);
  birthday = createBirthday(2, 2, 2001);
  list_add_tail(&birthday->list, &birthday_list);
  birthday = createBirthday(3, 6, 2001);
  list_add_tail(&birthday->list, &birthday_list);
  birthday = createBirthday(14, 8, 1975);
  list_add_tail(&birthday->list, &birthday_list);
  list_for_each_entry(temp, &birthday_list, list) {
    printk("Day %d.%d.%d\n", temp->day, temp->month, temp->year);
  }
  return 0;
}

void simple_exit(void) {
  struct birthday *birthday;
  struct list_head *temp, *next;
  if (list_empty(&birthday_list)) {
    printk("List is Empty\n");
    return;
  }
  list_for_each_safe(temp, next, &birthday_list) {
    birthday = list_entry(temp, struct birthday, list);
    printk("Removing %d.%d.%d\n", birthday->day, birthday->month, birthday->year);
    list_del(temp);
    kfree(temp);
  }
  printk("REMOVE MODULE: bdlist\n");
}
```

스켈레톤에는 "제거하면서 연결 리스트를 탐색하면 문제가 생길 텐데 어떻게 해결할 수 있을지" 생각해 보라는 주석이 있었습니다. `list_for_each_entry`로 돌면서 노드를 지우면 지운 노드의 `next`를 따라가야 하므로, 다음 노드를 `next`에 미리 저장해 두는 `list_for_each_safe`를 썼습니다. 리스트가 비어 있으면 `List is Empty`만 찍고 끝냅니다.

모듈을 적재하면 `dmesg`에 `INSTALL MODULE: bdlist` 다음으로 넣은 순서대로 `Day 일.월.연도` 4줄이 찍히고, 제거하면 같은 순서로 `Removing 일.월.연도` 4줄과 `REMOVE MODULE: bdlist`가 찍혔습니다. 3차 때처럼 out-of-tree 모듈이라 서명이 없다는 taint 경고도 함께 나왔습니다.

![bdlist 모듈 적재와 제거 후 dmesg 출력: Day 13.4.1987부터 14.8.1975까지 4줄과 Removing 4줄]({{ '/assets/images/2021-03-25-operating-system-04-kernel-linked-list/bdlist-dmesg.png' | relative_url }})

> `kfree(temp)`에서 `temp`는 구조체 안의 `list_head` 멤버 주소라, `kmalloc`이 돌려준 구조체 시작 주소와 다릅니다. `list_entry`로 구한 `kfree(birthday)`를 해야 맞습니다.

다음 시간 주제는 UNIX 쉘과 History 기능 구현입니다.
