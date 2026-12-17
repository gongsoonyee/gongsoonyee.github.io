---
cover: "[RE510] 지능 로봇 설계 공학 실험"
layout: post
title: "[RE510 지능 로봇 설계 공학 실험] 3차_Gazebo 시뮬레이터"
date: 2024-04-01 12:00:00 +0900
description: "RE510 지능 로봇 설계 공학 실험 3차. URDF/xacro와 Gazebo Model Editor로 로봇을 만들고 ROS control, LiDAR·카메라 센서, skid steer 플러그인을 붙이는 방법과 URDF·SDF 차이를 정리하고, 나만의 모바일 로봇을 만든 과제를 풀었습니다."
categories: [ Study ]
tags: [ 대학원, 로보틱스, ROS ]
image: assets/images/2024-04-01-re510-03-gazebo-mobile-robot/class2-vehicle-lidar.png
---

2024년 4월 1일 · @gongsoonyee

![3차_Gazebo 시뮬레이터]({{ '/assets/images/2024-04-01-re510-03-gazebo-mobile-robot/class2-vehicle-lidar.png' | relative_url }})

RE510 지능 로봇 설계 공학 실험 3차는 **Gazebo 시뮬레이터**입니다. 1차 실험에서는 이미 만들어진 Panda 모델을 썼다면, 이번에는 로봇 모델을 직접 만듭니다. 수업은 두 번에 나눠 (1) URDF/xacro 파일을 손으로 작성하는 방법과 (2) Gazebo GUI의 Model Editor로 만드는 방법을 실습했고, 과제로 나만의 모바일 로봇을 만들었습니다.

## 1. URDF로 간단한 기계 만들기

예제는 T자 받침 위에서 회전하는 간단한 LiDAR입니다.

### 패키지 구조

```bash
cd ~/catkin_ws/src
catkin_create_pkg tutorial controller_manager joint_state_controller robot_state_publisher
cd tutorial && mkdir config launch
```

- `model/model.xacro`: 로봇 모델
- `launch/spawn.launch`: Gazebo에 모델 스폰
- `launch/function.launch`: 컨트롤러와 state publisher 실행
- `config/param.yaml`: 컨트롤러 파라미터

### 링크와 관절

`<link>` 안에는 세 가지를 적습니다.

- `<collision>`: 충돌 계산에 쓰는 형상
- `<visual>`: 화면에 보이는 형상
- `<inertial>`: 질량과 관성모멘트

링크끼리는 `<joint>`로 잇고 `<parent>`, `<child>`를 지정합니다. 관절 타입은 `fixed`(고정), `continuous`(무제한 회전), `revolute`(범위가 있는 회전), `prismatic`(범위가 있는 직선 이동)이 있고, `<dynamics damping="0.7"/>`처럼 감쇠도 줄 수 있습니다.

`spawn.launch`는 xacro를 처리한 결과를 `robot_description` 파라미터에 넣고, `gazebo_ros`의 `spawn_model` 노드로 Gazebo에 띄웁니다.

### ROS control

시뮬레이션 속 관절을 움직이려면 가상 모터가 필요합니다.

- `<transmission>`: `SimpleTransmission` + `EffortJointInterface`(Gazebo에는 이 조합만 구현되어 있습니다)
- 플러그인 `libgazebo_ros_control.so`와 정확한 `<robotNamespace>`
- `param.yaml`: `joint_state_controller`(50 Hz)와 `effort_controllers/JointPositionController`(PID p=100, i=0.01, d=10)

컨트롤러는 힘/토크(`JointEffortController`), 위치(`JointPositionController`), 속도(`JointVelocityController`) 세 종류가 있습니다. `function.launch`에서 yaml을 읽어 `controller_manager/spawner`로 컨트롤러를 띄우고, `robot_state_publisher`로 관절 상태를 TF로 바꿉니다.

명령은 토픽으로 직접 보내거나 rqt Message Publisher로 보낼 수 있고, rqt Plot으로 기준 입력 대비 제어 성능을 볼 수 있습니다.

```bash
rostopic pub -1 /simple_model/joint1_position_controller/command std_msgs/Float64 "data: 1.5"
```

### 센서 추가

작은 원기둥 `ray` 링크를 fixed 관절로 붙이고, `<gazebo reference="ray">` 안에 `<sensor type="ray">`를 정의합니다(업데이트 30 Hz, 수평 32샘플, 0.05–70 m). 그 뒤에 `libgazebo_ros_laser.so` 플러그인으로 `/simple_lidar/scan` 토픽을 내보내면 RViz에서 점군을 확인할 수 있습니다.

## 2. Gazebo GUI로 차량 만들기

두 번째 시간에는 Model Editor로 카메라와 LiDAR를 단 단순한 차량을 만들었습니다.

- 차체: Box(2 × 1.3 × 0.3 m). Visual과 Collision 탭을 모두 수정해야 합니다.
- 바퀴: Cylinder(r=0.3 m)를 roll 90°로 눕히고 복사해 4개, 차체와 revolute 관절로 연결
- 메시: SDF에서 차체 visual을 `pioneer2dx`의 `chassis.dae`로 교체
- 주행: skid steering 플러그인 `libgazebo_ros_skid_steer_drive.so`(바퀴 간격 1.5, 지름 0.6, 토크 20)
- 센서: LiDAR 링크와 depth 카메라를 붙이고 `model.sdf`에 센서 태그와 플러그인 추가

맨 위 이미지가 이렇게 완성한 차량입니다. 차체는 pioneer2dx 메시로 바꿨고, 위에 단 LiDAR의 레이저(파란 선)가 앞에 놓은 구에 닿는 것이 보입니다. ray 센서 태그에서 `visualize`를 켜 두면 Gazebo 화면에서 이렇게 빔을 직접 확인할 수 있습니다.

## 3. URDF와 SDF

- **URDF/xacro**: ROS의 표준 로봇 기술 형식입니다. Gazebo는 이를 SDF로 변환해서 읽습니다. 마찰 같은 물리 속성이 부족하고 조명처럼 로봇이 아닌 요소는 기술할 수 없습니다.
- **SDF**: Gazebo가 시뮬레이션용으로 만든 형식입니다. world 안의 로봇 위치까지 지정할 수 있어 URDF의 단점을 보완합니다.

다만 ROS control에 필요한 `<transmission>` 태그는 SDF에 없어서, SDF로 만든 모델을 나중에 xacro로 바꿔 액추에이터 모델과 합치기도 합니다.

## 4. 과제: 나만의 모바일 로봇

형식은 자유(자전거, 세발자전거, 자동차, 4족 로봇 등)이고, 모델 파일과 launch 파일, Gazebo 창이 나오는 짧은 영상을 제출합니다. 보고서에는 모델 파일이 왜 유효한지 설명해야 했습니다.

### 로봇 설계

저는 **회전하는 머리**, 바퀴 달린 하부를 가진 몸통, **두 팔**로 이뤄진 휴머노이드 모양의 로봇을 만들었습니다. 두 눈은 각각 LiDAR와 depth 카메라입니다.

![Gazebo에 띄운 로봇 외관과 눈에서 나가는 LiDAR 빔]({{ '/assets/images/2024-04-01-re510-03-gazebo-mobile-robot/my-robot-exterior-lidar.png' | relative_url }})

- 머리는 처음에 직육면체였다가, Tinkercad로 만든 반구 메시(STL → DAE 변환)로 바꿨습니다.
- 링크 17개(머리, 몸통, 하부, 눈 2, 바퀴 4, 팔 8), 관절 16개(revolute 9, fixed 7)
- 팔 관절은 ±45°로 제한하고, 머리 관절(`body_to_head`)은 사실상 무제한으로 돌게 했습니다.
- 무게중심을 낮추려고 하부 링크만 20 kg, 나머지는 대부분 1 kg 이하로 두었습니다.
- `teleop_twist_keyboard_cpp`로 키보드 조종하며 영상을 녹화했습니다.

![링크 연결 구조(파란 선 revolute, 빨간 선 fixed)]({{ '/assets/images/2024-04-01-re510-03-gazebo-mobile-robot/my-robot-link-structure.png' | relative_url }})

![로봇의 관절 위치(파란색 revolute, 빨간색 fixed)]({{ '/assets/images/2024-04-01-re510-03-gazebo-mobile-robot/my-robot-joints.png' | relative_url }})

### launch 파일

```bash
roslaunch mobile_robot spawn.launch
```

`spawn.launch`는 `empty_world.launch`를 포함하고, `spawn_model`로 `-sdf -file ... -model my_vehicle_hw -z 1.0`을 스폰한 뒤 yaml을 읽어 컨트롤러를 띄웁니다.

### 플러그인

- `libgazebo_ros_laser.so`: `/my_vehicle/laser/scan`
- `libgazebo_ros_openni_kinect.so`: 컬러·depth 이미지, camera_info, point cloud
- `libgazebo_ros_skid_steer_drive.so`: 4바퀴 skid steer, `cmd_vel` 구독·`odom` 발행

RViz에서 LiDAR 점군과 카메라 영상이 들어오는 것을 확인했습니다.

![RViz에서 본 LiDAR 점(오른쪽)과 카메라 영상(왼쪽 아래)]({{ '/assets/images/2024-04-01-re510-03-gazebo-mobile-robot/my-robot-rviz-lidar-camera.png' | relative_url }})
