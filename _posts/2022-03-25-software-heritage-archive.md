---
layout: post
title: "[팁·노트] 코드판 인터넷 아카이브, Software Heritage Archive"
date: 2022-03-25 12:00:00 +0900
description: "공개 소스 코드와 개발 이력을 영구 보존하는 비영리 아카이브 Software Heritage의 주요 기능과 SWHID, Save Code Now 활용법을 정리했습니다."
categories: [ Development ]
tags: [ 오픈소스, 개발 도구, 연구 ]
image: assets/images/2022-03-25-software-heritage-archive/software-heritage-logo.png
---

2022년 3월 25일

개발을 하다 보면 예전에 참고하던 오픈소스 저장소가 어느 날 갑자기 삭제되거나, 호스팅 서비스가 종료되어 코드를 더 이상 볼 수 없게 되는 상황을 종종 겪게 됩니다. 웹페이지에 [Wayback Machine(Internet Archive)](https://web.archive.org/)이 있다면, 소스 코드에는 **Software Heritage Archive**(`archive.softwareheritage.org`)가 있습니다.

---

## Software Heritage Archive란?

**Software Heritage Archive**는 전 세계에 공개된 모든 소프트웨어의 **소스 코드와 개발 이력을 영구적으로 수집·보존·공유하는 비영리 아카이브**입니다. 흔히 **"소프트웨어계의 알렉산드리아 도서관"** 또는 "코드판 인터넷 아카이브"로 불립니다.

2016년 프랑스 국립 컴퓨터과학 연구소(**Inria**)가 주도해 공개했으며, 현재 유네스코(UNESCO)의 지원을 받아 운영되고 있습니다. 인류의 지식 자산인 소프트웨어를 유실 없이 후대에 남기는 것이 핵심 목표입니다.

---

## 주요 기능 및 특징

단순히 최신 소스 코드 파일만 스냅샷으로 저장하는 것이 아니라, 개발 과정 전체를 체계적으로 보존합니다.

- **전체 개발 이력 보존**

  GitHub, GitLab, Debian 등 주요 코드 저장소와 패키지 플랫폼을 주기적으로 크롤링합니다. 이때 최신 코드뿐만 아니라 **커밋(commit), 브랜치, 태그, 릴리스 등 전체 버전 관리 히스토리**를 함께 저장합니다.

- **SWHID (SoftWare Hash IDentifier)**

  아카이브된 모든 파일, 디렉터리, 커밋, 스냅샷에 고유한 영구 식별자인 **SWHID**를 부여합니다. 논문의 DOI(Digital Object Identifier)처럼 특정 버전의 코드나 특정 줄(line)을 영구 링크로 정확하게 인용할 수 있습니다.

- **Save Code Now (수동 아카이빙)**

  별도의 회원가입 없이 공개 저장소 URL과 버전 관리 시스템(Git 등)만 입력하면, 원하는 프로젝트를 즉시 아카이브에 저장하도록 요청할 수 있습니다.

- **검색 및 탐색**

  저장소 URL이나 메타데이터를 기반으로 아카이브된 프로젝트를 검색하고, 웹 브라우저에서 코드를 직접 열람하거나 다운로드할 수 있습니다.

---

## 언제, 어떻게 활용하면 좋을까?

1. **원본 유실에 대비한 장기 보존**

   원본 저장소가 삭제되거나 이름이 바뀌고, 심지어 호스팅 서비스 자체가 종료되더라도(예: 과거 Bitbucket의 Mercurial 지원 종료 당시 대규모 아카이빙 구조 작업 진행) 아카이브된 코드에 계속 접근할 수 있습니다.

2. **연구 재현성 확보 및 코드 인용**

   논문이나 기술 문서에서 실험에 사용한 정확한 시점의 소스 코드를 참조해야 할 때, SWHID를 활용하면 시간이 지나도 깨지지 않는 링크로 연구 재현성을 보장할 수 있습니다.

---

오픈소스 생태계가 커질수록 중요한 코드가 소리 없이 사라질 위험도 함께 커집니다. 논문에 인용할 코드나 오래 보존하고 싶은 공개 프로젝트가 있다면, 한 번쯤 `Save Code Now` 기능으로 아카이브해 두는 것도 좋은 습관이 될 것입니다.

- **공식 사이트:** [https://archive.softwareheritage.org/](https://archive.softwareheritage.org/)
