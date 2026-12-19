---
cover: "[RE510] 지능 로봇 설계 공학 실험"
layout: post
title: "[RE510 지능 로봇 설계 공학 실험] 7차 CARLA 자율주행"
date: 2024-06-05 12:00:00 +0900
description: "RE510 지능 로봇 설계 공학 실험 7차. CARLA 시뮬레이터에서 주행 데이터를 모아 모방학습 기반 end-to-end 자율주행 모델을 학습하는 프로젝트를 정리하고, Canny edge 전처리로 모델을 개선해 본 과정을 적었습니다."
categories: [Study]
tags: [대학원, 로보틱스, Python]
image: assets/images/2024-06-05-re510-07-carla-end-to-end-driving/carla-town.png
---

2024년 6월 5일

![7차_CARLA 자율주행]({{ '/assets/images/2024-06-05-re510-07-carla-end-to-end-driving/carla-town.png' | relative_url }})

RE510 지능 로봇 설계 공학 실험의 마지막 7차는 **CARLA 시뮬레이터 자율주행 프로젝트**입니다. 직접 운전해서 모은 데이터로 **모방학습(Imitation Learning)** 기반 end-to-end 모델을 학습하고, 장애물이 있는 고속도로를 한 바퀴 스스로 돌게 하는 것이 목표였습니다.

6차에서는 경로를 알고 있는 상태에서 제어기를 직접 설계했다면, 이번에는 카메라 영상만 보고 페달과 조향을 바로 출력하는 신경망을 학습합니다.

## 1. End-to-end 자율주행과 모방학습

- **모듈형**: 인지(perception) → 판단(decision making) → 제어(control)를 각각 따로 만들어 잇습니다.
- **End-to-end**: 하나의 신경망이 센서 입력에서 제어 출력까지 한 번에 학습합니다.

**모방학습**은 전문가(여기서는 제가 운전한 기록)의 시연을 따라 하도록 학습합니다. 강화학습처럼 보상을 설계할 필요 없이 시연만 모으면 되지만, 데이터의 품질과 다양성에 크게 의존합니다. 시연에 없던 상황에서 일반화가 어렵고, 작은 실수가 쌓이면 학습 데이터에 없는 상태로 점점 벗어나는 문제도 있습니다.

## 2. 환경

CARLA는 Unreal Engine 기반의 오픈소스 자율주행 시뮬레이터입니다. 맨 위 이미지처럼 건물, 도로, 신호등, 보행자까지 갖춘 도시 맵을 제공하고, 카메라·LiDAR·충돌 센서 등을 차량에 달아 Python API로 제어할 수 있습니다. 이번 프로젝트에서는 이 중 고속도로 구간을 달립니다.

- CARLA 0.9.12, Python 3.7, CUDA 11.3, PyTorch 1.12.1
- 최소 사양: VRAM 8 GB(GTX 1070 이상), RAM 8 GB

```bash
pip install carla==0.9.12
pip install pygame opencv-python
```

## 3. 제공 코드

| 파일               | 역할                                                                             |
| ------------------ | -------------------------------------------------------------------------------- |
| `carla_ad.py`      | Pygame 창, CARLA 클라이언트, 차량과 전방 카메라(600×400), 충돌 센서              |
| `dataset.py`       | 수집한 영상을 150×100으로 줄이고 파일명에서 속도·페달·조향 라벨을 읽음           |
| `train.py`         | 9:1 train/valid, batch 32, lr 1e-4, 100 epoch, Adam, 손실은 페달과 조향의 MSE 합 |
| `model/ADModel.py` | 기본 네트워크(자유롭게 수정 가능)                                                |

`carla_ad.py`는 키 1/2/3으로 세 모드를 오갑니다.

1. **Manual Driving**: 운전 연습
2. **Collecting Data**: 10프레임마다 전방 영상을 `{cnt}_speed_{v}_pedal_{p}_steer_{s}.png`로 저장(pedal = throttle − brake)
3. **Autonomous Driving**: 학습한 모델이 페달과 조향을 예측(페달이 음수면 brake)

### 기본 모델 `ADModel`

- 영상 특징: Conv(3→32, stride 2) → AvgPool(4) → Conv(32→32, stride 2) → MaxPool(2) → Flatten → 256차원
- 속도 특징: Linear(1→16) → Linear(16→32)
- 두 특징을 이어 붙인 288차원에서 **종방향 head**(페달)와 **횡방향 head**(조향)가 각각 288→32→8→1, Tanh로 출력

작업 순서는 서버 실행 → 모드 2로 데이터 수집 → `python train.py` → 새 가중치 경로를 지정하고 모드 3으로 주행입니다.

### 평가

| 항목                          | 점수               |
| ----------------------------- | ------------------ |
| CARLA 정상 실행               | 30                 |
| 자율주행 시작 / 1바퀴 완주    | 20 / +20           |
| 충돌                          | 회당 −5 (최대 −20) |
| (보너스) 보고서 / 새 아이디어 | 0~20 / 0~10        |

장애물 위치는 고정이고, 주행 영상과 코드 전체를 제출합니다.

## 4. 시도한 것들

데이터는 총 **21,179장**을 모았습니다.

![수집한 전방 카메라 영상 수: 21,179장]({{ '/assets/images/2024-06-05-re510-07-carla-end-to-end-driving/dataset-image-count.png' | relative_url }})

여러 번 시도한 끝에 한 바퀴를 스스로 도는 가중치를 얻었지만 두 가지 문제가 남았습니다.

- 같은 코드와 데이터로 학습해도 **모델마다 성능 편차**가 컸습니다.
- 도로 한가운데 서 있는 차량을 **어느 쪽으로 피할지** 결정하지 못하고 머뭇거렸습니다.

![자율주행 모드에서 앞 차량을 피하지 못하고 멈춘 장면(속도 0 km/h)]({{ '/assets/images/2024-06-05-re510-07-carla-end-to-end-driving/stuck-behind-obstacle-car.jpg' | relative_url }})

이를 개선하려고 몇 가지를 시도했습니다.

1. **Canny edge + Hough transform**으로 차선 정보를 강조
2. 사전학습된 **DeepLabV3 (ResNet-101)** 분할 결과를 함께 사용

![입력 영상, Canny edge, Hough 직선, DeepLabV3 차량 마스크와 이를 합친 결과]({{ '/assets/images/2024-06-05-re510-07-carla-end-to-end-driving/combined-preprocessing-example.png' | relative_url }})

둘 다 큰 개선이 없었고, 특히 ResNet-101은 너무 느려 실시간 주행에 맞지 않았고 멀리 있는 장애물을 잘 잡지 못했습니다.

최종적으로는 단순한 **edge 전처리**에 집중했습니다. Gaussian blur(5×5, σ=1.4)로 노이즈를 줄인 뒤 Canny(50, 150)로 edge를 뽑고, 건물이나 산의 edge가 방해되지 않도록 **이미지 위쪽 절반을 가린** 뒤 특징 추출기에 넣었습니다.

![blur를 적용한 입력 영상과, 위쪽 절반을 가린 뒤 남은 edge]({{ '/assets/images/2024-06-05-re510-07-carla-end-to-end-driving/upper-half-masked-edges.png' | relative_url }})

```python
edge_detected_images = []
for i in range(batch_size):
    image = fv[i].permute(1, 2, 0).cpu().numpy().astype(np.uint8)
    image = cv2.GaussianBlur(image, (5, 5), 1.4)
    edges = cv2.Canny(image, 50, 150)
    edge_detected_images.append(torch.tensor(edges, dtype=torch.float32).unsqueeze(0))
edge_detected_images = torch.stack(edge_detected_images).to(device)
fv_fe = self.fv_feture_extractor(edge_detected_images)
```

Canny 출력은 1채널이므로 특징 추출기 첫 Conv의 입력 채널도 3에서 1로 바꿔야 합니다.

## 5. 돌아보며

가장 크게 배운 점은 모방학습 모델이 **데이터에 얼마나 민감한가**입니다. 같은 데이터로도 학습할 때마다 결과가 달라서, 좋은 가중치를 "고르는" 과정이 학습만큼 중요했습니다. 장애물을 피하는 방향을 못 정하는 문제도 결국 시연 데이터에서 왼쪽·오른쪽 회피가 섞여 있으면 모델이 그 평균(직진)을 내놓는 모방학습의 전형적인 한계로 보입니다.

또 무거운 사전학습 모델보다 **edge 추출과 관심 영역 마스킹 같은 단순한 전처리**가 실제로는 더 쓸모 있었습니다. 실시간으로 돌아가야 하는 로봇에서는 정확도만큼 속도도 중요하다는 걸 다시 느꼈습니다.
