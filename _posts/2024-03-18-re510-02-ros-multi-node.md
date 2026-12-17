---
cover: "[RE510] 지능 로봇 설계 공학 실험"
layout: post
title: "[RE510 지능 로봇 설계 공학 실험] 2차_Introduction to ROS"
date: 2024-03-18 12:00:00 +0900
description: "RE510 지능 로봇 설계 공학 실험 2차. ROS의 구성과 Node·Topic·Message·Master 개념, catkin 워크스페이스와 publisher/subscriber, roslaunch를 정리하고, 노드 3개와 custom 메시지로 3-6-9 게임을 만든 과제를 풀었습니다."
categories: [ Study ]
tags: [ 대학원, 로보틱스, ROS, C++ ]
image: assets/images/2024-03-18-re510-02-ros-multi-node/launch-ns1-nodes.png
---

2024년 3월 18일 · @gongsoonyee

1차에서 이미 ROS 위의 코드를 다뤘지만, 이번에는 ROS가 구체적으로 무엇이고 노드끼리 어떻게 통신하는지를 확인했습니다.

## 1. ROS란

ROS(Robot Operating System)는 로봇용 오픈소스 **메타 운영체제**입니다. 진짜 OS라기보다 OS 위에서 하드웨어 추상화, 장치 제어, 프로세스 간 메시지 전달, 패키지 관리를 제공하는 프레임워크에 가깝습니다. 네 가지 요소로 나눠 설명합니다.

- **Plumbing**: 프로세스 관리, 프로세스 간 통신, 장치 드라이버
- **Tools**: 시뮬레이터, 시각화, GUI, 데이터 로깅
- **Capabilities**: 제어, 계획, 인지, 매핑, 조작
- **Ecosystem**: 패키지 조직, 배포, 문서, 튜토리얼

## 2. 핵심 개념

- **Node**: 실행 가능한 최소 단위, 즉 하나의 프로그램입니다. 시스템은 여러 노드가 메시지를 주고받으며 동작합니다.
- **Package**: 노드와 설정 파일 등을 묶은 단위입니다. 패키지 묶음은 metapackage라고 합니다.
- **Message**: 노드끼리 주고받는 데이터입니다. `*.msg` 파일로 정의하고, 다른 메시지를 중첩하거나 배열로 쓸 수 있습니다.
- **Topic**: 타입이 정해진 메시지가 흐르는 이름 있는 통로입니다. 노드는 토픽에 publish하거나 subscribe합니다.
- **Service / Action**: 요청-응답(service), 오래 걸리는 작업과 중간 피드백(action) 방식의 통신입니다.
- **ROS Master**: 노드들이 서로를 찾도록 연결해 줍니다. 모든 노드는 시작할 때 master에 등록하며, `roscore`로 실행합니다.

메시지 구조의 예로 `geometry_msgs/PoseStamped`는 `Header`(seq, stamp, frame_id)와 `Pose`(`Point position`, `Quaternion orientation`)로 이뤄져 있습니다. 1차 실험에서 master 명령을 주고받을 때 쓴 바로 그 메시지입니다.

자주 쓰는 명령어는 다음과 같습니다.

```bash
roscore
rosrun package_name node_name
rosnode list
rosnode info node_name
rostopic list
rostopic echo /topic
rostopic info /topic
rostopic type /topic
rostopic pub /topic type data
```

## 3. 기본 실습

### 환경 설정과 turtlesim

`~/.bashrc`에 다음을 넣어 두면 터미널을 열 때마다 ROS 환경이 잡힙니다.

```bash
export ROS_MASTER_URI=http://localhost:11311
export ROS_IP=localhost
source /opt/ros/noetic/setup.bash
```

turtlesim으로 노드와 토픽을 눈으로 확인합니다. `turtlesim_node`와 `turtle_teleop_key`를 띄우고 `rqt_graph`를 보면, 키보드 노드가 `/turtle1/cmd_vel` 토픽으로 거북이 노드에 속도 명령을 보내는 구조가 그대로 보입니다.

### catkin 워크스페이스

```bash
mkdir -p ~/catkin_ws/src && cd ~/catkin_ws && catkin_make
source devel/setup.bash
```

수업에서 알려 준 alias가 이후 실험 내내 유용했습니다.

```bash
alias cm='cd ~/catkin_ws && catkin_make'
alias cs='cd ~/catkin_ws/src'
alias eb='code ~/.bashrc'
alias sb='source ~/.bashrc'
```

### 패키지, 메시지, publisher/subscriber

```bash
catkin_create_pkg ros_tutorials roscpp std_msgs message_generation
```

패키지 안에는 `src/`(C++), `scripts/`(Python), `msg/`, `launch/`, `include/`와 빌드 설정 `CMakeLists.txt`, 패키지 정보 `package.xml`이 들어갑니다.

- **Publisher**: 메시지 헤더 include → 노드 초기화 → publisher 선언 → `ros::Rate`로 주기 설정 → 루프에서 메시지를 채워 publish
- **Subscriber**: 콜백 함수 작성 → subscriber 선언 → `ros::spin()`으로 큐에 쌓인 콜백 처리

새 실행 파일은 `CMakeLists.txt`에 `add_executable`로 등록해야 빌드됩니다.

### roslaunch

`rosrun`은 노드 하나를 실행하고, `roslaunch`는 XML `*.launch` 파일에 적은 여러 노드를 한 번에 실행합니다. 파라미터, 노드 이름, 네임스페이스, 환경변수도 함께 지정할 수 있습니다. `<node pkg="..." type="..." name="..."/>`에서 `pkg`는 패키지, `type`은 실행 파일, `name`은 노드에 붙일 이름입니다.

## 4. 부록: ROS 2는 왜 나왔나

ROS 1은 단일 로봇, 워크스테이션급 컴퓨터, Linux, 안정된 네트워크, 학술 연구라는 전제에서 설계됐습니다. ROS 2는 여러 대의 로봇, 임베디드 시스템, 실시간 제어, 불안정한 네트워크, 멀티 플랫폼, 상용 제품 지원을 목표로 다시 만들어졌습니다.

## 5. 과제: 3-6-9 게임

조건은 다음과 같습니다.

- **Node 1 (Number Generator)**: 1부터 1씩 늘어나는 정수를 1 Hz로 publish
- **Node 2 (Game Logic)**: 받은 수에 3, 6, 9가 들어 있으면 "Clap", 아니면 "Pass"를 수와 함께 **custom 메시지**로 publish
- **Node 3 (Game Output)**: "3 is a Clap", "5 is a Pass" 형식으로 출력
- launch 파일로 실행했을 때 **Node 3의 결과만** 터미널에 나와야 함

### 메시지 정의

```
# msg/Counts.msg
time stamp
int32 data

# msg/IsClap.msg (custom)
int32 data
string isclap
```

`CMakeLists.txt`에서 `add_message_files`로 두 메시지를 등록하고 `generate_messages`를 호출한 뒤, 실행 파일 세 개(`number_generator_node`, `game_logic_node`, `game_output_node`)를 빌드합니다.

### 노드 구현

Node 1은 카운터를 1부터 시작해 `chatter` 토픽에 `ros::Rate loop_rate(1)` 주기로 숫자를 보냅니다.

```cpp
int count = 1;
while (ros::ok()) {
    ros_tutorials::Counts msg;
    msg.stamp = ros::Time::now();
    msg.data = count++;
    chatter_pub.publish(msg);
    loop_rate.sleep();
}
```

Node 2는 이를 구독해 숫자를 문자열로 바꾼 뒤 3, 6, 9가 들어 있는지 확인합니다. 결과 문자열은 출력 형식("3 is a Clap")에 맞춰 "Clap" 또는 "Pass"로 보냅니다.

```cpp
std::string result = (ss.str().find('3') != std::string::npos ||
                      ss.str().find('6') != std::string::npos ||
                      ss.str().find('9') != std::string::npos) ? "Clap" : "Pass";
ros_tutorials::IsClap msg2;
msg2.data = number;
msg2.isclap = result;
result_pub.publish(msg2);
```

Node 3은 `result_topic`을 구독해 콜백에서 `ROS_INFO("%d is a %s", ...)`로 출력합니다.

### launch 파일

`ns1` 네임스페이스 그룹 안에서 세 노드를 실행합니다. "Node 3의 결과만 출력"이라는 조건은 launch 파일에서 직접 정했습니다. Node 1과 2는 `output="log"`로 두어 출력이 로그 파일로만 가고, Node 3만 `output="screen"`으로 터미널에 나옵니다.

```xml
<launch>
  <group ns="ns1">
    <node pkg="ros_tutorials" type="number_generator_node" name="number_generator_node" output="log"/>
    <node pkg="ros_tutorials" type="game_logic_node" name="game_logic_node" output="log"/>
    <node pkg="ros_tutorials" type="game_output_node" name="game_output_node" output="screen"/>
  </group>
</launch>
```

```bash
roslaunch ros_tutorials tutorial.launch
```

![launch 실행 직후 터미널: /ns1 아래 세 노드가 뜬 모습]({{ '/assets/images/2024-03-18-re510-02-ros-multi-node/launch-ns1-nodes.png' | relative_url }})

이렇게 하면 나중에 Node 1·2에 디버깅용 출력을 넣어도 터미널에는 여전히 Node 3의 결과만 보입니다. 노드 간 흐름은 `chatter → result_topic` 두 단계의 publish/subscribe 체인입니다.

## 6. 돌아보며

1차 실험에서는 이미 짜여 있는 노드의 콜백만 채웠다면, 이번에는 메시지 정의부터 `CMakeLists.txt`, 노드, launch 파일까지 패키지 하나를 처음부터 만들어 봤습니다. 특히 "무엇을 터미널에 보여 줄지"를 코드가 아니라 launch 파일의 `output` 속성으로 정할 수 있다는 점이 인상적이었습니다. 노드 코드는 그대로 두고 실행 설정만으로 동작을 바꾸는 것이 roslaunch를 쓰는 이유라는 걸 체감했습니다.
