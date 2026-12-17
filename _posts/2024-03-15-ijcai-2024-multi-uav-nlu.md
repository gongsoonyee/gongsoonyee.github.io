---
image: assets/images/2024-03-15-ijcai-2024-multi-uav-nlu/bert-loss-curve.png
layout: post
title: "[대학원 생활] IJCAI 2024 논문 제출: 자연어로 여러 대의 무인항공기 지휘하기"
date: 2024-03-15 12:00:00 +0900
description: "IJCAI에 Enhanced Multi-UAV Command Interpretation through Advanced Natural Language Understanding 논문을 제출하며 다중 UAV 시뮬레이션과 NLU 모델을 구현한 기록."
categories: [ Research ]
tags: [ 논문, 자연어 처리, 연구 ]
---

2024년 3월 15일 · @gongsoonyee

**IJCAI(International Joint Conference on Artificial Intelligence)**에 논문 **Enhanced Multi-UAV Command Interpretation through Advanced Natural Language Understanding**을 제출했습니다. 자연어로 내린 명령을 해석해 여러 대의 무인항공기(UAV)를 지휘하는 연구다.

| 항목 | 내용 |
|---|---|
| 학회 | IJCAI 2024 |
| 논문 | Enhanced Multi-UAV Command Interpretation through Advanced Natural Language Understanding |
| 날짜 | 2024년 3월 |

## 한 일

- 다중 무인항공기 시뮬레이션 환경 구현과 NLU 모델 적용
- Transformer를 이용한 품사 태깅 시스템과 키워드 추출

## 출발점: MO506 팀 프로젝트

이 논문은 2023년 가을학기 MO506 수업에서 진행한 팀 프로젝트 "Enhancing Multi-Robot Control through NLP"에서 출발했습니다. 기존 다중 로봇 제어는 경로 계획과 동작 계획을 규칙 기반으로 미리 짜 두는 방식이라, 예상하지 못한 상황에서 사람이 바로 지시를 바꾸기 어렵습니다. 그래서 사람이 자연어로 명령하면 NLP 처리기가 의미 있는 정보를 뽑아내고, 그 정보로 여러 대의 드론을 움직이는 구조를 만들었습니다.

### 데이터셋

명령 문장에서 뽑아야 할 정보를 세 가지로 정하고, 토큰마다 라벨을 붙였습니다.

| 라벨 | 의미 |
|---|---|
| 0 | 중요하지 않은 토큰 |
| 1 | 건물 키워드 |
| 2 | 목표 좌표 |
| 3 | 방향 |

예를 들어 "Our target is near the Tower building and it is running toward North"라면 "Tower"는 1, "North"는 3이고 나머지는 0입니다. 사람이 라벨링한 문장에 ChatGPT로 만든 문장을 더해 모두 **17,000문장**을 만들었습니다.

- 키워드 1개짜리 문장: 2,000 × 3종 = 6,000
- 키워드 2개를 순서를 바꿔 넣은 문장: 3,000 × 3종 = 9,000
- 키워드 3개를 순서를 바꿔 넣은 문장: 2,000

학습·검증·테스트는 8:1:1로 나눴습니다.

### 모델과 결과

BERT 위에 토큰 분류 층을 얹은 **BERT Token Classifier**를 썼습니다. 라벨별 가중치를 준 Cross Entropy Loss를 쓰고, warm-up 뒤 선형으로 줄어드는 학습률(초기 2e-5), 최대 길이 128, epoch 300에 early stopping 5를 걸었습니다. "the three towers" 같은 건물 이름은 special token으로 추가했습니다. 최종 손실은 학습 0.00105, 검증 0.00406이었습니다.

![BERT Token Classifier의 epoch별 학습·검증 손실 곡선]({{ '/assets/images/2024-03-15-ijcai-2024-multi-uav-nlu/bert-loss-curve.png' | relative_url }})

비교 대상으로 GPT-3에 LangChain을 붙여 같은 테스트셋에서 정보를 뽑게 했습니다.

| 모델 | Precision | Recall | F1 | Accuracy | 실행 시간 |
|---|---|---|---|---|---|
| BERT Token Classifier | 0.9474 | 0.8811 | 0.9212 | 0.8811 | 8.8초 |
| GPT-3 (LangChain) | 0.9887 | 0.8888 | 0.9362 | 0.9294 | 1,260초 |

GPT-3가 지표는 조금 더 높지만 시간이 140배 넘게 걸립니다. 드론에 바로바로 명령을 내려야 한다면 이 시간 차이는 무시하기 어렵습니다.

### 3D 시뮬레이션과 다중 UAV 제어

시뮬레이션용 3D 도시를 직접 꾸몄습니다. 건물 이름이 곧 명령에 나오는 키워드가 됩니다.

![직접 구성한 3D 도시 시뮬레이션 환경]({{ '/assets/images/2024-03-15-ijcai-2024-multi-uav-nlu/city-simulation.jpg' | relative_url }})

여러 대의 드론은 flocking 알고리즘("Flocking for Multi-Agent Dynamic Systems: Algorithms and Theory")으로 움직였습니다. 각 드론의 제어 입력은 이웃과 간격을 유지하는 gradient 항, 이웃과 속도를 맞추는 velocity consensus 항, 장애물 회피 항, 목표로 이끄는 navigation 항을 더해 만듭니다. 언어 모델이 뽑아낸 목표 좌표와 방향이 navigation 항의 목표가 됩니다.

![장애물 사이로 목표 지점을 향해 무리 지어 이동하는 드론 테스트 화면(빨간 점이 드론, 초록 구가 목표)]({{ '/assets/images/2024-03-15-ijcai-2024-multi-uav-nlu/flocking-obstacle-test.jpg' | relative_url }})

![3D 도시 안에서 건물 사이를 무리 지어 비행하는 드론들]({{ '/assets/images/2024-03-15-ijcai-2024-multi-uav-nlu/uav-swarm-simulation.jpg' | relative_url }})

프로젝트의 결론은 과제에 맞춘 데이터셋으로 BERT를 튜닝해 정확도 0.88을 얻고, 3D 환경에서 다중 UAV를 움직이는 flocking 알고리즘을 구현해, 언어 모델과 flocking을 결합한 다중 로봇 제어 방식을 시뮬레이션으로 확인했다는 것입니다. 이번 논문은 이 프로젝트를 바탕으로 썼습니다.
