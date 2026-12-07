---
image: assets/images/2023-09-12-paper-review-adaptive-coordination/social-rearrangement-overview.png
layout: post
title: "[논문리뷰] Adaptive Coordination in Social Embodied Rearrangement"
date: 2023-09-12 12:00:00 +0900
description: "처음 만난 파트너와 집안 정리 작업을 협력하는 Social Rearrangement와 Behavior Diversity Play(BDP)를 정리했습니다. 행동 잠재변수와 궤적 판별기로 다양한 협력 전략을 학습하고, 보지 못한 파트너에게 적응하는 zero-shot coordination 방법입니다."
categories: [ AI, Research ]
tags: [ 논문, 강화학습, 로보틱스 ]
math: true
---

2023년 9월 12일 · @gongsoonyee

두 로봇이 처음 만났는데도 한 로봇은 냉장고에서 과일을 꺼내고, 다른 로봇은 서랍에서 그릇을 꺼내 자연스럽게 식탁을 차릴 수 있을까요? **Adaptive Coordination in Social Embodied Rearrangement**(ICML 2023)는 이 문제를 **zero-shot coordination(ZSC)**으로 다룹니다.

논문의 핵심은 협력 정책을 바로 다양하게 만드는 것이 아니라, 먼저 서로 다른 역할 분담을 보이는 파트너 집단을 만들고 그 집단과 협력하도록 에이전트를 훈련하는 것입니다. 제안 방법 **Behavior Diversity Play(BDP)**는 기존 방법보다 보지 못한 파트너와의 성공률을 35%, 효율을 32% 높였습니다.

![Social Rearrangement의 학습과 zero-shot 평가 과정. 두 로봇은 egocentric observation으로 협력하고, 평가에서는 학습 중 만나지 않은 파트너와 작업한다.]({{ '/assets/images/2023-09-12-paper-review-adaptive-coordination/social-rearrangement-overview.png' | relative_url }})
*Social Rearrangement는 다양한 파트너와 학습한 뒤, 처음 만난 파트너와 협력하는 능력을 평가합니다. 출처: Szot et al. (2023).*

| 항목 | 내용 |
|---|---|
| 학회 | ICML 2023 |
| 논문 | [PMLR](https://proceedings.mlr.press/v202/szot23a.html) |
| 과제 | Social Rearrangement |
| 핵심 | 행동 잠재변수와 궤적 판별기로 다양한 협력 행동을 학습 |

## 1. 문제: 처음 만난 파트너와 어떻게 협력할까

Zero-shot coordination은 학습 중에 만나지 않은 파트너와 별도의 추가 학습 없이 협력하는 문제입니다. 일반적인 방법은 두 단계로 구성됩니다.

1. 서로 다른 행동을 하는 파트너 정책 집단을 학습합니다.
2. coordination agent가 이 집단의 모든 파트너와 협력하도록 학습합니다.

중요한 전제는 **첫 단계에서 실제로 다양한 행동이 나와야 한다**는 것입니다. 그러나 Self-Play나 Population-Based Training(PBT)은 정책의 무작위 초기화와 확률적 최적화에 다양성을 맡깁니다. Overcooked처럼 상태와 행동이 단순한 환경에서는 어느 정도 작동하지만, 시각 입력과 연속 제어가 결합된 로봇 환경에서는 여러 정책이 비슷한 행동으로 수렴하기 쉽습니다.

예를 들어 학습 파트너가 모두 그릇부터 집는다면 coordination agent는 과일부터 집는 역할만 배울 수 있습니다. 평가에서 과일을 선호하는 새 파트너를 만나면 두 에이전트의 역할이 겹칩니다. 결국 새로운 파트너에 적응하려면 학습 단계부터 **여러 역할 분담 전략을 경험**해야 합니다.

## 2. Social Rearrangement

논문은 AI Habitat의 Home Assistant Benchmark를 두 로봇의 협력 환경으로 확장한 **Social Rearrangement**를 제안합니다. 두 Fetch 로봇은 같은 목표를 공유하지만 상대 정책의 내부 상태나 의도는 알지 못합니다.

각 로봇이 관측하는 정보는 다음과 같습니다.

- 머리에 장착한 90도 FoV, 256×256 해상도의 depth camera
- 로봇 팔의 관절 각도
- 시작점에서 이동한 상대 거리와 방향(base egomotion)
- 파트너 및 목표 물체까지의 상대 거리와 방향
- 물체의 시작 위치와 목표 위치

위에서 내려다본 지도, 파트너의 행동, 파트너의 시각 관측 같은 privileged information은 주어지지 않습니다. 로봇은 부분 관측만으로 상대가 무엇을 하려는지 추론하면서 충돌을 피해야 합니다. 충돌하면 에피소드가 실패로 끝납니다.

### 세 가지 과제

| 과제 | 목표 |
|---|---|
| **Prepare Groceries** | 냉장고의 물체 하나를 카운터로, 식탁의 물체 하나를 냉장고로 옮김 |
| **Tidy House** | 서로 다른 위치의 물체 두 개를 각각의 목표 위치로 옮김 |
| **Set Table** | 닫힌 서랍에서 그릇을, 닫힌 냉장고에서 과일을 꺼내 식탁 위 그릇에 과일을 놓음 |

![Prepare Groceries, Tidy House, Set Table의 로봇과 물체 이동 경로]({{ '/assets/images/2023-09-12-paper-review-adaptive-coordination/three-tasks.png' | relative_url }})
*세 과제는 물체 위치와 필요한 선행 행동이 다릅니다. 화살표는 각 로봇이 맡을 수 있는 이동 경로를 보여 줍니다. 출처: Szot et al. (2023).*

Set Table에서는 물체를 집기 전에 서랍과 냉장고를 열어야 하므로 작업 순서가 길어집니다. 모든 과제는 한 로봇도 끝낼 수 있지만, 두 로봇이 역할을 나누면 더 빨리 완료할 수 있습니다. 평가는 학습에서 보지 않은 집 구조와 물체 배치에서 진행합니다.

### 보상

두 로봇은 하나의 공동 보상을 받습니다.

$$R(s_t)=10\,\mathbb{1}[\text{task success}]+0.5\,\mathbb{1}[\text{subgoal success}]-0.01$$

전체 과제를 끝내면 +10, 물체 집기·목표 위치에 놓기·필요한 수납공간 열기 같은 하위 목표를 달성하면 +0.5를 받습니다. 매 시간 단계에는 -0.01을 주어 더 짧은 경로와 효율적인 역할 분담을 유도합니다.

## 3. Behavior Diversity Play

BDP도 기존 ZSC와 마찬가지로 두 단계 학습을 사용하지만, 파트너 집단을 만드는 방법이 다릅니다.

![BDP의 2단계 학습과 unseen partner를 이용한 zero-shot coordination 평가 구조]({{ '/assets/images/2023-09-12-paper-review-adaptive-coordination/bdp-training-framework.png' | relative_url }})
*1단계에서 잠재값별로 구분되는 behavior policy를 만들고, 2단계에서 coordination policy가 이들과 협력하도록 학습합니다. 마지막에는 고정된 coordination policy를 unseen policy와 평가합니다. 출처: Szot et al. (2023).*

### 1단계: 다양한 behavior policy 만들기

Behavior policy generator $$\pi^b(a_t\mid o_t,z)$$는 범주형 잠재변수 $$z$$를 조건으로 받습니다. 서로 다른 $$z$$가 서로 다른 협력 전략에 대응하도록 하나의 네트워크가 여러 파트너 행동을 생성합니다. 논문에서는 $$K=8$$개의 잠재값을 사용합니다.

$$\max_{\pi^b} J(\pi^b_{z_1},\pi^b_{z_2})+\alpha\,\mathrm{Diversity}(\pi^b)$$

첫 항은 두 에이전트가 실제 rearrangement 과제를 잘 풀게 하는 task objective입니다. 두 번째 항은 서로 다른 잠재값에서 나온 행동을 구분할 수 있게 만드는 diversity objective입니다.

$$\mathrm{Diversity}(\pi^b)=-\mathcal{H}(z\mid\tau)+\mathcal{H}(a\mid o,z)$$

$$\geq \mathbb{E}_{z,\tau}\left[\log q_\phi(z\mid\tau)\right]+\mathcal{H}(a\mid o,z)$$

판별기 $$q_\phi$$는 상태 궤적 $$\tau$$를 보고 어떤 $$z$$에서 나온 행동인지 맞힙니다. 잘 맞히려면 잠재값마다 구분되는 궤적이 나와야 합니다. 동시에 action entropy를 높여 가능한 행동 공간을 넓게 탐색합니다. 단순히 순간 행동 분포를 다르게 만드는 것이 아니라 **긴 상태 궤적에서 드러나는 역할 분담을 다르게 만든다**는 점이 중요합니다.

### 2단계: coordination policy 학습

1단계의 behavior policy를 고정한 뒤 새로운 coordination policy $$\pi^c$$를 학습합니다. $$z$$를 바꿔 가며 여러 행동 유형의 파트너와 협력하게 합니다.

$$\max_{\pi^c}\;\mathbb{E}_{z\sim p(z)}\left[J(\pi^c,\pi^b_z)\right]$$

평가에서는 학습에 사용한 $$\pi^b_z$$가 아니라, 완전히 분리해 둔 learned agent와 scripted agent를 파트너로 붙입니다. coordination agent는 새 파트너가 어느 하위 작업을 맡는지 관측으로 파악하고 남은 일을 해야 합니다.

## 4. 비교 방법

- **Self-Play(SP)**: 여러 정책을 무작위로 초기화하고 self-play로 학습
- **Population-Based Training(PBT)**: 무작위로 초기화한 정책들을 임의로 짝지어 학습
- **Fictitious Co-Play(FCP)**: 최종 정책뿐 아니라 학습 도중의 checkpoint도 파트너 집단에 포함
- **Trajectory Diversity(TrajeDi)**: 정책별 action distribution이 달라지도록 diversity objective를 추가
- **PBT-State**: 실제 전역 상태를 사용하는 oracle baseline
- **GT Coord**: 두 visual policy를 함께 학습하는 oracle이며, unseen partner를 대상으로 한 ZSC 방법은 아님

모든 ZSC 방법은 같은 환경과 정책 구조를 사용하고, 파트너 집단을 만드는 첫 단계만 다릅니다. 각 과제의 holdout 집단에는 3개의 scripted agent와 8개의 learned agent가 있으며, 학습에서 보지 않은 장면 구성의 100개 에피소드에서 3개 seed의 평균을 보고합니다.

## 5. 결과

BDP는 세 과제 모두에서 기존 ZSC 방법보다 높은 성공률을 보였습니다. 논문이 요약한 전체 결과는 PBT 대비 **성공률 35% 향상, 단일 에이전트 대비 효율 이득 32% 향상**입니다.

![두 로봇과 단일 로봇의 작업 효율 비교. BDP는 unseen partner와의 ZSC에서도 단일 에이전트보다 19퍼센트 높은 효율을 보인다.]({{ '/assets/images/2023-09-12-paper-review-adaptive-coordination/multi-vs-single-agent-efficiency.png' | relative_url }})
*Set Table에서 BDP는 학습 집단 파트너와 협력할 때 51%, unseen partner와 협력할 때 19%의 단일 에이전트 대비 효율 이득을 보였습니다. 출처: Szot et al. (2023).*

특히 가장 긴 과제인 Set Table에서 차이가 큽니다.

- 학습 집단 파트너와의 성공률: SP 57.74% → BDP 74.81%
- 보지 못한 파트너와의 ZSC 성공률: SP 17.97% → BDP 46.63%

학습 파트너와 잘 협력하는 것만으로는 충분하지 않습니다. 판별기 항을 제거한 BDP는 train-pop 성공률이 77.18%로 높지만, ZSC 성공률은 22.92%까지 떨어집니다. 완전한 BDP의 ZSC 성공률은 46.43%였습니다. 잠재값만 입력한다고 행동 다양성이 저절로 생기는 것이 아니라, **잠재값을 궤적에서 식별하도록 강제하는 목적함수**가 일반화에 직접 기여한 셈입니다.

### 역할 분담은 실제로 달라졌는가

논문은 Tidy House의 네 하위 목표(두 물체를 각각 집고 놓기)를 coordination agent가 얼마나 자주 수행했는지 분석합니다. BDP 에이전트는 파트너에 따라 담당하는 하위 목표가 달라졌습니다. 반면 PBT 에이전트는 특정 물체를 집는 행동에 치우쳤습니다.

![Tidy House에서 BDP와 PBT coordination agent의 파트너별 하위 목표 수행 확률 heatmap]({{ '/assets/images/2023-09-12-paper-review-adaptive-coordination/partner-adaptation-heatmap.png' | relative_url }})
*열은 서로 다른 파트너, 행은 물체를 집고 놓는 하위 목표입니다. BDP는 파트너에 따라 진한 칸의 위치가 달라지지만, PBT는 특정 하위 목표에 편향됩니다. 출처: Szot et al. (2023).*

이 분석이 중요한 이유는 성공률만으로는 적응의 원인을 알기 어렵기 때문입니다. BDP는 단지 더 강한 하나의 정책을 찾은 것이 아니라, 파트너가 어떤 일을 맡느냐에 따라 자신의 역할을 바꾸는 행동을 보였습니다.

## 6. 한계와 생각해 볼 점

첫째, BDP는 전역 상태와 파트너 정보를 받는 oracle보다 여전히 성능이 낮습니다. 부분 관측에서 파트너의 의도를 추론하는 문제가 완전히 해결된 것은 아닙니다.

둘째, Social Rearrangement는 실제 집보다 단순합니다. 깨끗한 시각 입력과 단순화된 물리 환경을 사용하고, 과제도 세 종류로 제한됩니다. 로봇-로봇 협력을 인간-로봇 협력의 대리 문제로 삼지만, 사람의 행동은 holdout robot policy보다 훨씬 불규칙하고 의사소통 방식도 다양합니다.

셋째, 다양성 판별기는 학습 중 privileged state trajectory를 사용합니다. 실행 시에는 필요하지 않지만, 실제 환경에서 같은 방법으로 학습하려면 상태 궤적을 얼마나 정확히 확보할 수 있는지 고려해야 합니다.

그럼에도 이 논문의 방향은 분명합니다. 좋은 협력 에이전트를 만들려면 평균적으로 강한 파트너 하나와 반복해서 연습하는 것보다, **서로 다른 선호와 역할을 가진 파트너를 의도적으로 만들어 함께 훈련하는 것**이 중요합니다. 다양성은 부가적인 특성이 아니라 zero-shot coordination을 가능하게 하는 학습 데이터 자체입니다.

## 정리

- Social Rearrangement는 두 로봇이 egocentric observation만으로 집안 정리 과제를 함께 수행하는 벤치마크입니다.
- 기존 ZSC는 무작위 초기화에 다양성을 맡겨 복잡한 시각 환경에서 비슷한 파트너만 생성하는 문제가 있습니다.
- BDP는 잠재변수로 조건화한 공유 정책과 궤적 판별기를 이용해 task-relevant behavior diversity를 명시적으로 학습합니다.
- coordination agent는 다양한 학습 파트너와 협력하면서 처음 만난 파트너에 맞춰 역할을 바꾸는 능력을 얻습니다.
- unseen partner에서의 성능 향상은 단순한 모델 크기보다 학습 파트너 집단의 행동 다양성에서 나옵니다.

**키워드**: Zero-Shot Coordination, Behavior Diversity Play, Social Rearrangement, Embodied AI, Multi-Agent Reinforcement Learning, Habitat, Robot Collaboration
