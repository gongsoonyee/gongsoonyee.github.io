---
layout: post
title: "[Flutter] 커밋 기록으로 오류 수정 과정 따라가기"
date: 2021-04-25 12:00:00 +0900
description: "커밋 기록에 남은 권한, null, setState, 스트림 관련 수정 내용을 Flutter 학습 내용으로 정리했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 4월 12일 · @gongsoonyee

{% raw %}
# 11. 커밋 기록으로 오류 수정 과정 따라가기

기능을 만든 뒤에는 화면이 예상대로 동작하는지 확인해야 했습니다. 이 저장소의 커밋 기록에는 기능 추가와 함께 오류 수정 과정도 남아 있습니다.

## 오류가 발생한 위치 찾기

커밋 메시지에는 다음과 같은 문제가 기록되어 있습니다.

- 페이지를 넘길 때 발생하는 오류
- 카메라와 오디오 권한 오류
- 녹음 중 화면을 나갈 때 발생하는 오류
- 음성 스트림에 데이터를 추가할 때 발생하는 오류
- 화면이 종료된 뒤 setState가 호출되는 오류
- null 값 때문에 생기는 오류

## 코드에서 확인한 수정

닫힌 스트림에 데이터를 추가하지 않도록 상태를 확인했습니다. 화면이 이미 종료된 뒤에는 setState를 호출하지 않도록 mounted를 검사했습니다. 화면을 닫을 때는 녹음과 스트림 구독을 중지하고 dispose에서 리소스를 정리했습니다.

권한 오류는 Dart 코드만 고쳐서 해결되지 않았습니다. Android manifest에 카메라와 오디오 관련 권한을 추가해야 했습니다. 저장 상태 오류는 SharedPreferences 키를 기능별로 나누고 null일 때 사용할 기본값을 추가하면서 수정했습니다.

## 공부한 내용

오류 메시지만 보고 코드를 고치는 대신, 커밋의 변경 파일과 실행 흐름을 함께 확인해야 했습니다. 비동기 작업, 화면 생명주기, 플랫폼 권한은 서로 연결되어 있어서 한 부분만 수정하면 다른 화면에서도 같은 문제가 나타날 수 있었습니다.

### 참고 커밋

- [음성 스트림과 화면 종료 오류 수정](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/997d9da)
- [음성 인식 오류 수정](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/15b67ce)
- [카메라 권한 추가](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/f6d8981)
- [컨트롤러 정리 방식 수정](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/ff59868)
- [null 체크와 즐겨찾기 저장 수정](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/5c80b8d)
{% endraw %}
