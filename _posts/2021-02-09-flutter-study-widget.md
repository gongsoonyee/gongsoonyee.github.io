---
layout: post
title: "[Flutter] 위젯과 화면 구조 이해하기"
date: 2021-02-09 12:00:00 +0900
description: "StatelessWidget, StatefulWidget, build, setState를 사용하며 Flutter 화면 구조를 공부했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 2월 8일 · @gongsoonyee

{% raw %}
# 2. 위젯과 화면 구조 이해하기

Flutter 화면은 위젯을 조합해서 만듭니다. 이 프로젝트에는 앱 전체를 감싸는 `StatelessWidget`과 화면 상태를 저장하는 `StatefulWidget`이 함께 사용됩니다.

화면의 값이 바뀌지 않는 곳에는 `StatelessWidget`을 사용할 수 있습니다.

```dart
class HomePage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Loading();
  }
}
```

반면 카메라 상태, 녹음 상태, 버튼 상태처럼 화면이 실행되는 동안 값이 바뀌는 곳에는 `StatefulWidget`이 필요합니다.

```dart
class LoginPage extends StatefulWidget {
  @override
  createState() => LoginScreenState();
}
```

상태를 변경할 때는 `setState()`를 호출합니다.

```dart
setState(() {
  _currentIndex = index;
});
```

`setState()`를 호출하면 Flutter가 해당 위젯을 다시 그립니다. 화면에서 바뀌는 값이 무엇인지 먼저 정한 뒤 상태를 배치해야 합니다.

### 공부한 내용

- `StatelessWidget`과 `StatefulWidget`의 차이
- `build()` 메서드
- `State` 객체와 화면 상태
- `setState()`로 화면 다시 그리기
- 화면에 필요한 상태를 어디에 둘지 결정하기

### 커밋에서 확인한 수정

처음에는 단순한 화면이었던 메뉴가 나중에 여러 버튼의 상태를 표시하도록 바뀌었습니다. [c3d63a6](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/c3d63a6)에서는 화면을 `StatefulWidget`으로 바꾸고 상태를 저장하는 코드가 추가되었습니다.
{% endraw %}
