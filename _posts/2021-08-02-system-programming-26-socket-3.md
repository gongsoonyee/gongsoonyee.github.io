---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 26차 Socket (3)"
date: 2021-08-02 13:00:00 +0900
description: "시스템프로그래밍 26차. listen의 backlog와 send 블로킹에 대한 Q&A, TCP socket API 복습, 연결 없이 주소를 지정해 주고받는 UDP의 sendto/recvfrom과 UDP 에코 예제를 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 8월 2일

26차는 socket 단원이자 수업의 마지막 강의입니다. 질문 답변으로 시작해 TCP를 복습하고, 연결 과정이 없는 **UDP**를 다룹니다.

## 1. Q&A

- **listen의 backlog**: 서버가 다른 일을 하느라 `accept`를 못 하는 동안 들어온 연결 요청은 큐에 보관되고, backlog를 넘는 요청은 버려집니다.
- **socket 버퍼 크기와 send 블로킹**: `SO_SNDBUF`(socket(7) man page)를 참고하라는 답이었습니다.

## 2. 복습: TCP socket API

서버는 socket → bind → listen → accept, 클라이언트는 socket → connect, 통신은 send·recv입니다. 세부 사항은 24·25차를 참고하세요.

## 3. UDP socket API

UDP는 연결 과정 없이 바로 통신합니다. 그래서 매번 주소를 함께 넘깁니다.

| 함수                                                    | 설명                                                |
| ------------------------------------------------------- | --------------------------------------------------- |
| `sendto(sockfd, buf, len, flags, dest_addr, addrlen)`   | `send`에 목적지 주소(5·6번째 인자)를 추가한 형태    |
| `recvfrom(sockfd, buf, len, flags, src_addr, &addrlen)` | `recv`에 보낸 쪽 주소(호출 후 채워짐)를 추가한 형태 |

## 4. UDP 예제

- 서버·클라이언트 모두 `socket(AF_INET, SOCK_DGRAM, 0)` 후 bind합니다.
- **서버**: `recvfrom`으로 메시지와 보낸 쪽 주소를 받아, 그 주소로 `sendto`해서 돌려보냅니다.
- **클라이언트**: stdin(0)에서 읽어 `sendto` → `recvfrom` → stdout(1)에 출력합니다.

TCP처럼 listen/accept/connect가 없고, 받은 메시지에 딸려 온 주소로 답장하는 것이 UDP 프로그램의 기본 형태입니다.
