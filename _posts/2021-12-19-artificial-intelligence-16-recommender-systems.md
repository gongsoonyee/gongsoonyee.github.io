---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 16차 Recommender Systems"
date: 2021-12-19 16:00:00 +0900
description: "인공지능 16차. 추천 시스템과 Collaborative Filtering, 평점 행렬을 사용자·아이템 latent vector로 분해하는 Matrix Factorization의 목적함수와 gradient descent 업데이트, Hybrid 추천 시스템을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2021년 12월 19일

16차는 **추천 시스템**입니다. 기말 텀프로젝트 주제이기도 해서, 여기서 배운 Matrix Factorization을 프로젝트에서 그대로 구현했습니다.

## 1. 추천 시스템

사용자에게 관련 있는 아이템을 제안하는 알고리즘으로, 산업에서 핵심적인 역할을 합니다. 슬라이드에서는 시청되는 영화의 80%, 동영상 클릭의 60%가 추천에서 나온다는 수치를 들었습니다.

## 2. Collaborative Filtering

선택 패턴이 비슷한 다른 사용자가 고른 아이템을 추천합니다. 사용자 × 아이템 평점 행렬에서 비어 있는 칸(?)을 예측하는 문제로 볼 수 있습니다.

## 3. Matrix Factorization

평점 행렬 $$R \in \mathbb{R}^{N \times M}$$(N: 사용자 수, M: 아이템 수)은 대부분이 비어 있는 불완전한 행렬입니다. 사용자 i와 아이템 j를 각각 k차원 **latent vector** $$u_i, v_j$$로 나타내고, 평점을 두 벡터의 내적으로 근사합니다.

$$\hat{r}_{ij} = u_i^\top v_j$$

예를 들어 $$u_1 = (1, -2, 3)$$, $$v_1 = (4, 1, 1)$$이면 $$\hat{r}_{11} = 4 - 2 + 3 = 5$$이고, $$u_i = (2, -1, 3)$$, $$v_j = (2, 1, 0)$$이면 $$\hat{r}_{ij} = 3$$입니다.

실제 데이터의 sparsity 때문에 도입된 대표적인 model-based CF입니다. 목적함수는 관측된 평점에 대해서만 오차를 더하고, 벡터 크기에 대한 규제항을 붙입니다.

$$L = \sum_{i}^{N}\sum_{j}^{M} I_{ij}(r_{ij} - u_i^\top v_j)^2 + \lambda_u\sum_i \lVert u_i \rVert^2 + \lambda_v\sum_j \lVert v_j \rVert^2$$

여기서 $$U \in \mathbb{R}^{k \times N}$$, $$V \in \mathbb{R}^{k \times M}$$이고, $$I_{ij} = 1$$은 사용자 i가 아이템 j를 평가했다는 뜻입니다.

## 4. Gradient Descent 업데이트

$$e_{ij} = r_{ij} - \sum_k u_{ik}v_{kj}$$

$$u_{ik} \leftarrow u_{ik} + 2\eta\, e_{ij}v_{kj}, \quad v_{kj} \leftarrow v_{kj} + 2\eta\, e_{ij}u_{ik}$$

슬라이드의 업데이트 식은 규제항을 뺀 오차 항만의 gradient입니다.

## 5. PyTorch로 MF 구현

MovieLens 데이터셋(100k, 1M, 10M, 20M, 25M 평점 버전)을 쓰고, 데이터 로드 → 초기화 → 학습 순서로 구현했습니다.

## 6. Hybrid 추천 시스템

| 방식                    | 한계                                   |
| ----------------------- | -------------------------------------- |
| Collaborative Filtering | cold start(새 사용자·아이템), sparsity |
| Content-based Filtering | 이미 쓰던 것과 같은 종류만 추천        |

둘을 합친 것이 **Hybrid** 추천 시스템입니다. 인구통계, 태그, 소셜, 설명, 리뷰, affinity network, context 정보 같은 부가 정보를 활용하고, 비정형 데이터에서 딥러닝으로 특징을 뽑아 $$r_{ij} \approx u_i^\top v_j$$ 분해에 결합합니다.
