---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 25차 Socket (2)"
date: 2021-07-26 13:00:00 +0900
description: "시스템프로그래밍 25차. TCP 클라이언트 쪽 설정인 connect, 연결 후 데이터를 주고받는 send/recv를 정리하고, 서버가 받은 문자를 대문자로 바꿔 돌려주는 TCP 통신 예제를 살펴봤습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 7월 26일

25차는 24차의 서버 설정에 이어 **클라이언트 쪽 연결**과 **데이터 송수신**을 다루고, 둘을 합친 예제를 봅니다.

## 1. 복습

IPC와 socket의 차이, 연결형(TCP)과 비연결형(UDP), TCP 서버 설정(socket → bind → listen → accept)은 24차를 참고하세요.

## 2. connect (클라이언트)

`connect(sockfd, (struct sockaddr *)&server_addr, len)`은 서버에 연결을 요청합니다. sockfd는 클라이언트가 `socket()`으로 만든 자기 socket이고, 서버 주소는 `sin_addr = inet_addr(서버 IP)`처럼 채웁니다.

클라이언트 설정 순서는 서버 주소를 `struct sockaddr_in`에 채움 → socket 생성 → connect입니다.

## 3. send / recv

| 함수                            | 설명                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------- |
| `send(sockfd, buf, len, flags)` | `write`에 flags만 추가된 형태(`MSG_OOB`, `MSG_DONTROUTE` 등). 보낸 바이트 수 / -1 |
| `recv(sockfd, buf, len, flags)` | `read`에 flags만 추가된 형태(`MSG_OOB`, `MSG_WAITALL` 등). 받은 바이트 수 / -1    |

수업에서는 flags를 0으로 씁니다. 어떤 디스크립터를 쓰는지가 중요한데, 서버는 `accept`가 반환한 fd, 클라이언트는 `socket()`이 반환한 fd를 씁니다.

## 4. TCP 통신 예제: 대문자 변환 서버

- **서버**: socket → bind → listen → accept → `fork()`로 자식 생성 → 자식이 `recv`로 문자 하나를 받아 `toupper()`로 대문자로 바꾼 뒤 `send`
- **클라이언트**: 서버 주소 설정 → connect → `getchar()`로 키보드 입력 → send → recv로 대문자 결과 받기

서버는 연결을 받은 뒤 fork해서, 실제 문자 처리는 자식이 맡는 구조입니다.
