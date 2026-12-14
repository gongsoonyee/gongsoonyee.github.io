---
layout: post
title: "[Flutter] 여러 상태를 가진 화면 만들기"
date: 2021-04-18 12:00:00 +0900
description: "여러 버튼과 화면 상태를 관리하고 완료 결과를 다음 화면에 전달했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 4월 5일 · @gongsoonyee

{% raw %}
# 10. 여러 상태를 가진 화면 만들기

한 화면에 여러 버튼과 상태가 들어가면 각각의 상태를 관리해야 합니다. 이 프로젝트의 메뉴에는 서로 다른 두 종류의 버튼 상태를 저장하는 변수가 있습니다.

```dart
bool reading1_1 = false;
bool speaking1_1 = false;
```

버튼을 누르면 다음 화면으로 이동하고, 작업이 끝나면 완료 상태를 저장합니다. 결과 화면에서는 저장된 점수를 읽어 문구와 이미지를 표시합니다.

이 과정에서 다음 문제를 수정했습니다.

- 버튼 이름이 잘못 연결된 문제
- 같은 상태 변수를 여러 화면에서 사용한 문제
- 화면이 닫힌 뒤 상태를 변경하는 문제
- 결과 화면의 비율이 기기마다 달라지는 문제

[adea196](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/adea196)에서는 버튼 이름과 연결된 화면을 수정했습니다. [4e4febb](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/4e4febb)에서는 화면의 뒤로가기 동작과 앱바 구성을 수정했습니다.

### 공부한 내용

- 여러 상태 변수를 관리하는 방법
- 화면 간 데이터 전달
- 완료 상태에 따른 버튼 표시
- 화면 종료 시 상태 정리
- 문구와 버튼 연결을 함께 확인하는 방법
{% endraw %}
