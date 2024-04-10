---
layout: post
title: "[논문리뷰] Soft Actor-Critic: Off-Policy Maximum Entropy Deep RL with a Stochastic Actor (SAC)"
date: 2024-04-10 12:00:00 +0900
description: "보상과 함께 정책의 엔트로피도 최대화하는 SAC를 정리했습니다. 최대 엔트로피 목적 함수, soft policy iteration과 수렴 보장, soft Q·V·정책 네트워크의 손실, 재매개변수화와 tanh squashing, 두 Q 함수, MuJoCo 실험 결과와 이후 온도 자동 조절까지 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 강화학습 ]
image: assets/images/2024-04-10-paper-review-sac/training-curves-benchmarks.png
math: true
---

2024년 4월 10일 · @gongsoonyee

DQN은 행동이 몇 개뿐인 Atari 게임에서는 잘 되지만, 로봇 관절처럼 **연속 행동 공간**에서는 $$\max_a Q(s,a)$$를 매번 구할 수 없습니다. 이 글은 연속 제어에서 표준처럼 쓰이게 된 **Soft Actor-Critic(SAC)**을 정리합니다.

| 항목 | 내용 |
|---|---|
| 학회 | ICML 2018 |
| 저자 | Tuomas Haarnoja, Aurick Zhou, Pieter Abbeel, Sergey Levine |
| arXiv | [1801.01290](https://arxiv.org/abs/1801.01290) |
| 핵심 | 최대 엔트로피 목적 함수 + off-policy actor-critic + 확률적 정책 |

## 1. 문제 의식: 샘플 효율과 안정성

당시 딥 강화학습으로 연속 제어를 할 때는 두 가지가 발목을 잡았습니다.

- **샘플 효율이 낮습니다.** TRPO, PPO 같은 on-policy 방법은 정책이 바뀔 때마다 새 데이터를 모아야 해서, 간단한 과제에도 수백만 스텝이 필요합니다.
- **하이퍼파라미터에 민감합니다.** off-policy인 DDPG는 데이터를 재사용해 효율이 좋지만, 결정론적 정책과 Q 함수가 서로 얽혀 학습이 불안정하고 설정에 따라 결과가 크게 흔들립니다.

SAC는 off-policy로 데이터를 재사용하면서도, **확률적 정책과 엔트로피 최대화**로 안정성을 얻으려는 방법입니다.

## 2. 최대 엔트로피 강화학습

일반적인 강화학습은 기대 보상의 합만 최대화합니다. SAC는 여기에 각 상태에서의 **정책 엔트로피**를 더합니다.

$$J(\pi) = \sum_{t=0}^{T} \mathbb{E}_{(s_t,a_t)\sim\rho_\pi}\left[\, r(s_t,a_t) + \alpha\, \mathcal{H}(\pi(\cdot \mid s_t)) \,\right]$$

$$\mathcal{H}(\pi(\cdot\mid s)) = -\mathbb{E}_{a\sim\pi}[\log \pi(a\mid s)]$$는 정책이 얼마나 고르게 행동을 고르는지를 나타내고, **온도(temperature)** $$\alpha$$가 보상과 엔트로피의 비중을 정합니다. $$\alpha \to 0$$이면 일반 강화학습과 같습니다.

엔트로피를 더하면 좋은 점은 세 가지입니다.

- **탐험을 넓게 합니다.** 보상이 비슷한 행동이 여러 개면 하나로 쏠리지 않고 골고루 시도합니다.
- **여러 해법을 기억합니다.** 거의 최적인 행동이 여러 개일 때 그중 하나만 남기지 않습니다.
- **학습이 빨라지고 안정적입니다.** 논문 실험에서 기존 방법보다 시드별 편차가 작았습니다.

## 3. Soft Policy Iteration

먼저 표 방식에서 이론을 세웁니다. 엔트로피 항이 들어간 **soft Q 함수**는 다음 벨만 연산자로 평가합니다.

$$\mathcal{T}^\pi Q(s_t,a_t) = r(s_t,a_t) + \gamma\, \mathbb{E}_{s_{t+1}}\left[ V(s_{t+1}) \right], \qquad V(s_t) = \mathbb{E}_{a_t\sim\pi}\left[ Q(s_t,a_t) - \log\pi(a_t\mid s_t) \right]$$

(편의상 $$\alpha$$를 보상 크기에 흡수해 $$\alpha=1$$로 씁니다.)

1. **Soft policy evaluation**: $$\mathcal{T}^\pi$$를 반복 적용하면 $$Q$$가 $$Q^\pi$$에 수렴합니다.
2. **Soft policy improvement**: 정책을 $$Q$$의 지수에 비례하는 분포에 가장 가깝게 바꿉니다.

$$\pi_{\text{new}} = \arg\min_{\pi'\in\Pi} D_{\mathrm{KL}}\left( \pi'(\cdot\mid s_t) \,\middle\Vert\, \frac{\exp(Q^{\pi_{\text{old}}}(s_t,\cdot))}{Z^{\pi_{\text{old}}}(s_t)} \right)$$

$$\Pi$$는 가우시안처럼 다루기 쉬운 정책 집합입니다. 논문은 이렇게 바꾼 정책의 soft Q 값이 이전 정책보다 작아지지 않음을 보이고, 두 단계를 번갈아 반복하면 $$\Pi$$ 안의 최적 정책으로 수렴함을 증명합니다(soft policy iteration).

## 4. Soft Actor-Critic 알고리즘

큰 연속 공간에서는 평가를 끝까지 반복할 수 없으므로, 두 단계를 신경망과 SGD로 번갈아 한 스텝씩 근사합니다. 원래 논문은 네트워크 세 종류를 씁니다.

| 네트워크 | 기호 | 역할 |
|---|---|---|
| 상태가치 | $$V_\psi(s)$$ | soft 가치 추정, 타깃 네트워크 $$V_{\bar\psi}$$를 둠 |
| soft Q | $$Q_\theta(s,a)$$ | 두 개를 학습해 작은 값을 사용 |
| 정책 | $$\pi_\phi(a\mid s)$$ | 평균과 표준편차를 출력하는 가우시안 |

**가치 네트워크 손실**: 현재 정책에서 뽑은 행동으로 $$V$$의 정의를 맞춥니다. replay buffer $$\mathcal{D}$$에서 상태를 뽑습니다.

$$J_V(\psi) = \mathbb{E}_{s_t\sim\mathcal{D}}\left[ \tfrac{1}{2}\left( V_\psi(s_t) - \mathbb{E}_{a_t\sim\pi_\phi}\left[ Q_\theta(s_t,a_t) - \log\pi_\phi(a_t\mid s_t) \right] \right)^2 \right]$$

**Q 네트워크 손실**: 벨만 오차를 줄입니다. 타깃에는 천천히 따라오는 $$V_{\bar\psi}$$를 씁니다.

$$J_Q(\theta) = \mathbb{E}_{(s_t,a_t)\sim\mathcal{D}}\left[ \tfrac{1}{2}\left( Q_\theta(s_t,a_t) - \left( r(s_t,a_t) + \gamma\, \mathbb{E}_{s_{t+1}}[V_{\bar\psi}(s_{t+1})] \right) \right)^2 \right]$$

**정책 손실**: 위의 KL을 줄이는 것과 같습니다.

$$J_\pi(\phi) = \mathbb{E}_{s_t\sim\mathcal{D},\, \epsilon_t\sim\mathcal{N}}\left[ \log\pi_\phi(f_\phi(\epsilon_t;s_t)\mid s_t) - Q_\theta(s_t, f_\phi(\epsilon_t;s_t)) \right]$$

### 재매개변수화와 tanh squashing

정책 손실을 미분하려면 샘플링을 통과해 기울기가 흘러야 합니다. 그래서 행동을 **$$a_t = f_\phi(\epsilon_t; s_t) = \tanh(\mu_\phi(s_t) + \sigma_\phi(s_t)\odot\epsilon_t)$$**, $$\epsilon_t\sim\mathcal{N}(0,I)$$로 만듭니다(reparameterization trick). $$\tanh$$는 행동을 $$[-1,1]$$ 범위로 묶어 주고, 그만큼 확률 밀도가 바뀌므로 로그 확률에 보정 항을 더합니다.

$$\log\pi(a\mid s) = \log\mu(u\mid s) - \sum_{i}\log\left(1-\tanh^2(u_i)\right), \qquad u = \mu_\phi(s) + \sigma_\phi(s)\odot\epsilon$$

### 두 개의 Q 함수

Q 함수를 하나만 쓰면 값이 부풀려지는 **과대추정 편향**이 정책 학습을 망칩니다. SAC는 Q 네트워크 두 개를 따로 학습하고, 가치·정책 손실에는 **둘 중 작은 값**을 씁니다(같은 시기의 TD3와 같은 아이디어). 논문은 이것이 특히 어려운 과제에서 학습 속도를 높인다고 보고합니다.

### 전체 흐름

```python
for each iteration:
    for each environment step:
        a ~ pi_phi(a | s)                          # 확률적 정책으로 행동
        s_next, r = env.step(a)
        D.add(s, a, r, s_next)
    for each gradient step:
        batch = D.sample()
        psi    -= lr * grad(J_V)                   # 가치
        theta_i -= lr * grad(J_Q(theta_i)), i=1,2  # 두 Q
        phi    -= lr * grad(J_pi)                  # 정책
        psi_bar = tau * psi + (1 - tau) * psi_bar  # 타깃 천천히 갱신
```

주요 하이퍼파라미터는 모든 과제에 같게 썼습니다. Adam 학습률 $$3\times10^{-4}$$, replay buffer $$10^6$$, 은닉층 2개(256 유닛), 배치 256, 타깃 갱신 $$\tau=0.005$$, $$\gamma=0.99$$입니다. 과제별로 바꾼 것은 보상 스케일(=온도의 역수) 하나입니다.

## 5. 실험 결과

OpenAI Gym과 rllab의 MuJoCo 과제(Hopper, Walker2d, HalfCheetah, Ant, Humanoid)에서 DDPG, PPO, Soft Q-learning(SQL), TD3와 비교했습니다.

![연속 제어 벤치마크 여섯 과제에서 SAC, DDPG, PPO, SQL, TD3의 학습 곡선 (출처: Haarnoja et al., 2018, Fig. 1)]({{ '/assets/images/2024-04-10-paper-review-sac/training-curves-benchmarks.png' | relative_url }})

- 쉬운 과제에서는 다른 방법과 비슷하거나 빠르게 학습했고, **Ant, Humanoid처럼 어려운 과제에서는 차이가 크게** 났습니다. DDPG는 Ant-v1, Humanoid-v1, Humanoid(rllab, 21차원 행동)에서 전혀 진전이 없었습니다. PPO는 고차원 과제에서 안정적으로 학습하려면 배치가 커야 해서 SAC보다 훨씬 느렸고, SQL은 모든 과제를 학습했지만 SAC보다 느리고 최종 성능도 낮았습니다.
- 같은 설정으로 시드를 바꿔 돌렸을 때 **결과 편차가 작았습니다.** DDPG는 같은 과제에서도 시드에 따라 결과가 크게 달랐습니다.
- **Ablation**: 확률적 정책을 결정론적 정책으로 바꾸면 성능 편차가 크게 늘었습니다. 평가할 때는 평균 행동을 쓰는 편이 샘플링보다 점수가 높았습니다. 보상 스케일이 너무 작으면 정책이 거의 무작위가 되고, 너무 크면 탐험이 부족해 성능이 떨어졌습니다. 이 값이 사실상 유일하게 조정이 필요한 하이퍼파라미터였습니다.

## 6. 이후: 온도 자동 조절

보상 스케일을 과제마다 맞춰야 한다는 점은 실용상 불편합니다. 같은 저자들의 후속 논문 *Soft Actor-Critic Algorithms and Applications*(arXiv [1812.05905](https://arxiv.org/abs/1812.05905))는 두 가지를 바꿨습니다.

- 온도 $$\alpha$$를 **자동으로 조절**합니다. 정책의 평균 엔트로피가 목표값(보통 $$-\dim(\mathcal{A})$$) 이상이 되도록 하는 제약 문제로 바꾸고, $$\alpha$$를 손실로 함께 학습합니다.

$$J(\alpha) = \mathbb{E}_{a_t\sim\pi_t}\left[ -\alpha\log\pi_t(a_t\mid s_t) - \alpha\bar{\mathcal{H}} \right]$$

- 별도의 가치 네트워크 $$V_\psi$$를 없애고, 두 Q 네트워크의 타깃 네트워크로 바로 타깃을 계산합니다.

지금 라이브러리에서 쓰는 SAC는 대부분 이 후속 버전입니다. 실제 4족 보행 로봇과 로봇 손 조작을 실물에서 학습한 결과도 이 논문에 실렸습니다.

## 7. 정리

- SAC는 보상과 정책 엔트로피를 함께 최대화하는 **최대 엔트로피 강화학습**을 off-policy actor-critic으로 구현했습니다.
- 표 방식에서 soft policy iteration의 수렴을 보이고, 이를 신경망 세 종류(가치, Q 두 개, 정책)로 근사했습니다.
- 재매개변수화와 tanh squashing으로 연속 행동의 확률적 정책을 학습하고, 두 Q 중 작은 값으로 과대추정을 줄였습니다.
- DDPG보다 안정적이고 PPO보다 샘플 효율이 좋아, 연속 제어의 기본 베이스라인이 되었습니다.

DQN이 이산 행동에서 Q-learning을 신경망으로 확장했다면, SAC는 연속 행동에서 off-policy 학습을 안정적으로 만든 방법입니다. 다음 글의 HER는 보상이 거의 주어지지 않는 로봇 조작 과제를 다룹니다.

**키워드**: Soft Actor-Critic, maximum entropy RL, soft policy iteration, off-policy, stochastic policy, reparameterization trick, clipped double Q, temperature, MuJoCo
