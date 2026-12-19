---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 26차 Reinforcement Learning 2"
date: 2022-02-20 16:00:00 +0900
description: "인공지능 26차. Q-learning의 재귀식·discounted reward·temporal difference와 learning rate α의 의미를 복습하고, OpenAI Gym Taxi-v3 환경에서 brute force와 Q-learning을 Python으로 구현해 비교하는 실습을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2022년 2월 20일

26차는 Q-learning을 복습하고, **OpenAI Gym의 Taxi-v3** 환경에서 직접 구현해 봅니다.

## 1. 복습

- Agent–Environment: 상태 $$s_t$$, 행동 $$a_t$$, 보상 $$r_t$$, 다음 상태 $$s_{t+1}$$
- $$Q(s, a) = E[r_{t+1} + r_{t+2} + \cdots \mid a_t = a, s_t = s]$$, $$\pi^*(s) = \arg\max_a Q(s, a)$$
- 재귀식 $$Q(s, a) = r + \max_{a'} Q(s', a')$$에 discount를 적용하면 $$Q(s, a) \leftarrow r + \gamma\max_{a'} Q(s', a')$$
- 16-state 그리드 예제에서 목표 $$s_{15}$$에서 멀어질수록 값이 $$\gamma^1, \gamma^2, \dots$$로 작아집니다.

## 2. Temporal Difference와 learning rate

$$Q(s, a) \leftarrow Q(s, a) + \alpha\left[r + \gamma\max_{a'} Q(s', a') - Q(s, a)\right], \quad 0 < \alpha < 1$$

| α   | 의미                                                                            |
| --- | ------------------------------------------------------------------------------- |
| 1   | $$Q(s, a) \leftarrow r + \gamma\max_{a'} Q(s', a')$$, 새 추정값으로 완전히 교체 |
| 0   | $$Q(s, a) \leftarrow Q(s, a)$$, 전혀 갱신하지 않음                              |

정리하면 Q-learning은 반복 갱신 + discounted reward + temporal difference + ε-greedy의 조합입니다.

## 3. Taxi-v3 환경

- 격자 위에 R, G, Y, B 네 지정 위치가 있고, 에피소드마다 택시와 승객 위치가 랜덤으로 정해집니다.
- 목표: 승객을 태워 목적지에 최소 동작으로 내려 주기
- 행동 6개: 0 남, 1 북, 2 동, 3 서, 4 승객 탑승, 5 하차
- 상태: (택시 행, 택시 열, 승객 위치, 목적지) → $$5 \times 5 \times (4 + 1) \times 4 = 500$$개. 승객 위치는 R, G, Y, B 넷에 "택시 안"을 더해 5가지입니다.
- 보상: 스텝마다 -1, 승객을 제대로 내려 주면 +20, 잘못된 탑승·하차는 -10

환경을 초기화하고 렌더링한 뒤 action space, state space, 보상 테이블 `P`를 확인했습니다.

## 4. Brute force

모든 후보를 나열해 조건을 만족하는지 검사하는 일반적인 기법입니다. Taxi에서는 랜덤 행동을 계속 시도하는 방식으로 구현해 Q-learning과 비교했습니다.

## 5. Q-learning 구현

- Q-table 크기는 (상태 수, 행동 수) = (500, 6)입니다.
- 학습: ε-greedy로 행동을 고르고 TD 업데이트를 반복합니다.
- 테스트: $$\pi^*(s) = \arg\max_a Q(s, a)$$로 행동하고 결과를 출력합니다.
