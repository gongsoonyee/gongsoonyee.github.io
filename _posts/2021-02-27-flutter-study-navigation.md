---
layout: post
title: "[Flutter] 화면 이동과 라우팅 연결하기"
date: 2021-02-27 12:00:00 +0900
description: "Navigator와 MaterialPageRoute를 사용해 화면을 이동시키고 뒤로가기 동작을 조정했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 2월 22일 · @gongsoonyee

{% raw %}
# 4. 화면 이동과 라우팅 연결하기

홈 화면의 버튼은 다른 화면으로 이동합니다. Flutter에서는 `Navigator.push()`와 `MaterialPageRoute`를 사용해 새 화면을 열 수 있습니다.

```dart
Navigator.push(
  context,
  MaterialPageRoute(
    builder: (context) => NextPage(),
  ),
);
```

`Navigator.push()`는 현재 화면 위에 새로운 화면을 올립니다. 새 화면에서 뒤로 돌아오면 이전 화면이 다시 보입니다.

초기 커밋에는 화면 이름과 파일 위치가 바뀌면서 다음 페이지 연결이 꼬인 문제가 있었습니다. [a77208d](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/a77208d)에서는 화면 이동 경로와 파일 이름을 정리했습니다.

뒤로가기를 막아야 하는 화면에는 `WillPopScope`가 사용되었습니다.

```dart
return WillPopScope(
  onWillPop: () {
    return Future(() => false);
  },
  child: ...,
);
```

### 공부한 내용

- `Navigator.push()`
- `MaterialPageRoute`
- 화면 간 이동 흐름
- 뒤로가기 동작 제어
- 화면 이름과 파일 구조 맞추기
{% endraw %}
