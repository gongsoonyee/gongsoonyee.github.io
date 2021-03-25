---
layout: post
title: "[운영체제론] 4차_커널 연결 리스트"
date: 2021-03-25 14:00:00 +0900
description: "운영체제론 4차. 연결 리스트의 종류와 장단점, 사용자 구조체 안에 list_head를 넣는 리눅스 커널의 이중 원형 연결 리스트와 list.h 매크로, kmalloc/kfree를 정리하고, 생일 목록을 커널 리스트로 출력하는 모듈 과제4를 소개했습니다."
categories: [ Study ]
tags: [ 대학교, 운영체제, 리눅스, C ]
math: true
---

2021년 3월 25일 · @gongsoonyee

4차는 커널 안에서 쓰는 자료구조, 그중에서도 커널 곳곳에 쓰이는 **연결 리스트**를 다룹니다. 실습은 생일 목록을 커널 리스트로 관리하는 모듈입니다.

## 1. 연결 리스트 기초

노드는 데이터 영역과 다음 노드를 가리키는 포인터 영역으로 이루어집니다.

- 장점: 동적 자료구조, 생성·삭제가 쉬움, 메모리 낭비가 적음, 다른 자료구조 구현에 활용
- 단점: 포인터용 추가 메모리, 탐색 $$O(n)$$

| 종류 | 구조 |
|---|---|
| 단순 연결 리스트 | next만 가짐 |
| 이중 연결 리스트 | prev/next |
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

| 이름 | 역할 |
|---|---|
| `LIST_HEAD(ptr)` | `ptr`이라는 list_head 정의 및 초기화 |
| `list_add(new, head)` | 맨 앞에 추가 |
| `list_add_tail(new, head)` | 맨 뒤에 추가 |
| `list_del(entry)` | entry 삭제 |
| `list_empty(head)` | 비어 있으면 참 |
| `list_for_each_entry(pos, head, member)` | 순회하며 각 노드를 포함한 구조체 포인터를 얻음 |
| `list_for_each_safe(pos, n, head)` | 다음 노드를 임시 변수에 저장해 두어 순회 중 삭제해도 안전 |

## 4. 데이터 생성·삽입·출력·삭제

- 생성: `kmalloc(size, GFP_KERNEL)`로 페이지보다 작은 커널 메모리를 할당
- 삽입: `list_add_tail`
- 출력: `list_for_each_entry` 안에서 `printk`
- 삭제: `list_for_each_safe` 안에서 `printk` → `list_del` → `kfree`

참고로 inline 함수는 호출부에 코드가 복제되고, 매크로 함수는 전처리기가 코드를 그대로 치환합니다(`#define ADD(a,b) a + b`).

## 5. 과제4: 생일 목록 커널 모듈

실습 TODO는 생일 데이터를 가지는 구조체를 만들고, 커널 연결 리스트로 연결해 전부 출력하는 것이었습니다(스켈레톤 코드 제공, 생일 데이터는 임의). 강의자료가 안내한 흐름은 위 4절 그대로, `kmalloc`으로 노드를 만들어 `list_add_tail`로 잇고 `list_for_each_entry`로 출력한 뒤 `list_for_each_safe`로 해제하는 것입니다.

제출물은 `bdlist.c`와 보고서였는데, 소스와 보고서 내용은 이 글에 옮기지 못했습니다.

다음 시간 주제는 UNIX 쉘과 History 기능 구현입니다.
