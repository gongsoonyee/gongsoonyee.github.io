---
layout: post
title: "[Flutter] 카메라와 외부 플러그인 연결하기"
date: 2021-03-16 12:00:00 +0900
description: "카메라와 영상 플러그인을 연결하며 패키지 설정과 플랫폼 권한을 함께 확인했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 3월 8일 · @gongsoonyee

{% raw %}
# 6. 외부 플러그인 연결하기

Flutter 앱에서 카메라, 영상, 녹음 기능을 사용하려면 패키지를 추가하고 플랫폼 권한도 설정해야 합니다.

카메라 컨트롤러는 다음과 같이 만듭니다.

```dart
CameraController controller = CameraController(
  cameras[1],
  ResolutionPreset.veryHigh,
);
```

화면에서는 `CameraPreview`를 사용합니다.

```dart
CameraPreview(controller)
```

카메라 기능은 앱 코드만으로 끝나지 않습니다. Android 설정에 카메라 권한을 추가해야 합니다. [f6d8981](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/f6d8981)에서는 카메라와 오디오 설정 권한을 Android manifest에 추가했습니다.

영상 화면에는 `youtube_player_flutter` 패키지가 사용됩니다. 외부 플러그인을 연결할 때는 패키지 설정, 플랫폼 권한, 초기화 순서를 함께 확인해야 합니다.

### 공부한 내용

- Flutter 패키지 설치
- 카메라 컨트롤러 생성
- 카메라 미리보기 표시
- Android 권한 설정
- 외부 영상 플레이어 연결
- 플러그인 오류를 코드와 플랫폼 설정으로 나누어 확인하기
{% endraw %}
