---
cover: "[멀티미디어정보처리] 영상 처리"
layout: post
title: "[멀티미디어정보처리] 8-1차 Image Segmentation (U-Net)"
date: 2021-05-04 11:00:00 +0900
description: "멀티미디어정보처리 8-1차. 데이터 클리닝·랭글링, 의미론적·인스턴스·파놉틱 분할, FCN의 1×1 convolution·transposed convolution·skip connection, U-Net 구조, Recall·Precision·F1·IoU 평가 지표를 정리하고, Colab에서 U-Net을 학습한 실습을 함께 정리했습니다."
categories: [Study]
tags: [대학교, 컴퓨터 비전, Python]
math: true
---

2021년 5월 4일

8-1차는 딥러닝 기반 **영상 분할**입니다. 5차에서 이진화와 레이블링으로 했던 분할을, 픽셀 단위로 class를 예측하는 신경망으로 풀어 봅니다. 대표 모델인 FCN과 U-Net을 보고, 실습 #8에서 U-Net을 직접 학습했습니다.

## 1. 데이터

학습의 출발점은 믿을 수 있는 데이터입니다. 출처, 신뢰성, 업데이트 여부, 저장 방법, 클리닝 필요 여부를 따져야 합니다. "모든 데이터는 평등하게 창조되지 않았다"는 말처럼, 저자에게 문의할 수 있는지, 정기적으로 갱신·오류 점검이 되는지, 수집 방법이 명시되어 있는지, 교차 검증할 다른 출처가 있는지 확인해야 합니다.

- **데이터 클리닝**: 불완전하거나 부정확하거나 무관한 부분을 찾아 교체·수정합니다.
- **데이터 랭글링**: 원시 데이터를 목적에 맞는 형태로 변환·매핑합니다.

## 2. 영상 분할의 종류

전통적 방법은 필터링·gradient·색상 정보를 이용한 임계화, 군집화, 그래프 기반 방법입니다. 딥러닝에서는 목표에 따라 세 가지로 나눕니다.

| 종류                     | 내용                                                                            |
| ------------------------ | ------------------------------------------------------------------------------- |
| 의미론적 분할 (Semantic) | 각 픽셀이 어떤 class에 속하는지 판단                                            |
| 인스턴스 분할 (Instance) | 같은 class 안에서도 개별 객체를 구분                                            |
| 파놉틱 분할 (Panoptic)   | 셀 수 있는 객체는 인스턴스로, 하늘·도로처럼 셀 수 없는 영역은 의미론적으로 분할 |

## 3. FCN (Fully Convolutional Networks)

VGG 같은 분류 네트워크는 pooling을 거치며 특징 맵이 작아지고 마지막에 FC층으로 위치 정보를 잃어서, 픽셀 단위 예측에 그대로 쓰기 어렵습니다. FCN은 **분류 네트워크 + up-sampling** 구조로 이를 해결합니다.

- **1×1 Convolution**: FC층을 1×1 conv로 바꿔 위치 정보를 유지하고, 임의 크기의 입력도 받을 수 있게 합니다.
- **Deconvolution (Transposed convolution)**: 작아진 특징 맵을 원래 크기로 up-sampling합니다.
- **Skip connection**: 앞쪽 층의 공간 정보를 뒤로 전달합니다. 더 앞쪽 층까지 연결할수록 FCN-32s → 16s → 8s로 결과가 정밀해집니다.

## 4. U-Net

U-Net은 생의학(biomedical) 영상 분할을 위해 만들어진 네트워크로, 구조가 U자 모양이라 이런 이름이 붙었습니다.

- **Contracting path** (encoder): Conv–Conv–Pooling 블록을 반복하며 특징을 추출합니다.
- **Expansive path** (decoder): up-sample한 특징을 같은 스케일의 encoder 특징과 이어 붙여(concat) 블록을 통과시키며 최종 예측을 만듭니다.
- **Skip connection**: 같은 스케일의 층끼리 연결해 공간 정보를 전달합니다.
- **Copy and crop**: up-sampling한 특징 맵과 skip 특징 맵의 해상도를 맞추려고 잘라서 씁니다.
- **Overlap tile**: 큰 영상을 patch 단위로 잘라 분할하고, 가장자리의 빈 부분은 미러링으로 채웁니다.

```
En_1 = Block(Input); En_2 = Block(En_1); ...
De_5 = Up_sample(En_5); De_5_c = Concat(En_5, De_5); De_5 = Block(De_5_c) ...
```

## 5. 성능 평가

혼동행렬의 TP, FP, FN, TN으로 지표를 계산합니다.

| 지표      | 식                                                                                                 | 의미                                        |
| --------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Recall    | $$\dfrac{TP}{TP + FN}$$                                                                            | 실제 True 중 모델이 True로 예측한 비율      |
| Precision | $$\dfrac{TP}{TP + FP}$$                                                                            | 모델이 True로 예측한 것 중 실제 True의 비율 |
| IoU       | $$\dfrac{\text{Target} \cap \text{Prediction}}{\text{Target} \cup \text{Prediction}}$$ (넓이 기준) | 정답 영역과 예측 영역이 겹치는 정도         |

> 강의자료에는 Recall의 분모가 TP+FP, Precision의 분모가 TP+FN으로 적혀 있지만, 함께 적힌 정의(실제 True 중 / 예측 True 중)와 맞추면 위 표처럼 서로 바뀌어야 합니다.

Precision과 Recall을 함께 보는 지표가 F-score입니다.

$$F_\beta = (1 + \beta^2) \frac{Precision \cdot Recall}{\beta^2 \cdot Precision + Recall}, \qquad F_1 = 2 \cdot \frac{Precision \cdot Recall}{Precision + Recall}$$

## 6. 실습 #8: U-Net

Google Colab에서 U-Net 분할 모델을 학습하고 평가했습니다. 슬라이드 대부분이 화면 캡처라 정리할 수 있는 내용은 절차 정도입니다.

1. Colab 런타임 유형을 **GPU**로 바꿉니다.
2. 실습 자료를 구글 드라이브에 올리고, Colab 파일 탐색기에서 드라이브를 연결해 실습 폴더 경로를 지정합니다.
3. 모델을 학습하면 epoch마다 `checkpoints` 폴더에 `.pth` 가중치가 저장되고 테스트 결과 이미지가 생성됩니다.
4. 저장된 가중치를 불러와 학습을 이어서 할 수 있습니다.
5. 모델을 평가하고 결과를 확인합니다.

코드의 U-Net도 encoder 특징을 decoder 특징과 크기를 맞춘 뒤 이어 붙이는(concat) 구조였습니다.
