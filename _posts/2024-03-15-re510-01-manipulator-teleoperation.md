---
cover: "[RE510] 지능 로봇 설계 공학 실험"
layout: post
title: "[RE510 지능 로봇 설계 공학 실험] 1차 Manipulator Teleoperation"
date: 2024-03-15 12:00:00 +0900
description: "RE510 지능 로봇 설계 공학 실험 1차. Rate control과 Position-to-Position 원격조작, scaling·indexing, EIH/ETH 카메라 좌표 매핑을 정리하고, ROS·Gazebo에서 7-DoF Franka Panda 원격조작 시스템을 구현한 과제를 풀었습니다."
categories: [Study]
tags: [대학원, 로보틱스, ROS, C++]
image: assets/images/2024-03-15-re510-01-manipulator-teleoperation/rviz-teleoperation.png
math: true
---

2024년 3월 15일

![1차_Manipulator Teleoperation]({{ '/assets/images/2024-03-15-re510-01-manipulator-teleoperation/rviz-teleoperation.png' | relative_url }})

2024년 봄학기 대학원 수업 **RE510 지능 로봇 설계 공학 실험** 정리를 시작합니다. 매 실험마다 강의 내용을 정리하고, 이어서 직접 푼 과제를 함께 적습니다.

1차 실험 주제는 **매니퓰레이터 원격조작(teleoperation)** 입니다. 사람이 손에 쥔 master 장치를 움직이면, 멀리 있는 slave 로봇이 그 움직임을 따라 하도록 만드는 시스템입니다. 실습에서는 ROS와 Gazebo 위의 7-DoF **Franka Panda** 로봇 팔을 원격으로 조종을 가능하게 하는 코드를 작성합니다.

## 1. 원격조작의 종류

- **Direct Teleoperation**: 운영자가 slave 로봇에 직접 동작 명령을 줍니다.
- **Bilateral Teleoperation**: slave가 환경과 부딪힐 때 생기는 힘을 운영자도 느낄 수 있습니다. 힘을 되돌려 주는 haptic master 장치가 필요합니다.
- **Shared Teleoperation**: 다른 운영자나 자율 에이전트와 함께 slave를 제어합니다.

## 2. 두 가지 제어 방식

### Rate Control (Position-to-Velocity)

master의 **위치 변위**가 slave 말단장치(end-effector)의 **속도**가 됩니다. 조이스틱을 기울인 만큼 빠르게 움직이는 것과 같아서 모바일 로봇에 주로 씁니다. 손을 떼면 멈춰야 하므로 master 장치에 원점 복귀 기능이 필요합니다.

$$X_s^{des}(t) = X_s^{des}(t-1) + k\,X_m(t), \qquad \dot X_s^{des}(t) = k\,X_m(t)$$

### Position-to-Position Control

master가 **움직인 만큼(증분)** slave의 목표 위치를 옮깁니다.

$$\Delta X_m(t) = X_m(t) - X_m(t-1), \qquad X_s^{des}(t) = X_s^{des}(t-1) + k\,\Delta X_m(t)$$

어느 방식이든 목표는 Cartesian 공간의 자세 $$X$$로 나오므로, 실제 로봇에 보내려면 관절 공간 $$q$$로 바꿔야 합니다. 현재 관절값 $$q^{cur}$$에서 순기구학(FK)으로 $$X_s^{cur}$$를 구하고, 목표 $$X_s^{des}$$는 역기구학(IK)으로 $$q^{des}$$로 바꿉니다.

## 3. 좁은 master로 넓은 작업공간 다루기

보통 master의 작업공간이 slave보다 훨씬 좁습니다. 이를 메우는 방법이 두 가지 있습니다.

- **Scaling**: 명령에 일정한 이득을 곱해 키웁니다. 이득이 너무 크면 불안정해지고 정밀한 작업이 어려워집니다.
- **Indexing**: 명령을 잠시 끈 상태(clutch off)로 master를 원위치로 되돌린 뒤, 다시 켜고 움직이기를 반복합니다. 마우스를 들어서 옮기는 것과 같은 원리입니다.

## 4. 카메라 구성과 좌표 매핑

운영자는 로봇을 직접 보지 않고 **카메라 영상**을 보며 조종합니다. 그래서 master를 오른쪽으로 밀었을 때 화면 속 로봇도 오른쪽으로 움직여야 합니다. 카메라 위치에 따라 이 매핑이 달라집니다.

- **EIH (Eye-In-Hand)**: 카메라가 로봇 팔 끝에 달려 있습니다.
- **ETH (Eye-To-Hand)**: 카메라가 로봇 바깥에서 전체를 내려다봅니다.

## 5. 실습 환경과 제공 코드

Ubuntu 20.04, ROS Noetic 기준이며 Gazebo 관련 패키지를 설치하고 catkin 워크스페이스에서 빌드합니다.

```bash
sudo apt-get install ros-noetic-gazebo-ros-control ros-noetic-gazebo-plugins \
  ros-noetic-ros-controllers ros-noetic-ros-control
catkin_make && source devel/setup.bash
```

제공 코드는 다음과 같은 파이프라인입니다.

```
virtual_master_device → master_controller → slave_controller
  → franka_kinematics_solver (IK) → franka_joint_command → Gazebo
```

| 패키지                                     | 역할                                                                                                        |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `virtual_master_device`                    | Rviz interactive marker로 만든 6-DoF 가상 master. 자세와 clutch 버튼 상태를 `master_device/state`로 publish |
| `teleoperation`                            | master 노드(장치 상태 → `master_command`)와 slave 노드(명령 → 카메라 기준 좌표 변환 → `ee_target_pose`)     |
| `franka_controller`                        | KDL로 IK를 풀어 원하는 관절값을 각 관절 position controller에 분배                                          |
| `franka_gazebo`, `kinect`, `gazebo_launch` | Panda 모델, 카메라, 테이블과 캔이 있는 world                                                                |

학생이 채우는 부분은 세 곳입니다. master 노드의 `MasterDevStateCallback`, slave 노드의 `MasterCommandCallback`, kinematics solver의 IK 부분입니다.

```bash
roslaunch gazebo_launch franka_gazebo_EIH.launch
roslaunch teleoperation teleoperation_EIH.launch
roslaunch virtual_master_device virtual_master_device.launch
roslaunch franka_controller franka_controller.launch
```

실제 원격조작처럼 Gazebo 화면이 아니라 **Rviz의 카메라 영상**을 보며 작업하라는 조건이 있었습니다. P-to-P와 P-to-V는 launch 파일의 `teleoperation_mode`(1/2)로 바꿉니다.

![Gazebo에서 테이블 앞에 선 Franka Panda 로봇 팔과 테이블 위 콜라 캔 두 개, 옆에 놓인 Kinect 카메라]({{ '/assets/images/2024-03-15-re510-01-manipulator-teleoperation/gazebo-world.png' | relative_url }})

Gazebo world에는 테이블과 콜라 캔 두 개, Panda, 그리고 로봇 바깥에서 테이블을 바라보는 Kinect 카메라가 있습니다. 이 캔을 테이블 밖으로 밀어 떨어뜨리는 것이 과제입니다.

실제로 조작하는 화면은 맨 위 이미지의 Rviz입니다. 오른쪽 아래의 화살표와 고리가 달린 마커가 **가상 master 장치**로, 화살표를 끌면 이동, 고리를 돌리면 회전 명령이 됩니다. 가운데 빨간 박스를 클릭하면 clutch를 켜고 끌 수 있습니다. 왼쪽 아래 창은 Kinect RGB 영상이고, 테이블 위로 보이는 점들은 Kinect depth 데이터입니다. 운영자는 이 카메라 영상과 점군만 보고 로봇을 움직입니다.

배점은 시스템 구현 40%, 캔 떨어뜨리기 과제(P-to-P/P-to-V × EIH/ETH 영상 4개) 20%, 보고서 40%였습니다.

## 6. 과제 풀이

### 좌표 매핑

Rviz의 RGB 축(= XYZ)을 비교해 보니 slave의 X·Y·Z가 master의 Z·X·Y에 대응했습니다. 그래서 master 노드에서 축 순서를 바꿔 명령을 만들고, slave 노드에서는 TF `world → base_camera_link`의 회전 `R_BaseToCam_`을 곱해 **카메라 기준 방향을 로봇 기준 방향으로** 바꿨습니다. 이 회전은 콜백마다 `lookupTransform`으로 갱신합니다.

### Position-to-Position

master 노드는 직전 메시지와의 **차이**를 구해 축을 바꾸고 저역통과필터를 거칩니다. 필터는 $$x = k\,x_{cur} + (1-k)\,x_{prev}$$(이득 $$k=0.95$$)입니다.

여기서 주의할 점은 필터의 이전 값입니다. 명령 메시지를 콜백 안의 지역 변수로 만들면 매번 0으로 초기화되어 $$x_{prev}$$가 항상 0이 되고, 필터가 평활화 없이 `0.95 × 현재값`으로만 동작합니다. 그래서 직전 명령을 멤버 변수 `prev_command_`로 두고, 필터를 거친 값을 다시 저장했습니다.

```cpp
geometry_msgs::PoseStamped master_command;
master_command.pose.position.x = lowpass_filter(prev_command_.pose.position.x,
                                 m_pz - old_msg.pos.pose.position.z);
master_command.pose.position.y = lowpass_filter(prev_command_.pose.position.y,
                                 m_px - old_msg.pos.pose.position.x);
master_command.pose.position.z = lowpass_filter(prev_command_.pose.position.z,
                                 m_py - old_msg.pos.pose.position.y);
prev_command_ = master_command;   // 다음 콜백의 x_prev
```

자세 변화는 쿼터니언 차이 $$Q_{trans} = Q_{final}\,Q_{initial}^{-1}$$로 구합니다. slave 노드는 이 변위에 카메라 회전과 scaling 이득 $$k=0.8$$을 곱해 목표 위치에 누적합니다.

```cpp
Eigen::Vector3d rotated_vector = R_BaseToCam_ * movement_vector * k;
target_pose_.pose.position.x += rotated_vector.x();
```

회전에도 같은 scaling을 적용해야 합니다. 쿼터니언에 스칼라 $$k$$를 곱한 뒤 정규화하면 크기만 바뀌었다가 다시 단위 길이로 돌아오므로 회전량이 전혀 줄지 않습니다. 그래서 단위 쿼터니언(회전 없음)과 자세 변화 사이를 **slerp**로 $$k$$만큼 보간해, 회전 각도에 $$k$$를 곱한 것과 같은 효과를 냈습니다.

```cpp
tf::Quaternion scaled = tf::Quaternion::getIdentity().slerp(add_orientation, k);
tf::Quaternion target_orientation = origin_orientation * scaled;
target_orientation.normalize();
```

### Position-to-Velocity

master 노드는 증분이 아니라 **현재 위치 자체**를 명령으로 보냅니다. 저역통과필터는 P-to-P와 같이 멤버 변수에 저장한 직전 명령을 이전 값으로 씁니다. slave 노드는 $$X^{des}(t) = X^{des}(t-1) + k\,R\,X_m(t)$$ 형태로 매 콜백마다 누적합니다(위치 이득 $$k=0.01$$). 회전은 너무 빨라서 쿼터니언의 x, y, z 성분에 별도 이득을 곱한 뒤 현재 자세에 곱하고 정규화했습니다.

```cpp
add_orientation.setX(add_orientation.x() * k2);
add_orientation.setY(add_orientation.y() * k2);
add_orientation.setZ(add_orientation.z() * k2);
tf::Quaternion rotation_difference = origin_orientation * add_orientation;
rotation_difference.normalize();
```

### Indexing

clutch 버튼이 켜져 있을 때만 명령을 publish하도록 했습니다.

```cpp
bool clutch = msg->button;
if (clutch) {
    master_command.header = msg->pos.header;
    master_cmd_pub_.publish(master_command);
}
```

직전 메시지(`old_msg`)는 clutch와 상관없이 매번 갱신되므로, clutch를 끈 채 master를 되돌린 움직임은 P-to-P에서 누적되지 않습니다. 이것으로 indexing이 됩니다.

### ETH

축 대응과 위치 매핑은 EIH와 같고, 자세 차이의 축 배치만 카메라 방향에 맞게 바꿨습니다.

### 역기구학

목표 자세를 `KDL::Frame`으로 만들어 제공된 `KDLInverseKinematics`(관절 한계를 고려하는 `ChainIkSolverPos_NR_JL`)를 호출합니다. IK가 실패하면 노드가 이상한 값을 보내거나 멈추지 않도록 **현재 관절값을 그대로 목표로** 보냈습니다.

```cpp
KDL::JntArray q_out(q_current.rows());
int ik_result = KDLInverseKinematics(franka_chain_, target_frame, q_current, q_out);
if (ik_result >= 0) KDLJntArrayToJointStateMsg(q_out, desired_joint_state);
else                KDLJntArrayToJointStateMsg(q_current, desired_joint_state);
```

## 7. 돌아보며

EIH/ETH × P-to-P/P-to-V 네 가지 구성을 구현하고 각각 캔을 떨어뜨리는 영상을 제출했습니다. 핵심은 다음 다섯 가지였습니다.

- 카메라 기준 좌표 변환(`R_BaseToCam_`)과 축 재배치로 화면 속 방향과 명령 방향 맞추기
- 직전 명령을 멤버 변수로 유지하는 저역통과필터로 손떨림 줄이기
- 위치는 이득을 곱하고, 회전은 slerp로 보간하는 scaling
- clutch를 이용한 indexing
- IK가 실패하면 현재 자세 유지

가장 시간이 많이 든 부분은 회전이었습니다. 위치는 벡터라 이득을 곱하면 그만이지만, 쿼터니언은 스칼라를 곱해도 정규화하면 원래대로 돌아옵니다. 회전을 "조금만" 적용하려면 보간(slerp)이나 축-각 표현으로 생각해야 한다는 점을 이번 실험에서 확실히 배웠습니다.
