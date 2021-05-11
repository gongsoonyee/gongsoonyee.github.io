---
layout: post
title: "[멀티미디어정보처리] 8-2차_Image Classification"
date: 2021-05-11 11:00:00 +0900
description: "멀티미디어정보처리 8-2차. CNN 구조를 복습하고 LeNet으로 MNIST를 분류하는 과정과 3×3 convolution만 쌓는 VGGNet의 특징을 정리한 뒤, VGG 구현 과제와 Shape·Natural 데이터로 LeNet 구조를 바꿔 보는 실습을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 컴퓨터 비전, Python ]
---

2021년 5월 11일 · @gongsoonyee

8-2차는 딥러닝 기반 **영상 분류**입니다. 7-2차의 CNN 구조를 복습하고 LeNet과 VGGNet을 다룬 뒤, VGG 구현 과제와 LeNet 구조 변형 실습을 정리합니다.

## 1. CNN 복습

CNN은 **Feature learning**(Convolution + ReLU + Pooling)과 **Classification**(Fully connected)으로 이루어집니다.

| 모델 | 연도 | 특징 |
|---|---|---|
| LeNet | 1998 | 필기체 인식, 입력 32×32 |
| AlexNet | 2012 | 입력 224×224, 가중치 6천만 개, ReLU 사용 |
| VGG | 2014 | 3×3 convolution만 사용 |
| GoogLeNet | 2014 | 2014 ImageNet 대회 우승 |
| ResNet | 2015 | |

숫자 인식 예처럼 5×5×4, 5×5×3, 4×4×10 필터를 쓰면 학습할 계수는 335개뿐이라는 점, 학습은 데이터 로드 → 모델·학습률 정의 → (반복) 예측·loss 계산 → 가중치 갱신 → 평가 → 가중치 저장 순서라는 점도 다시 짚었습니다.

## 2. LeNet으로 MNIST 분류

MNIST는 0–9 손글씨 숫자를 담은 28×28 영상 데이터셋입니다. PyTorch에서 다음 순서로 진행했습니다.

1. torchvision에 내장된 MNIST 데이터를 불러옵니다.
2. 임의 index의 데이터를 출력해 확인합니다.
3. LeNet 모델을 정의합니다.
4. 학습합니다.
5. 배치 수 × epoch 기준 loss 그래프로 학습 결과를 봅니다.
6. 테스트 데이터의 임의 index(0–9999)로 예측해 봅니다.

## 3. VGGNet

VGGNet은 옥스퍼드 VGG 팀의 모델로, 2014년 ImageNet 대회에서 준우승했습니다. 구조가 단순하고 성능이 좋아서 우승한 GoogLeNet보다 더 널리 쓰였고, 이 모델부터 네트워크가 본격적으로 깊어졌습니다.

핵심은 **3×3 convolution만 쓴다**는 점입니다. 3×3을 두 번 쌓으면 5×5, 세 번 쌓으면 7×7과 같은 수용영역(receptive field)을 얻습니다. 같은 수용영역을 더 적은 파라미터로 얻을 수 있어 학습 속도도 빨라집니다. 실습에서는 VGG16 모델을 구현해 학습하고, 테스트한 뒤 영상 하나에 대해 추론해 봤습니다.

## 4. 과제: VGG 모델 구현

MNIST 또는 CIFAR-10 데이터로 VGG 모델을 직접 구현하는 과제가 주어졌습니다. PyTorch 내장 VGG는 쓸 수 없고, 실습 파일의 `VGG16` 클래스 안에 직접 구현해야 했습니다. 제출물은 모델 클래스 전체(`__init__`, `forward`), 학습 그래프, 최종 테스트 결과, 모델 변경에 따른 결과 분석이었습니다. 제출한 결과물은 남아 있지 않아 과제 내용만 기록합니다.

## 5. 실습 #9: LeNet 변형 실험

LeNet을 두 종류의 데이터로 학습하고, 구조를 조금씩 바꿔 가며 비교하는 실습입니다.

**Shape 데이터**: 200×200 영상, 원·사각형·별·삼각형 4개 class, class당 480장입니다. LeNet의 입력 크기인 32×32로 줄여 학습했습니다.

**Natural 데이터**: 크기가 제각각인 영상, 비행기·자동차·고양이·강아지·꽃·과일·오토바이·사람의 8개 class, class당 700장입니다. 입력을 224×224로 맞추고 다음 순서로 구조를 바꿔 가며 학습했습니다.

1. 기본 LeNet 학습
2. 컨볼루션 커널을 **3×3**으로 변경 (VGG의 아이디어)
3. **레이어 추가**
4. 각 레이어에 **Batch Normalization** 추가: `nn.BatchNorm2d(num_features)`

실습 자료에는 각 단계의 결과 수치가 없어, 실험 구성만 정리했습니다.
