---
layout: post
title: "[Flutter] mounted와 dispose로 오류 줄이기"
date: 2021-04-02 12:00:00 +0900
description: "화면이 종료된 뒤 setState가 호출되는 문제와 닫힌 스트림 오류를 수정했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 3월 22일 · @gongsoonyee

{% raw %}
# 8. `mounted`와 `dispose`로 오류 줄이기


비동기 작업을 붙인 뒤에는 화면이 닫힌 다음에도 코드가 실행되는 문제가 생겼습니다.

예를 들어 작업이 진행되는 동안 사용자가 다른 화면으로 이동하면, 작업 결과가 도착했을 때 이전 화면의 `setState()`를 호출할 수 있습니다.

```dart
if (this.mounted) {
  setState(() {
    resultText = currentText;
  });
}
```

`mounted`는 State 객체가 현재 위젯 트리에 연결되어 있는지 확인하는 값입니다. 화면이 종료된 뒤에는 `setState()`를 실행하지 않아야 합니다.

스트림이 이미 닫힌 뒤 데이터를 추가하는 문제도 있었습니다.

기존 코드:

```dart
_audioStream?.add(event);
```

수정 코드:

```dart
if (!_audioStream!.isClosed) {
  _audioStream?.add(event);
}
```

[997d9da](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/997d9da)에서는 여러 화면에 이 처리를 적용했습니다. 커밋 메시지에는 페이지 이동, 외부 영상, 녹음 종료와 관련된 오류가 기록되어 있습니다.

화면이 종료될 때는 사용하던 리소스도 정리해야 합니다.

```dart
_recorder.stop();
_audioStreamSubscription?.cancel();
_audioStream?.close();
```

[645f9a4](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/645f9a4)에서는 `mounted` 검사와 함께 녹음 구독 취소, 스트림 닫기 코드를 정리했습니다. [ff59868](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/ff59868)에서는 컨트롤러를 `pause()`하는 대신 `dispose()`하는 방식으로 수정했습니다.

### 공부한 내용

- 비동기 작업과 화면 생명주기
- `mounted` 검사
- `setState()` 호출 시점
- 스트림이 닫혔는지 확인하는 방법
- `dispose()`에서 리소스 정리하기
- 화면 종료와 플러그인 종료를 함께 처리하기
{% endraw %}

![비동기 작업과 화면 생명주기]({{ '/assets/images/2021-02-01-flutter-study/async-lifecycle.svg' | relative_url }})
