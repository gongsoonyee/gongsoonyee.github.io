---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 1차 Introduction"
date: 2021-09-05 16:00:00 +0900
description: "인공지능 1차. 선수 지식과 평가 구성, 실습 환경(Anaconda, PyTorch, Jupyter) 설치 순서와 conda 가상환경 명령어를 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
---

2021년 9월 5일

| 차시       | 주제                                        | 과제/실습                                |
| ---------- | ------------------------------------------- | ---------------------------------------- |
| 1차        | Introduction                                | 실습 환경 설정                           |
| 3-1차      | Basic Models                                | 과제1 Boolean 연산자 Logistic Regression |
| 3-2차      | Linear Regression                           |                                          |
| 4-1차      | Classification 1 (ZeroR, OneR, Naive Bayes) |                                          |
| 5차        | Pattern Mining                              |                                          |
| 6차        | Clustering 1 (K-means)                      | K-means 실습                             |
| 7차        | Clustering 2 (Hierarchical, DBSCAN)         | 과제2 K-means vs DBSCAN                  |
| 8차        | Classification 2 (KNN, Decision Tree)       | KNN 실습                                 |
| 9차        | Classification 3 (Pruning, 평가 지표)       | Decision Tree 실습                       |
| 10차       | Shallow Neural Networks                     | 과제3 Shallow NN 벡터화                  |
| 11차       | NNs in PyTorch                              | PyTorch Shallow NN 실습                  |
| 12차       | Deep Neural Networks                        | MNIST DNN 실습                           |
| 13차       | Principal Component Analysis                | 중간 텀프로젝트 DNN·PCA·t-SNE            |
| 14차       | Review 1: Regression                        |                                          |
| 15차       | Review 2: MLP                               |                                          |
| 16차       | Recommender Systems                         |                                          |
| 17차       | Regularization                              |                                          |
| 18차       | Review 3: Association Rule                  |                                          |
| 19차       | Review 4: Non-neural Classification         |                                          |
| 20차       | Decision Tree                               |                                          |
| 21차       | ML Basics & SVM 1                           |                                          |
| 23차       | SVM 2                                       |                                          |
| 24차       | SVM 3                                       | Iris SVC 실습                            |
| 25차       | Reinforcement Learning 1                    |                                          |
| 26차       | Reinforcement Learning 2                    | Taxi-v3 Q-learning 실습                  |
| 27차       | Final Review                                |                                          |
| 텀프로젝트 | 추천 시스템 (Matrix Factorization)          | 기말 텀프로젝트                          |

1차는 수업 소개와 실습 환경 설정입니다. 수업 내내 Python과 PyTorch로 실습하므로 첫 시간에 환경부터 갖춥니다.

## 1. 강의 개요

- **선수 지식**: 프로그래밍, 확률론, 선형대수
- **평가**: 출석 10%, 과제 10%, 기말고사 40%, 개인 프로젝트 40%(2회 예정)

## 2. Python 실습 환경

설치 순서는 **Anaconda → PyTorch → Jupyter**입니다.

| 도구     | 역할                                                     |
| -------- | -------------------------------------------------------- |
| Anaconda | Python 배포판이자 패키지·가상환경 관리자                 |
| PyTorch  | 딥러닝 프레임워크                                        |
| Jupyter  | 코드와 결과를 셀 단위로 확인하는 대화형 데이터 과학 도구 |

PyTorch를 고른 이유로는 paperswithcode 기준으로 논문 구현에서 PyTorch 비중이 TensorFlow보다 크다는 점을 들었습니다.

## 3. conda 가상환경

Python 2는 공식 지원이 끝났지만, 프로젝트마다 필요한 Python·패키지 버전이 다를 수 있어서 가상환경을 나눠 씁니다.

```bash
conda env list                         # 환경 목록
conda create -n <ENV_NAME> python=3.8  # 생성 (Python 버전 지정 가능)
conda activate <ENV_NAME>              # 활성화
conda deactivate                       # 비활성화
conda env remove -n <ENV_NAME>         # 삭제
conda install -c conda-forge jupyterlab
conda install pytorch torchvision -c pytorch
```

## 4. Jupyter notebook과 첫 숙제

Jupyter에서 `Enter`는 셀 안 줄바꿈, `Shift+Enter`는 셀 실행입니다.

제출하지 않는 첫 숙제는 환경이 제대로 깔렸는지 확인하는 것이었습니다.

1. Jupyter notebook 열기
2. `import torch`
3. torch 버전 출력
4. 대입·덧셈·출력 같은 간단한 연산 해 보기
