---
layout: post
title: "[NVIDIA] DLI Applications of AI for Anomaly Detection 수료"
date: 2022-07-04 12:00:00 +0900
description: "NVIDIA Deep Learning Institute의 Applications of AI for Anomaly Detection 과정을 수료하고, 네트워크 데이터 이상 탐지를 XGBoost·오토인코더·GAN 세 가지 방법으로 다뤄 본 내용을 정리했습니다."
categories: [ Study ]
tags: [ 자격증, 데이터 분석, 후기 ]
image: assets/images/2022-07-04-nvidia-dli-anomaly-detection-01-xgboost/nvidia-logo.png
---

2022년 7월 4일 · @gongsoonyee

NVIDIA Deep Learning Institute(DLI)의 **Applications of AI for Anomaly Detection** 과정을 수료하고 Certificate of Competency를 받았습니다.

![NVIDIA DLI Applications of AI for Anomaly Detection 수료증]({{ '/assets/images/2022-07-04-nvidia-dli-anomaly-detection/certificate.png' | relative_url }})

## 과정 구성

네트워크 데이터에서 이상 징후를 찾는 문제를 세 가지 방법으로 풀어 본다.

| 순서 | 주제 | 방법 |
|---|---|---|
| 1 | Anomaly Detection in Network Data using GPU-Accelerated XGBoost | 정상·이상 라벨이 있는 데이터로 GPU에서 XGBoost 분류 모델을 학습합니다 |
| 2 | Network Anomaly Detection using Autoencoders | 정상 데이터를 다시 만들어 내도록 오토인코더를 학습하고, 잘 복원되지 않는 데이터를 이상으로 본다 |
| 3 | Anomaly Detection in Network Data using GANs | GAN으로 정상 데이터의 분포를 학습해 그와 다른 데이터를 이상으로 판별합니다 |

## 세 가지 방법의 차이

- **XGBoost:** 이상 사례에 라벨이 충분할 때 쓰는 지도 학습 방법입니다. GPU로 학습하면 큰 데이터도 빠르게 다룰 수 있습니다.
- **오토인코더:** 정상 데이터만으로 학습할 수 있어서, 이상 사례가 드물거나 라벨이 없을 때 쓸 수 있습니다.
- **GAN:** 마찬가지로 정상 데이터의 분포를 배우는 방식이며, 생성자와 판별자를 함께 학습시켜 이상을 구분합니다.

| 항목 | 내용 |
|---|---|
| 과정 | Applications of AI for Anomaly Detection |
| 주관 | NVIDIA Deep Learning Institute |
| 수료일 | 2022년 7월 4일 |
| 시간 | 8시간 |
| 언어 | 영어 |
| 선수 지식 | Python 데이터 분석, 심층 신경망 학습 경험 |
| 사용 기술 | RAPIDS, XGBoost, TensorFlow, Keras, pandas |
| 수료 조건 | 최종 평가 통과 시 수료증 발급 |
| 링크 | [과정 페이지 ↗](https://learn.nvidia.com/courses/course-detail?course_id=course-v1:DLI+C-TC-01+V1#) |

## 과정 순서

| 순서 | 내용 |
|---|---|
| 1 | 소개 |
| 2 | XGBoost로 이진·다중 분류 이상 탐지 |
| 3 | 오토인코더로 이상 탐지 |
| 4 | GAN 프로젝트 |
| 5 | 최종 평가와 Q&A |

## 내용 정리

| 글 | 내용 |
|---|---|
| 1 | [이상 탐지 소개와 XGBoost]({{ '/nvidia-dli-anomaly-detection-01-xgboost/' | relative_url }}) |
| 2 | [오토인코더]({{ '/nvidia-dli-anomaly-detection-02-autoencoder/' | relative_url }}) |
| 3 | [GAN과 최종 평가]({{ '/nvidia-dli-anomaly-detection-03-gan/' | relative_url }}) |
