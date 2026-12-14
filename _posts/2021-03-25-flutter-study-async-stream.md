---
layout: post
title: "[Flutter] 비동기 작업과 스트림 처리하기"
date: 2021-03-25 12:00:00 +0900
description: "async, await, 오디오 스트림을 사용하며 비동기 작업의 실행 순서를 공부했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 3월 15일 · @gongsoonyee

{% raw %}
# 7. 비동기 작업과 스트림 처리하기

카메라와 오디오 기능은 앱이 실행되는 동안 데이터를 계속 주고받습니다. 이때 `async`, `await`, 스트림 구독을 사용합니다.

```dart
final RecorderStream _recorder = RecorderStream();
FlutterAudioRecorder? audioRecorder;
```

오디오 스트림은 초기화한 뒤 시작합니다.

```dart
await _recorder.initialize();
await _recorder.start();
```

녹음 목록 화면에는 재생, 일시 정지, 중지, 삭제 기능이 들어 있습니다. 녹음 파일의 저장 경로와 현재 상태도 함께 관리합니다.

비동기 작업은 실행 결과를 기다리는 동안 다른 코드가 먼저 실행될 수 있습니다. 그래서 화면 상태와 리소스 상태를 함께 확인해야 합니다.

### 공부한 내용

- `async`와 `await`
- 스트림 객체 사용
- 녹음 시작과 중지
- 파일 경로 관리
- 컨트롤러와 구독 객체 정리
- 비동기 작업 순서 확인하기
{% endraw %}
