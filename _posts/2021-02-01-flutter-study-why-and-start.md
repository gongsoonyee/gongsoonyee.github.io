---
layout: post
title: "[Flutter] 왜 Flutter를 공부해보기로 했나"
date: 2021-02-01 12:00:00 +0900
description: "iOS와 Android를 함께 개발할 수 있는 Flutter를 선택하고, 프로젝트를 열어 첫 화면까지 확인했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 2월 1일 · @gongsoonyee

{% raw %}
# 1. 왜 Flutter를 공부해보기로 했나

모바일 앱을 만들 때 iOS와 Android를 따로 개발하지 않고 하나의 코드베이스로 적용할 수 있다는 점 때문에 Flutter를 공부해보기로 했습니다. 웹 앱까지 같은 기술 흐름에서 다룰 수 있다는 점도 선택 이유였습니다.

처음부터 큰 앱을 완성하기보다 Flutter 기초를 직접 확인하는 것을 목표로 잡았습니다.

## 시리즈 구성

1. [왜 Flutter를 공부해보기로 했나](../flutter-study-why-and-start/)
2. [위젯과 화면 구조 이해하기](../flutter-study-widget/)
3. [Column, Row, Container로 화면 배치하기](../flutter-study-layout/)
4. [화면 이동과 라우팅 연결하기](../flutter-study-navigation/)
5. [기능별로 파일 나누기](../flutter-study-file-structure/)
6. [카메라와 외부 플러그인 연결하기](../flutter-study-plugins/)
7. [비동기 작업과 스트림 처리하기](../flutter-study-async-stream/)
8. [mounted와 dispose로 오류 줄이기](../flutter-study-lifecycle-errors/)
9. [SharedPreferences로 상태 저장하기](../flutter-study-local-storage/)
10. [여러 상태를 가진 화면 만들기](../flutter-study-state/)
11. [커밋 기록으로 오류 수정 과정 따라가기](../flutter-study-debugging/)
12. [3개월 동안 Flutter 기초를 공부하며 배운 것](../flutter-study-retrospective/)

## 프로젝트 시작점 찾기


Flutter 프로젝트를 처음 열면 `android`, `ios`, `lib`, `test`, `web` 폴더가 보입니다. 화면 코드를 찾으려면 `lib`부터 확인하면 됩니다.

이 프로젝트의 시작점은 `lib/main.dart`입니다.

```dart
import 'package:camera/camera.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:mirinae_gugu/video/src/pages/1_Loading.dart';
```

카메라 패키지와 Flutter 기본 패키지, 로딩 화면을 가져옵니다. 앱이 시작될 때 사용할 수 있는 카메라 목록도 확인합니다.

```dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  cameras = await availableCameras();

  runApp(MyApp());
}
```

`main()`이 `async`로 선언되어 있습니다. `availableCameras()`가 카메라 목록을 가져오는 동안 기다려야 하기 때문입니다. `runApp()`은 카메라 목록을 가져온 뒤 실행됩니다.

`WidgetsFlutterBinding.ensureInitialized()`는 `runApp()`을 호출하기 전에 Flutter와 플러그인을 초기화하는 코드입니다. 카메라처럼 플랫폼 기능을 사용하는 플러그인은 앱이 시작되는 순서를 확인해야 합니다.

앱의 기본 설정은 `MyApp`에서 정합니다.

```dart
class MyApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    SystemChrome.setPreferredOrientations([
      DeviceOrientation.portraitUp,
      DeviceOrientation.portraitDown,
    ]);

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: HomePage(),
    );
  }
}
```

`SystemChrome.setPreferredOrientations()`는 화면을 세로 방향으로 고정합니다. `MaterialApp`의 `home`에는 `HomePage`가 들어갑니다.

```dart
class HomePage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Loading();
  }
}
```

현재 코드의 시작 흐름은 다음과 같습니다.

```text
main()
  -> MyApp()
  -> HomePage()
  -> Loading()
```

처음부터 모든 화면을 읽지 않고 `main.dart`에서 어디로 이동하는지 확인하면 프로젝트 구조를 따라가기 쉽습니다.

### 공부한 내용

- Flutter 앱의 시작점
- `main()`과 `runApp()`
- `MaterialApp`과 `home`
- 비동기 함수와 `await`
- 플랫폼 플러그인을 사용하기 전 초기화
- 화면 방향 설정

### 참고 코드

- [`lib/main.dart`](https://github.com/gongsoonyee/mirinae_gugu_sa/blob/master/lib/main.dart)
{% endraw %}

![앱 시작 흐름]({{ '/assets/images/2021-02-01-flutter-study/flutter-app-flow.svg' | relative_url }})
