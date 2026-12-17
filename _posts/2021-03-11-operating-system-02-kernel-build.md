---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 2차_커널 빌드"
date: 2021-03-11 14:00:00 +0900
description: "운영체제론 2차. 1차에서 안내한 대로 리눅스 커널 5.10.8을 빌드·설치하고 uname -mrs로 새 커널 부팅을 확인한 과제2를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 운영체제, 리눅스, C ]
image: assets/images/2021-03-11-operating-system-02-kernel-build/uname-linux-5.10.8.png
---

2021년 3월 11일 · @gongsoonyee

2차 강의는 시스템 콜과 커널 모듈을 다뤘고, 이 내용은 실습과 함께 [3차 글]({{ '/operating-system-03-system-call-kernel-module/' | relative_url }})에 정리했습니다. 2차 과제는 1차에서 안내한 커널 빌드를 실제로 마치고 결과를 확인하는 것이었습니다. 빌드 명령은 1차 글에 정리해 두었습니다.

## 1. 과제2: 커널 빌드 결과 확인

VirtualBox의 Ubuntu에 리눅스 커널 5.10.8을 빌드·설치하고 재부팅한 뒤, 터미널에서 커널 버전을 확인했습니다.

```bash
$ uname -mrs
Linux 5.10.8 x86_64
```

![새 커널로 부팅한 뒤 uname -mrs 실행 결과]({{ '/assets/images/2021-03-11-operating-system-02-kernel-build/uname-linux-5.10.8.png' | relative_url }})

새 커널 `Linux 5.10.8 x86_64`로 부팅된 것을 확인했고, 강의자료의 기대 결과와 같습니다. 과제로는 이 터미널 화면 한 장을 제출했습니다.
