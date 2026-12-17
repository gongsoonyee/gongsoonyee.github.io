---
cover: "캡스톤 디자인"
layout: post
title: "[캡스톤 디자인] Q-Learning을 통한 적정재고 산출 (캡스톤 2)"
date: 2022-06-08 17:00:00 +0900
description: "캡스톤 디자인 2 최종 보고서 정리. 실제 판매량이 없어 유가·기온·강수량·연휴로 판매량을 생성하고 Savitzky-Golay 필터로 다듬은 과정, OpenAI Gym 커스텀 환경과 Q-table 에이전트 구현, 데이터 단위와 전처리를 바꾼 다섯 버전의 비교, LSTM과의 RMSE 비교를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 강화학습, Python ]
image: assets/images/2022-06-08-capstone-design-2-q-learning-inventory/input-variables-and-generated-sales.png
math: true
---

2022년 6월 8일 · @gongsoonyee

| 순서 | 주제 | 내용 |
|---|---|---|
| 1 | 산학 인턴십 | 캡스톤 주제 방향 설정, 실무 소양 |
| 2 | 강화학습을 통한 적정재고 산출 보고서 | 데이터 수집·가공, 가격 예측 모델 비교 |
| 3 | 최종 발표: 양파 가격 예측 | 일별 데이터 수집, 모델별 RMSE, LSTM 특징 조합 |
| 4 | 캡스톤 디자인 2: Q-Learning 적정재고 산출 | 판매량 생성, gym 환경, Q-Learning과 LSTM 비교 |

캡스톤 디자인 1에서 재료 가격을 LSTM으로 예측하는 데까지 갔고, 2에서는 과제 이름대로 **강화학습으로 적정 재고를 산출**하는 모델을 만들었습니다. 같은 내용을 2쪽 논문으로 줄여 [AAiCON 2022]({{ '/practical-ai-conference-2022-poster/' | relative_url }})에서 포스터로 발표했습니다.

## 1. 가설

음식점 판매량에 영향을 줄 외부 요인으로 네 가지를 골랐습니다.

| 요인 | 가설 |
|---|---|
| 유가 | 전일 유가가 오르면 판매량에 음(−)의 영향. 캡스톤 1에서 양파·마늘 가격이 유가와 물가지수의 영향을 받았던 결과를 참고 |
| 기온 | 폭염이나 한파에는 외출이 줄어 음의 영향 |
| 강수량 | 비가 많이 오면 음의 영향 |
| 연휴 | 공휴일이 이틀 이상이면 여행 등으로 음의 영향 |

## 2. 판매량을 만들어 쓰다

가장 큰 한계부터 적으면, **실제 소상공인 판매량 데이터는 끝내 구하지 못했습니다.** 그래서 위 가설을 식으로 옮겨 판매량을 생성했습니다.

$$
S = \frac{\text{AVG}_{30} \times 10}{a\cdot\text{전일 유가} + b\cdot\text{강수량} + c\cdot|\text{기온} - 15| + d\cdot\text{연휴}},
\quad a = 0.2,\ b = 0.6,\ c = 0.9,\ d = 0.1
$$

$\text{AVG}_{30}$은 지난 30일 판매량 평균이고, 15℃에서 멀어질수록 판매량이 줄도록 했습니다. 기온은 33℃ 이상은 33으로, −12℃ 이하는 −12로 잘랐고, $S > 40$이면 $S - 10$, 아니면 $S + 20$으로 범위를 조정했습니다.

입력 데이터는 이렇게 준비했습니다.

- **기온·강수량**: 기상자료개방포털의 서울 시간별 관측자료
- **유가**: 오피넷 두바이유 국제가격. `merge_asof`로 시간별 자료에 전일 유가를 붙임
- **연휴**: `holidays.KR()`로 표시
- **기간**: 유가 자료가 있는 2015~2020년, 시간별 52,608행

![2015~2020년 전일 유가, 강수량, 기온과 이 값들로 생성한 시간별 판매량]({{ '/assets/images/2022-06-08-capstone-design-2-q-learning-inventory/input-variables-and-generated-sales.png' | relative_url }})

생성한 판매량은 순간적으로 튀는 값이 많아서 **Savitzky-Golay 필터**(`scipy.signal.savgol_filter`)로 다듬었습니다. 작은 창마다 최소제곱 다항식을 맞춰 가운데 점의 값을 정하는 방식이라, 이동평균보다 봉우리의 높이와 폭을 잘 보존합니다.

![마지막 2,000시간의 생성 판매량(파란색)과 창 15, 6차 Savitzky-Golay 필터를 적용한 결과(빨간색)]({{ '/assets/images/2022-06-08-capstone-design-2-q-learning-inventory/savgol-filter-last-2000-hours.png' | relative_url }})

## 3. 왜 Q-Learning인가

먼저 캡스톤 1의 LSTM을 그대로 적용해 봤더니 RMSE가 19.116으로 나왔습니다. 강화학습 중에서는 품목마다 환경 모델을 새로 학습해야 하는 model-based 방식 대신, 어떤 품목에도 적용할 수 있는 **model-free** 방식을 골랐고, 그중 구현이 단순한 Q-Learning을 썼습니다.

$$
Q(S_t, A_t) \leftarrow Q(S_t, A_t) + \alpha \left( R_{t+1} + \gamma \max_a Q(S_{t+1}, a) - Q(S_t, A_t) \right)
$$

## 4. 구현

### 환경과 에이전트

OpenAI Gym에 커스텀 환경 `Inventory-v0`을 패키지(`gym_inventory`)로 만들어 `pip install -e .`로 등록했습니다. Colab에 condacolab으로 Python 3.6 환경을 만들어 gym 0.24.0을 설치했습니다.

| 요소 | 설계 |
|---|---|
| 상태 | 현재 재고량(0 ~ 창고 최대 용량, 기본 65) |
| 행동 | 신규 주문량 |
| 보상 | $-(\text{주문량} - \text{수요})^2$, 실제와 멀수록 크게 감점 |
| 에피소드 | 데이터 한 행이 한 에피소드 |
| 초기 재고 | 0 |

```python
GAMMA, ETA = 0.8, 0.3

def update_Q_table(self, observation, action, reward, observation_next):
    state, state_next = observation - 1, observation_next - 1
    max_q_next = max(self.q_table[state_next][:])
    self.q_table[state, action] += ETA * (reward + GAMMA * max_q_next
                                          - self.q_table[state, action])

def decide_action(self, observation, episode):
    epsilon = 0.8 * (1 / (episode + 1))      # 에피소드가 지날수록 탐색을 줄임
    if epsilon <= np.random.uniform(0, 1):
        return np.argmax(self.q_table[observation - 1][:])
    return np.random.choice(self.num_actions)
```

ε-greedy로 초반에는 무작위로 탐색하고, 뒤로 갈수록 Q값이 가장 큰 행동을 고릅니다. 다음 날 재고는 `기초 재고 + (산정한 입고 − 예측한 출고)`로 반영합니다.

### 다섯 가지 버전

같은 에이전트로 데이터 단위와 전처리를 바꿔 가며 실험했습니다.

| 버전 | 바꾼 점 | 결과 |
|---|---|---|
| 기본 | 시간별 6년 치 + 마지막 일주일, S-G 필터(창 15, 4차) | 예측표만 저장 |
| 일별 | S-G 필터를 6차로, 다음 상태를 실제 수요 + 노이즈로 | 마지막 일주일 RMSE **5.52** |
| 일주일 | 일주일 데이터(64행)만 학습 | 예측표 저장 |
| 일주일 추가 | 실제값 없이 다음 일주일 수요만 예측 | 실제값이 없어 RMSE 없음 |
| 필터 제거 | S-G 필터 없이 원본 판매량으로 두 번 반복 학습 | RMSE **10.59** |

![일별 버전에서 마지막 168시간의 실제 주문량과 Q-Learning 예측 주문량]({{ '/assets/images/2022-06-08-capstone-design-2-q-learning-inventory/qlearning-last-week-orders.png' | relative_url }})

필터를 뺀 버전의 오차가 가장 컸습니다. 판매량이 크게 튀는 데이터를 그대로 학습하면 Q-table이 안정되지 않아서, S-G 필터 전처리가 예측을 안정시키는 역할을 한 것으로 보입니다.

## 5. 결과

| 모델 | RMSE |
|---|---|
| LSTM (캡스톤 1 모델 그대로) | 19.116 |
| LSTM (층을 32-32로 바꾸고 더 오래 학습) | 8.070 |
| **Q-Learning (보고서 최종)** | **6.781** |

보고서의 최종 Q-Learning RMSE는 6.781로, 처음 LSTM의 약 3분의 1입니다. 다만 LSTM도 구조를 바꾸고 더 오래 학습하자 8.070까지 내려가서, 두 방법의 차이는 처음 비교만큼 크지는 않았습니다.

웹 화면도 함께 설계했습니다. 대시보드, AI 실행, 재고 데이터 입력(품명, 기초 재고량, 예측 결과) 화면으로, 소상공인이 기초 재고를 넣으면 다음 날 필요한 주문량을 보여 주는 구조입니다.

## 6. 돌아보며

- **데이터의 한계**: 판매량을 가설로 만든 식에서 생성했기 때문에, 모델은 결국 그 식을 다시 배우는 셈입니다. 실제 매장 데이터로 검증하지 못한 것이 가장 큰 한계입니다.
- **평가 방식**: 일부 버전은 다음 상태를 에이전트의 행동이 아니라 실제 수요에 노이즈를 더해 정했고, 그 상태를 예측값으로 기록했습니다. 그래서 이 버전들의 RMSE는 Q-Learning이 학습한 결과라기보다 노이즈 크기에 가까운 값입니다.
- **후속 과제**: 여러 지점의 실제 데이터, 주 소비자 연령대와 유동 인구 같은 지역 특성을 넣어야 모델이 실제 재고 운영 가이드가 될 수 있습니다.

캡스톤 1에서 데이터가 없어 가격 예측으로 우회했고, 2에서는 데이터를 만들어서라도 강화학습 파이프라인을 끝까지 구현했습니다.
