---
layout: post
title: "[개발기] Webots로 강의용 축구 로봇 샘플 시뮬레이터 만들기"
date: 2023-08-02 12:00:00 +0900
description: "Webots 기반 축구 로봇 시뮬레이션으로 강의용 미션 샘플을 만든 기록입니다. 프로젝트 폴더 구성, 심판(supervisor)과 참가자 프로그램이 주고받는 구조, 코너에서 크로스를 받아 헤딩으로 골을 넣는 중급 레벨 8 미션과 학생이 채울 부분, Python 코드로 이어지는 블록 코딩 화면까지 정리했습니다."
categories: [ Development ]
tags: [ 로보틱스, 교육, Python ]
image: assets/images/2023-08-02-webots-soccer-robot-lecture-simulator/field-information.png
---

2023년 8월 2일 · @gongsoonyee

[Webots 튜토리얼]({{ '/webots-simulator-tutorial' | relative_url }})에서 e-puck 하나를 움직여 봤다면, 이번에는 그 위에 **축구 로봇 시뮬레이터**를 올려 강의용 샘플을 만든 이야기입니다. [NextRise 2023에 출품한 AI 축구 로봇 교육 프로그램]({{ '/nextrise-2023-ai-soccer-education' | relative_url }})과 같은 축구 로봇 시뮬레이션을, 수업에서 단계별 미션으로 풀 수 있게 정리한 것입니다.

공개된 AI World Cup(AIWC) 축구 로봇 시뮬레이션 프레임워크를 바탕으로, 경기 전체가 아니라 **"이 상황에서 골을 넣어라"** 같은 짧은 미션을 레벨별로 나눴습니다. 이 글에서는 그중 **중급 레벨 8** 프로젝트 폴더를 예로 구조를 설명합니다.

| 항목 | 내용 |
|---|---|
| 시뮬레이터 | Webots (월드 파일은 R2020a 형식) |
| 기반 | AI World Cup 축구 로봇 시뮬레이션 프레임워크 |
| 미션 | 중급 레벨 8: 코너에서 크로스를 받아 헤딩 골 |
| 제한 시간 | 5초 |
| 학생이 작성할 코드 | 블록 코딩 또는 Python (`examples/player_template_py/players.py`) |

## 1. 경기장과 좌표계

![축구 로봇 시뮬레이터 경기장. 가운데 원점에서 x축은 상대 골대 방향, y축은 위쪽을 가리키고, 왼쪽이 우리 진영(빨강), 오른쪽이 상대 진영(파랑)이다. 각 팀은 GK, D1, D2, F1, F2 다섯 로봇이고, 골대 앞에 골 에어리어와 페널티 에어리어, 양 끝에 공 아웃 영역이 표시되어 있다]({{ '/assets/images/2023-08-02-webots-soccer-robot-lecture-simulator/field-information.png' | relative_url }})

- **좌표계**: 경기장 한가운데가 원점입니다. **x축은 상대 골대 방향**, y축은 위쪽입니다. 우리 팀(빨강)은 항상 왼쪽에서 오른쪽으로 공격합니다.
- **크기**: 경기장은 약 10.14m × 6.05m이고, 골대 폭은 1.3m입니다. 기본 치수에 1.3배 스케일을 곱해 쓰기 때문에 상수 파일에 `7.8*SCALE`처럼 적혀 있습니다.
- **로봇**: 정규 경기는 팀당 다섯 대(GK 골키퍼, D1·D2 수비수, F1·F2 공격수)입니다. 바퀴로 움직이지만 팔과 다리 모터가 있어 킥, 점프, 슬라이딩 동작을 합니다.

미션에서는 상황에 필요한 로봇만 남깁니다. 레벨 8은 팀당 세 대(GK, F1, F2)를 쓰고, 상대 팀은 골키퍼만 움직입니다.

## 2. 프로젝트 폴더 구성

Webots 프로젝트 구조(`worlds`, `controllers`, `protos`, `plugins`)에 축구 시뮬레이터용 폴더가 몇 개 더 붙어 있습니다.

```
intermediate-level-8/
├── config.json            # 경기 시간, 팀별 실행 파일 지정
├── worlds/
│   └── intermediate-level-8.wbt
├── controllers/
│   ├── supervisor/        # 심판: 경기 진행, 규칙 판정, 결과 저장
│   └── soccer_robot/      # 각 로봇: 받은 속도 명령을 모터에 적용
├── protos/                # 경기장, 공, 로봇, 색상 PROTO
├── plugins/physics/
│   └── collision_detector/  # 공·로봇 충돌 감지 물리 플러그인 (C++)
├── examples/              # 참가자(팀) 프로그램
│   ├── common/participant.py
│   ├── player_template_py/   # 학생용 템플릿 (우리 팀)
│   ├── player_opponent_py/   # 상대 팀
│   ├── player_simple_py/
│   └── player_random-walk_py/
└── results/results.json   # 미션 결과 기록
```

`config.json`이 어떤 프로그램끼리 경기할지 정합니다.

```json
{
  "rule": { "game_time": 5 },
  "team_a": { "name": "teamA", "executable": "examples/player_template_py/player_template.py" },
  "team_b": { "name": "teamB", "executable": "examples/player_opponent_py/player_opponent.py" },
  "tool": { "multi_view": true }
}
```

## 3. 심판과 참가자 구조

Webots 튜토리얼에서는 로봇마다 컨트롤러를 붙이고 그 안에서 센서를 읽었습니다. 축구 시뮬레이터는 구조가 조금 다릅니다.

1. **심판(supervisor)**: Webots의 Supervisor 컨트롤러로, 월드 전체를 읽고 바꿀 수 있습니다. 시작하면 `config.json`에 적힌 두 팀 프로그램을 실행하고 TCP 서버를 엽니다.
2. **참가자(player)**: 각 팀 프로그램은 Webots 밖에서 도는 일반 Python 프로세스입니다. 심판에 접속해 50ms마다 경기 상황(frame)을 받고, 세 로봇의 명령을 돌려보냅니다.
3. **로봇(soccer_robot)**: 심판이 넘겨준 명령대로 바퀴와 팔·다리 모터를 움직입니다.

학생은 Webots API를 몰라도 되고, **"상황을 보고 명령을 정하는" 부분만** 작성하면 됩니다. 매 프레임 받는 정보는 다음과 같습니다.

| 값 | 내용 |
|---|---|
| `coordinates[MY_TEAM][i]` | 우리 로봇 i의 `[x, y, z, θ, active, touch, ball_possession]` |
| `coordinates[OP_TEAM][i]` | 상대 로봇 i의 같은 정보 |
| `coordinates[BALL]` | 공의 `[x, y, z]` |

보내는 명령은 로봇마다 6개 숫자입니다.

```
[왼쪽 바퀴, 오른쪽 바퀴, 킥 속도, 킥 각도, 점프 속도, 드리블 모드]
```

세 로봇 분을 이어 붙여 `set_speeds()`로 보냅니다. 숫자를 직접 다루기 어려우므로 `action.py`의 `ActionControl`이 자주 쓰는 동작을 함수로 묶어 둡니다.

| 함수 | 동작 |
|---|---|
| `go_to(x, y)` | 목표 지점으로 이동 |
| `turn_to(x, y)` | 목표 방향으로 회전 |
| `shoot_to(x, y)` | 목표 지점으로 슛 |
| `pass_to_robot(id)` | 같은 팀 로봇에게 땅볼 패스 |
| `cross_to_robot(id)` | 같은 팀 로봇 머리 높이로 띄워 보내는 크로스 |
| `header(ball_predicted, predicted_time)` | 날아오는 공을 예측해 헤딩 |
| `defend_ball()` | 골키퍼 수비 |
| `STOP()`, `KICK()`, `GO_FORWARD()` 등 | 기본 동작 |

## 4. 중급 레벨 8 미션: 크로스와 헤딩 골

### 시작 상황

- 공은 상대 진영 오른쪽 아래 코너 근처에 있습니다.
- F1은 공 바로 옆, F2는 상대 골대 앞에 있습니다.
- 상대는 골키퍼만 움직이고, 나머지 두 로봇은 멈춰 있습니다.

### 성공 조건

심판은 매 스텝 공의 위치를 확인합니다. 공이 **상대 골라인을 넘고(x > 경기장 길이/2), 골대 폭 안이며(|y| < 0.65m), 높이 0.5m 아래**로 들어가면 성공입니다. 5초 안에 넣지 못하면 실패입니다.

빨리 넣을수록 별을 많이 받습니다.

| 골까지 걸린 시간 | 별 |
|---|---|
| 3초 미만 | ★★★ |
| 4초 미만 | ★★ |
| 5초 미만 | ★ |

결과는 `results/results.json`에 남아서, 수업에서 학생별 결과를 모으기 쉽습니다. 아래는 2.85초 만에 성공했을 때의 예시입니다.

```json
{"results": {"difficulty": "intermediate", "level": 8, "type": "rule",
             "finished": true, "success": true, "time": 2850, "stars": 3}}
```

### 이미 들어 있는 코드: F1의 크로스

`players.py`에는 로봇별 클래스(`Goalkeeper`, `Forward_1`, `Forward_2`)가 있고, 매 프레임 `move()`가 호출됩니다. F1은 미리 채워 두었습니다.

```python
if not self.passed:
    if cur_posture[robot_id][BALL_POSSESSION]:
        speeds = self.action.cross_to_robot(self.f2_index)
        if speeds == None:
            speeds = self.action.go_to(cur_posture[self.f2_index][X], cur_posture[self.f2_index][Y])
        if speeds[2] > 0.5:
            self.passed = True
else:
    speeds = self.action.STOP()
```

공을 가지고 있지 않으면 공으로 가고(`go_to`), 공을 잡으면 F2 쪽으로 크로스를 올립니다. 명령의 세 번째 값(킥 속도)이 0보다 크면 공을 찼다는 뜻이므로 `passed`를 켜서 다시 차지 않게 합니다. `player_template.py`가 이 값을 `F2.recv_pass`로 넘겨 줍니다.

### 학생이 채울 코드: F2의 헤딩

F2의 `move()`는 비워 두어 처음 실행하면 F2가 가만히 서 있고, 크로스는 그냥 지나갑니다. 학생이 할 일은 **날아오는 공의 위치를 예측해 그 자리로 가서 헤딩하는 것**입니다. 템플릿에는 힌트로 아래 코드를 주석 처리해 두었습니다.

```python
if self.action.is_receiving_a_cross():
    predicted_time = helper.predict_header_time(cur_ball, prev_ball)
    ball_predicted = helper.predict_ball(cur_ball, prev_ball, predicted_time)
    speeds = self.action.header(ball_predicted, predicted_time)
else:
    if helper.distance(target[X], cur_posture[robot_id][X], target[Y], cur_posture[robot_id][Y]) < 0.1:
        speeds = self.action.turn_to(self.field[X]/2, 0)
    else:
        speeds = self.action.go_to(target[X], target[Y])
```

1. 크로스가 나에게 오는 중이면, 이전 프레임과 지금 프레임의 공 위치로 **공이 머리 높이에 올 때까지 걸릴 시간**을 구합니다.
2. 그 시간 뒤의 **공 위치를 예측**합니다.
3. `header()`가 예측 지점으로 이동하고, 상대 골대 쪽을 바라보다가, 공이 닿기 직전에 점프합니다.
4. 크로스가 오기 전에는 정해진 위치(`target`)로 가서 골대 쪽을 보고 기다립니다.

힌트를 그대로 쓰는 데서 그치지 않고, 왜 시간을 먼저 예측해야 하는지, 대기 위치를 어디로 잡아야 더 빨리 골을 넣어 별을 더 받을 수 있는지 직접 바꿔 보는 것이 이 레벨의 학습 목표입니다.

## 5. 블록 코딩으로 이어 가기

Python이 처음인 학생을 위해 같은 로봇 전략을 **블록 코딩**으로도 짤 수 있게 했습니다. 블록을 끼워 맞추면 오른쪽에 Python 코드가 바로 만들어지고, 그 코드가 앞에서 본 `players.py`의 `move()` 자리에 들어가 시뮬레이터에서 실행되는 구조입니다. 블록으로 시작한 학생이 생성된 코드를 보면서 자연스럽게 Python으로 넘어갈 수 있습니다.

![블록 코딩 화면. 위쪽에 GK, D1, D2, F1, F2 로봇별 탭이 있고, 왼쪽에 환경 인덱스·환경 상수·환경 변수·함수·행동과 Logic·Loops·Math·Lists·Variables·Functions 블록 분류가 있다. 가운데에는 골키퍼의 if-else 블록이, 오른쪽에는 블록에서 생성된 Python 코드가 표시된다]({{ '/assets/images/2023-08-02-webots-soccer-robot-lecture-simulator/block-coding.png' | relative_url }})

화면은 세 부분입니다.

- **로봇별 탭(위)**: GK, D1, D2, F1, F2 탭마다 그 로봇의 전략을 따로 짭니다. 코드의 `Goalkeeper`, `Forward_1` 같은 로봇별 클래스와 짝이 맞습니다.
- **블록 분류(왼쪽)**: 축구 전용 블록과 일반 블록으로 나뉩니다.

| 분류 | 들어 있는 블록 |
|---|---|
| 환경 인덱스 | GK, F1, F2, X, Y 같은 로봇 번호와 좌표 인덱스 |
| 환경 상수 | `field`처럼 경기장 크기 같은 고정값 |
| 환경 변수 | `cur_ball`, 각 로봇 위치처럼 매 프레임 바뀌는 값 |
| 함수 | "GK has ball possession", "GK is in goalcenter", "game state is default" 같은 상황 판단 |
| 행동 | "go to", "turn to", "cross to robot", "gk save ball", "stop" 같은 로봇 동작 |
| Logic, Loops, Math, Lists, Variables, Functions | 조건문, 반복문, 계산 등 일반 프로그래밍 블록 |

- **생성된 Python 코드(오른쪽)**: 블록을 바꿀 때마다 코드가 다시 만들어집니다.

캡처는 골키퍼 전략입니다. 블록을 위에서부터 읽으면 다음과 같습니다.

1. **일반 경기 상황**에서
   - 막을 수 있는 슛이 오면 막습니다(`gk save ball`).
   - 공을 잡았으면 F2에게 크로스를 올립니다.
   - 둘 다 아니면 골대 가운데에 있을 때는 경기장 중앙을 바라보고, 아니면 골대 가운데(`x = -field[X] / 2`, `y = 0`)로 돌아갑니다.
2. **골킥 상황**에서는 공 가까이 있으면 F1에게 크로스를 올리고, 아니면 공으로 갑니다.
3. 그 밖의 상황에서는 멈춥니다.

생성된 코드도 같은 흐름입니다.

```python
if helper.is_state_default(game_state):
    if self.action.is_gk_save_possible():
        action = self.action.defend_ball()
    else:
        if helper.has_ball_possession(cur_posture[(self.gk_index)]):
            action = self.action.cross_to_robot((self.f2_index))
        else:
            if helper.is_gk_in_goalcenter(cur_posture[self.gk_index]):
                action = self.action.turn_to(0,0)
            else:
                action = self.action.go_to(((-1 * self.field[X]) / 2), 0)
elif helper.is_state_goalkick(game_state):
    if helper.is_close_to_ball(cur_posture[(self.gk_index)], cur_ball):
        action = self.action.cross_to_robot((self.f1_index))
    else:
        action = self.action.go_to((cur_ball[X]),(cur_ball[Y]))
else:
    action = self.action.stop()
```

블록 이름과 함수 이름이 일대일로 대응하기 때문에, 블록에서 "cross to robot: F2"를 끼우면 코드에는 `self.action.cross_to_robot(self.f2_index)`가 들어갑니다. 레벨 8의 F1 크로스 코드도 블록으로 그대로 옮길 수 있고, 학생이 채워야 하는 F2 헤딩도 "is receiving a cross" 같은 판단 블록과 "header" 행동 블록 조합으로 풀 수 있습니다.

## 6. 강의용으로 바꾼 점

원래 프레임워크는 5대 5 경기 전체를 돌리는 용도라, 수업에 맞게 몇 가지를 손봤습니다.

- **미션 단위로 자르기**: 레벨마다 시작 대형(`ROBOT_FORMATION`), 공 위치(`BALL_POSTURE`), 움직이는 로봇을 정해 두고, 제한 시간을 5초처럼 짧게 줄였습니다.
- **판정을 성공/실패로 바꾸기**: 득점·반칙 규칙 대신 "골이 들어갔는가"만 보고, 걸린 시간으로 별을 매겨 `results.json`에 저장합니다.
- **학생 코드 범위 좁히기**: 통신, 공 예측, 기본 동작은 `participant.py`, `helper.py`, `action.py`에 넣어 두고, 학생은 `players.py`의 `move()`만 고치게 했습니다.
- **예제 팀 제공**: 랜덤으로 움직이는 팀(`player_random-walk_py`), 간단한 규칙 팀(`player_simple_py`)을 같이 넣어, 미션이 끝나면 `config.json`의 상대만 바꿔 연습 경기를 해 볼 수 있게 했습니다.

시뮬레이터 안에서 코드를 고치고 바로 다시 돌려 볼 수 있어서, 로봇 하드웨어 없이도 좌표, 예측, 역할 분담 같은 개념을 직접 실험해 볼 수 있습니다.
