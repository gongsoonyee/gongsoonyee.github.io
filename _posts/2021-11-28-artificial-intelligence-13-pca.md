---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 13차_Principal Component Analysis"
date: 2021-11-28 16:00:00 +0900
description: "인공지능 13차. 차원 축소의 목적, projection error를 최소화하는 PCA의 문제 정의, 분산과 공분산, PCA의 한계와 t-SNE를 정리하고, MNIST MLP의 입력과 은닉층 출력을 PCA·t-SNE로 시각화한 중간 텀프로젝트를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 머신러닝, Python ]
image: assets/images/2021-11-28-artificial-intelligence-13-pca/mlp-pca-tsne-a0-a2.jpg
math: true
---

2021년 11월 28일 · @gongsoonyee

13차는 대표적인 차원 축소 기법인 **PCA**입니다. 강의 자체는 짧고, 같은 시간에 공지된 중간 텀프로젝트(신경망 은닉층을 PCA와 t-SNE로 시각화하기)와 이어집니다.

## 1. 차원 축소

d차원 데이터를 정보 손실을 최소화하면서 r < d차원으로 요약하는 것입니다. inch와 cm처럼 사실상 같은 정보를 담은 두 축은 1차원으로 줄일 수 있고, 3차원 데이터가 거의 한 평면 위에 있다면 2차원으로 줄일 수 있습니다. 데이터 압축과 시각화에 씁니다.

## 2. PCA 문제 정의

- 2D → 1D: 데이터를 사영했을 때 **projection error**(점과 사영된 점 사이 거리)가 최소가 되는 방향 벡터 $$u^{(1)}$$를 찾습니다.
- nD → kD: 벡터 $$u^{(1)}, \dots, u^{(k)}$$를 찾아 그 위로 사영합니다.

## 3. 분산과 공분산

- **분산**: 한 차원에서 값들이 평균으로부터 얼마나 퍼져 있는지
- **공분산**: 두 차원이 각자의 평균에 대해 함께 어떻게 변하는지. 양수면 함께 증가·감소하고, 음수면 하나가 늘 때 다른 하나는 줄어듭니다. 자기 자신과의 공분산은 분산입니다.

PCA는 이 차원 간 관계를 이용해 사영 방향을 찾습니다.

## 4. PCA의 한계와 t-SNE

PCA는 선형 사영이라 비선형 구조를 잘 잡지 못합니다. 이럴 때 **t-SNE**(t-Distributed Stochastic Neighbor Embedding)를 쓸 수 있습니다.

## 5. 중간 텀프로젝트: MNIST 신경망 시각화

### 과제

목표는 DNN을 구현하고 시각화해 신경망을 더 잘 이해하는 것입니다.

- MNIST를 불러와 확인 → PCA 시각화 → t-SNE 시각화 순서로 실습합니다.
- 예시 구조는 784-512-256-10이고, 은닉층 벡터를 PCA와 t-SNE로 비교합니다.
- 제출: 코드와 3쪽 이내 보고서(중요 코드 설명, 입력 이미지의 PCA·t-SNE 결과, 은닉 벡터 $$z^{[1]}, a^{[1]}, z^{[2]}, a^{[2]}$$의 PCA·t-SNE 결과, 결과 분석)

### 풀이

1. **MLP 수정**: `forward(self, x)`가 최종 출력만이 아니라 `a0, z1, a1, z2, …`를 함께 반환하도록 바꿔, 은닉층 결과를 바깥에서 꺼낼 수 있게 했습니다.
2. **은닉층 결과 수집**: 배치마다 나온 결과를 리스트에 모은 뒤 `torch.cat`으로 하나의 Tensor로 합쳤습니다.
3. **차원 축소와 시각화**: PCA와 t-SNE를 수행하는 함수, 그 결과를 `sns.scatterplot`으로 그리는 함수를 만들고, 입력 $$a_0$$부터 $$z_1, a_1, \dots, z_4, a_4$$까지 층마다 두 방법의 2차원 산점도를 그렸습니다.

모델은 예시보다 은닉층을 늘린 784-512-256-128-64-10 구조로, 은닉층은 ReLU, 출력은 LogSoftmax입니다.

```python
self.fc1 = nn.Linear(28*28, 512)
self.fc2 = nn.Linear(512, 256)
self.fc3 = nn.Linear(256, 128)
self.fc4 = nn.Linear(128, 64)
self.fc5 = nn.Linear(64, 10)

def forward(self, x):
    a0 = x.view(-1, self.in_dim)
    z1 = self.fc1(a0); a1 = self.relu(z1)
    z2 = self.fc2(a1); a2 = self.relu(z2)
    z3 = self.fc3(a2); a3 = self.relu(z3)
    z4 = self.fc4(a3); a4 = self.relu(z4)
    logit = self.fc5(a4)
    return a0, z1, a1, z2, a2, z3, a3, z4, a4, logit
```

차원 축소는 둘 다 2차원으로 했고, PCA는 `PCA(n_components=2)`, t-SNE는 `TSNE(n_components=2, perplexity=40, n_iter=300)`을 썼습니다. 결과는 `plt.subplot`으로 층마다 PCA와 t-SNE를 한 줄에 나란히 그렸습니다.

### 결과

![입력 a0와 z1, a1, z2, a2의 PCA(왼쪽)와 t-SNE(오른쪽) 산점도]({{ '/assets/images/2021-11-28-artificial-intelligence-13-pca/mlp-pca-tsne-a0-a2.jpg' | relative_url }})

![z3, a3, z4, a4의 PCA(왼쪽)와 t-SNE(오른쪽) 산점도]({{ '/assets/images/2021-11-28-artificial-intelligence-13-pca/mlp-pca-tsne-z3-a4.jpg' | relative_url }})

- 은닉층을 지날수록 숫자 클래스가 점점 뚜렷하게 나뉘었습니다.
- 군집이 직관적으로 더 잘 드러난 쪽은 t-SNE였지만, 계산 시간은 PCA보다 오래 걸렸습니다.
- 특정 층에서 갑자기 크게 바뀌는 지점은 보이지 않았습니다.
