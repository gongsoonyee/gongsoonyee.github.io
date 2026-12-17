---
image: assets/images/2022-06-30-abacus-smart-contract-demand-forecast/aaicon-2022-poster.jpg
layout: post
title: "[활동] 소상공인을 위한 스마트 컨트랙트 플랫폼: 판매율 예측과 적정 재고 분석"
date: 2022-06-30 12:00:00 +0900
description: "ABACUS와 협업한 소상공인 다자간 스마트 컨트랙트 플랫폼 연구에서 기온·이동인구 등으로 상품 판매율을 예측하고 적정 재고를 분석한 기록."
categories: [ Research ]
tags: [ 데이터 분석, 강화학습, 연구, Python ]
---

2022년 6월 30일 · @gongsoonyee

**ABACUS**와 협업해 '소상공인을 위한 다자간 스마트 컨트랙트 플랫폼 서비스' 연구 개발에 참여했습니다. 상품별 판매율을 예측하고, 그에 맞는 적정 재고를 분석하는 역할을 맡았습니다. 이 프로젝트에서는 소상공인의 불필요한 재고를 줄이기 위해 출하량과 안전재고를 예측했으며, 강화학습, 머신러닝, 데이터 분석을 활용했습니다.

| 항목 | 내용 |
|---|---|
| 과제 | 소상공인을 위한 다자간 스마트 컨트랙트 플랫폼 서비스 연구 개발 |
| 협업 | ABACUS |
| 기간 | 2021년 6월 ~ 2022년 6월 |

## 한 일

- 상품별 예상 판매율 예측과 적정 재고 분석
- 최근 10년의 기온, 이동인구, 습도, 공휴일 여부 등을 변수로 상품 판매율 예측
- LSTM, ARIMA, Random Forest, Q-Learning 등 여러 모델 적용

## 결과

실제 매장 판매량을 구하지 못해, 유가·기온·강수량·연휴로 판매량을 만드는 식을 세우고 Savitzky-Golay 필터로 다듬은 데이터를 썼습니다. 이 데이터에서 재고를 상태, 신규 주문량을 행동으로 두는 Q-Learning 모델을 만들었고, 최종 RMSE는 6.781로 처음 적용한 LSTM(19.116)보다 크게 낮았습니다. 자세한 과정은 [캡스톤 디자인 2 글]({{ '/capstone-design-2-q-learning-inventory/' | relative_url }})에 정리했고, 같은 내용을 [AAiCON 2022]({{ '/practical-ai-conference-2022-poster/' | relative_url }})에서 포스터로 발표했습니다.

![AAiCON 2022에서 발표한 포스터 「Q-Learning 강화학습을 통한 적정재고 산출」]({{ '/assets/images/2022-06-30-abacus-smart-contract-demand-forecast/aaicon-2022-poster.jpg' | relative_url }})

[프로젝트 자료 보기 ↗](https://drive.google.com/file/d/1598bxxQWAPX1MB-urXGSBW5st7AwrdbF/view)
