---
layout: post
title: "[논문리뷰] SimSiam: Exploring Simple Siamese Representation Learning"
date: 2023-05-23 12:00:00 +0900
description: "negative 쌍, 큰 배치, 모멘텀 인코더 없이 stop-gradient만으로 붕괴를 막는 SimSiam을 정리했습니다. 구조와 손실, stop-gradient·predictor·BN ablation, EM 알고리즘 관점의 해석, SimCLR·MoCo·BYOL과의 관계까지 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 딥러닝, 컴퓨터 비전 ]
image: assets/images/2023-05-23-paper-review-simsiam/simsiam-architecture.png
math: true
---

2023년 5월 23일 · @gongsoonyee

**SimSiam(Simple Siamese)**은 지금까지 정리한 자기지도학습 방법에서 장치를 하나씩 빼 본 논문입니다. negative 쌍(SimCLR, MoCo), 큰 배치(SimCLR), 모멘텀 인코더(MoCo, BYOL)를 모두 없애도 표현 학습이 된다는 것을 보였고, 붕괴를 막는 핵심은 **stop-gradient** 하나라고 결론 내립니다. Self-supervised Learning 논문 읽기의 마지막 글입니다.

| 항목 | 내용 |
|---|---|
| 학회 | CVPR 2021 |
| arXiv | [2011.10566](https://arxiv.org/abs/2011.10566) |
| 핵심 | 같은 인코더를 공유하는 Siamese 구조 + predictor + stop-gradient |

## 1. 구조와 손실

1. 이미지 $$x$$에 augmentation을 두 번 적용해 $$x_1, x_2$$를 만듭니다.
2. 두 view를 **가중치를 공유하는** 같은 인코더 $$f$$(backbone + projection MLP)에 넣습니다.
3. 한쪽에만 prediction MLP $$h$$를 붙입니다. $$p_1 = h(f(x_1))$$, $$z_2 = f(x_2)$$
4. $$p_1$$과 $$z_2$$의 음의 코사인 유사도를 최소화합니다.

![SimSiam 구조. 두 view를 같은 인코더 f에 넣고 한쪽에만 predictor h를 붙이며, 반대쪽은 stop-gradient로 경사를 끊는다 (출처: Chen & He, 2020, Fig. 1)]({{ '/assets/images/2023-05-23-paper-review-simsiam/simsiam-architecture.png' | relative_url }})

$$\mathcal{D}(p_1, z_2) = -\frac{p_1}{\lVert p_1\rVert_2}\cdot\frac{z_2}{\lVert z_2\rVert_2}$$

여기에 **stop-gradient**를 넣는 것이 핵심입니다. $$z_2$$를 상수로 취급해 그쪽으로는 경사가 흐르지 않게 하고, 대칭 손실로 씁니다.

$$\mathcal{L} = \frac{1}{2}\mathcal{D}(p_1, \mathrm{stopgrad}(z_2)) + \frac{1}{2}\mathcal{D}(p_2, \mathrm{stopgrad}(z_1))$$

의사코드로 쓰면 아래 정도로 끝납니다.

```python
for x in loader:
    x1, x2 = aug(x), aug(x)
    z1, z2 = f(x1), f(x2)          # projection
    p1, p2 = h(z1), h(z2)          # prediction
    L = D(p1, z2) / 2 + D(p2, z1) / 2

def D(p, z):
    z = z.detach()                 # stop-gradient
    p = normalize(p, dim=1)
    z = normalize(z, dim=1)
    return -(p * z).sum(dim=1).mean()
```

BYOL과 비교하면 target 네트워크가 따로 없고, online 네트워크 자신이 target 역할을 하되 경사만 끊는 셈입니다. 그래서 논문은 SimSiam을 **"모멘텀 인코더가 없는 BYOL"**로 볼 수 있다고 설명합니다.

## 2. 무엇이 붕괴를 막는가

### Stop-gradient

stop-gradient를 빼면 학습이 곧바로 붕괴합니다. 손실은 최솟값 -1로 빠르게 떨어지지만, 출력의 채널별 표준편차가 0으로 수렴해 모든 입력이 같은 벡터가 되고 선형 평가 정확도는 0.1%(찍는 수준)가 됩니다. stop-gradient가 있으면 출력의 표준편차가 $$1/\sqrt{d}$$ 근처를 유지해 표현이 단위 초구 위에 고르게 퍼집니다.

![stop-gradient 유무에 따른 학습 손실, 출력의 채널별 표준편차, kNN 정확도 (출처: Chen & He, 2020, Fig. 2)]({{ '/assets/images/2023-05-23-paper-review-simsiam/stop-gradient-comparison.png' | relative_url }})

### Predictor

predictor $$h$$를 없애면 붕괴합니다. $$h$$를 랜덤 초기화한 채 고정해도 학습이 되지 않습니다. 반면 $$h$$의 학습률을 줄이지 않고 고정 학습률로 두면 오히려 조금 더 좋아졌는데, $$h$$가 최신 표현에 계속 적응해야 하기 때문이라는 해석입니다.

### 배치 크기와 BN

- **배치 크기**: 64~4096 범위에서 성능이 크게 변하지 않았고, 256이 기본값입니다. negative가 없어 큰 배치가 필요 없으므로 LARS 대신 일반 SGD를 씁니다.
- **BatchNorm**: MLP에서 BN을 모두 빼면 성능이 34.6%로 크게 떨어지지만 붕괴하지는 않습니다. BN은 최적화를 돕는 역할이고 붕괴 방지와는 별개라는 것입니다.
- **유사도 함수와 대칭 손실**: 코사인 대신 cross-entropy를 써도, 대칭 대신 한쪽 손실만 써도 붕괴 없이 학습됩니다. 성능 차이는 있지만 핵심 요인은 아닙니다.

## 3. 가설: EM 알고리즘 같은 교대 최적화

저자들은 SimSiam이 사실 두 변수를 번갈아 최적화하는 것이라는 가설을 제시합니다.

$$\mathcal{L}(\theta, \eta) = \mathbb{E}_{x, \mathcal{T}}\left[\left\lVert \mathcal{F}_\theta(\mathcal{T}(x)) - \eta_x \right\rVert_2^2\right]$$

$$\mathcal{F}_\theta$$는 인코더, $$\mathcal{T}$$는 augmentation, $$\eta_x$$는 이미지 $$x$$마다 하나씩 두는 "표현 목표값"입니다. k-means처럼 두 단계를 번갈아 풉니다.

1. $$\eta$$를 고정하고 $$\theta$$를 업데이트합니다. 이때 $$\eta$$는 상수이므로 경사가 흐르지 않습니다. **이것이 stop-gradient입니다.**
2. $$\theta$$를 고정하고 $$\eta$$를 풀면 $$\eta_x = \mathbb{E}_\mathcal{T}[\mathcal{F}_\theta(\mathcal{T}(x))]$$, 즉 augmentation에 대한 평균 표현입니다.

SimSiam은 이 기댓값을 augmentation 한 번으로 근사한 것이고, predictor $$h$$는 그 근사에서 빠진 **augmentation 분포에 대한 기댓값을 학습으로 메워 주는** 역할로 해석됩니다. 저자들은 실제로 여러 스텝 동안 $$\eta$$를 고정해 두는 변형이나, $$\eta$$를 이동 평균으로 근사하면 predictor 없이도 학습되는 실험으로 이 가설을 뒷받침합니다. 다만 붕괴가 왜 이런 교대 최적화에서 일어나지 않는지까지는 완전히 증명하지 못했다고 밝힙니다.

## 4. 실험 결과

ResNet-50, ImageNet 선형 평가 top-1 비교입니다. 비교 방법들은 모두 저자들이 ResNet-50, 224×224 view 두 개라는 같은 조건에서 다시 구현해 돌린 결과입니다.

| 방법 | negative | 모멘텀 인코더 | 100 epoch |
|---|---|---|---|
| SimCLR | O | X | 66.5 |
| MoCo v2 | O | O | 67.4 |
| BYOL | X | O | 66.5 |
| **SimSiam** | X | X | **68.1** |

짧게 학습할 때는 가장 단순한 SimSiam이 가장 좋았고, 800 epoch에서는 71.3%로 BYOL보다는 낮지만 경쟁력 있는 수준입니다. 배치 256, 일반 SGD로 학습한 결과라는 점이 의미가 큽니다. COCO, VOC 검출·분할 전이에서도 다른 방법과 비슷한 성능을 냈습니다.

## 5. 네 논문을 한 줄로 이어 보기

논문은 기존 방법들을 SimSiam과의 차이로 정리합니다.

- **SimCLR** = SimSiam + negative − stop-gradient − predictor
- **BYOL** = SimSiam + 모멘텀 인코더
- **SwAV** = SimSiam + 온라인 클러스터링 − predictor

![Siamese 구조 비교. SimCLR, BYOL, SwAV, SimSiam (출처: Chen & He, 2020, Fig. 3)]({{ '/assets/images/2023-05-23-paper-review-simsiam/siamese-architectures-comparison.png' | relative_url }})

MoCo에서 시작해 SimCLR, BYOL, SimSiam까지 읽어 보면 장치가 점점 줄어드는 흐름이 보입니다. MoCo는 negative 사전을 크게 만드는 데, SimCLR는 augmentation과 head를 다듬는 데, BYOL은 negative를 없애는 데, SimSiam은 남은 장치 중 무엇이 꼭 필요한지 가려내는 데 집중했습니다. 결론은 "Siamese 구조 자체가 augmentation 불변 표현을 배우는 귀납 편향이고, 붕괴만 stop-gradient로 막으면 된다"입니다.
