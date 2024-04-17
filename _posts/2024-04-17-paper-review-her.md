---
layout: post
title: "[논문리뷰] Hindsight Experience Replay (HER)"
date: 2024-04-17 12:00:00 +0900
description: "보상이 거의 없는 목표 달성 과제에서, 실패한 에피소드를 '실제로 도달한 곳이 목표였다면'으로 다시 써서 학습하는 HER를 정리했습니다. 목표 조건 정책과 희소 보상, 목표 재설정 전략, bit-flipping 실험과 Fetch 로봇 조작 결과, 보상 설계와의 비교를 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 강화학습, 로보틱스 ]
image: assets/images/2024-04-17-paper-review-her/fetch-tasks.png
math: true
---

2024년 4월 17일 · @gongsoonyee

DQN과 SAC는 보상이 자주 주어지는 환경에서 잘 동작합니다. 하지만 로봇이 물체를 집어 목표 위치에 놓는 과제처럼 **성공했을 때만 보상이 있는** 환경에서는, 우연히 성공할 때까지 학습할 신호가 거의 없습니다. 이 글은 이 문제를 아주 단순한 발상으로 푼 **Hindsight Experience Replay(HER)**를 정리합니다.

| 항목 | 내용 |
|---|---|
| 학회 | NeurIPS 2017 |
| 저자 | Marcin Andrychowicz 외 (OpenAI) |
| arXiv | [1707.01495](https://arxiv.org/abs/1707.01495) |
| 핵심 | 실패한 경험을 "다른 목표의 성공"으로 다시 라벨링해 replay buffer에 추가 |

## 1. 문제 의식: 희소 보상

강화학습을 실제 로봇에 쓸 때 가장 손이 많이 가는 부분은 **보상 설계(reward shaping)**입니다. "물체를 목표에 놓으면 +1"만 주면 신호가 너무 드물고, "그리퍼와 물체 사이 거리의 음수"처럼 촘촘한 보상을 만들려면 과제마다 전문 지식과 시행착오가 필요합니다. 잘못 설계하면 에이전트가 의도와 다른 행동으로 보상만 챙기기도 합니다.

사람은 실패에서도 배웁니다. 하키 퍽을 골대 오른쪽으로 빗나가게 쳤다면 "조금 더 왼쪽으로 쳐야 한다"를 배우고, 동시에 "이렇게 치면 저 오른쪽 지점에 간다"는 것도 배웁니다. HER는 이 두 번째 배움을 강화학습에 넣습니다.

## 2. 목표 조건 강화학습

HER는 **여러 목표를 다루는(multi-goal)** 설정에서 동작합니다.

- 목표 $$g \in \mathcal{G}$$마다 "달성했는가"를 판정하는 함수가 있습니다. 예를 들어 물체 위치 $$s_{\text{object}}$$가 목표 위치 $$g$$에서 $$\epsilon$$ 안이면 달성입니다.
- 보상은 **이진 희소 보상**입니다. 달성하지 못하면 $$-1$$, 달성하면 $$0$$입니다.

$$r_g(s,a) = -\left[\, \lVert f(s) - g \rVert > \epsilon \,\right]$$

- 정책과 Q 함수는 상태와 목표를 함께 입력으로 받습니다: $$\pi(s \Vert g)$$, $$Q(s, a, g)$$. 이를 universal value function approximator(UVFA)라고 부릅니다.

이렇게 하면 한 네트워크가 여러 목표를 동시에 배울 수 있고, 어떤 상태든 "그 상태에 도달하는 것"을 목표로 삼을 수 있습니다.

## 3. Hindsight Experience Replay

알고리즘은 off-policy 강화학습(논문에서는 DDPG, bit-flipping에서는 DQN)에 몇 줄을 더하는 것뿐입니다.

1. 목표 $$g$$를 받고 에피소드 $$s_0, s_1, \dots, s_T$$를 진행합니다.
2. 각 전이 $$(s_t, a_t, r_t, s_{t+1})$$를 원래 목표 $$g$$와 함께 replay buffer에 저장합니다. 대부분 $$r_t=-1$$입니다.
3. 추가로, **다른 목표 $$g'$$를 골라 같은 전이를 한 번 더 저장**합니다. 이때 보상은 $$g'$$ 기준으로 다시 계산합니다: $$r' = r_{g'}(s_t, a_t)$$.
4. 평소처럼 replay buffer에서 미니배치를 뽑아 학습합니다.

$$g'$$로 에피소드에서 **실제로 도달한 상태**를 고르면, 원래 목표로는 실패였던 에피소드가 $$g'$$ 기준으로는 성공이 되어 $$r'=0$$인 전이가 생깁니다. 보상 함수를 바꾸지 않고도 학습 신호가 생기는 것입니다.

```python
for episode in range(num_episodes):
    g = sample_goal()
    trajectory = run_episode(policy, g)                  # s_0, a_0, ..., s_T
    for t, (s, a, s_next) in enumerate(trajectory):
        D.add(s, a, reward(s_next, g), s_next, g)        # 원래 목표
        for g_new in sample_goals(trajectory, t, k=4):   # 추가 목표 (future 전략)
            D.add(s, a, reward(s_next, g_new), s_next, g_new)
    for _ in range(num_updates):
        train_on(D.sample())                             # DDPG / DQN 업데이트
```

### 추가 목표를 고르는 전략

| 전략 | 추가 목표 $$g'$$ |
|---|---|
| final | 그 에피소드의 마지막 상태 |
| future | 같은 에피소드에서 **이 전이 이후** 도달한 상태 중 $$k$$개 |
| episode | 같은 에피소드에서 도달한 아무 상태 중 $$k$$개 |
| random | 지금까지 겪은 전체 경험에서 아무 상태 중 $$k$$개 |

실험에서는 random을 뺀 모든 전략이 pushing과 pick-and-place를 거의 완벽하게 풀었고, **future 전략에 $$k=4$$ 또는 $$8$$**일 때 가장 좋았습니다. sliding을 거의 완벽하게 푼 것은 future 전략뿐이었습니다. $$k$$를 8보다 크게 하면 원래 목표로 저장한 데이터 비율이 너무 낮아져 오히려 성능이 떨어졌습니다. 이후 구현은 대부분 future, $$k=4$$를 기본값으로 씁니다.

## 4. 실험

### Bit-flipping

$$n$$비트짜리 이진 벡터에서, 한 번에 비트 하나를 뒤집어 목표 벡터를 만들면 성공인 장난감 환경입니다. 성공하면 0, 아니면 $$-1$$을 받습니다. 무작위로 탐험해서는 목표에 도달할 확률이 $$2^{-n}$$ 수준이라 $$n$$이 커지면 보상을 볼 수가 없습니다.

- DQN만 쓰면 $$n \le 13$$까지만 풀었습니다. 논문은 $$n > 40$$이면 일반적인 강화학습은 $$-1$$ 말고 다른 보상을 아예 볼 수 없어 실패할 수밖에 없다고 설명합니다.
- DQN + HER는 **50비트까지** 거의 항상 풀었습니다.
- 저자들은 VIME, count 기반 탐험, bootstrapped DQN 같은 탐험 기법도 여기서는 도움이 되지 않는다고 봅니다. 방문하는 상태가 다양하지 않아서가 아니라, 상태 공간이 너무 커서 탐험으로는 목표에 닿을 수 없기 때문입니다.

### Fetch 로봇 조작

MuJoCo로 시뮬레이션한 7자유도 Fetch 로봇팔로 세 과제를 학습했습니다.

| 과제 | 내용 |
|---|---|
| Pushing | 테이블 위 상자를 밀어 목표 위치로 옮기기 |
| Sliding | 퍽을 쳐서 그리퍼가 닿지 않는 먼 목표까지 미끄러뜨리기 |
| Pick-and-place | 상자를 집어 공중의 목표 위치에 놓기 |

![위에서부터 pushing, sliding, pick-and-place 과제. 빨간 공이 목표 위치다 (출처: Andrychowicz et al., 2017, Fig. 2)]({{ '/assets/images/2024-04-17-paper-review-her/fetch-tasks.png' | relative_url }})

- 성공 기준은 에피소드가 끝날 때 물체와 목표 사이 거리가 7cm(pushing, pick-and-place) 또는 20cm(sliding) 이내인 것입니다.
- DDPG만으로는 세 과제 중 하나도 풀지 못했고, count 기반 탐험을 더한 DDPG도 sliding에서 약간 진전이 있었을 뿐입니다. **DDPG + HER는 세 과제를 거의 완벽하게** 풀었습니다.
- 목표가 하나뿐인 경우에도 HER가 도움이 됐습니다. 여러 목표로 학습하는 것이 단일 목표 학습보다 오히려 빨랐습니다.
- Pick-and-place는 학습 에피소드의 절반을 상자를 그리퍼에 쥔 상태에서 시작하게 했습니다.
- 시뮬레이션에서 학습한 pick-and-place 정책(future, $$k=4$$)을 추가 학습 없이 **실제 Fetch 로봇에 옮겼습니다.** 상자 위치는 로봇 머리 카메라 이미지로 따로 학습한 CNN이 추정했습니다. 처음에는 5번 중 2번 성공했는데, 시뮬레이션의 정확한 상태로만 학습해 위치 추정 오차에 약했기 때문입니다. 관측에 표준편차 1cm의 가우시안 노이즈를 넣어 다시 학습하자 5번 모두 성공했습니다.

![목표가 여러 개인 설정에서 세 과제의 학습 곡선. DDPG, count 기반 탐험을 더한 DDPG, DDPG+HER를 비교한다 (출처: Andrychowicz et al., 2017, Fig. 3)]({{ '/assets/images/2024-04-17-paper-review-her/multi-goal-learning-curves.png' | relative_url }})

### 보상 설계와의 비교

"그리퍼-물체, 물체-목표 거리"로 만든 촘촘한 보상을 DDPG(HER 유무 모두)에 줘 봤더니, **어느 쪽도 과제를 풀지 못했습니다.** 저자들은 촘촘한 보상이 최종 목표와 어긋나 있거나, 물체를 건드리지 않는 소극적 행동을 오히려 장려했다고 해석합니다. 희소 보상에 HER를 쓰는 편이 보상 설계보다 나았다는 결과입니다.

## 5. 왜 동작하는가

- **암묵적인 커리큘럼**: 처음에는 "로봇이 우연히 간 곳"처럼 쉬운 목표로 성공 경험을 쌓고, 정책이 나아질수록 도달하는 상태가 다양해지면서 점점 어려운 목표를 배웁니다. 커리큘럼을 따로 설계하지 않아도 됩니다.
- **off-policy이기 때문에 가능합니다**: 다시 라벨링한 경험은 $$g'$$를 목표로 하는 정책이 모은 것이 아닙니다. 그래도 Q-learning 계열의 off-policy 학습은 어떤 정책의 데이터로도 배울 수 있으므로 문제가 없습니다. PPO 같은 on-policy 방법에는 그대로 쓸 수 없습니다.
- **목표 공간이 상태와 연결되어야 합니다**: "도달한 상태를 목표로 삼는다"는 발상이므로, 목표가 상태의 일부로 표현될 수 있어야 합니다. 목표를 상태로 표현할 수 없는 과제에는 바로 적용하기 어렵습니다.

## 6. 정리

- 희소 보상 목표 달성 과제에서, 실패한 에피소드를 실제로 도달한 상태를 목표로 다시 써 replay buffer에 넣으면 학습 신호가 생깁니다.
- 추가 목표는 같은 에피소드에서 이후 도달한 상태(future, $$k=4$$)로 고르는 것이 가장 좋았습니다.
- 어떤 off-policy 알고리즘에도 붙일 수 있고, 보상 설계 없이 Fetch 로봇의 밀기·미끄러뜨리기·집어 놓기를 학습해 실물 로봇까지 옮겼습니다.

Q-learning의 off-policy 성질이 DQN의 experience replay를 가능하게 했고, HER는 그 replay buffer에 들어가는 데이터를 다시 쓰는 방법입니다. Q-learning, DQN, SAC, HER를 차례로 읽어 보면 "과거 경험을 얼마나 잘 재사용하느냐"가 하나의 흐름으로 이어집니다.

**키워드**: Hindsight Experience Replay, sparse reward, goal-conditioned RL, UVFA, multi-goal, DDPG, bit-flipping, Fetch robot, reward shaping, implicit curriculum
