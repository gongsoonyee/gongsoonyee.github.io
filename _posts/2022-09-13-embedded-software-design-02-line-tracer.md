---
cover: "[임베디드소프트웨어디자인] 임베디드소프트웨어디자인"
layout: post
title: "[임베디드소프트웨어디자인] 2차_PBL1 Line Tracer"
date: 2022-09-13 12:00:00 +0900
description: "임베디드소프트웨어디자인 2차. 첫 번째 PBL인 라인 트레이서의 요구사항과 평가 방식, 컬러 센서 반사광으로 선을 따라가는 비례 제어의 원리, 센서 각도 문제와 시간 분배를 돌아본 성찰일지를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 로보틱스, Python ]
---

2022년 9월 13일 · @gongsoonyee

| 차시 | 주제 |
|---|---|
| 1차 | Introduction: 수업 방식과 EV3 개발 환경 |
| 2차 | PBL1 Line Tracer |
| 3차 | PBL2 Self-Driving Car |
| 4차 | PBL3 Platooning Vehicle |
| 5차 | 최종 발표와 수업 회고 |

첫 번째 PBL은 **라인 트레이서**, 정해진 선을 따라 스스로 움직이는 로봇입니다. 1차에서 조립한 **LEGO MINDSTORMS EV3** 차체에 컬러 센서를 달고, 실제 트랙에서 EV3를 돌려 보며 테스트했습니다. 2주차부터 4주차까지 3주 동안 진행했습니다.

## 요구사항과 평가

| 요구사항 | 평가 |
|---|---|
| 직선 따라가기 | P/F |
| S자 곡선 따라가기 | P/F |
| 초록 블록에서 3초 정지 | P/F |
| 빨간 블록에서 정지·종료 | - |
| 경진: 빨간 블록까지 가장 빨리 도착 | 기록 순위 |

주행 시작과 끝에 반드시 `beep` 소리를 내야 하고, 이 소리를 기준으로 시간을 잽니다.

| 주차 | 진행 | 제출 |
|---|---|---|
| 2주차 | 문제 분석과 해결책 찾기, 5분 발표와 Q&A | 문제분석지 |
| 3주차 | 작업, 5분 발표와 Q&A | 팀활동보고서 |
| 4주차 | 테스트와 경진, 발표 | 최종 보고서 |

## 선을 따라가는 원리

컬러 센서를 **반사광 모드**로 쓰면 바닥에서 반사되는 빛의 세기를 0~100으로 읽을 수 있습니다. 검은 선 위에서는 값이 낮고 밝은 바닥에서는 높습니다. 센서를 선의 **가장자리**에 걸치게 두면, 선 쪽으로 치우칠수록 값이 내려가고 바닥 쪽으로 치우칠수록 올라갑니다.

그래서 검은색과 바닥에서 잰 값의 평균을 **임계값**으로 정하고, 지금 값이 임계값에서 얼마나 벗어났는지에 비례해서 핸들을 꺾으면 선의 가장자리를 따라갑니다. 이것이 비례(P) 제어입니다.

```text
회전량 = 이득(GAIN) × (현재 반사광 − 임계값)
```

- 이득이 작으면 곡선에서 선을 놓치고, 크면 직선에서도 좌우로 심하게 흔들립니다.
- 속도가 빠를수록 같은 이득으로도 놓치기 쉬워서, 경진에서 기록을 줄이려면 속도와 이득을 함께 조정해야 합니다.

Pybricks로 쓰면 대략 다음과 같은 구조가 됩니다. 팀 코드가 아니라 원리를 보여 주기 위해 다시 쓴 예시입니다.

```python
#!/usr/bin/env pybricks-micropython
from pybricks.hubs import EV3Brick
from pybricks.ev3devices import Motor, ColorSensor
from pybricks.parameters import Port, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait

ev3 = EV3Brick()
robot = DriveBase(Motor(Port.B), Motor(Port.C), wheel_diameter=55.5, axle_track=104)
sensor = ColorSensor(Port.S3)

BLACK, FLOOR = 9, 85              # 트랙에서 직접 잰 반사광 값
THRESHOLD = (BLACK + FLOOR) / 2
GAIN = 1.2
SPEED = 100                       # mm/s

ev3.speaker.beep()                # 시작 신호
while True:
    color = sensor.color()
    if color == Color.RED:        # 빨간 블록: 종료
        break
    if color == Color.GREEN:      # 초록 블록: 3초 정지
        robot.stop()
        wait(3000)
        robot.straight(30)        # 같은 블록을 다시 읽지 않도록 조금 전진
        continue
    error = sensor.reflection() - THRESHOLD
    robot.drive(SPEED, GAIN * error)
    wait(10)

robot.stop()
ev3.speaker.beep()                # 종료 신호
```

이 예시처럼 센서 하나로 색(`color()`)과 반사광(`reflection()`)을 번갈아 읽으면 모드 전환 때문에 둘 다 불안정해질 수 있습니다. 이 문제는 다음 PBL에서 실제로 부딪혔고, 센서 두 개에 역할을 나눠 해결했습니다.

## 성찰일지

모듈이 끝나면 배운 점, 어려웠던 점, 부족했던 점 등을 성찰일지로 정리합니다. PBL1에서 남긴 내용은 이렇습니다.

**배운 점.** 컬러 센서가 초록·빨강을 자꾸 잘못 판별해서 원인을 찾아보니 **센서 각도가 미묘하게 기울어져 있었습니다**. 각도를 바로잡자 판별이 잘 됐습니다. 코드보다 하드웨어 상태를 먼저 확인해야 할 때가 있다는 것을 알게 됐습니다. 주변 팀과 이야기하며 아이디어를 다듬는 과정도 도움이 됐습니다.

**어려웠던 점.** 처음 떠올린 방법이 잘 안 된다는 것을 알면서도 대안이 떠오르지 않아 쉽게 포기하지 못했습니다.

**부족했던 점.** 시간 분배입니다. 아이디어를 고치는 데 시간을 쓰다 보니 실제 트랙에서 충분히 돌려 보지 못했습니다. 연습용 종이에서는 잘 되던 코드가 실제 트랙에서는 제대로 움직이지 않는 경우가 많았습니다.

**더 해 보고 싶은 것.** 이번에는 컬러 센서만 썼으니 다른 센서도 써 보고 싶고, 초록·빨강 외의 색을 만나면 90도 회전처럼 다른 동작을 하게 만들어 볼 수 있을 것 같습니다.

**느낀 점.** 내 아이디어를 밀고 나가는 것도 중요하지만, 다른 팀의 성공 사례를 듣고 방법을 찾는 것도 그만큼 중요했습니다.
