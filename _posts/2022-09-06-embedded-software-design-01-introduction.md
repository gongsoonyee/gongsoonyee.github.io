---
cover: "[임베디드소프트웨어디자인] 임베디드소프트웨어디자인"
layout: post
title: "[임베디드소프트웨어디자인] 1차 Introduction"
date: 2022-09-06 12:00:00 +0900
description: "임베디드소프트웨어디자인 1차. 시험 없이 PBL 모듈 세 개(라인 트레이서, 자율주행차, 군집 주행)로 진행되는 수업 방식과 평가, LEGO MINDSTORMS EV3와 VS Code + EV3 MicroPython 개발 환경 구성을 정리했습니다."
categories: [Study]
tags: [대학교, 로보틱스, Python]
---

2022년 9월 6일

| 차시 | 주제                                    |
| ---- | --------------------------------------- |
| 1차  | Introduction: 수업 방식과 EV3 개발 환경 |
| 2차  | PBL1 Line Tracer                        |
| 3차  | PBL2 Self-Driving Car                   |
| 4차  | PBL3 Platooning Vehicle                 |
| 5차  | 최종 발표와 수업 회고                   |

## 수업 방식: 시험 대신 PBL 세 개

이 수업에는 시험도 과제도 없습니다. 한 학기 동안 **PBL(Problem-Based Learning) 모듈 세 개**를 차례로 풉니다. 교수는 문제를 정의하고, 학생은 팀으로 문제를 분석하고 해결책을 만들어 발표·토론하고 보고서를 씁니다.

| 모듈 | 주제                                              | 기간      |
| ---- | ------------------------------------------------- | --------- |
| M1   | Line Tracer: 선을 따라 달리기                     | 2~4주차   |
| M2   | Self-Driving Car: 차선 유지, 장애물 회피, 주차    | 5~10주차  |
| M3   | Platooning Vehicles: 두 대가 군집을 이뤄 자율주행 | 11~16주차 |

뒤 모듈이 앞 모듈을 그대로 이어받는 구조라, 라인 트레이서에서 만든 선 추종 코드가 자율주행차의 차선 유지가 되고, 자율주행차 코드가 다시 군집 주행의 선두 차량이 됩니다.

한 모듈은 다음 순서로 진행됩니다.

1. 문제를 받고 분석해서 **문제분석지(#2)** 작성
2. 해결책 설계와 작업
3. 5분 공유와 토론, Q&A 후 **팀활동보고서(#3)** 작성
4. 작업 → 중간 발표(슬라이드 5분)
5. 해결책 수정과 작업
6. 평가와 경진(competition)
7. 최종 발표, 데모 영상 업로드, 팀활동보고서와 **최종 보고서(#6)** 작성

### 평가

| 항목                             | 비율 |
| -------------------------------- | ---- |
| PBL 프로젝트 (달성도, 정확도 등) | 50%  |
| PBL 보고서                       | 20%  |
| 참여                             | 20%  |
| 동료평가                         | 10%  |

출석이 1/3 미만이면 F입니다. 결과물만큼 과정(보고서, 참여, 동료평가)의 비중이 크다는 점이 일반 강의와 다릅니다.

## LEGO MINDSTORMS EV3

하드웨어는 LEGO와 MIT 미디어랩이 함께 만든 프로그래밍 로봇 플랫폼 **LEGO MINDSTORMS EV3**입니다. 세 PBL 모두 EV3로 차량을 만들고 실제 트랙 위에서 돌려 보며 테스트합니다.

- 본체(EV3 Brick)에 경량 리눅스가 들어 있고 Bluetooth, Wi-Fi를 지원
- 레고 블록으로 차체를 자유롭게 조립·개조
- 컬러 센서, 초음파 센서, 자이로 센서, 라지·미디엄 모터 등을 포트에 꽂아 사용

첫 시간에는 LEGO 교육용 **Driving Base** 조립 설명서대로 기본 차체를 만들었습니다. 바퀴 두 개를 모터 두 개로 따로 돌리는 차동 구동 방식이라 두 바퀴의 속도 차이로 방향을 바꿉니다.

## 개발 환경: VS Code + EV3 MicroPython

EV3 기본 블록 코딩 대신 **MicroPython**으로 프로그래밍합니다.

| 단계    | 할 일                                                                               |
| ------- | ----------------------------------------------------------------------------------- |
| 컴퓨터  | VS Code 설치 → 확장 탭에서 **EV3 MicroPython** 설치                                 |
| microSD | EV3 MicroPython 이미지(약 360MB)를 Etcher 같은 도구로 microSD에 기록 → Brick에 삽입 |
| 부팅    | 가운데 버튼으로 켜고, 상태등이 주황색으로 깜빡이다 초록색이 되면 준비 완료          |
| 연결    | mini-USB로 연결하고 VS Code에서 기기 연결                                           |
| 실행    | 새 프로젝트를 만든 뒤 `F5`로 다운로드·실행, `print` 결과는 출력 창에 표시           |

다운로드된 프로그램은 컴퓨터 없이 Brick의 파일 브라우저에서 바로 실행할 수 있고, 프로그램이 안 돌 때는 VS Code의 device browser에서 모터와 센서 값을 직접 확인할 수 있습니다. 센서 값을 눈으로 확인하는 기능은 이후 PBL 내내 임계값을 정할 때 가장 많이 썼습니다.

새 프로젝트를 만들면 생기는 `main.py`는 대략 이런 모양이고, 여기에 Port B에 꽂은 모터를 돌리는 코드를 더해 보는 것이 첫 실습입니다. (아래는 Pybricks API로 다시 쓴 예시입니다.)

```python
#!/usr/bin/env pybricks-micropython
from pybricks.hubs import EV3Brick
from pybricks.ev3devices import Motor
from pybricks.parameters import Port

ev3 = EV3Brick()
motor = Motor(Port.B)

ev3.speaker.beep()
motor.run_target(500, 360)   # 초당 500도 속도로 360도 회전
```

API는 Pybricks의 EV3 MicroPython 문서(`pybricks.ev3devices`, `pybricks.robotics`)를 참고하면 됩니다. 다음 차시부터 이 환경으로 첫 번째 PBL인 라인 트레이서를 시작합니다.
