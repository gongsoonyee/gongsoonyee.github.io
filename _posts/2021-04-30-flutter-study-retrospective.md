---
layout: post
title: "[Flutter] 3개월 동안 Flutter 기초를 공부하며 배운 것"
date: 2021-04-30 12:00:00 +0900
description: "세 달 동안 Flutter 프로젝트를 따라가며 익힌 위젯, 라우팅, 플러그인, 상태 관리와 오류 수정 과정을 정리했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 4월 19일 · @gongsoonyee

{% raw %}
# 12. Flutter 앱을 고치며 배운 것 정리하기

이 프로젝트의 커밋 기록을 따라가면 기능이 한 번에 완성되지 않았다는 것을 확인할 수 있습니다. 화면을 만든 뒤에는 카메라 권한, 오디오 스트림, `setState()`, null 값, 화면 비율, 버튼 연결 문제가 차례로 나타났습니다.

Flutter를 공부하면서 다음 순서로 확인하는 습관을 만들 수 있었습니다.

1. 화면이 어떤 위젯으로 구성되어 있는지 확인합니다.
2. 값이 바뀌는 위치에 `StatefulWidget`이 필요한지 봅니다.
3. 비동기 작업이 끝난 뒤 화면이 아직 존재하는지 확인합니다.
4. 카메라와 오디오 같은 리소스를 `dispose()`에서 정리합니다.
5. 저장한 값을 다시 읽을 때 null과 빈 리스트를 처리합니다.
6. 실제 기기 크기와 플랫폼 권한을 확인합니다.

처음에는 기능별 파일을 여러 개 만들면서 화면을 확장했습니다. 이후에는 공통 앱바, 버튼, 상태 처리, 플러그인 초기화 코드를 따로 관리할 필요가 보였습니다. 기능을 추가하는 일과 구조를 정리하는 일이 함께 진행되어야 했습니다.

이 저장소를 따라가며 배운 내용은 Flutter 문법에만 머물지 않았습니다. 화면이 종료될 때 스트림과 컨트롤러를 닫고, 비동기 작업이 끝났을 때 화면 상태를 확인하는 방법까지 함께 익혔습니다.

## 참고 저장소 경로

- [프로젝트 시작점](https://github.com/gongsoonyee/mirinae_gugu_sa/blob/master/lib/main.dart)
- [홈 화면](https://github.com/gongsoonyee/mirinae_gugu_sa/blob/master/lib/video/src/pages/3_home.dart)
- [화면 구성](https://github.com/gongsoonyee/mirinae_gugu_sa/tree/master/lib/video/src/pages)
- [녹음 화면](https://github.com/gongsoonyee/mirinae_gugu_sa/tree/master/lib/video/src/pages/6_record)
- [상태 메뉴 구조](https://github.com/gongsoonyee/mirinae_gugu_sa/blob/master/lib/video/src/pages/8_Test_Main.dart)
- [Flutter 패키지 설정](https://github.com/gongsoonyee/mirinae_gugu_sa/blob/master/pubspec.yaml)
{% endraw %}
