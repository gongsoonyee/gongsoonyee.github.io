---
layout: post
title: "[Flutter] SharedPreferences로 상태 저장하기"
date: 2021-04-10 12:00:00 +0900
description: "로컬 저장소에 버튼 상태를 저장하고 다시 읽는 과정을 정리했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 3월 29일 · @gongsoonyee

{% raw %}
# 9. `SharedPreferences`로 상태 저장하기

앱을 종료했다가 다시 실행해도 유지해야 하는 값은 로컬에 저장해야 합니다. 이 프로젝트는 `SharedPreferences`를 사용해 버튼 상태와 화면 진행 상태를 저장합니다.

```dart
SharedPreferences prefs = await SharedPreferences.getInstance();

favorite = (prefs.getStringList('favorite_1_') ?? <bool>[])
    .map((value) => value == 'true')
    .toList();
```

값을 저장할 때는 리스트를 문자열 리스트로 바꿉니다.

```dart
await prefs.setStringList(
  'favorite_1_',
  favorite.map((value) => value.toString()).toList(),
);
```

초기 구현에서는 여러 화면이 같은 키를 사용하거나, 비어 있는 리스트를 바로 읽는 문제가 있었습니다. 커밋에서는 저장 키를 화면별로 나누고, null일 때 사용할 기본 리스트를 추가했습니다.

### 공부한 내용

- 로컬 저장소 사용
- 문자열 리스트와 bool 리스트 변환
- 저장 키를 기능별로 나누는 방법
- null 기본값 처리
- 저장된 상태를 화면에 반영하기
{% endraw %}
