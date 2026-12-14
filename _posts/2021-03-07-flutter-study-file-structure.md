---
layout: post
title: "[Flutter] 기능별로 파일 나누기"
date: 2021-03-07 12:00:00 +0900
description: "화면과 기능을 파일별로 나누면서 Flutter 프로젝트 구조를 정리했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 3월 1일 · @gongsoonyee

{% raw %}
# 5. 기능별로 파일 나누기

프로젝트가 커지면 모든 화면을 한 파일에 넣기 어렵습니다. 이 저장소는 기능별로 폴더와 파일을 나눠 관리합니다.

```text
lib/video/src/pages/
  1_Loading.dart
  3_home.dart
  4_Word_Main.dart
  7_1_Syllable_Main.dart
  8_Test_Main.dart
  9_setting/
```

비슷한 기능도 화면과 동작을 나눠 작성합니다.

```text
5_1_body/
  5_1_Vocab_Screen.dart
  5_1pageview.dart
  5_1video_body.dart
```

`5_0_Export.dart`는 여러 화면을 한 곳에서 불러옵니다.

```dart
export 'package:mirinae_gugu/video/src/pages/5_Education/5_1_body/5_1_Vocab_Screen.dart';
export 'package:mirinae_gugu/video/src/pages/5_Education/5_2_body/5_2_Vocab_Screen.dart';
export 'package:mirinae_gugu/video/src/pages/5_Education/5_3_body/5_3_Vocab_Screen.dart';
```

파일을 나누면 한 파일이 너무 길어지는 문제를 줄일 수 있습니다. 비슷한 코드가 여러 파일에 반복되기 때문에, 나중에는 공통 위젯이나 데이터 모델로 정리할 필요도 생깁니다.

### 공부한 내용

- 파일을 기능별로 나누는 방법
- 폴더 구조 설계
- `export` 파일의 역할
- 반복되는 코드가 생겼을 때 공통화가 필요한 이유
{% endraw %}
