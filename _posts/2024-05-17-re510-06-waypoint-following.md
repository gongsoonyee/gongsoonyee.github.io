---
cover: "[RE510] 지능 로봇 설계 공학 실험"
layout: post
title: "[RE510 지능 로봇 설계 공학 실험] 6차 경로 추종 제어기"
date: 2024-05-17 12:00:00 +0900
description: "RE510 지능 로봇 설계 공학 실험 6차. Kinematic bicycle model, 종방향 PID와 횡방향 Pure Pursuit·Stanley 제어, cross-track error와 look-ahead distance를 정리하고, ROS 차량 시뮬레이터에서 waypoint 추종 제어기를 구현한 과제를 풀었습니다."
categories: [Study]
tags: [대학원, 로보틱스, ROS, Python]
image: assets/images/2024-05-17-re510-06-waypoint-following/kinematic-bicycle-model.png
math: true
---

2024년 5월 17일

![6차_경로 추종 제어기]({{ '/assets/images/2024-05-17-re510-06-waypoint-following/kinematic-bicycle-model.png' | relative_url }})

RE510 지능 로봇 설계 공학 실험 6차는 **자율주행 차량의 경로 추종 제어기**입니다. 차량 운동학 모델과 속도·조향 제어기를 배우고, ROS 기반 단순 차량 시뮬레이터에서 waypoint를 따라 트랙을 도는 제어기를 구현했습니다.

## 1. 차량 모델

자율주행 제어는 두 방향으로 나뉩니다.

- **종방향(longitudinal)**: 가감속으로 속도를 제어
- **횡방향(lateral)**: 조향각을 제어

차량 모델은 point mass, 2D rigid body, 2D multi-body 순으로 정교해지는데, 수업에서는 **후륜축 기준 kinematic bicycle model**을 씁니다. 앞뒤 바퀴를 하나씩으로 합치고, 옆으로 미끄러지지 않으며 고정 조향각이면 원을 그린다고 가정합니다. 휠베이스가 $$L$$, 회전반경이 $$R$$이면 $$\tan\delta = L/R$$입니다.

맨 위 그림(출처: RE510 강의자료)에서 후륜 위치 $$(x, y)$$가 차량의 기준점이고, 앞바퀴가 $$\delta$$만큼 꺾여 있으면 두 바퀴의 수직선이 만나는 점이 **순간회전중심(ICR)** 이 됩니다. 후륜에서 ICR까지의 거리가 회전반경 $$R$$이므로, 직각삼각형에서 $$\tan\delta = L/R$$, 원운동에서 $$v = R\dot\psi$$가 나옵니다. 두 식에서 $$R$$을 소거하면 yaw rate $$\dot\psi = \frac{v}{L}\tan\delta$$를 얻고, 여기에 속도의 x, y 성분과 $$\dot v = a$$를 합치면 상태 방정식이 됩니다.

$$\dot x = v\cos\psi,\quad \dot y = v\sin\psi,\quad \dot\psi = \frac{v}{L}\tan\delta,\quad \dot v = a$$

상태는 $$\{x, y, \psi, v\}$$, 입력은 조향각 $$\delta$$와 가속도 $$a$$입니다. 시뮬레이터는 이를 $$x_{t+1} = x_t + \dot x\,dt$$로 이산화해서 계산합니다.

## 2. 종방향 제어: PID

목표 속도 $$v_d$$와 현재 속도 $$v$$의 오차 $$e$$를 줄이는 피드백입니다.

$$u(t) = K_P\,e(t) + K_I\int_0^t e(\tau)\,d\tau + K_D\,\frac{de(t)}{dt}$$

- **P**: 현재 오차에 비례
- **I**: 쌓인 오차를 보정(정상상태 오차 제거)
- **D**: 오차 변화율로 앞으로의 경향을 예측해 진동을 줄임

계산한 $$u$$를 throttle이나 brake로 매핑합니다.

## 3. 횡방향 제어

### 오차 정의

이전·다음 waypoint를 잇는 직선 $$ax + by + c = 0$$과 차량 기준점 $$(x_r, y_r, \psi_r)$$에 대해 두 가지 오차를 정의합니다.

$$e_y = \frac{a x_r + b y_r + c}{\sqrt{a^2 + b^2}}, \qquad e_\psi = \tan^{-1}\!\left(\frac{-a}{b}\right) - \psi_r$$

- **cross-track error** $$e_y$$: 경로에서 옆으로 얼마나 벗어났는가
- **heading error** $$e_\psi$$: 경로 방향과 차량 방향이 얼마나 다른가

waypoint를 차량 기준 **지역 좌표**로 바꾸면 더 간단해집니다. 가장 가까운 waypoint의 y값이 곧 $$e_y$$가 됩니다.

### Look-ahead distance

경로에서 얼마나 앞을 보고 조향할지 정하는 가장 중요한 튜닝 값입니다. 보통 저속에서는 가깝게, 고속에서는 멀리 봅니다.

- 짧으면: 빨리 경로로 돌아오지만 진동이 큽니다.
- 길면: 진동은 작지만 느리게 돌아오고 코너를 안쪽으로 자릅니다.

### Pure Pursuit와 Stanley

- **Pure Pursuit**: 후륜축과 look-ahead 지점을 잇는 원호를 따라가도록, 그 원호의 곡률로 조향각을 기하학적으로 구합니다.
- **Stanley**: DARPA Grand Challenge 우승 차량 Stanley에서 쓴 방법입니다. heading error 항과 cross-track error 항을 더한 비선형 피드백입니다.

$$\delta = e_\psi + \tan^{-1}\!\left(\frac{k\,e_y}{v}\right)$$

## 4. 과제 구성

제공 패키지는 두 개입니다.

- `simple_vehicle_sim`: kinematic bicycle model 시뮬레이터(최대 조향 17.75°, 최대 속도 30 km/h)
- `waypoint_follower`: 제어기(`controller.py`)와 waypoint 시각화(`wpt_loader.py`)

```bash
roslaunch simple_vehicle_sim run_sim.launch     # 시뮬레이터 + Rviz
rosrun waypoint_follower wpt_loader.py          # waypoint 시각화
rosrun waypoint_follower controller.py          # 제어기
```

`controller.py`의 TODO 다섯 개를 채웁니다.

| 함수                 | 내용                                               |
| -------------------- | -------------------------------------------------- |
| `global2local`       | 전역 좌표 waypoint를 차량 기준 지역 좌표로 변환    |
| `find_nearest_point` | 현재 위치에서 가장 가까운 waypoint와 인덱스        |
| `calc_error`         | look-ahead 지점 기준 cross-track error, yaw error  |
| `steer_control`      | PID / Pure Pursuit / Stanley 중 하나로 조향각 계산 |
| `speed_control`      | PID로 throttle 계산                                |

2바퀴 이상 주행 영상을 내고, 2바퀴 평균 cross-track error와 속도 오차로 다른 학생들과 상대평가를 받습니다. 평가용 cross-track error는 **가장 가까운 waypoint 기준**입니다.

## 5. 구현

### 보조 함수

`global2local`은 차량 위치를 원점으로 옮기고 차량 heading만큼 반대로 회전합니다.

$$x_l = \cos\psi\,\Delta x + \sin\psi\,\Delta y, \qquad y_l = -\sin\psi\,\Delta x + \cos\psi\,\Delta y$$

![좌표축 회전 변환을 손으로 유도한 그림]({{ '/assets/images/2024-05-17-re510-06-waypoint-following/global-to-local-rotation.png' | relative_url }})

`find_nearest_point`는 모든 waypoint까지 거리를 구해 `np.argmin`으로 고릅니다. `calc_error`는 가장 가까운 점에서 look-ahead 인덱스만큼 앞의 점을 잡고, 트랙이 이어지도록 인덱스를 순환시킵니다.

```python
lookahead_wpt_ind = (near_ind + wpt_look_ahead) % len(x_list)
error_x = local_x_list[lookahead_wpt_ind]
error_y = local_y_list[lookahead_wpt_ind]
error_yaw = normalize_angle(math.atan2(error_y, error_x))
```

yaw error는 차량에서 look-ahead 지점을 바라보는 각도로 정의했습니다.

### 속도 제어

목표 속도 10 km/h, $$K_p=0.025$$, $$K_i=0.001$$, $$K_d=0.01$$, $$dt=0.01$$로 두고, 적분값과 이전 오차는 클래스 멤버로 유지했습니다. throttle은 $$[-0.3, 0.3]$$로 제한했습니다.

### 조향 제어

PID와 Stanley를 둘 다 구현하고 최종적으로 **Stanley**를 썼습니다. 속도가 0일 때 0으로 나누지 않도록 처리했습니다.

```python
k_e = 0.01
vel = self.ego_vx
if vel != 0:
    steer = 0.4 * error_yaw + math.atan(k_e * error_y / vel)
    steer = normalize_angle(steer)
else:
    steer = 0
steer = np.clip(steer, -self.MAX_STEER, self.MAX_STEER)
```

## 6. 결과와 논의

2바퀴 평균 **cross-track error 0.079**, **속도 오차 1.065**가 나왔습니다.

오차를 줄이는 데 도움이 된 것과 생각해 본 전략은 다음과 같습니다.

- 전역 → 지역 좌표 변환으로 오차 계산을 단순하게
- 각도를 $$-\pi \sim \pi$$로 정규화해 각도가 한 바퀴 넘어갈 때 조향이 튀지 않게
- PID 튜닝은 $$K_i = K_d = 0$$에서 시작해 $$K_p$$를 진동 직전까지 올린 뒤 $$K_i$$, $$K_d$$를 조정
- 직선에서는 look-ahead를 짧게, 코너에서는 길게
