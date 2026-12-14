---
cover: "[딥러닝의기초및응용] 딥러닝"
layout: post
title: "[딥러닝의기초및응용] 16차_오토인코더와 GAN (2)"
date: 2022-12-15 12:00:00 +0900
description: "딥러닝의기초및응용 16차. l1 활동 규제와 KL 발산 희소 손실을 이용한 희소 오토인코더, KL 발산의 성질과 사용자 정의 규제 구현, 변이형 오토인코더(VAE)의 변분 추론·ELBO·잠재 손실·재매개변수화 트릭을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 딥러닝, Python ]
math: true
---

2022년 12월 15일 · @gongsoonyee

15차에 이어 오토인코더의 두 가지 변형을 봅니다. 코딩을 희소하게 만드는 **희소 오토인코더**와, 새 샘플을 만들어 내는 **변이형 오토인코더(VAE)**입니다.

## 1. 희소 오토인코더

손실에 규제 항을 더해 **코딩 층에서 활성화되는 뉴런 수를 줄이는** 방법입니다. 예를 들어 코딩 층 뉴런이 평균 5%만 활성화되도록 강제합니다. 적은 수의 뉴런 조합으로 입력을 재구성해야 하니, 각 뉴런이 쓸모 있는 특성 하나씩을 맡게 됩니다. 회의에서 한 달에 한 번만 말할 수 있다면 정말 중요한 말만 하게 되는 것과 비슷합니다.

간단한 방법은 세 가지를 조합하는 것입니다.

- 코딩 층에 시그모이드를 써서 값을 0~1로 제한합니다.
- 코딩 층을 크게(예: 300 유닛) 만듭니다.
- 코딩 층의 활성화 값에 $$\ell_1$$ 규제를 겁니다.

```python
sparse_l1_encoder = keras.models.Sequential([
    keras.layers.Flatten(input_shape=[28, 28]),
    keras.layers.Dense(100, activation="selu"),
    keras.layers.Dense(300, activation="sigmoid"),
    keras.layers.ActivityRegularization(l1=1e-3)])
sparse_l1_decoder = keras.models.Sequential([
    keras.layers.Dense(100, activation="selu", input_shape=[300]),
    keras.layers.Dense(28 * 28, activation="sigmoid"),
    keras.layers.Reshape([28, 28])])
```

`ActivityRegularization`은 입력을 그대로 내보내면서 훈련 손실에 입력의 절댓값 합을 더합니다(훈련 중에만 작동). $$\ell_2$$ 대신 $$\ell_1$$을 쓰는 이유는, $$\ell_2$$는 모든 값을 조금씩 줄이는 반면 $$\ell_1$$은 필요 없는 코딩을 0으로 만들고 중요한 것만 남기기 때문입니다.

결과를 보면 활성화 값의 약 96%가 0.1보다 작았고(전체 평균 0.02), 뉴런의 약 90%가 평균 활성화 0~0.1 사이였습니다.

## 2. KL 발산으로 희소 정도 조절하기

$$\ell_1$$ 규제는 희소하게 만들 뿐 "몇 %만 활성화"처럼 정확히 조절하지는 못합니다. 더 나은 방법은 훈련 반복마다 코딩 층 뉴런별로 배치의 **평균 활성화**를 재고, 목표 희소 정도와 다르면 벌칙을 주는 것입니다. 벌칙으로는 MAE나 MSE보다 그래디언트가 훨씬 강한 **KL 발산**을 씁니다.

### KL 발산

이산 확률 분포 P와 Q 사이의 KL 발산은

$$D_{KL}(P\Vert Q)=\sum_iP(i)\log\frac{P(i)}{Q(i)}$$

이고, 성질은 다음과 같습니다.

- 항상 $$D_{KL}\ge0$$이고, P = Q일 때만 0입니다.
- 비대칭입니다: $$D_{KL}(P\Vert Q)\ne D_{KL}(Q\Vert P)$$. 그래서 거리라고 부르지 않습니다.
- $$D_{KL}(P\Vert Q)=H(P,Q)-H(P)$$, 즉 교차 엔트로피에서 엔트로피를 뺀 값입니다. 분류에서 교차 엔트로피를 최소화하는 것은 P(정답)가 고정되어 있으니 KL 발산을 최소화하는 것과 같습니다.

뉴런이 활성화될 목표 확률을 p, 실제 평균 활성화를 q라고 하면

$$D_{KL}(p\Vert q)=p\log\frac pq+(1-p)\log\frac{1-p}{1-q}$$

입니다. 코딩 층의 뉴런마다 이 값을 구해 더하고, **희소 가중치**를 곱해 손실에 더합니다. 가중치가 너무 크면 재구성이 나빠지고, 너무 작으면 희소 목표를 무시하게 됩니다.

```python
K = keras.backend
kl_divergence = keras.losses.kullback_leibler_divergence

class KLDivergenceRegularizer(keras.regularizers.Regularizer):
    def __init__(self, weight, target=0.1):
        self.weight = weight
        self.target = target

    def __call__(self, inputs):
        mean_activities = K.mean(inputs, axis=0)
        return self.weight * (
            kl_divergence(self.target, mean_activities) +
            kl_divergence(1. - self.target, 1. - mean_activities))

kld_reg = KLDivergenceRegularizer(weight=0.05, target=0.1)
keras.layers.Dense(300, activation="sigmoid", activity_regularizer=kld_reg)   # 코딩 층
```

케라스의 `kullback_leibler_divergence`는 위 식의 한쪽 항만 계산하므로, p와 1−p 두 번 호출해 더합니다.

결과는 활성화 값의 약 70%가 0.1보다 작았고, 뉴런별 평균 활성화는 목표대로 0.1 근처에 모였습니다(약 90%가 0.1~0.2). $$\ell_1$$보다 목표에 맞게 조절된 모습입니다.

## 3. 변이형 오토인코더 (VAE)

Kingma와 Welling(2014)이 제안한 모델입니다. 일반 오토인코더가 입력마다 **값 하나**(결정론적 코딩)를 배운다면, VAE는 코딩의 **분포**를 배우고 거기서 샘플링합니다. 그래서 두 가지 성질이 있습니다.

- **확률적 오토인코더**: 훈련이 끝난 뒤에도 출력이 부분적으로 확률에 따라 정해집니다. 15차의 잡음 제거 오토인코더는 훈련 중에만 무작위성이 있었다는 점과 다릅니다.
- **생성 오토인코더**: 훈련 세트에서 뽑은 것 같은 새 샘플을 만들어 냅니다.

### 왜 변분 추론이 필요할까

잠재 변수 z에서 관측 x가 만들어진다고 보는 통계 모델에서, x를 보고 z를 추정하려면 베이즈 규칙을 씁니다.

$$p(z\mid x)=\frac{p(x\mid z)\,p(z)}{p(x)}$$

문제는 분모인 증거 $$p(x)=\int p(x\mid z)p(z)\,dz$$를 계산하기가 매우 어렵다는 것입니다. 베이즈 통계의 고질적인 문제로, 몬테카를로 방법이나 **변분 추론**으로 해결합니다.

변분 추론은 다루기 쉬운 분포족(예: 가우시안) $$q_\lambda(z\mid x)$$ 중에서 진짜 사후 분포 $$p(z\mid x)$$와 가장 가까운 것을 고릅니다.

$$q^*_\lambda=\arg\min_\lambda D_{KL}\left(q_\lambda(z\mid x)\Vert p(z\mid x)\right)$$

그런데 이 KL 발산에도 계산하기 어려운 $$p(z\mid x)$$가 들어 있습니다. 전개하면

$$D_{KL}\left(q_\lambda(z\mid x)\Vert p(z\mid x)\right)=\log p(x)-\text{ELBO}(\lambda)$$

가 되고, $$\log p(x)$$는 λ와 상관없는 상수입니다. 따라서 KL 발산을 최소화하는 것은 **ELBO**(evidence lower bound)를 최대화하는 것과 같습니다. KL이 0 이상이니 ELBO는 항상 $$\log p(x)$$보다 작거나 같아서 "증거의 하한"이라는 이름이 붙었습니다.

$$\text{ELBO}=\mathbb{E}_{q_\lambda(z\mid x)}\left[\log p(x\mid z)\right]-D_{KL}\left(q_\lambda(z\mid x)\Vert p(z)\right)$$

첫째 항은 코딩으로 입력을 얼마나 잘 재구성하는지, 둘째 항은 배운 코딩 분포가 사전 분포(가우시안으로 가정)와 얼마나 가까운지를 나타냅니다.

### 구조와 손실

인코더 신경망이 $$q_\phi(z\mid x)$$를, 디코더 신경망이 $$p_\theta(x\mid z)$$를 맡습니다. 인코더는 코딩을 바로 내놓는 대신 **평균 μ와 표준편차 σ**를 출력하고, 실제 코딩은 그 가우시안에서 샘플링합니다.

손실은 ELBO에 부호를 바꾼 것입니다.

$$\mathcal{L}(\theta,\phi;x)=-\mathbb{E}_{q_\phi(z\mid x)}\left[\log p_\theta(x\mid z)\right]+D_{KL}\left(q_\phi(z\mid x)\Vert p(z)\right)$$

- 첫째 항은 **재구성 손실**입니다.
- 둘째 항은 **잠재 손실**입니다. 코딩이 단순한 가우시안에서 뽑힌 것처럼 보이도록 강제하고, 코딩 층으로 넘어가는 정보의 양을 제한합니다.

### 재매개변수화 트릭

$$z\sim N(\mu,\sigma^2)$$에서 샘플링하는 과정은 미분할 수 없어서, 그대로는 역전파가 막힙니다. 그래서 식을 바꿉니다.

$$z=\mu+\sigma\odot\varepsilon,\qquad \varepsilon\sim N(0,I)$$

무작위성을 외부 변수 ε으로 옮기면, z는 μ와 σ에 대해 미분할 수 있는 식이 되어 역전파가 흐릅니다.

훈련하면 입력 분포가 아무리 복잡해도 코딩이 잠재 공간 안에서 점점 가우시안 샘플 군집처럼 모입니다. 그래서 훈련이 끝나면 **가우시안에서 무작위 코딩을 뽑아 디코더에 넣기만 하면** 새 샘플이 만들어집니다.

### 잠재 손실 계산식

사전 분포가 표준정규분포일 때 잠재 손실은 닫힌 형태로 계산됩니다(Doersch 2016).

$$\mathcal{L}_{latent}=-\frac12\sum_{i=1}^K\left(1+\log\sigma_i^2-\sigma_i^2-\mu_i^2\right)$$

K는 코딩 공간의 차원이고, $$\mu_i$$와 $$\sigma_i$$는 i번째 코딩 원소의 평균과 표준편차입니다. 실제로는 인코더가 σ 대신 $$\gamma=\log\sigma^2$$를 출력하게 하는 경우가 많습니다. 수치적으로 안정적이고 훈련도 빨라지기 때문입니다.

$$\mathcal{L}_{latent}=-\frac12\sum_{i=1}^K\left(1+\gamma_i-\exp(\gamma_i)-\mu_i^2\right)$$

> 강의 목차에는 이 뒤로 GAN이 이어지지만, 받은 강의 자료에는 GAN 부분이 들어 있지 않아 이 글은 VAE에서 마칩니다.
