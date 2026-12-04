---
layout: post
title: "[논문리뷰] Q-learning (Watkins & Dayan, 1992)"
date: 2024-03-27 12:00:00 +0900
description: "환경 모델 없이 최적 행동가치함수를 배우는 Q-learning을 정리했습니다. MDP와 벨만 최적 방정식, Q-learning 갱신식과 off-policy 성질, 수렴 조건과 action-replay process를 이용한 증명 아이디어, 표 방식의 한계와 DQN으로 이어지는 흐름을 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 강화학습 ]
math: true
---

2024년 3월 27일 · @gongsoonyee

DQN 논문을 읽기 전에, 그 바탕이 되는 **Q-learning**부터 정리했습니다. Q-learning은 Watkins가 1989년 박사 논문 *Learning from Delayed Rewards*에서 제안했고, 1992년 Watkins와 Dayan이 *Machine Learning* 저널의 짧은 기술 노트 **"Q-learning"**에서 수렴을 엄밀하게 증명했습니다. 이 글은 1992년 논문을 중심으로 합니다.

| 항목 | 내용 |
|---|---|
| 저널 | Machine Learning 8권 (1992), 279–292쪽 |
| 저자 | Christopher J. C. H. Watkins, Peter Dayan |
| 핵심 | 환경 모델 없이, 행동가치함수 $$Q$$를 한 번의 경험마다 갱신해 최적 정책을 학습 |

## 1. 문제 설정: MDP와 행동가치함수

에이전트는 매 시점 상태 $$s$$에서 행동 $$a$$를 고르고, 보상 $$r$$을 받으며 다음 상태 $$s'$$로 넘어갑니다. 전이 확률 $$P(s' \mid s,a)$$와 보상 분포를 합쳐 **마르코프 결정 과정(MDP)**이라고 부릅니다. 목표는 할인 누적 보상 $$\sum_{t} \gamma^t r_t$$ ($$0 \le \gamma < 1$$)의 기댓값을 최대화하는 정책 $$\pi$$를 찾는 것입니다.

정책 $$\pi$$의 **행동가치함수**는 상태 $$s$$에서 행동 $$a$$를 한 뒤 $$\pi$$를 따를 때의 기대 누적 보상입니다.

$$Q^\pi(s,a) = \mathbb{E}\left[\, r + \gamma V^\pi(s') \,\middle\vert\, s, a \right]$$

최적 행동가치함수 $$Q^*$$는 **벨만 최적 방정식**을 만족합니다.

$$Q^*(s,a) = \mathbb{E}_{s'}\left[\, r + \gamma \max_{a'} Q^*(s',a') \,\middle\vert\, s,a \right]$$

$$Q^*$$를 알면 각 상태에서 $$\arg\max_a Q^*(s,a)$$를 고르는 것만으로 최적 정책이 됩니다. 문제는 $$P$$와 보상 분포를 모를 때 $$Q^*$$를 어떻게 구하느냐입니다. 동적 계획법(value iteration)은 모델을 알아야 하고, 모델을 먼저 추정하는 방법은 상태가 많으면 비용이 큽니다.

## 2. Q-learning 갱신식

Q-learning은 모델을 추정하지 않고 **경험 하나 $$(s_n, a_n, r_n, s'_n)$$마다** 표의 한 칸만 고칩니다.

$$Q_n(s_n,a_n) = (1-\alpha_n)\, Q_{n-1}(s_n,a_n) + \alpha_n \left[\, r_n + \gamma \max_{b} Q_{n-1}(s'_n, b) \,\right]$$

나머지 칸은 그대로 둡니다. 괄호 안은 "지금 받은 보상 + 다음 상태에서 가장 좋은 행동의 가치"라는 **한 단계 앞을 본 추정치(target)**이고, 학습률 $$\alpha_n$$만큼 기존 값을 그쪽으로 옮깁니다. 같은 식을 오차 형태로 쓰면 다음과 같습니다.

$$Q(s,a) \leftarrow Q(s,a) + \alpha \underbrace{\left[\, r + \gamma \max_{b} Q(s', b) - Q(s,a) \,\right]}_{\text{TD 오차}}$$

```python
Q = defaultdict(float)
for episode in range(num_episodes):
    s = env.reset()
    done = False
    while not done:
        a = epsilon_greedy(Q, s, epsilon)        # 탐험하며 행동 선택
        s_next, r, done = env.step(a)
        target = r if done else r + gamma * max(Q[s_next, b] for b in actions)
        Q[s, a] += alpha * (target - Q[s, a])    # 한 칸만 갱신
        s = s_next
```

### Off-policy라는 점

target에 들어가는 것은 실제로 다음에 고를 행동이 아니라 $$\max_b Q(s', b)$$, 즉 **탐욕 정책이 고를 행동**의 가치입니다. 그래서 경험을 모으는 정책(예: $$\epsilon$$-greedy)과 배우려는 정책(탐욕 정책)이 달라도 됩니다. 이것을 **off-policy** 학습이라고 합니다. 실제로 고른 다음 행동 $$a'$$의 $$Q(s',a')$$를 쓰는 SARSA는 on-policy입니다.

이 성질 덕분에 과거 정책이 모은 데이터를 다시 써도 되고, 나중에 DQN이 **experience replay**를 쓸 수 있었던 것도 Q-learning이 off-policy이기 때문입니다.

## 3. 수렴 정리

논문의 핵심 결과는 다음 정리입니다. 유한한 상태와 행동을 가진 MDP에서, 보상이 유계이고 학습률이 $$0 \le \alpha_n < 1$$일 때

$$\sum_{i=1}^{\infty} \alpha_{n^i(s,a)} = \infty, \qquad \sum_{i=1}^{\infty} \left[\alpha_{n^i(s,a)}\right]^2 < \infty \quad \text{(모든 } s, a\text{에 대해)}$$

를 만족하면, $$Q_n(s,a)$$는 모든 $$s,a$$에서 **확률 1로 $$Q^*(s,a)$$에 수렴**합니다. 여기서 $$n^i(s,a)$$는 $$(s,a)$$가 $$i$$번째로 갱신된 시점입니다.

조건을 풀어 쓰면 두 가지입니다.

- **모든 상태-행동 쌍을 무한히 자주 시도해야 합니다.** 첫 번째 합이 발산하려면 각 $$(s,a)$$가 무한히 갱신되어야 합니다. 탐험을 멈추면 안 된다는 뜻입니다.
- **학습률은 충분히 크되 점점 줄어야 합니다.** 예를 들어 $$(s,a)$$의 $$i$$번째 방문에 $$\alpha = 1/i$$를 쓰면 두 조건을 모두 만족합니다. 고정 학습률은 두 번째 조건을 만족하지 못합니다.

수렴하는 데 어떤 순서로 경험을 모으는지, 어떤 정책으로 탐험하는지는 상관없습니다. 모든 쌍을 계속 방문하기만 하면 됩니다.

## 4. 증명 아이디어: Action-Replay Process

증명의 핵심 도구는 **action-replay process(ARP)**라는 가상의 MDP입니다.

1. 지금까지 겪은 경험 $$(s_n, a_n, r_n, s'_n)$$을 카드처럼 시간순으로 쌓아 둡니다.
2. ARP에서 상태 $$s$$, 행동 $$a$$, 단계 $$n$$이 주어지면, 경험 더미를 위에서부터 거슬러 올라가며 $$(s,a)$$에 해당하는 카드를 찾습니다. 각 카드는 그 시점의 학습률 $$\alpha$$의 확률로 "재생"되어 그 카드의 보상과 다음 상태를 돌려주고, $$1-\alpha$$의 확률로 건너뜁니다.
3. 바닥까지 가면 초기값 $$Q_0(s,a)$$를 보상으로 받고 끝납니다.

이렇게 정의하면 **Q-learning이 계산한 $$Q_n(s,a)$$가 정확히 ARP의 최적 행동가치**가 됩니다. 남은 일은 $$n$$이 커질수록 ARP가 실제 MDP와 같아진다는 것을 보이는 것입니다. 학습률 조건 덕분에 깊은 단계에서 ARP의 전이 확률과 기대 보상이 실제 MDP의 값에 수렴하고, 할인율 $$\gamma<1$$ 덕분에 먼 미래의 차이는 무시할 만큼 작아집니다. 따라서 ARP의 최적값, 즉 $$Q_n$$도 $$Q^*$$에 수렴합니다.

1989년 박사 논문에서는 증명 개요만 있었고, 이 논문에서 ARP를 이용해 증명을 완성했습니다. 이후 확률적 근사 이론을 이용한 더 일반적인 증명(Jaakkola, Jordan, Singh 1994; Tsitsiklis 1994)이 나왔습니다.

## 5. 한계: 표에서 함수 근사로

정리는 $$Q$$를 **표(lookup table)**로 저장한다고 가정합니다. 논문은 다른 표현 방식에서는 Q-learning이 제대로 수렴하지 않을 수 있다는 점이 이미 Watkins(1989)에서 지적됐다고 밝힙니다. 논문 마지막에서는 할인 없이 흡수 상태(목표)가 있는 경우와 한 번에 여러 $$Q$$ 값을 고치는 경우까지 같은 결과가 성립하도록 증명을 확장하는 방법을 간단히 보여 주지만, TD($$\lambda$$)처럼 여러 스텝의 보상을 함께 쓰는 갱신은 이 증명으로 다루지 못한다고 적습니다.

- 상태가 많으면 표를 만들 수 없습니다. Atari 화면처럼 픽셀이 입력이면 상태 수는 사실상 무한합니다.
- 표 방식은 일반화가 없어서, 비슷한 상태라도 하나하나 따로 방문해야 합니다.
- 그렇다고 신경망 같은 비선형 함수 근사를 쓰면 수렴 보장이 사라지고, 실제로 발산하는 사례가 알려져 있었습니다.

DQN은 이 문제를 정면으로 다룹니다. 신경망으로 $$Q$$를 근사하되, experience replay로 샘플 간 상관을 깨고 학습을 안정시켰습니다. 다음 글에서 그 내용을 정리합니다.

## 6. 정리

- Q-learning은 모델 없이, 경험 하나마다 $$Q(s,a) \leftarrow Q(s,a) + \alpha[r + \gamma \max_b Q(s',b) - Q(s,a)]$$로 갱신합니다.
- target에 탐욕 정책의 가치를 쓰므로 off-policy이고, 덕분에 어떤 정책으로 모은 데이터로도 학습할 수 있습니다.
- 모든 상태-행동 쌍을 무한히 방문하고 학습률이 $$\sum\alpha=\infty$$, $$\sum\alpha^2<\infty$$를 만족하면, 표 방식 Q-learning은 확률 1로 $$Q^*$$에 수렴합니다.
- 함수 근사로 확장하면 이 보장이 사라지며, 그 간극을 메우려는 시도가 DQN입니다.

**키워드**: Q-learning, MDP, Bellman optimality equation, TD error, off-policy, convergence, action-replay process, tabular RL
