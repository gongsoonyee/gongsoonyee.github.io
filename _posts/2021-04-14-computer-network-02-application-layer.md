---
cover: "[컴퓨터 네트워크] 컴퓨터 네트워크"
layout: post
title: "[컴퓨터 네트워크] 2차 Application Layer"
date: 2021-04-14 20:00:00 +0900
description: "컴퓨터 네트워크 2차. 응용 구조와 전송 서비스 요구 사항, HTTP(연결 방식·메시지·쿠키·웹 캐시·HTTP/2), 이메일(SMTP·IMAP), DNS, P2P와 BitTorrent, 비디오 스트리밍과 CDN을 정리하고, HTTP·DNS 과제1과 C로 웹 서버를 만든 프로젝트1을 풀었습니다."
categories: [Study]
tags: [대학교, 네트워크]
image: assets/images/2021-04-14-computer-network-02-application-layer/devtools-404-headers.png
math: true
---

2021년 4월 14일

2차는 교재 2장, 프로토콜 스택의 맨 위인 **응용 계층**입니다. 웹(HTTP), 이메일(SMTP·IMAP), DNS, P2P, 비디오 스트리밍과 CDN을 차례로 살펴봅니다. 이번 장에 딸린 과제1(HTTP·DNS 문제)과 프로젝트1(웹 서버 구현)도 마지막 두 절에 정리했습니다. 슬라이드 그림 중 글로 옮기기 어려운 부분은 생략했습니다.

## 1. 네트워크 응용의 원리

네트워크 응용은 **서로 다른 end system에서 실행되며 네트워크로 통신하는 프로그램**입니다. 네트워크 코어 장비는 사용자 응용을 실행하지 않으므로 코어용 소프트웨어를 만들 필요가 없고, 덕분에 응용을 빠르게 개발하고 퍼뜨릴 수 있습니다.

### 1.1 응용 구조

| 구조            | 특징                                                                                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 클라이언트-서버 | 서버는 항상 켜져 있고 고정 IP를 가지며, 규모 확장을 위해 주로 데이터센터에 둠. 클라이언트는 간헐적으로 접속하고 동적 IP일 수 있으며 서로 직접 통신하지 않음. 예: HTTP, IMAP, FTP                                                     |
| P2P             | 항상 켜진 서버가 없고 임의의 end system이 직접 통신. 피어가 서비스를 요청하는 동시에 제공하므로 **자기 확장성**(새 피어가 수요와 함께 처리 능력도 가져옴)이 있음. 대신 피어가 들락날락하고 IP가 바뀌어 관리가 복잡함. 예: BitTorrent |

### 1.2 프로세스, 소켓, 주소

- 같은 호스트 안의 프로세스는 OS가 정한 IPC로, 다른 호스트의 프로세스는 **메시지 교환**으로 통신합니다. 통신을 시작하는 쪽이 **클라이언트 프로세스**, 연락을 기다리는 쪽이 **서버 프로세스**입니다(P2P 응용에도 둘 다 있습니다).
- **소켓**은 문에 비유됩니다. 보내는 프로세스는 메시지를 문 밖으로 밀어내고, 문 반대편의 전송 인프라가 받는 쪽 소켓까지 배달해 주길 기대합니다. 소켓 위는 앱 개발자가, 아래는 OS가 관리합니다.
- 호스트에는 32비트 IP 주소가 있지만 한 호스트에서 여러 프로세스가 돌기 때문에, 프로세스 식별자는 **IP 주소 + 포트 번호**입니다(HTTP 서버 80, 메일 서버 25).

### 1.3 응용 계층 프로토콜이 정하는 것

메시지 종류(요청, 응답), 메시지 문법(필드와 구분 방법), 의미(필드 정보의 뜻), 그리고 언제 어떻게 메시지를 보내고 응답할지에 대한 규칙입니다. RFC로 공개되어 상호 운용이 가능한 **공개 프로토콜**(HTTP, SMTP)과 **독점 프로토콜**(Skype, Zoom)이 있습니다.

### 1.4 응용이 요구하는 전송 서비스

응용은 **데이터 무결성**(파일 전송은 100% 신뢰성 필요, 오디오는 일부 손실 허용), **타이밍**(인터넷 전화·게임은 낮은 지연), **처리량**(멀티미디어는 최소 처리량, "elastic" 앱은 주는 만큼 사용), **보안**을 요구합니다.

| 응용                          | 데이터 손실 | 처리량                                      | 시간 민감   |
| ----------------------------- | ----------- | ------------------------------------------- | ----------- |
| 파일 전송, 이메일, 웹 문서    | 불가        | elastic                                     | 아니오      |
| 실시간 오디오/비디오          | 허용        | 오디오 5 Kbps–1 Mbps, 비디오 10 Kbps–5 Mbps | 예, 수십 ms |
| 저장된 오디오/비디오 스트리밍 | 허용        | 위와 같음                                   | 예, 수 초   |
| 대화형 게임                   | 허용        | Kbps 이상                                   | 예, 수십 ms |
| 문자 메시지                   | 불가        | elastic                                     | 예/아니오   |

인터넷의 두 전송 프로토콜은 다음과 같습니다.

|                  | TCP                          | UDP                            |
| ---------------- | ---------------------------- | ------------------------------ |
| 신뢰성           | 신뢰성 있는 전송             | 비신뢰 전송                    |
| 흐름 제어        | 수신자를 압도하지 않음       | 없음                           |
| 혼잡 제어        | 네트워크 과부하 시 송신 억제 | 없음                           |
| 연결             | 연결 지향(설정 필요)         | 연결 설정 없음                 |
| 제공하지 않는 것 | 타이밍, 최소 처리량, 보안    | 위 모두와 타이밍, 처리량, 보안 |

그래서 파일 전송(FTP), 이메일(SMTP), 웹(HTTP 1.1), 스트리밍(HTTP, DASH)은 TCP를 쓰고, 인터넷 전화(SIP, RTP)와 게임은 TCP나 UDP를 씁니다.

> 강의자료에는 HTTP 1.1이 RFC 7320으로 되어 있지만 RFC 7230이 맞습니다.

**TCP 보안**: 기본 TCP·UDP 소켓은 암호화가 없어 비밀번호도 평문으로 인터넷을 지납니다. **TLS**는 암호화된 TCP 연결, 데이터 무결성, 종단 인증을 제공하며, 응용 계층에서 구현됩니다. 앱이 TLS 라이브러리를 쓰고 그 라이브러리가 다시 TCP를 쓰는 구조라, 소켓에 평문을 넣어도 인터넷에서는 암호화되어 지나갑니다.

> 강의자료 일부에는 "TSL"로 되어 있지만 TLS(Transport Layer Security)가 맞습니다.

## 2. 웹과 HTTP

웹 페이지는 HTML 파일, JPEG 이미지, 오디오 파일 같은 **객체**로 이루어지고, 기본 HTML 파일이 다른 객체들을 URL로 참조합니다. URL은 호스트 이름과 경로 이름으로 나뉩니다(`www.someschool.edu/someDept/pic.gif`).

**HTTP**(hypertext transfer protocol)는 웹의 응용 계층 프로토콜로, 브라우저(클라이언트)가 객체를 요청하고 웹 서버가 응답하는 클라이언트-서버 모델입니다.

- HTTP는 **TCP**를 씁니다. 클라이언트가 서버의 80번 포트로 TCP 연결을 열고, 서버가 수락하면 HTTP 메시지를 주고받은 뒤 연결을 닫습니다.
- HTTP는 **stateless**입니다. 서버는 과거 요청 정보를 기억하지 않습니다. 상태를 유지하는 프로토콜은 이력을 관리해야 하고, 한쪽이 죽으면 서로의 상태가 어긋나 맞춰야 하므로 복잡합니다.

### 2.1 Non-persistent와 Persistent HTTP

| 방식                  | 동작                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------- |
| Non-persistent        | TCP 연결을 열고, 객체를 **최대 하나** 보내고, 닫음. 객체가 여러 개면 연결도 여러 번           |
| Persistent (HTTP 1.1) | 서버가 응답 후에도 연결을 열어 두고, 같은 클라이언트-서버 사이의 후속 메시지를 그 연결로 보냄 |

**RTT**는 작은 패킷이 클라이언트에서 서버까지 갔다 오는 시간입니다. non-persistent는 객체마다 TCP 연결에 1 RTT, 요청과 응답의 첫 바이트에 1 RTT가 걸리므로

$$\text{응답 시간} = 2\,\text{RTT} + \text{파일 전송 시간}$$

입니다. 객체마다 2 RTT와 TCP 연결의 OS 오버헤드가 들고, 그래서 브라우저는 병렬 TCP 연결을 여러 개 열곤 합니다. persistent HTTP에서는 클라이언트가 참조 객체를 만나는 즉시 요청하므로, 참조 객체 전체에 RTT 한 번만으로 끝날 수도 있습니다(응답 시간이 절반으로).

슬라이드는 이어서 "제어 메시지 $$K$$비트, 기본 HTML $$L$$비트, 참조 객체 $$N$$개(각 $$L$$비트), 대역폭 $$R$$, 전파 지연 $$d$$일 때 persistent HTTP의 종단 지연은?"이라는 예제를 던집니다(풀이는 슬라이드에 없습니다). 같은 유형의 문제가 과제1 P2에 나옵니다.

### 2.2 HTTP 메시지

요청 메시지는 사람이 읽을 수 있는 ASCII이며, **요청 라인**(메서드, URL, 버전) + **헤더 라인** + 빈 줄(CRLF) + 본문으로 구성됩니다.

```
GET /index.html HTTP/1.1\r\n
Host: www-net.cs.umass.edu\r\n
User-Agent: Mozilla/5.0 ... Firefox/80.0\r\n
Accept: text/html,application/xhtml+xml\r\n
Accept-Language: en-us,en;q=0.5\r\n
Accept-Encoding: gzip,deflate\r\n
Connection: keep-alive\r\n
\r\n
```

| 메서드 | 용도                                                                                         |
| ------ | -------------------------------------------------------------------------------------------- |
| GET    | 객체 요청. 사용자 데이터를 URL의 `?` 뒤에 붙여 보낼 수도 있음(`animalsearch?monkeys&banana`) |
| POST   | 폼 입력 같은 사용자 데이터를 본문에 담아 보냄                                                |
| HEAD   | GET으로 요청했을 때 돌아올 헤더만 요청                                                       |
| PUT    | 새 파일을 업로드하여 해당 URL의 파일을 통째로 교체                                           |

응답 메시지는 **상태 라인**(버전, 상태 코드, 문구) + 헤더(`Date`, `Server`, `Last-Modified`, `ETag`, `Content-Length`, `Content-Type` 등) + 데이터입니다.

| 상태 코드                      | 뜻                                          |
| ------------------------------ | ------------------------------------------- |
| 200 OK                         | 성공, 요청한 객체가 메시지에 포함           |
| 301 Moved Permanently          | 객체가 옮겨짐, 새 위치는 `Location:` 필드에 |
| 400 Bad Request                | 서버가 요청을 이해하지 못함                 |
| 404 Not Found                  | 문서가 서버에 없음                          |
| 505 HTTP Version Not Supported | 지원하지 않는 HTTP 버전                     |

`nc -c -v gaia.cs.umass.edu 80`으로 서버에 접속해 GET 요청을 직접 타이핑하면(엔터 두 번) 응답을 볼 수 있고, Wireshark로 캡처해 확인할 수도 있습니다.

### 2.3 쿠키

HTTP는 stateless라서 여러 단계로 이뤄진 "트랜잭션"이라는 개념이 없습니다. 웹 사이트는 **쿠키**로 트랜잭션 사이의 상태를 유지합니다. 구성 요소는 네 가지입니다.

1. HTTP 응답의 `Set-Cookie` 헤더
2. 다음 HTTP 요청의 `Cookie` 헤더
3. 브라우저가 관리하는, 사용자 호스트의 쿠키 파일
4. 웹 사이트의 백엔드 데이터베이스

처음 방문한 사용자에게 사이트가 고유 ID(예: 1678)를 만들어 DB에 항목을 추가하고 `set-cookie: 1678`로 돌려주면, 이후 요청(일주일 뒤라도)에는 `cookie: 1678`이 실려 사이트가 사용자를 알아보고 쿠키별 동작을 합니다. 쿠키는 인증, 장바구니, 추천, 웹 메일 세션 상태에 쓰입니다. 다만 사이트가 사용자에 대해 많은 것을 알게 되고, 제3자 지속 쿠키(추적 쿠키)는 여러 사이트에 걸쳐 같은 사용자를 추적할 수 있어 프라이버시 문제가 있습니다.

### 2.4 웹 캐시

웹 캐시(프록시 서버)의 목표는 **origin 서버를 거치지 않고 요청을 처리**하는 것입니다. 브라우저가 모든 요청을 캐시로 보내면, 캐시는 객체가 있으면 바로 돌려주고 없으면 origin 서버에서 받아 저장한 뒤 돌려줍니다. 캐시는 클라이언트에게는 서버, origin 서버에게는 클라이언트 역할을 합니다. 캐시가 가까우니 응답 시간이 줄고, 기관 접속 링크의 트래픽이 줄며, 작은 콘텐츠 제공자도 효과적으로 콘텐츠를 전달할 수 있습니다.

슬라이드의 계산 예제입니다. 접속 링크 1.54 Mbps, 기관 라우터에서 서버까지 RTT 2초, 객체 100 Kbit, 요청률 초당 15개(평균 1.50 Mbps), 기관 LAN 1 Gbps입니다.

| 방안                     | 접속 링크 이용률          | 종단 지연                 | 비용 |
| ------------------------ | ------------------------- | ------------------------- | ---- |
| 그대로                   | 0.97                      | 2초 + 수 분(큐잉) + 수 μs |      |
| 접속 링크를 154 Mbps로   | 0.0097                    | 2초 + 수 ms + 수 μs       | 비쌈 |
| 웹 캐시 설치(적중률 0.4) | $$0.9/1.54 \approx 0.58$$ | 약 1.2초                  | 쌈   |

캐시를 설치하면 요청의 60%만 접속 링크를 지나므로 링크로 가는 속도가 $$0.6 \times 1.50 = 0.9$$ Mbps가 되고, 평균 지연은 $$0.6 \times 2.01 + 0.4 \times (\text{수 ms}) \approx 1.2$$초입니다. 154 Mbps 링크보다 **지연이 더 낮고 비용도 쌉니다.**

**조건부 GET**: 캐시가 최신 사본을 가지고 있으면 객체를 보내지 않는 방법입니다. 클라이언트가 `If-modified-since: <date>`로 사본의 날짜를 알리면, 서버는 그 뒤로 바뀌지 않았을 때 객체 없이 `304 Not Modified`를, 바뀌었으면 `200 OK`와 객체를 보냅니다.

### 2.5 HTTP/2와 HTTP/3

HTTP 1.1은 하나의 TCP 연결에서 GET을 파이프라이닝할 수 있지만, 서버가 요청 순서대로(FCFS) 응답하므로 작은 객체가 큰 객체 뒤에서 기다리는 **HOL(head-of-line) blocking**이 생깁니다. 손실 복구(TCP 세그먼트 재전송)도 객체 전송을 멈춥니다.

**HTTP/2**(RFC 7540, 2015)는 메서드·상태 코드·대부분의 헤더는 그대로 두고 서버의 유연성을 높였습니다.

- 클라이언트가 지정한 우선순위에 따라 전송 순서를 정합니다(FCFS가 아닐 수 있음).
- 요청하지 않은 객체를 클라이언트로 push할 수 있습니다.
- 객체를 **프레임**으로 나누고 프레임 전송을 섞어서 HOL blocking을 줄입니다. 큰 객체 O1과 작은 객체 O2–O4를 요청하면, HTTP 1.1에서는 O2–O4가 O1 뒤에서 기다리지만 HTTP/2에서는 O2–O4가 빨리 도착하고 O1이 약간 늦어질 뿐입니다.

하지만 HTTP/2도 TCP 연결 하나 위에서 돌기 때문에 패킷 손실 복구가 여전히 모든 객체 전송을 멈추고, 그래서 브라우저는 여전히 병렬 TCP 연결을 열려고 합니다. 기본 TCP에는 보안도 없습니다. **HTTP/3**는 UDP 위에서 보안과 객체별 오류·혼잡 제어를 더합니다(전송 계층에서 다시 다룹니다).

## 3. 이메일: SMTP와 IMAP

이메일은 세 요소로 구성됩니다.

- **사용자 에이전트(UA)**: 메일을 작성·편집·읽는 "메일 리더"(Outlook, iPhone 메일 등)
- **메일 서버**: 사용자의 수신 메일함(mailbox)과 보낼 메일의 큐를 가짐
- **SMTP**: 메일 서버 사이에서 메일을 보내는 프로토콜. 보내는 서버가 클라이언트, 받는 서버가 서버 역할

**SMTP**(RFC 5321)는 TCP 25번 포트로 보내는 서버에서 받는 서버로 **직접** 메일을 전달합니다. 전송은 핸드셰이킹(인사) → 메시지 전송 → 종료의 세 단계이며, HTTP처럼 ASCII 명령과 상태 코드 응답을 주고받습니다.

```
S: 220 hamburger.edu
C: HELO crepes.fr
S: 250 Hello crepes.fr, pleased to meet you
C: MAIL FROM: <...>
S: 250 ... Sender ok
C: RCPT TO: <...>
S: 250 ... Recipient ok
C: DATA
S: 354 Enter mail, end with "." on a line by itself
C: Do you like ketchup?
C: How about pickles?
C: .
S: 250 Message accepted for delivery
C: QUIT
S: 221 hamburger.edu closing connection
```

Alice가 Bob에게 메일을 보내는 과정은 ① Alice가 UA로 메일 작성 → ② UA가 SMTP로 Alice의 메일 서버에 보내 큐에 넣음 → ③ 서버의 SMTP 클라이언트가 Bob의 메일 서버와 TCP 연결 → ④ 메시지 전송 → ⑤ Bob의 서버가 메일함에 넣음 → ⑥ Bob이 UA로 읽음 순서입니다.

| 비교   | HTTP                       | SMTP                                |
| ------ | -------------------------- | ----------------------------------- |
| 방향   | client pull                | client push                         |
| 객체   | 객체마다 별도 응답 메시지  | 여러 객체를 multipart 메시지 하나로 |
| 공통점 | ASCII 명령/응답, 상태 코드 | 〃                                  |

SMTP는 persistent 연결을 쓰고, 메시지(헤더와 본문)가 7비트 ASCII여야 하며, `CRLF.CRLF`로 메시지 끝을 판단합니다. 메시지 자체의 형식은 RFC 2822가 정합니다. `To:`, `From:`, `Subject:` 헤더 + 빈 줄 + ASCII 본문이며, 이 헤더는 SMTP의 `MAIL FROM:`, `RCPT TO:` 명령과는 다른 것입니다.

SMTP는 받는 쪽 서버까지 배달·저장하는 역할만 하고, 서버에서 메일을 **가져오는** 것은 메일 접근 프로토콜의 몫입니다. **IMAP**(RFC 3501)은 서버에 저장된 메일의 조회, 삭제, 폴더 관리를 제공합니다. Gmail 같은 웹 메일은 HTTP로 웹 인터페이스를 주고, 그 뒤에서 SMTP(보내기)와 IMAP 또는 POP(가져오기)을 씁니다.

## 4. DNS

사람은 `cs.umass.edu` 같은 이름을, 데이터그램은 32비트 IP 주소를 씁니다. **DNS**(Domain Name System)는 둘을 서로 변환하는 시스템으로, 수많은 네임 서버의 **계층 구조로 구현한 분산 데이터베이스**이자 호스트와 DNS 서버가 이름을 해석하기 위해 통신하는 **응용 계층 프로토콜**입니다. 인터넷의 핵심 기능이지만 응용 계층에서, 즉 네트워크 "가장자리"에서 구현된다는 점이 특징입니다.

**서비스**: 호스트 이름 → IP 변환, 호스트 별칭(정식 이름과 별칭), 메일 서버 별칭, 부하 분산(복제된 웹 서버들의 여러 IP가 한 이름에 대응).

**왜 중앙 집중으로 하지 않는가?** 단일 장애 지점, 엄청난 트래픽(Comcast DNS 서버만 하루 6000억 건, Akamai는 2.2조 건), 먼 거리, 유지보수 문제로 확장되지 않기 때문입니다. DNS는 약 10억 개의 단순한 레코드에 하루 수조 건의 질의를 처리하며, 쓰기보다 읽기가 훨씬 많고, 거의 모든 인터넷 트랜잭션이 DNS를 거치므로 밀리초 단위 성능이 중요합니다. 수백만 조직이 각자 레코드를 책임지는 분산 구조이고, 신뢰성과 보안 면에서 "방탄"이어야 합니다.

### 4.1 계층 구조

| 서버                     | 역할                                                                                                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 루트 네임 서버           | 이름을 해석하지 못한 서버가 마지막으로 찾는 곳. 논리적 루트 서버 13개가 전 세계에 많이 복제되어 있음(미국에만 약 200대). ICANN이 루트 도메인을 관리하고, DNSSEC로 인증·무결성 제공 |
| TLD 서버                 | .com, .org, .net, .edu 등과 국가 도메인(.cn, .uk, .fr …) 담당. 예: .com·.net은 Network Solutions, .edu는 Educause                                                                  |
| 책임(authoritative) 서버 | 조직이 직접 또는 서비스 제공자를 통해 운영하며, 조직 호스트의 공식 이름-IP 매핑을 제공                                                                                             |
| 로컬 DNS 서버            | 호스트의 DNS 질의를 처음 받는 서버. 최근 변환 결과 캐시로 답하거나(오래됐을 수 있음) 계층에 질의를 넘김. ISP마다 있으며 엄밀히는 계층에 속하지 않음                                |

`www.amazon.com`을 찾는다면 대략 루트 서버에서 .com 서버를, .com 서버에서 amazon.com 서버를, amazon.com 서버에서 IP 주소를 얻는 식입니다.

### 4.2 반복 질의와 재귀 질의

- **반복(iterated) 질의**: 질의받은 서버가 "이 이름은 모르지만 이 서버에게 물어 보라"며 다음 서버 이름을 돌려줍니다. 로컬 DNS 서버가 루트 → TLD → 책임 서버를 차례로 묻습니다.
- **재귀(recursive) 질의**: 질의받은 서버가 이름 해석의 부담을 떠안아 대신 끝까지 알아 옵니다. 계층 상위에 부하가 몰릴 수 있습니다.

**캐싱**: 어떤 서버든 매핑을 알게 되면 캐시해 두고 바로 답합니다. 캐시 항목은 TTL이 지나면 사라지며, TLD 서버 주소는 보통 로컬 서버에 캐시되어 있습니다. 반대로 호스트 IP가 바뀌면 모든 TTL이 만료될 때까지 인터넷 전체에 반영되지 않을 수 있어, DNS 변환은 best-effort입니다.

### 4.3 DNS 레코드와 메시지

DNS는 **리소스 레코드(RR)** `(name, value, type, ttl)`을 저장합니다.

| type  | name                | value                                                                               |
| ----- | ------------------- | ----------------------------------------------------------------------------------- |
| A     | 호스트 이름         | IP 주소                                                                             |
| NS    | 도메인(예: foo.com) | 그 도메인의 책임 네임 서버 호스트 이름                                              |
| CNAME | 별칭                | 정식(canonical) 이름 (예: `www.ibm.com`의 실제 이름은 `servereast.backup2.ibm.com`) |
| MX    | 이름                | 그 이름에 연결된 SMTP 메일 서버 이름                                                |

질의와 응답 메시지는 형식이 같습니다. 헤더에 16비트 **identification**(응답은 질의와 같은 번호)과 **flags**(질의/응답, 재귀 요청, 재귀 가능, 책임 응답 여부), 그리고 각 섹션의 개수가 있고, 그 뒤로 questions(질의의 name, type), answers(질의에 대한 RR), authority(책임 서버 레코드), additional(도움이 될 추가 정보) 섹션이 옵니다.

**DNS에 등록하기**: 새 회사 "Network Utopia"라면 등록 대행 기관(예: Network Solutions)에 `networkutopia.com`을 등록하면서 책임 네임 서버(주·보조)의 이름과 IP를 제공합니다. 등록 기관은 .com TLD 서버에 `(networkutopia.com, dns1.networkutopia.com, NS)`와 `(dns1.networkutopia.com, 212.212.212.1, A)`를 넣고, 회사는 그 IP로 책임 서버를 만들어 `www`의 A 레코드와 MX 레코드를 둡니다.

**DNS 보안**: 루트 서버에 대한 DDoS는 트래픽 필터링과, 로컬 서버가 TLD 주소를 캐시해 루트를 우회할 수 있다는 점 덕분에 아직 성공한 적이 없습니다. TLD 서버 공격은 더 위험할 수 있습니다. 질의를 가로채 가짜 응답을 주는 스푸핑, **DNS 캐시 포이즈닝**도 있으며, RFC 4033의 DNSSEC가 인증 서비스를 제공합니다.

## 5. P2P 응용

P2P 구조에서는 항상 켜진 서버 없이 피어끼리 직접 통신합니다(BitTorrent, KanKan 스트리밍, Skype VoIP).

### 5.1 파일 배포 시간 비교

크기 $$F$$인 파일을 서버 하나에서 $$N$$개 피어에게 배포한다고 하겠습니다. 서버 업로드 용량을 $$u_s$$, 피어 $$i$$의 업로드·다운로드 용량을 $$u_i, d_i$$, 최소 다운로드 속도를 $$d_{min}$$이라 합니다.

**클라이언트-서버**: 서버는 사본 $$N$$개를 차례로 올려야 하고($$NF/u_s$$), 각 클라이언트는 사본 하나를 받아야 합니다(최소 $$F/d_{min}$$).

$$D_{c\text{-}s} \ge \max\left\{\frac{NF}{u_s}, \frac{F}{d_{min}}\right\}$$

**P2P**: 서버는 사본을 최소 하나만 올리면 되고($$F/u_s$$), 클라이언트 전체가 $$NF$$비트를 받아야 하는데 최대 업로드 속도가 $$u_s + \sum u_i$$입니다.

$$D_{P2P} \ge \max\left\{\frac{F}{u_s}, \frac{F}{d_{min}}, \frac{NF}{u_s + \sum u_i}\right\}$$

두 경우 모두 $$N$$에 비례하는 항이 있지만, P2P에서는 피어가 늘어날수록 분모의 처리 능력도 함께 늘어납니다. 슬라이드의 그래프($$F/u = 1$$시간, $$u_s = 10u$$, $$d_{min} \ge u_s$$)에서 클라이언트-서버의 최소 배포 시간은 $$N$$에 비례해 계속 늘지만 P2P는 1시간 안팎에서 완만하게 유지됩니다.

### 5.2 BitTorrent

- 파일을 256 Kb **청크**로 나누고, **torrent**(한 파일의 청크를 주고받는 피어 그룹) 안에서 청크를 주고받습니다. **tracker**는 torrent에 참여한 피어를 추적합니다.
- 새 피어는 청크가 없는 상태로 tracker에 등록해 피어 목록을 받고, 일부("이웃")와 연결해 청크를 모읍니다. 받는 동안 다른 피어에게 업로드도 합니다. 피어는 들락날락하며(churn), 파일을 다 받은 뒤 떠나거나(이기적) 남을(이타적) 수 있습니다.
- **청크 요청**: 주기적으로 이웃에게 가진 청크 목록을 묻고, 없는 청크를 **가장 드문 것부터(rarest first)** 요청합니다.
- **청크 전송(tit-for-tat)**: 자기에게 가장 빠르게 보내 주는 피어 4명에게만 보내고 나머지는 choke합니다. 상위 4명은 10초마다 다시 평가하고, 30초마다 무작위 피어 하나를 **optimistically unchoke**해 새 거래 상대를 찾습니다. 업로드를 많이 할수록 좋은 상대를 찾아 파일을 더 빨리 받게 됩니다.

## 6. 비디오 스트리밍과 CDN

스트리밍 비디오는 인터넷 대역폭의 가장 큰 소비자입니다(2020년 Netflix, YouTube, Amazon Prime이 가정 ISP 트래픽의 80%). 약 10억 명의 사용자 규모와, 유선/모바일처럼 서로 다른 사용자 환경이 과제이며, 해법은 **분산된 응용 계층 인프라**입니다.

### 6.1 비디오 인코딩

비디오는 일정 속도(예: 초당 24장)로 보여 주는 이미지의 연속이고, 이미지는 픽셀 배열입니다. 인코딩은 이미지 안(**공간적**: 같은 색 N개 대신 색 값과 반복 횟수만 전송)과 이미지 사이(**시간적**: 다음 프레임 전체 대신 차이만 전송)의 중복을 이용해 비트 수를 줄입니다. 인코딩 속도가 고정이면 **CBR**, 중복 정도에 따라 변하면 **VBR**입니다(MPEG 1 1.5 Mbps, MPEG2 3–6 Mbps, MPEG4 64 Kbps–12 Mbps).

### 6.2 저장된 비디오 스트리밍

서버-클라이언트 대역폭은 혼잡에 따라 시간마다 변하고, 손실과 지연은 재생을 늦추거나 화질을 떨어뜨립니다. 재생 타이밍은 원래 타이밍과 맞아야 하는데(**연속 재생 제약**) 네트워크 지연은 변하므로(jitter), **클라이언트 버퍼링과 재생 지연**으로 이를 흡수합니다. 일시정지·빨리감기 같은 상호작용과 패킷 손실·재전송도 과제입니다.

### 6.3 DASH

**DASH**(Dynamic, Adaptive Streaming over HTTP)에서는

- **서버**가 비디오를 청크로 나누고, 청크마다 여러 속도로 인코딩해 별도 파일로 저장하고, 여러 CDN 노드에 복제합니다. **manifest 파일**이 각 청크의 URL을 알려 줍니다.
- **클라이언트**는 주기적으로 대역폭을 추정하고, manifest를 보며 한 번에 청크 하나씩, 현재 대역폭으로 감당할 수 있는 최대 속도를 골라 요청합니다.

즉 "지능"이 클라이언트에 있어서, **언제**(버퍼가 비거나 넘치지 않게), **어떤 속도로**(대역폭이 넉넉하면 고화질), **어디서**(가깝거나 대역폭이 큰 서버) 청크를 요청할지 클라이언트가 정합니다. 슬라이드는 이를 "스트리밍 비디오 = 인코딩 + DASH + 재생 버퍼링"으로 요약합니다.

### 6.4 CDN

수백만 개 비디오를 수십만 명에게 동시에 보내려면? 거대한 서버 하나는 단일 장애 지점이자 혼잡 지점이고 먼 클라이언트까지 경로가 길어 확장되지 않습니다. 그래서 지리적으로 분산된 여러 지점에 사본을 저장하는 **CDN**을 씁니다.

- **enter deep**: 많은 접속망 깊숙이 CDN 서버를 넣어 사용자 가까이 둡니다(Akamai, 2015년 120여 개국에 24만 대).
- **bring home**: 접속망 근처 POP에 소수(수십 개)의 큰 클러스터를 둡니다(Limelight).

가입자가 콘텐츠를 요청하면 서비스 제공자가 manifest를 돌려주고, 클라이언트는 이를 보고 감당할 수 있는 최고 속도로 받으며, 경로가 혼잡하면 다른 속도나 다른 사본을 고를 수 있습니다. 이런 서비스를 인터넷의 호스트 간 통신 위에 얹는다는 의미로 **OTT(over the top)**라 하며, 어떤 콘텐츠를 어느 노드에 둘지, 어느 노드에서 어떤 속도로 가져올지가 과제입니다.

> UDP·TCP 소켓 프로그래밍은 아래 프로젝트1에서 직접 다뤘습니다.

## 7. 과제1: HTTP와 DNS

교재 2장의 HTTP·DNS 문제 4개를 풀었습니다.

### P1. HTTP GET 메시지 읽기

`GET /index.html HTTP/1.1`, `Host: (학교 웹 서버)`, `User-Agent: Mozilla/5.0 ...`, `Connection: Keep-alive` 등이 담긴 요청 메시지를 보고 답하는 문제입니다.

| 질문                            | 답                                                          | 근거                                                                 |
| ------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------- |
| (a) 요청한 문서의 URL           | 호스트 + `/index.html`                                      | 파일 이름은 요청 라인, 호스트는 `Host:` 헤더                         |
| (b) HTTP 버전                   | 1.1                                                         | 요청 라인의 `HTTP/1.1`                                               |
| (c) persistent 연결인가         | 예, persistent                                              | `Connection: Keep-alive`                                             |
| (d) 브라우저 호스트의 IP        | 알 수 없음                                                  | HTTP GET 메시지에는 IP 주소 정보가 없음(함정 문제)                   |
| (e) 브라우저 종류와 필요한 이유 | `User-Agent: Mozilla/5.0 (Window;U; Windows NT 5.1; en-US)` | 서버가 브라우저 종류에 따라 같은 객체의 다른 버전을 보내야 하기 때문 |

### P2. 병렬 non-persistent vs persistent

길이 10 m, 양방향 100 bits/sec 링크에서 데이터 패킷은 100,000비트, 제어 패킷(ACK, 핸드셰이크)은 300비트이고, N개 병렬 연결은 각각 대역폭의 1/N을 받습니다. 첫 객체(100 Kbit)가 같은 송신자의 객체 20개를 참조합니다. 편도 전파 지연을 $$T_p$$로 두었습니다.

**(a) 병렬 non-persistent**: 첫 객체는 제어 패킷 3개와 데이터 1개로 받고, 이어서 객체 20개를 연결 20개(각 5 bit/s)로 병렬로 받습니다.

$$\left(\tfrac{300}{100}\times3+\tfrac{100000}{100}+4T_p\right)+\left(\tfrac{300}{5}\times3+\tfrac{100000}{5}+4T_p\right)=21189+8T_p\ \text{s}$$

첫 객체가 객체 20개를 참조하므로 병렬 다운로드가 의미 있다고 답했습니다.

**(b) persistent**:

$$\left(3\times3+1000+4T_p\right)+\left(20\times\tfrac{300}{100}+20\times\tfrac{100000}{100}+2T_p\right)=21069+6T_p\ \text{s}$$

빛의 속도를 $$3\times10^8$$ m/s로 두면 $$T_p \approx 3.3\times10^{-8}$$ s로 전송 지연에 비해 무시할 수 있으므로, persistent HTTP는 병렬 non-persistent에 비해 크게 이득이 없다고 결론지었습니다.

> (a)의 결론은 계산 결과와 맞지 않습니다. 병렬 없이 순차로 받는 non-persistent도 약 $$1009 \times 21 \approx 21189$$초라서, 병렬로 받아도 시간이 거의 줄지 않습니다. 전송 지연이 전체 시간을 좌우하기 때문에, 이 조건에서는 병렬 연결이 큰 의미가 없다고 보는 것이 맞습니다.

### P3. 링크를 공유할 때

Bob이 다른 사용자 4명과 링크를 공유하는 상황입니다.

- (a) Bob만 병렬 non-persistent를 쓰고 나머지는 연결 하나만 쓴다면, Bob이 대역폭을 더 많이 받으므로 페이지를 더 빨리 받아 이득이라고 답했습니다.
- (b) 다섯 명 모두 병렬 연결 5개를 열어도 여전히 이득이라고 답했습니다.

> (b)는 모두가 같은 수의 병렬 연결을 열면 링크를 다시 똑같이 나눠 쓰게 되므로, Bob이 얻던 상대적 이득은 사라진다고 보는 것이 일반적인 해석입니다.

### P4. dig로 DNS 위임 체인 따라가기

`+norecurse` 옵션으로 반복 질의를 보내며 루트부터 위임 체인을 따라갔습니다. (학교 도메인은 `<school>`로 가렸습니다.)

```
dig +norecurse @a.root-servers.net any cse.<school>.ac.kr
  ;; AUTHORITY: kr. NS b.dns.kr. ~ g.dns.kr.
dig +norecurse @b.dns.kr any cse.<school>.ac.kr
  <school>.ac.kr. NS ...
dig +norecurse @<학교 네임 서버> any cse.<school>.ac.kr
  cse.<school>.ac.kr. 86400 IN A ...
```

위임 체인은 루트(`a.root-servers.net`) → .kr TLD(`b.dns.kr`) → 학교 도메인의 책임 서버이고, 마지막 서버에서 A 레코드를 얻었습니다.

유명 사이트로는 `www.google.com`을 같은 방식으로 질의했습니다. 체인은 루트 → `e.gtld-servers.net`(.com TLD) → `ns1.google.com`입니다.

```
dig +norecurse @a.root-servers.net any www.google.com
  ;; ANSWER: 0, AUTHORITY: 13, ADDITIONAL: 27
  com. 172800 IN NS e.gtld-servers.net. (a ~ m.gtld-servers.net 13개)
  e.gtld-servers.net. 172800 IN A 192.12.94.30
dig +norecurse @e.gtld-servers.net any www.google.com
  ;; ANSWER: 0, AUTHORITY: 4, ADDITIONAL: 9
  google.com. 172800 IN NS ns1.google.com. (ns1 ~ ns4)
  ns1.google.com. 172800 IN A 216.239.32.10
dig +norecurse @ns1.google.com any www.google.com
  ;; flags: qr aa; ANSWER: 2
  www.google.com. 300 IN A    172.217.175.228
  www.google.com. 300 IN AAAA 2404:6800:4004:811::2004
```

루트 서버와 .com TLD 서버는 답(ANSWER 0) 대신 다음에 물어볼 네임 서버 목록(AUTHORITY)과 그 IP 주소(ADDITIONAL)를 돌려주고, 마지막 `ns1.google.com`만 `aa`(authoritative answer) 플래그와 함께 A·AAAA 레코드를 답했습니다. TLD 단계의 NS 레코드 TTL은 172800초(2일)인데, 최종 A 레코드는 300초(5분)로 훨씬 짧았습니다.

## 8. 프로젝트1: 웹 서버 만들기

BSD 소켓으로 웹 서버를 직접 만들면서 브라우저와 서버가 내부에서 어떻게 동작하는지 익히는 프로젝트입니다.

**명세**

- C/C++로 작성하고 리눅스에서 실행합니다. 포트는 80, 8080, 6789와 0–1024를 피해 직접 고르고, `myserver <port number>`로 실행합니다.
- **Part A**: 브라우저가 보낸 요청 메시지를 콘솔에 출력하고, 각 필드의 의미를 교재나 RFC 1945에서 찾아봅니다.
- **Part B**: 요청을 파싱해, 요청한 파일 앞에 헤더 줄을 붙인 HTTP 응답을 보냅니다. Content-Type은 최소 html과 GIF, JPEG, MP3, PDF를 지원해야 합니다.
- `http://<machine name>:<port number>/<html file name>`으로 접속해 테스트하고, 소스·Makefile·보고서(1–3쪽)를 제출합니다.

### 8.1 서버 설계

- `main`을 단순하게 하려고 보조 함수 3개를 두었습니다. `error`(메시지 출력 후 종료), `getFileSize`(`lseek`로 파일 크기 계산), `getContentType`(확장자로 Content-Type 결정)입니다.
- 수업에서 받은 `server.c`를 바탕으로 큰 파일에 대비해 버퍼를 키웠고, `while(1)` 루프로 요청을 계속 받습니다. 연결을 기다리는 동안 "waiting connection request"를 출력하고, 연결마다 버퍼와 응답을 `bzero`로 초기화합니다.
- `strtok`으로 요청 라인을 공백과 `/` 기준으로 나눠 파일명을 꺼냅니다. 파일명이 없으면(`localhost:<port>/`) `./index.html`을, 있으면 `./파일명`을 엽니다.

요청을 처리하는 핵심 코드입니다(로그 출력 일부 생략).

```c
char *getContentType(char *path_token){
  char *content_type;
  char *tmp = strtok(path_token, ".");
  tmp = strtok(NULL, " ");
  if(strcmp(tmp,"html")==0||strcmp(tmp,"htm")==0){content_type = "text/html";}
  else if(strcmp(tmp,"png")==0){content_type = "image/png";}
  else if(strcmp(tmp,"gif")==0){content_type = "image/gif";}
  else if(strcmp(tmp,"jpeg")==0||strcmp(tmp,"jpg")==0){content_type = "image/jpg";}
  else if(strcmp(tmp,"mp3")==0){content_type = "audio/mp3";}
  else if(strcmp(tmp,"mp4")==0){content_type = "video/mp4";}
  else if(strcmp(tmp,"pdf")==0){content_type = "application/pdf";}
  else if(strcmp(tmp,"ico")==0){content_type = "image/x-icon";}
  else {printf("File is not distinguishable now\n"); content_type = "";}
  return content_type;
}

/* main의 while(1) 루프 안 */
char *token = strtok(buffer, " ");       // 메서드(GET)
char *raw_path = strtok(NULL, " ");      // 요청 경로
if (strcmp(raw_path, "/") == 0){
  path = (char *)malloc(strlen("./index.html") + 1);
  strcpy(path, "./index.html");
  strcpy(raw_path, "/index.html");
}
else{
  path = (char *)malloc(strlen(raw_path) + 1);
  sprintf(path, ".%s", raw_path);
}
char *content_type = getContentType(raw_path);
int file = open(path, O_RDONLY);
if (file < 0){                           // 없는 파일은 404.html로 대신 응답
  file = open("./404.html", O_RDONLY);
  content_type = (char *)malloc(strlen("text/html") + 1);
  strcpy(content_type, "text/html");
}
int file_size = getFileSize(file);
sprintf(response, "HTTP/1.1 200 OK\r\nContent-Type: %s\r\nContent-Length: %d\r\nConnection: Keep-Alive\r\n\r\n",
        content_type, file_size);
write(clientfd, response, strlen(response));
bzero(buffer, BUFF_SIZE);
while ((file_size = read(file, buffer, BUFF_SIZE)) > 0){
  write(clientfd, buffer, BUFF_SIZE);
}
close(file);
```

### 8.2 어려움과 해결

| 문제                                                             | 해결                                                                                                                                |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 요청한 파일이 없으면 에러 후 서버가 종료되어 다음 요청을 못 받음 | "No File"이라고 적힌 html 파일을 대신 보내도록 변경                                                                                 |
| GIF만 `Segmentation fault`가 남                                  | png·gif의 Content-Type을 `strcat`으로 `image/<확장자>`처럼 합치는 과정이 원인이라고 보고, 두 형식을 따로 분기해 Content-Type을 명시 |
| 브라우저가 가끔 `favicon.ico`를 요청해 멈춤                      | 확장자가 `ico`이면 빈 `favicon.ico`를 보내도록 처리                                                                                 |
| 버퍼보다 큰 mp3·gif가 재생되지 않음                              | 버퍼를 키우고, `while` 루프로 파일 끝까지 나눠 `write`                                                                              |

### 8.3 결과

Part A는 크롬 개발자 도구의 Network 탭에서 요청·응답 메시지를 확인했고, PDF, JPEG, GIF, MP3, HTML(그리고 png, ico)을 브라우저에서 여는 데 성공했습니다. 정리하면, 없는 파일을 예외 처리해 서버가 계속 돌게 하는 것, 형식별로 Content-Type을 정확히 분기하는 것, 버퍼보다 큰 파일을 반복해서 `write`하는 것이 핵심이었습니다.

![크롬 개발자 도구 Network 탭: 없는 파일 요청에 404.html이 200 OK로 응답된 모습]({{ '/assets/images/2021-04-14-computer-network-02-application-layer/devtools-404-headers.png' | relative_url }})

![브라우저에서 kitty.gif를 연 화면]({{ '/assets/images/2021-04-14-computer-network-02-application-layer/browser-gif.png' | relative_url }})

![브라우저에서 mp3 파일을 재생하는 화면]({{ '/assets/images/2021-04-14-computer-network-02-application-layer/browser-mp3.png' | relative_url }})

> 명세의 제목은 "동시(Concurrent) 웹 서버"이지만, 이번 구현은 `fork`나 스레드 없이 `while(1)`로 요청을 하나씩 처리하는 구조입니다. 동시 처리는 다음 개선 과제로 남겼습니다.

그 밖에 더 다듬을 점도 두 가지 있습니다.

- 없는 파일에 `404.html`을 보내면서도 상태 줄은 그대로 `HTTP/1.1 200 OK`입니다. `404 Not Found`로 보내야 맞습니다.
- 파일을 보내는 루프가 실제로 읽은 바이트 수(`file_size`) 대신 항상 `BUFF_SIZE`만큼 `write`합니다. 마지막 조각 뒤에 버퍼에 남아 있던 바이트가 더 붙어 나가므로 `write(clientfd, buffer, file_size)`가 맞습니다. `Content-Length`는 정확하게 보내므로 브라우저는 그 길이만큼만 읽어 화면에는 문제가 없었습니다.
