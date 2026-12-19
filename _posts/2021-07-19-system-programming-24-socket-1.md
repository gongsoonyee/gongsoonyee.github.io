---
cover: "[시스템프로그래밍] 리눅스 시스템 프로그래밍"
layout: post
title: "[시스템프로그래밍] 24차 Socket (1)"
date: 2021-07-19 13:00:00 +0900
description: "시스템프로그래밍 24차. IPC와 socket의 차이, 연결형(TCP)과 비연결형(UDP) socket, TCP 서버 쪽 설정 과정인 socket·bind·listen·accept와 sockaddr_in 주소 구조체를 정리했습니다."
categories: [Study]
tags: [대학교, 리눅스, C]
---

2021년 7월 19일

24차부터 마지막 단원인 **socket**입니다. 한 기계 안을 벗어나 네트워크 너머의 프로세스와 통신하는 방법입니다.

## 1. IPC vs Socket

- **IPC**: 한 기계(커널) 안의 프로세스 간 통신입니다. signal, pipe, message queue, shared memory, record locking이 여기에 속합니다.
- **Socket**: 네트워크로 연결된 다른 기계의 프로세스와 통신합니다. socket은 기계 안에서 데이터를 주고받는 끝점(endpoint) 역할을 하는 소프트웨어 구조입니다.

## 2. 두 종류의 socket

|          | Connection-oriented         | Connectionless             |
| -------- | --------------------------- | -------------------------- |
| 신뢰성   | 전달 보장                   | 전달 실패 가능             |
| 데이터   | 순서대로 오는 바이트 스트림 | 순서가 바뀔 수 있는 메시지 |
| 프로토콜 | TCP                         | UDP                        |
| 예       | 이메일, 웹                  | VoIP, 음악 스트리밍        |

## 3. TCP socket API 한눈에 보기

| 단계      | 서버                                            | 클라이언트               |
| --------- | ----------------------------------------------- | ------------------------ |
| 연결 설정 | `socket()` → `bind()` → `listen()` → `accept()` | `socket()` → `connect()` |
| 통신      | `read()/write()` 또는 `recv()/send()`           | 같음                     |

이번 차시는 서버 쪽 설정까지 다룹니다.

## 4. socket

```c
int socket(int domain, int type, int protocol);
```

- domain: `AF_UNIX`/`AF_LOCAL`(로컬), `AF_INET`(인터넷)
- type: `SOCK_STREAM`(연결형), `SOCK_DGRAM`(비연결형)
- protocol: 보통 0(STREAM이면 TCP, DGRAM이면 UDP)
- 반환: socket 파일 디스크립터, 실패 -1

## 5. bind (서버)

`bind(sockfd, (struct sockaddr *)&addr, addrlen)`은 socket에 주소를 연결합니다(성공 0, 실패 -1). 주소 = IP 주소(어느 기계인지) + port(그 기계의 어느 프로세스인지)입니다.

인터넷 주소는 `struct sockaddr_in`(`<netinet/in.h>`)에 담습니다. `sin_family = AF_INET`, `sin_port`, `sin_addr`를 채우며, 문자열 IP는 `inet_addr("x.x.x.x")`로 변환합니다. 로컬 socket은 `<sys/socket.h>`의 주소 구조체를 씁니다.

## 6. listen / accept (서버)

- `listen(sockfd, backlog)`: 연결 요청을 기다리기 시작합니다. backlog는 연결 대기열의 최대 크기입니다.
- `accept(sockfd, &client_addr, &addrlen)`: 클라이언트가 연결을 요청할 때까지 블록됩니다. 성공하면 **연결된 socket 디스크립터**를 새로 반환하고, 이후 send/recv는 이 값으로 합니다.

`socket()`으로 만든 듣기용 socket은 하나지만, `accept`는 클라이언트와 연결될 때마다 새 socket을 만들므로 연결 socket은 여러 개가 될 수 있습니다.

## 7. 서버 설정 예

```c
struct sockaddr_in server = { AF_INET, htons(7000), INADDR_ANY };
sockfd = socket(AF_INET, SOCK_STREAM, 0);
bind(sockfd, (struct sockaddr *)&server, sizeof(server));
listen(sockfd, 5);
newsock = accept(sockfd, NULL, NULL);
```

port 7000, backlog 5를 쓰고, `INADDR_ANY`로 이 기계의 어떤 주소로 들어온 연결이든 받도록 했습니다. port는 `htons`로 네트워크 바이트 순서로 바꿔 넣습니다.
