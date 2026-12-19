---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 25차 Reinforcement Learning 1"
date: 2022-02-13 16:00:00 +0900
description: "인공지능 25차. 강화학습의 agent·environment·reward 구조와 sparse reward, value function과 policy, Q-learning의 재귀식·discounted reward·temporal difference 업데이트, ε-greedy를 쓰는 Q-learning 알고리즘을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝]
math: true
---

2022년 2월 13일

25차는 마지막 주제인 **강화학습**입니다. 이번 시간에는 기본 개념과 **Q-learning**을 다룹니다. 시작할 때 기말 프로젝트 주제가 추천 시스템이라는 공지가 있었습니다.

## 1. 세 가지 학습 패러다임

| 패러다임      | 데이터            | 목표                        | 예                    |
| ------------- | ----------------- | --------------------------- | --------------------- |
| Supervised    | $$(x, y)$$        | $$x \to y$$ 함수 학습       | 분류, 회귀            |
| Unsupervised  | 레이블 없는 $$x$$ | 숨은 구조 학습              | 클러스터링, 차원 축소 |
| Reinforcement | 환경과의 상호작용 | 보상을 최대화하는 행동 학습 |                       |

## 2. 강화학습의 구조와 특징

Agent가 상태 $$s_t$$에서 행동 $$a_t$$를 하면, 환경이 보상 $$r_t$$와 다음 상태를 돌려줍니다.

- **Trial and error**: 행동 → 보상 → 행동 수정을 반복합니다. 학습 데이터를 agent가 스스로 고르는 셈입니다.
- **Sparse / delayed reward**: supervised처럼 샘플마다 정답이 있는 게 아니라, 보상이 드물고 늦게 옵니다(예: 마지막에만 $$-T$$).
- **보상 설계**: 보상이 "-(걸린 시간)"이라면, 끝에 $$-T$$를 한 번 주는 것보다 매 스텝 -1을 주는 편이 더 촘촘한 신호가 됩니다.

## 3. Value function과 Policy

총 보상은 $$R_t = r_{t+1} + r_{t+2} + \cdots$$입니다.

- 상태 가치: $$V(s) = E[r_{t+1} + r_{t+2} + \cdots \mid s_t = s]$$
- 상태-행동 가치: $$Q(s, a) = E[r_{t+1} + r_{t+2} + \cdots \mid a_t = a, s_t = s]$$
- **Policy** $$\pi$$: 상태 → 행동. 최적 정책은 $$\pi^*(s) = \arg\max_a Q(s, a)$$

예를 들어 상태 (1,1)에서 $$Q((1,1), \text{RIGHT}) = 0.5$$가 가장 크면 $$\pi^*((1,1)) = \text{RIGHT}$$입니다.

## 4. Q-learning

Q는 재귀적으로 쓸 수 있습니다: $$Q(s, a) = r + \max_{a'} Q(s', a')$$

**16개 상태, 4개 행동(U, D, L, R) 그리드 예제**: 초기 Q는 모두 0이고 $$s_{15}$$에 도착할 때만 보상 1을 받습니다.

- $$Q(s_0, R) = 0 + \max\{0, 0, 0, 0\} = 0$$
- $$Q(s_{14}, R) = 1 + 0 = 1$$
- $$Q(s_{13}, R) = 0 + \max\{0, 0, 1, 0\} = 1$$

이렇게 목표에서 거꾸로 값이 전파됩니다. 그런데 이대로면 먼 길과 가까운 길의 값이 같아집니다.

- **Discounted reward**: $$Q(s, a) = r + \gamma\max_{a'} Q(s', a')$$. 목표에서 k스텝 떨어지면 값이 $$\gamma^k$$로 작아져 짧은 경로를 선호합니다.
- **Temporal difference**: 한 번에 덮어쓰지 않고 조금씩 갱신합니다.

$$Q(s, a) \leftarrow Q(s, a) + \alpha\left[r + \gamma\max_{a'} Q(s', a') - Q(s, a)\right]$$

## 5. Q-learning 알고리즘

```text
모든 s, a에 대해 Q(s, a) ← 0
Q가 수렴할 때까지:
    s 초기화
    s가 terminal이 될 때까지:
        v ~ Uniform(0, 1)
        if v < ε: a = 랜덤 행동          # exploration
        else:     a = argmax_a' Q(s, a') # exploitation
        a를 수행하고 보상 r, 새 상태 s'을 관찰
        Q(s, a) ← Q(s, a) + α[r + γ max_a' Q(s', a') − Q(s, a)]
        s ← s'
```

학습할 때는 **ε-greedy**로 exploration(새로운 행동 시도)과 exploitation(아는 최선의 행동)의 균형을 맞추고, 테스트할 때는 $$\pi^*(s) = \arg\max_a Q(s, a)$$로 행동합니다.
