---
image: assets/images/2024-04-03-paper-review-dqn/algorithm1-experience-replay.png
layout: post
title: "[논문리뷰] Playing Atari with Deep Reinforcement Learning (DQN)"
date: 2024-04-03 12:00:00 +0900
description: "원시 픽셀만 보고 Atari 게임을 학습한 최초의 딥 강화학습 모델 DQN을 정리했습니다. 딥러닝을 강화학습에 적용하기 어려운 이유, Q-network와 experience replay, 전처리·네트워크 구조, 실험 결과를 다룹니다."
categories: [ AI, Research ]
tags: [ 논문, 강화학습, 대학원 ]
math: true
---

2024년 4월 3일 · @gongsoonyee

대학원 세미나에서 발표한 **Playing Atari with Deep Reinforcement Learning**(DeepMind, 2013)을 정리했습니다. 흔히 **DQN**이라고 부르는 논문입니다.

한 줄로 요약하면, 원시 픽셀만 입력으로 받는 CNN을 Q-learning 변형과 **experience replay**로 학습시켜, 게임별 조정 없이 Atari 2600 게임 7개 중 6개에서 기존 방법을 앞서고 3개에서는 인간 전문가를 넘어선 최초의 딥 강화학습 모델입니다.

## 1. 문제 의식

시각·음성처럼 **고차원 감각 입력에서 바로 제어 정책을 학습**하는 것은 강화학습(RL)의 오랜 난제였습니다. 기존 성공 사례는 대부분 사람이 설계한 특징(hand-crafted feature)에 선형 가치함수나 정책을 얹은 형태라, 성능이 특징 표현의 품질에 좌우됐습니다.

딥러닝을 RL에 그대로 가져오기 어려운 이유는 세 가지입니다.

- 지도학습처럼 대량의 라벨이 있는 것이 아니라, **희소하고 노이즈가 많고 지연된 스칼라 보상**에서 배워야 합니다. 행동과 보상 사이의 지연이 수천 timestep에 이르기도 합니다.
- 딥러닝은 샘플이 서로 독립이라고 가정하지만, RL 데이터는 **강하게 상관된 상태 시퀀스**입니다.
- 학습이 진행되며 행동이 바뀌기 때문에 **데이터 분포가 비정상(non-stationary)**입니다.

### 관련 연구

- **TD-Gammon**: 은닉층 하나짜리 MLP로 가치함수를 근사한 model-free RL로 백개먼에서 사람 수준에 도달했습니다. 하지만 체스·바둑·체커에서는 잘 되지 않았고, "model-free + 비선형 함수 근사는 발산한다"는 문제가 지적됐습니다.
- **NFQ(Neural Fitted Q)**: Q-learning 손실을 RPROP으로 최적화하지만 배치 업데이트라 반복마다 비용이 데이터셋 크기에 비례합니다. 시각 입력 과제에서는 오토인코더로 저차원 표현을 먼저 학습한 뒤 적용했습니다. DQN은 시각 입력부터 **end-to-end**로 학습한다는 점이 다릅니다.
- **HyperNEAT**: 게임마다 신경망 전략을 진화시킵니다. 에뮬레이터 리셋을 이용한 결정론적 시퀀스로 게임 설계의 허점을 공략했습니다.
- gradient TD 방법은 고정 정책 평가 같은 제한된 조건에서만 수렴이 증명됐고, 비선형 제어로는 확장되지 않았습니다.

## 2. 문제 설정

에이전트는 에뮬레이터 $$\mathcal{E}$$와 상호작용하며 매 시점 행동 $$a_t \in \mathcal{A}=\{1,\dots,K\}$$를 고르고, 화면 이미지 $$x_t \in \mathbb{R}^d$$와 점수 변화인 보상 $$r_t$$를 받습니다.

현재 화면 한 장만으로는 상황을 다 알 수 없으므로(부분 관측, perceptual aliasing) 지금까지의 시퀀스 $$s_t = x_1, a_1, x_2, \dots, a_{t-1}, x_t$$를 상태로 보고 유한 MDP로 다룹니다.

- 할인 누적 보상: $$R_t = \sum_{t'=t}^{T} \gamma^{t'-t} r_{t'}$$
- 최적 행동가치함수: $$Q^*(s,a) = \max_\pi \mathbb{E}[R_t \mid s_t=s, a_t=a, \pi]$$

최적 행동가치함수는 벨만 방정식을 만족합니다.

$$Q^*(s,a) = \mathbb{E}_{s'\sim\mathcal{E}}\left[r + \gamma \max_{a'} Q^*(s',a') \,\middle\vert\, s,a\right]$$

시퀀스마다 가치를 따로 추정하는 value iteration은 일반화가 되지 않아 비현실적입니다. 그래서 가중치 $$\theta$$를 가진 신경망 **Q-network** $$Q(s,a;\theta)\approx Q^*(s,a)$$로 근사합니다. 반복 $$i$$마다 손실 함수는 다음과 같습니다.

$$L_i(\theta_i) = \mathbb{E}_{s,a\sim\rho(\cdot)}\left[(y_i - Q(s,a;\theta_i))^2\right],\quad y_i = \mathbb{E}_{s'\sim\mathcal{E}}\left[r + \gamma \max_{a'} Q(s',a';\theta_{i-1}) \,\middle\vert\, s,a\right]$$

$$\rho$$는 behaviour distribution이고, 이전 파라미터 $$\theta_{i-1}$$은 고정합니다. **타깃이 네트워크 가중치에 의존한다**는 점이 지도학습과 다릅니다. 기울기는 다음과 같습니다.

$$\nabla_{\theta_i} L_i = \mathbb{E}\left[\left(r + \gamma \max_{a'} Q(s',a';\theta_{i-1}) - Q(s,a;\theta_i)\right)\nabla_{\theta_i} Q(s,a;\theta_i)\right]$$

기댓값 대신 SGD로 샘플 하나씩 갱신하면 바로 Q-learning입니다. 환경 모델 없이 학습하므로 **model-free**이고, 탐욕 정책을 학습하면서 $$\epsilon$$-greedy로 탐험하므로 **off-policy**입니다.

## 3. Deep Q-learning with Experience Replay

- 매 시점 경험 $$e_t=(s_t,a_t,r_t,s_{t+1})$$를 replay memory $$\mathcal{D}$$(용량 $$N$$)에 저장하고, 무작위로 뽑은 미니배치로 Q-learning 업데이트를 합니다.
- 타깃은 종료 상태면 $$y_j = r_j$$, 아니면 $$y_j = r_j + \gamma \max_{a'} Q(\phi_{j+1},a';\theta)$$입니다.

![Deep Q-learning with Experience Replay 알고리즘 (출처: Mnih et al., 2013, Algorithm 1)]({{ '/assets/images/2024-04-03-paper-review-dqn/algorithm1-experience-replay.png' | relative_url }})

Experience replay의 장점은 세 가지입니다.

1. 한 경험을 여러 번 쓰므로 **데이터 효율**이 좋아집니다.
2. 연속된 샘플 사이의 **상관을 깨서** 업데이트의 분산을 줄입니다.
3. 행동 분포를 과거 여러 상태에 걸쳐 평균 내므로 **진동·발산을 막습니다**. 과거 정책의 데이터로 학습해야 하므로 off-policy인 Q-learning을 선택한 것입니다.

한계도 있습니다. 최근 $$N$$개만 저장하고 균등하게 샘플링하므로 중요한 전이를 구분하지 못합니다. prioritized sweeping 같은 전략이 들어갈 여지가 있습니다.

## 4. 전처리와 네트워크 구조

- 210×160, 128색 프레임을 회색조로 바꾸고 110×84로 다운샘플한 뒤, 경기 영역만 84×84로 잘라냅니다(당시 GPU 2D 합성곱 구현이 정사각 입력을 요구했기 때문).
- 마지막 4프레임을 쌓아 84×84×4 입력을 만듭니다($$\phi$$).
- 행동을 입력으로 넣는 대신 **행동마다 출력 유닛**을 두어, forward pass 한 번으로 모든 행동의 Q값을 계산합니다.
- 구조: Conv(8×8 필터 16개, stride 4, ReLU) → Conv(4×4 필터 32개, stride 2, ReLU) → FC 256(ReLU) → 행동 수(4~18)만큼의 선형 출력

## 5. 실험과 결과

**설정**: Beam Rider, Breakout, Enduro, Pong, Q\*bert, Seaquest, Space Invaders 7개 게임 모두 같은 네트워크, 알고리즘, 하이퍼파라미터를 씁니다.

![왼쪽부터 Pong, Breakout, Space Invaders, Seaquest, Beam Rider 게임 화면 (출처: Mnih et al., 2013, Fig. 1)]({{ '/assets/images/2024-04-03-paper-review-dqn/atari-game-screenshots.png' | relative_url }})

- 학습 중에만 보상을 클리핑합니다(양수 1, 음수 −1, 0은 그대로). 게임마다 점수 단위가 달라도 같은 학습률을 쓸 수 있지만, 보상 크기는 구분하지 못하게 됩니다.
- RMSProp, 미니배치 32, $$\epsilon$$은 처음 100만 프레임 동안 1에서 0.1로 선형 감소한 뒤 0.1로 고정, 총 1,000만 프레임 학습, replay memory는 최근 100만 프레임
- frame-skipping $$k=4$$(Space Invaders만 레이저 깜빡임 주기 때문에 $$k=3$$)

**학습 안정성**: 에피소드 평균 보상은 노이즈가 크지만, 고정된 상태 집합에서의 평균 최대 예측 Q값은 매끄럽게 증가합니다. 실험 내내 발산은 없었습니다. 이론적 수렴 보장은 없지만 실제로는 안정적으로 학습된다는 것입니다. 1 epoch는 미니배치 업데이트 50,000회(약 30분)입니다.

![Breakout·Seaquest의 에피소드 평균 보상과 평균 예측 Q값 (출처: Mnih et al., 2013, Fig. 2)]({{ '/assets/images/2024-04-03-paper-review-dqn/training-curves-breakout-seaquest.png' | relative_url }})

**가치함수 시각화(Seaquest)**: 적이 등장하면(A) 가치가 오르고, 어뢰가 명중하기 직전(B) 최고점을 찍고, 적이 사라지면(C) 원래 수준으로 돌아옵니다.

![Seaquest에서 학습된 가치함수와 A·B·C 시점 화면 (출처: Mnih et al., 2013, Fig. 3)]({{ '/assets/images/2024-04-03-paper-review-dqn/seaquest-value-function.png' | relative_url }})

**주 평가**: $$\epsilon=0.05$$인 $$\epsilon$$-greedy 정책의 평균 보상으로 Random, Sarsa(사람이 설계한 특징), Contingency(Sarsa + 에이전트가 제어하는 영역 표현), 인간(약 2시간 플레이 후 중앙값), HNeat Best/Pixel과 비교했습니다.

- DQN은 사전지식을 거의 쓰지 않고도 7개 게임 모두에서 다른 학습 방법을 큰 차이로 앞섰습니다.
- HNeat와 비교하면 Space Invaders를 제외한 모든 게임에서 DQN의 최고 결과와 평균 결과가 모두 우수했습니다.
- 인간 전문가를 넘은 게임은 Breakout, Enduro, Pong 3개입니다.

![7개 Atari 게임의 평균 점수 비교 (출처: Mnih et al., 2013, Table 1)]({{ '/assets/images/2024-04-03-paper-review-dqn/atari-results-table.png' | relative_url }})

DQN은 Breakout 168점(인간 31), Enduro 470점(인간 368), Pong 20점(인간 −3)으로 인간을 넘었습니다. 반면 Beam Rider 4,092점(인간 7,456), Q\*bert 1,952점(인간 18,900), Seaquest 1,705점(인간 28,010), Space Invaders 581점(인간 3,690)에서는 인간에 크게 못 미쳤습니다. 최고 에피소드 기준으로는 Space Invaders에서만 HNeat Best(1,720점)가 DQN Best(1,075점)보다 높았습니다.

## 6. 발표에서 강조한 점

- Sarsa·Contingency는 배경 제거, 128색 채널 분리처럼 시각 문제에 대한 사전지식을 쓰지만, DQN은 원시 화면만 받아 **객체를 알아보는 것까지 스스로 학습**합니다.
- HNeat는 결정론적 정책이라 항상 같은 점수를 내고 단일 최고 에피소드로만 평가됐습니다. 반면 DQN은 $$\epsilon$$-greedy로 평가되므로 다양한 상황에 일반화해야 합니다.
- 한계: 보상 클리핑으로 보상 크기를 구분할 수 없고, replay memory를 균등하게 샘플링하며, 이론적 수렴 보장이 없습니다.

**결론**: 원시 픽셀만으로 어려운 제어 정책을 학습하는 새 모델, SGD 미니배치와 experience replay를 결합한 온라인 Q-learning 변형으로 7개 중 6개 게임에서 SOTA를 달성했습니다.

**키워드**: DQN, Q-learning, Experience Replay, Bellman equation, ε-greedy, off-policy, model-free, Atari 2600, CNN, reward clipping, frame skipping
