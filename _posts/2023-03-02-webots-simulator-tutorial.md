---
layout: post
title: "[개발기] Webots 시뮬레이터 튜토리얼: 설치부터 e-puck 장애물 회피까지"
date: 2023-03-02 12:00:00 +0900
description: "오픈소스 로봇 시뮬레이터 Webots를 설치하고, 월드와 노드 개념을 익힌 뒤 e-puck 로봇에 Python 컨트롤러를 붙여 전진과 거리 센서 기반 장애물 회피까지 만들어 봅니다. 프로젝트 폴더 구조와 ROS 2 연동 방법도 간단히 정리했습니다."
categories: [ Development ]
tags: [ 로보틱스, ROS, Python ]
image: assets/images/2023-03-02-webots-simulator-tutorial/e-puck-arena.png
---

2023년 3월 2일 · @gongsoonyee

**Webots**는 Cyberbotics가 만든 오픈소스 로봇 시뮬레이터입니다. 2018년 말부터 Apache 2.0 라이선스로 공개되어 무료로 쓸 수 있고, Windows, Linux, macOS에서 모두 돌아갑니다. e-puck, TurtleBot3, UR 로봇팔, 드론 같은 로봇 모델이 기본으로 들어 있어서, 로봇을 직접 만들지 않아도 바로 컨트롤러를 짜 볼 수 있습니다.

ROS를 쓴다면 Gazebo를 먼저 떠올리기 쉽지만, Webots는 설치 파일 하나로 GUI, 물리 엔진, 로봇 모델, 코드 편집기까지 한 번에 갖춰진다는 점이 편합니다.

| 항목 | 내용 |
|---|---|
| 개발 | Cyberbotics (스위스) |
| 라이선스 | Apache 2.0 |
| 지원 OS | Windows 10/11, Ubuntu 20.04/22.04, macOS |
| 컨트롤러 언어 | C, C++, Python, Java, MATLAB, ROS 2 |
| 물리·렌더링 | ODE 기반 물리 엔진, OpenGL 3.3 렌더러 |

## 1. 설치

[cyberbotics.com](https://cyberbotics.com/)이나 [GitHub Releases](https://github.com/cyberbotics/webots/releases)에서 OS에 맞는 파일을 받습니다.

- **Windows**: `webots-R2023a_setup.exe`를 실행합니다.
- **macOS**: `.dmg`를 열고 Applications로 옮깁니다.
- **Ubuntu**: `.deb`, tarball, snap, Docker 이미지 중 고를 수 있습니다. APT 저장소를 등록해 두면 업데이트가 편합니다.

```bash
sudo mkdir -p /etc/apt/keyrings
cd /etc/apt/keyrings
sudo wget -q https://cyberbotics.com/Cyberbotics.asc

echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/Cyberbotics.asc] https://cyberbotics.com/debian binary-amd64/" | sudo tee /etc/apt/sources.list.d/Cyberbotics.list
sudo apt update
sudo apt install webots
```

3D 렌더링을 하기 때문에 OpenGL 3.3을 지원하는 NVIDIA나 AMD 그래픽 카드를 권장합니다. 공식 문서는 Intel 내장 그래픽에서 렌더링 문제가 생길 수 있다고 안내합니다.

처음 실행하면 테마 선택 창과 Guided Tour가 뜹니다. Guided Tour에는 Webots로 만들 수 있는 데모가 모여 있으니 한 번쯤 둘러볼 만합니다. 나중에 **Help** 메뉴에서 다시 열 수 있습니다.

## 2. 화면 구성과 기본 개념

Webots 화면은 네 부분으로 나뉩니다.

| 영역 | 위치 | 역할 |
|---|---|---|
| 3D 창 | 가운데 | 시뮬레이션을 보여 주고, 마우스로 물체를 움직임 |
| Scene Tree | 왼쪽 | 월드 안의 노드를 트리로 보여 주고 필드 값을 수정 |
| Text Editor | 오른쪽 | 컨트롤러 코드 편집 |
| Console | 아래 | 컨트롤러 출력과 오류 메시지 |

![Webots 메인 창. 왼쪽에 Scene Tree, 가운데에 3D 창, 오른쪽에 Text Editor, 아래에 Console이 있습니다]({{ '/assets/images/2023-03-02-webots-simulator-tutorial/main-window.png' | relative_url }})

*출처: Webots User Guide, cyberbotics/webots 저장소, Apache License 2.0*

3D 창에서는 **왼쪽 드래그로 회전, 오른쪽 드래그로 이동, 휠로 확대·축소**합니다. 툴바의 버튼으로 시뮬레이션을 일시정지, 한 스텝 실행, 실시간 실행, 빠른 실행할 수 있고, 리셋 버튼으로 처음 상태로 되돌립니다.

알아 둘 용어는 세 가지입니다.

- **World**: 시뮬레이션의 초기 상태를 담은 `.wbt` 파일입니다. 물체의 위치와 모양, 중력, 마찰, 질량, 하늘 색까지 여기에 들어갑니다. VRML97에서 파생된 텍스트 형식이라 직접 읽고 고칠 수도 있습니다.
- **Node와 Field**: 월드 안의 물체 하나하나가 노드이고, 노드는 하위 노드를 가질 수 있습니다. 노드의 속성(위치, 크기, 색 등)이 필드입니다.
- **PROTO**: 여러 노드를 묶어 재사용할 수 있게 만든 노드입니다. 기본 제공되는 로봇과 물체는 대부분 PROTO입니다.

## 3. 첫 번째 월드 만들기

### 프로젝트 생성

1. 툴바의 일시정지 버튼으로 시뮬레이션을 멈춥니다. Webots는 켜자마자 기본 월드를 실행하기 때문입니다.
2. **File > New > New Project Directory...** 를 선택합니다.
3. 프로젝트 폴더 이름은 `my_first_simulation`, 월드 파일 이름은 `my_first_simulation.wbt`로 정합니다.
4. 체크 박스를 모두 선택합니다. 기본으로 꺼져 있는 **Add a rectangle arena**도 켭니다.

체커보드 바닥과 벽이 있는 사각형 아레나가 나타납니다. Scene Tree에는 다음 노드가 생깁니다.

- `WorldInfo`: 시뮬레이션 전체 설정 (중력, 시간 간격 등)
- `Viewpoint`: 3D 창의 카메라 위치
- `TexturedBackground`, `TexturedBackgroundLight`: 배경과 조명
- `RectangleArena`: 바닥과 벽

### 아레나 수정과 상자 추가

`RectangleArena`를 더블클릭해 필드를 열고 `floorTileSize`를 `0.25 0.25`, `wallHeight`를 `0.05`로 바꿔 봅니다. 3D 창에 바로 반영되고, 기본값과 다른 필드는 다른 색으로 표시됩니다.

이제 장애물로 쓸 상자를 놓습니다.

1. `RectangleArena`를 선택한 상태에서 Scene Tree 위쪽의 **Add(+)** 버튼을 누릅니다.
2. `PROTO nodes (Webots Projects) / objects / factory / containers / WoodenBox (Solid)`를 고릅니다.
3. `size`를 `0.1 0.1 0.1`, `translation`을 `0 0 0.05`로 바꿉니다.
4. 3D 창에서 **Shift + 드래그**로 상자를 아레나 구석으로 옮깁니다.
5. `Ctrl+C`, `Ctrl+V`로 상자를 두 개 더 만들어 여기저기 흩어 놓고, 저장합니다.

### e-puck 로봇 추가

e-puck은 바퀴 두 개로 움직이는 작은 교육용 로봇입니다. 적외선 거리 센서 8개, 카메라, LED 10개를 갖고 있습니다.

1. 시뮬레이션이 멈춰 있고 시간이 `0:00:00:000`인지 확인합니다. 아니면 리셋 버튼을 누릅니다.
2. 마지막 `WoodenBox`를 선택하고 **Add** 버튼을 눌러 `PROTO nodes (Webots Projects) / robots / gctronic / e-puck / E-puck (Robot)`을 고릅니다.
3. 저장한 뒤 실시간 실행 버튼을 누릅니다.

로봇이 LED를 깜빡이며 상자를 피해 돌아다닙니다. e-puck에 기본 컨트롤러가 붙어 있기 때문입니다. 실행 중에 `Alt + 왼쪽 드래그`(Linux는 `Ctrl + Alt + 왼쪽 드래그`)로 로봇에 힘을 가해 밀어 볼 수도 있습니다. 상자는 기본적으로 질량이 없어 바닥에 붙어 있는 것으로 취급되는데, `mass` 필드에 0.2 정도를 넣으면 상자도 밀립니다.

![상자 세 개와 e-puck을 놓은 아레나]({{ '/assets/images/2023-03-02-webots-simulator-tutorial/e-puck-arena.png' | relative_url }})

*출처: Webots User Guide, cyberbotics/webots 저장소, Apache License 2.0*

> **월드를 고칠 때는 항상 "일시정지 → 리셋 → 수정 → 저장" 순서를 지킵니다.** 시뮬레이션이 진행된 상태에서 저장하면 그 순간의 위치가 초기 상태로 저장되어, 저장할 때마다 물체 위치에 오차가 쌓입니다.

마지막으로 `WorldInfo`의 `basicTimeStep`을 `16`(ms)으로 줄여 둡니다. 물리 계산 간격이 짧아지면 시뮬레이션이 더 정확하고 안정적이 되지만, 최대 속도는 느려집니다.

## 4. 컨트롤러 작성하기

**컨트롤러**는 로봇의 동작을 정하는 프로그램입니다. 로봇마다 하나의 컨트롤러를 쓰고, 각 컨트롤러는 Webots가 띄우는 별도 프로세스로 실행됩니다. C, C++, Java는 컴파일이 필요하고 Python과 MATLAB은 바로 실행됩니다. 여기서는 Python을 씁니다.

### 컨트롤러 만들고 연결하기

1. **File > New > New Robot Controller...** 에서 Python을 고르고 이름을 `epuck_go_forward`로 정합니다. `controllers/epuck_go_forward/epuck_go_forward.py`가 만들어집니다.
2. Scene Tree에서 `E-puck`의 `controller` 필드를 선택하고, 아래쪽 필드 편집기의 **Select...** 버튼으로 `epuck_go_forward`를 고릅니다.
3. 월드를 저장합니다.

### 앞으로 가기: 위치 제어

```python
from controller import Robot, Motor

# create the Robot instance.
robot = Robot()

# get the time step of the current world
timestep = int(robot.getBasicTimeStep())

# get the motor devices
leftMotor = robot.getDevice('left wheel motor')
rightMotor = robot.getDevice('right wheel motor')
# set the target position of the motors
leftMotor.setPosition(10.0)
rightMotor.setPosition(10.0)

while robot.step(timestep) != -1:
    pass
```

Webots 컨트롤러의 기본 구조가 모두 들어 있습니다.

- `Robot()`: 컨트롤러가 붙은 로봇을 가리키는 객체입니다.
- `robot.getDevice('이름')`: 로봇의 장치(모터, 센서)를 이름으로 가져옵니다. 이름은 로봇 모델에 정의되어 있고, e-puck의 바퀴 모터는 `left wheel motor`, `right wheel motor`입니다.
- `robot.step(timestep)`: 시뮬레이션을 한 스텝 진행합니다. 컨트롤러는 이 호출로 Webots와 시간을 맞추고, 시뮬레이션이 끝나면 `-1`을 돌려받아 루프를 빠져나갑니다.

`setPosition(10.0)`은 바퀴를 10 라디안 위치까지 돌리라는 **위치 제어**입니다. 저장하고 리셋한 뒤 실행하면 로봇이 조금 가다가 멈춥니다.

### 계속 가기: 속도 제어

계속 움직이게 하려면 목표 위치를 무한대로 두고 속도를 지정합니다.

```python
from controller import Robot, Motor

MAX_SPEED = 6.28

robot = Robot()
timestep = int(robot.getBasicTimeStep())

# get a handler to the motors and set target position to infinity (speed control)
leftMotor = robot.getDevice('left wheel motor')
rightMotor = robot.getDevice('right wheel motor')
leftMotor.setPosition(float('inf'))
rightMotor.setPosition(float('inf'))

# set up the motor speeds at 10% of the MAX_SPEED.
leftMotor.setVelocity(0.1 * MAX_SPEED)
rightMotor.setVelocity(0.1 * MAX_SPEED)

while robot.step(timestep) != -1:
    pass
```

`MAX_SPEED`인 6.28 rad/s는 e-puck 바퀴의 최대 각속도입니다. 두 바퀴 속도를 다르게 주면 회전하고, 반대로 주면 제자리에서 돕니다.

## 5. 거리 센서로 장애물 피하기

이번에는 센서를 읽어서 판단하는 컨트롤러를 만듭니다. `epuck_avoid_collision`이라는 컨트롤러를 새로 만들어 e-puck에 연결합니다.

### e-puck의 거리 센서

e-puck 몸통 둘레에는 적외선 거리 센서 8개가 `ps0`부터 `ps7`까지 붙어 있습니다. `ps0`~`ps2`는 오른쪽 앞, `ps5`~`ps7`은 왼쪽 앞을 향합니다. 센서 값은 0~4096 범위로, **값이 클수록 장애물이 가깝다**는 뜻입니다.

![위에서 본 e-puck. 초록 화살표가 로봇의 앞쪽이고, 빨간 선이 거리 센서 ps0~ps7의 방향입니다]({{ '/assets/images/2023-03-02-webots-simulator-tutorial/e-puck-sensors.png' | relative_url }})

*출처: Webots User Guide, cyberbotics/webots 저장소, Apache License 2.0*

센서는 기본으로 꺼져 있어서 `enable(timestep)`으로 켜야 값을 읽을 수 있습니다. 인자는 측정 주기(ms)입니다.

### 피드백 루프

로봇 컨트롤러는 대부분 같은 루프를 돕니다.

```
초기화 → [ 시뮬레이션 스텝 → 센서 읽기 → 판단 → 모터 명령 ] 반복 → 종료
```

### 전체 코드

```python
from controller import Robot, DistanceSensor, Motor

MAX_SPEED = 6.28

# create the Robot instance.
robot = Robot()

# get the time step of the current world (time in [ms] of a simulation step)
timestep = int(robot.getBasicTimeStep())

# initialize devices
ps = []
psNames = [
    'ps0', 'ps1', 'ps2', 'ps3',
    'ps4', 'ps5', 'ps6', 'ps7'
]

for i in range(8):
    ps.append(robot.getDevice(psNames[i]))
    ps[i].enable(timestep)

leftMotor = robot.getDevice('left wheel motor')
rightMotor = robot.getDevice('right wheel motor')
leftMotor.setPosition(float('inf'))
rightMotor.setPosition(float('inf'))
leftMotor.setVelocity(0.0)
rightMotor.setVelocity(0.0)

# feedback loop: step simulation until receiving an exit event
while robot.step(timestep) != -1:
    # read sensors outputs
    psValues = []
    for i in range(8):
        psValues.append(ps[i].getValue())

    # detect obstacles
    right_obstacle = psValues[0] > 80.0 or psValues[1] > 80.0 or psValues[2] > 80.0
    left_obstacle = psValues[5] > 80.0 or psValues[6] > 80.0 or psValues[7] > 80.0

    # initialize motor speeds at 50% of MAX_SPEED.
    leftSpeed  = 0.5 * MAX_SPEED
    rightSpeed = 0.5 * MAX_SPEED
    # modify speeds according to obstacles
    if left_obstacle:
        # turn right
        leftSpeed  = 0.5 * MAX_SPEED
        rightSpeed = -0.5 * MAX_SPEED
    elif right_obstacle:
        # turn left
        leftSpeed  = -0.5 * MAX_SPEED
        rightSpeed = 0.5 * MAX_SPEED
    # write actuators inputs
    leftMotor.setVelocity(leftSpeed)
    rightMotor.setVelocity(rightSpeed)
```

기본은 직진이고, 왼쪽 앞 센서 중 하나라도 80을 넘으면 오른쪽으로, 오른쪽 앞 센서가 80을 넘으면 왼쪽으로 제자리 회전합니다. 저장하고 월드를 다시 불러와 실행하면, 처음에 e-puck이 기본 컨트롤러로 하던 것처럼 상자를 피해 다닙니다.

여기서 바꿔 볼 만한 것들입니다.

- 임계값 80을 올리거나 내리면 장애물에 얼마나 가까이 가서 피하는지가 달라집니다.
- `print(psValues)`를 넣으면 Console에서 센서 값이 어떻게 변하는지 볼 수 있습니다.
- 제자리 회전 대신 한쪽 바퀴만 느리게 하면 부드럽게 돌아 나갑니다.

## 6. 프로젝트 폴더 구조

New Project Directory로 만든 폴더는 다음 구조를 따릅니다.

```
my_first_simulation/
├── worlds/        # .wbt 월드 파일 (텍스처는 worlds/textures/)
├── controllers/   # 컨트롤러마다 폴더 하나, 폴더 이름 = 컨트롤러 이름
│   └── epuck_avoid_collision/
│       └── epuck_avoid_collision.py
├── protos/        # 직접 만든 PROTO 파일
└── plugins/       # 물리 플러그인 등
```

로봇의 `controller` 필드에 적힌 이름과 `controllers/` 아래 폴더 이름이 이어집니다. 월드 파일 옆에는 화면 배치를 저장한 숨김 파일 `.my_first_simulation.wbproj`도 생기는데, 지우면 기본 시점으로 돌아갑니다.

## 7. ROS 2와 연동하기

Webots를 ROS 2와 함께 쓰려면 `webots_ros2` 패키지를 설치합니다. `<distro>`에는 쓰는 ROS 2 배포판 이름(foxy, humble 등)을 넣습니다.

```bash
sudo apt install ros-<distro>-webots-ros2
ros2 launch webots_ros2_universal_robot multirobot_launch.py
```

ROS 2로 로봇을 움직일 때는 로봇의 `controller` 필드를 `<extern>`으로 둡니다. Webots가 컨트롤러를 직접 띄우지 않고, 바깥에서 실행한 프로세스(여기서는 `webots_ros2_driver`)가 붙기를 기다린다는 뜻입니다. 드라이버는 URDF 파일에 적힌 플러그인으로 모터와 센서를 ROS 2 토픽에 연결해 주므로, `cmd_vel`로 속도 명령을 보내고 센서 값을 토픽으로 받을 수 있습니다.

Windows에 Webots를 설치하고 WSL의 ROS 2에서 쓰는 경우에는 WSL 쪽에서 Windows의 Webots 경로를 알려 줘야 합니다.

```bash
export WEBOTS_HOME=/mnt/c/Program\ Files/Webots
```

Gazebo와 비교하면, Webots는 GUI에서 노드를 조립하고 바로 실행해 볼 수 있어 입문 장벽이 낮고, 로봇 모델이 많이 들어 있어 알고리즘 실험을 빨리 시작할 수 있습니다. ROS 생태계의 예제와 자료는 여전히 Gazebo 쪽이 더 많으므로, 쓰려는 로봇과 패키지가 어느 쪽을 지원하는지 먼저 확인하는 것이 좋습니다.

## 정리

- Webots는 설치 파일 하나로 시뮬레이터, 로봇 모델, 코드 편집기가 모두 갖춰지는 오픈소스 로봇 시뮬레이터입니다.
- 월드(`.wbt`)는 노드의 트리이고, 노드의 속성은 필드로 고칩니다. 수정은 **일시정지 → 리셋 → 수정 → 저장** 순서로 합니다.
- 컨트롤러는 `Robot()` 생성, `getDevice()`로 장치 가져오기, `robot.step()` 루프 안에서 센서 읽기와 모터 명령의 반복입니다.
- 모터는 `setPosition(float('inf'))` 후 `setVelocity()`로 속도 제어하고, 센서는 `enable(timestep)`으로 켠 뒤 `getValue()`로 읽습니다.
