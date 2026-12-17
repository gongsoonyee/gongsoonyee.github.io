---
cover: "[멀티미디어정보처리] 영상 처리"
layout: post
title: "[멀티미디어정보처리] 3차_영상/비디오 데이터의 표현"
date: 2021-03-16 11:00:00 +0900
description: "멀티미디어정보처리 3차. 표본화·양자화로 만드는 디지털 영상과 저장 용량, RGB·CMY·HSV·YCrCb 등 컬러 모델, 영상·비디오 파일 형식과 비디오 용량 계산을 정리하고, OpenCV 환경 설치와 영상 채널·산술 연산 실습을 함께 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 컴퓨터 비전, Python ]
math: true
---

2021년 3월 16일 · @gongsoonyee

3차는 영상이 컴퓨터 안에서 **어떤 숫자 배열로 표현되는지**를 다룹니다. 디지털화 과정, 컬러 모델, 파일 형식, 비디오 용량을 차례로 보고, 마지막에 OpenCV 실습 두 개(환경 설치, 채널과 산술 연산)를 정리합니다.

## 1. 영상의 디지털화

자연을 찍은 것이 **영상**, 컴퓨터로 생성한 것이 **그래픽**입니다. 영상은 화소(pixel, pel)의 집합이며 비트맵 방식으로 저장됩니다.

영상은 2차원 함수 $$f(x,y)$$로 볼 수 있습니다. 정의역은 위치 좌표, 치역은 밝기입니다. 아날로그 영상을 디지털로 바꾸는 단계는 둘입니다.

- **표본화(Sampling)**: 연속 좌표를 이산 좌표로 바꿉니다($$\mathbb{R}^2 \to \mathbb{Z}^2$$). 해상도가 여기서 정해집니다. (SD 720×480, HD 1280×720, FHD 1920×1080, UHD 3840×2160)
- **양자화(Quantization)**: 연속 밝기를 이산 밝기로 바꿉니다($$\mathbb{R} \to \mathbb{Z}$$). $$G$$비트로 양자화하면 $$2^G$$단계를 표현합니다. 흑백은 보통 8비트 256단계(X선은 10비트 1024단계도 사용), 컬러는 R·G·B 각 8비트의 24비트 'True color'입니다.

화소당 비트 수에 따른 저장 방식은 2컬러(1비트), 256컬러 인덱스드(1바이트), 32,768컬러(RGB 각 5비트, 2바이트), True color(3바이트) 등이 있습니다.

$$N \times M$$ 영상을 화소당 $$m$$비트로 저장하면 데이터량은 다음과 같습니다.

$$\text{데이터량} = N \times M \times m \ \text{(bits)} = \frac{N \times M \times m}{8} \ \text{(bytes)}$$

True color 기준으로 SD 약 1MB, HD 약 3MB, FHD 약 6MB, UHD 약 25MB입니다. 샘플 수 $$N$$과 비트 수 $$m$$이 클수록 화질은 좋아지지만 데이터량도 늘어나는 **트레이드오프**가 있습니다.

## 2. 컬러 모델

빛은 전자파입니다. 단파장(380–450nm)은 보라, 장파장(620–750nm)은 빨강으로 보이고, 가시광 전 대역이 섞이면 흰색이 됩니다. 사람이 지각하는 속성과 측정량은 다음처럼 대응합니다.

| 지각(정성) | 측색(정량) |
|---|---|
| 색상(Hue) | 주파장 |
| 채도(Saturation) | 순도 |
| 명도(Value) | 휘도 |

**삼자극 이론**에 따르면 세 원색의 조합으로 거의 모든 색을 표현할 수 있습니다(모든 색은 아닙니다). 세 원색으로 표현 가능한 색의 범위를 **color gamut**이라고 합니다. 또 400THz(R)와 600THz(G) 파동이 합쳐진 빛과 500THz 단일 파동을 모두 노란색으로 인식하는 **metamerism**이 있는데, 화음을 구분해 듣는 청각과 다른 점입니다.

| 모델 | 특징 |
|---|---|
| CIE XYZ | 가상의 삼원색 X, Y, Z. 다른 모델의 기준(calibration) |
| RGB | 빛의 삼원색, 가산 모델. 망막의 원추세포 3종에 대응 |
| CMY | 프린터용, RGB의 보색, 감산 모델 |
| HSV | 색상·채도·명도. 인간 시각에 가장 가까움 |
| YCrCb / YUV / YIQ | 휘도(Y) + 색차(chrominance) |
| 인덱스드 컬러 | CLUT(Color Look-Up Table)에 정의한 색만 사용. 메모리를 True color의 1/3로 줄임 |

휘도와 색차 계열의 변환식은 다음과 같습니다.

$$Y = 0.30R + 0.59G + 0.11B$$

- YCrCb (JPEG/MPEG): $$C_r = R - Y,\; C_b = B - Y$$
- YUV (PAL): $$U = 0.493(B - Y),\; V = 0.877(R - Y)$$
- YIQ (NTSC): $$I = 0.60R - 0.28G - 0.32B,\; Q = 0.21R - 0.52G + 0.31B$$

CMY는 RGB를 1에서 뺀 값입니다.

$$\begin{bmatrix} C \\ M \\ Y \end{bmatrix} = \begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} - \begin{bmatrix} R \\ G \\ B \end{bmatrix}$$

## 3. 영상 파일 형식

- **RAW**: 픽셀 값만 저장하므로 영상 크기를 미리 알아야 읽을 수 있습니다.
- 플랫폼별 형식: Mac의 PICT, Windows의 BMP, PCX, TIFF, RIFF, DIB
- 널리 쓰이는 형식: JPEG(효율적인 압축의 국제 표준), GIF(그래픽 고압축), BMP, PDF, PNG

## 4. 디지털 비디오

비디오는 연속된 프레임의 집합으로, 가장 용량이 크고 다루기 어려운 미디어입니다.

$$\text{비디오 용량} = \text{프레임 크기} \times \text{fps} \times \text{시간}$$

TV는 30fps, 영화는 24fps입니다. SD 한 프레임이 약 1MB라면 30fps에서 초당 30MB이고, 4.7GB DVD에는 약 2.6분밖에 담기지 않습니다. 50:1로 압축해야 약 130분이 들어갑니다.

| 2시간 분량 | 무압축 | 1/50 압축 | 매체 |
|---|---|---|---|
| SD | 216GB | 4.3GB | DVD(4.7GB) |
| FHD | 1,296GB | 26GB | Blu-ray(25GB급) |

비디오 파일 형식으로는 AVI(MS), MOV(QuickTime), MPEG(ISO/IEC), ASF(MS 스트리밍), RA/RV가 소개되었습니다. 아날로그 비디오(NTSC 525라인 60Hz, PAL/SECAM 625라인 50Hz, 순차 주사와 격행 주사)는 수업에서 넘어갔습니다.

## 5. 실습 1: OpenCV·Anaconda 환경 설치

**OpenCV**(Open source Computer Vision)는 저수준 영상 처리부터 2500개 이상의 최적화 함수를 제공하는 대표 오픈소스 컴퓨터비전 라이브러리이고, **Anaconda**는 독립된 가상환경으로 라이브러리 의존성을 관리하는 플랫폼입니다. Anaconda Prompt에서 실습용 가상환경을 만들고 필요한 패키지를 설치합니다.

```bash
conda create -n mip2021 python=3.6
conda activate mip2021
conda install opencv                   # 영상 처리
conda install matplotlib               # 영상 출력
conda install jupyter notebook=5.7.4   # 개발 도구
jupyter notebook
```

Jupyter Notebook에서 Python·OpenCV·matplotlib·numpy 버전을 확인한 뒤 이미지를 읽어 출력합니다. 이때 **OpenCV는 BGR, matplotlib은 RGB 순서**로 채널을 다루므로, OpenCV로 읽은 영상을 matplotlib으로 보일 때는 채널 순서를 바꿔야 색이 제대로 나옵니다.

## 6. 실습 2: 영상 채널 표현과 산술 연산

OpenCV의 단일 채널 데이터 타입은 `CV_8U`, `CV_8S`, `CV_16S`, `CV_32S`, `CV_32F`, `CV_64F`이고, `CV_8U`는 8비트 unsigned라 $$2^8$$개 값(0–255)을 표현합니다. 다중 채널은 `CV_8UC3`처럼 8비트 배열 n개를 겹친 형태입니다.

꽃 영상으로 채널을 확인해 보면 흰 꽃 [255, 255, 255]는 R·G·B가 모두 밝고, 빨간 꽃 [255, 0, 0]은 R만, 노란 꽃 [255, 255, 0]은 R과 G가 밝게 나타납니다.

산술 연산에서 핵심은 **overflow**입니다. uint8 배열을 그냥 더하면 $$192 + 128 = 320$$처럼 9비트가 필요한 값의 하위 8비트만 남아 64가 됩니다. 반면 OpenCV의 연산 함수를 쓰면 overflow 현상이 나타나지 않습니다. 이 밖에 두 영상을 가중치 alpha로 섞는 **합성(blending)**, 눈으로는 보기 힘든 차이를 드러내는 **차 영상**, 밝기를 뒤집는 **반전**을 실습했습니다.
