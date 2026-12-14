---
layout: post
title: "[Flutter] Column, Row, Container로 화면 배치하기"
date: 2021-02-18 12:00:00 +0900
description: "Flutter의 기본 레이아웃 위젯으로 화면을 구성하고 화면 크기에 따른 차이를 확인했습니다."
categories: [ Development, Study ]
tags: [ Flutter, Dart, 개발 기초 ]
image: assets/images/2021-02-01-flutter-study/series-roadmap.svg
---

2021년 2월 15일 · @gongsoonyee

{% raw %}
# 3. `Column`, `Row`, `Container`로 화면 배치하기

Flutter에서 화면을 만들 때 자주 사용하는 위젯은 `Column`, `Row`, `Container`입니다.

- `Column`은 위에서 아래로 배치합니다.
- `Row`는 왼쪽에서 오른쪽으로 배치합니다.
- `Container`는 크기, 색상, 여백, 테두리를 지정할 때 사용합니다.

예를 들어 텍스트와 이미지를 한 줄에 배치하려면 `Row`를 사용합니다.

```dart
Container(
  color: Colors.white,
  height: 200,
  child: Row(
    mainAxisAlignment: MainAxisAlignment.spaceAround,
    children: [
      Container(
        child: Center(
          child: Text(
            "안녕하세요!",
            style: TextStyle(fontSize: 30, color: Colors.black),
          ),
        ),
      ),
      Container(
        child: CircleAvatar(
          radius: 40,
          backgroundImage: AssetImage('images/hedgehog.jpeg'),
        ),
      ),
    ],
  ),
)
```

`mainAxisAlignment`를 바꾸면 자식 위젯의 간격이 달라집니다. 고정된 `height`와 `width`를 많이 사용하면 기기 크기에 따라 화면이 잘릴 수 있으므로 실제 기기에서 확인해야 합니다.

커밋 기록에는 버튼, 상태 화면, 오디오 화면의 비율을 수정한 작업이 여러 번 남아 있습니다. 화면을 만든 뒤에는 에뮬레이터와 실제 기기에서 크기를 확인하는 과정이 필요했습니다.

### 공부한 내용

- 위젯 트리 읽기
- 주축과 교차축 정렬
- `mainAxisAlignment`
- 고정 크기와 화면 비율의 차이
- 이미지와 텍스트를 함께 배치하는 방법

## 공통 위젯과 반응형 화면 다루기

화면마다 같은 앱바와 버튼을 직접 작성하지 않도록 공통 위젯을 사용합니다. `DefaultAppBar`, `button_Chapter`, `button_Syllable` 같은 파일이 공통 UI를 담당합니다.

화면 크기에 따라 글자와 버튼 크기를 조정하기 위해 `flutter_screenutil`도 사용합니다.

```dart
Text(
  '학습하기',
  style: TextStyle(fontSize: 20.0.sp),
)
```

초기 코드에는 `height`, `width`를 직접 지정한 화면이 많았습니다. 이후 커밋에서는 버튼 비율, 앱바 크기, 결과 화면 비율을 계속 수정했습니다.

`SafeArea`와 `Scaffold`의 위치도 화면 표시와 관련이 있습니다. [55430c2](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/55430c2)에서는 상태 표시줄과 `SafeArea` 구조를 수정했고, [2872447](https://github.com/gongsoonyee/mirinae_gugu_sa/commit/2872447)에서는 사용 안내 화면의 여백을 조정했습니다.

### 공부한 내용

- 공통 앱바 만들기
- 공통 버튼 만들기
- `flutter_screenutil` 사용
- `SafeArea`와 `Scaffold`의 관계
- 여러 기기에서 화면을 확인하는 방법
{% endraw %}
