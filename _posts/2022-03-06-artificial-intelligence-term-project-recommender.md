---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 텀프로젝트 추천 시스템"
date: 2022-03-06 16:00:00 +0900
description: "인공지능 기말 텀프로젝트. 제공된 템플릿에 PyTorch로 기본 Matrix Factorization 모델과 학습 코드를 작성해 (userId, itemId)로 평점을 예측하고, epoch·batch size·learning rate를 바꿔 가며 RMSE를 비교한 과정을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
image: assets/images/2022-03-06-artificial-intelligence-term-project-recommender/ratings-csv-preview.png
math: true
---

2022년 3월 6일

기말 텀프로젝트는 **추천 시스템**이었습니다. [16차](/artificial-intelligence-16-recommender-systems/)에서 배운 Matrix Factorization을 PyTorch로 구현해 사용자가 아이템에 줄 평점을 예측했습니다.

## 1. 과제

- 제공된 템플릿의 `model.py`에 모델을, `train.py`에 학습 코드를 작성해 (userId, itemId) → rating을 예측합니다.
- `utils.py`의 `RecommendationDataset`이 `ratings.csv`(userId, itemId, rating)를 읽고, `run.py`가 test 데이터 예측값을 `result.txt`로 저장합니다. 이 두 파일은 템플릿 그대로 썼습니다.

## 2. 데이터와 검증셋

userId와 itemId를 입력, rating을 출력으로 두었습니다. 학습 데이터는 90,752개입니다.

![ratings.csv 앞부분 미리보기]({{ '/assets/images/2022-03-06-artificial-intelligence-term-project-recommender/ratings-csv-preview.png' | relative_url }})

템플릿에 validation 데이터가 없어서 train을 0.75 : 0.25로 나눴습니다.

```python
train_set, val_set = random_split(train_data, [68064, 22688])
```

## 3. 모델: 기본 Matrix Factorization

사용자와 아이템마다 rank = 10짜리 latent vector를 두고, 두 벡터의 내적 $$\hat{r}_{ui} = U_u \cdot V_i$$로 평점을 예측합니다.

```python
self.U = nn.Parameter(torch.randn(num_users + 1, rank))   # rank=10
self.V = nn.Parameter(torch.randn(num_items + 1, rank))
def forward(self, users, items):
    return torch.sum(self.U[users] * self.V[items], dim=-1)
```

이번 구현은 기본 MF입니다. overfitting을 막기 위해 regularization이나 bias 항을 더하는 것은 다음에 보완할 점입니다.

## 4. 학습

손실은 `nn.MSELoss`, optimizer는 `torch.optim.Adam`이고, 60 epoch, batch size 32로 학습하며 epoch마다 train / validation RMSE를 출력했습니다.

## 5. 하이퍼파라미터 실험

| 실험                | 설정                   | train RMSE                    | val RMSE                      |
| ------------------- | ---------------------- | ----------------------------- | ----------------------------- |
| Epoch               | 10 / 20 / 30 / 40      | 0.878 / 0.810 / 0.822 / 0.782 | 1.149 / 1.615 / 1.848 / 1.789 |
| Batch (E = 30)      | 16 / 32 / 64 / 128     | 0.822 / 0.703 / 0.814 / 0.677 | 1.848 / 1.472 / 1.497 / 1.209 |
| LR (E = 30, B = 16) | 0.001 / 0.01 / 0.1 / 1 | 0.829 / 0.822 / 12.83 / 588.4 | 1.997 / 1.848 / 13.93 / 834.1 |

![epoch, batch size, learning rate별 train/validation RMSE 출력]({{ '/assets/images/2022-03-06-artificial-intelligence-term-project-recommender/rmse-hyperparameter-results.png' | relative_url }})

최종 설정은 Epoch 60, Batch 32, LR 0.01로, train RMSE 0.782, **validation RMSE 0.927**이었습니다.

> 제출한 `train.py`의 Adam 학습률은 `lr=0.001`로, 보고서의 최종값 0.01과 다릅니다. 또 출력되는 RMSE는 epoch 평균이 아니라 마지막 배치의 값입니다.

## 6. 정리

보고서에 적은 결론은 다음과 같습니다.

- Epoch 20 이하에서는 RMSE가 1 근처에서 잘 내려가지 않았습니다. 데이터가 한정되어 있을 때는 epoch을 충분히 주는 것이 중요했습니다.
- Batch를 키우면 학습은 빨라지지만 초반이 불안정해서, 작은 배치 중 32를 골랐습니다.
- LR이 크면 RMSE가 발산하고 너무 작으면 느려서 0.01을 골랐습니다.
