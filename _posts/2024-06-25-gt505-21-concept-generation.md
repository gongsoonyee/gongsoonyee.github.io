---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 21차 Concept Generation in Design"
date: 2024-06-25 10:00:00 +0900
description: "GT505 21차. 체계적인 설계 프로세스가 필요한 이유와 비용·품질·시간 척도, 학습으로서의 설계, 개념설계 기법인 기능 분해와 기능별 개념 생성·조합(morphology)을 자전거 흙받이 예제로 정리하고, 과제로 작성한 자전거 morphology를 돌아봤습니다."
categories: [Study]
tags: [대학원, 최적설계]
image: assets/images/2024-06-25-gt505-21-concept-generation/design-learning-freedom.png
math: true
---

2024년 6월 25일

19차까지가 Part I, FEM으로 "주어진 형상을 해석"하는 법이었다면, 21차부터는 Part II인 설계·최적화입니다. "무엇을 만들지 자체를 어떻게 정하나"로 관점이 바뀌고, 그 첫 단계가 개념설계입니다.

## 1. 왜 설계 프로세스가 필요한가

슬라이드 첫 장은 5000년 전의 바퀴와 우주왕복선 사진을 나란히 보여 줍니다. 바퀴 정도면 한 사람의 직관으로도 설계할 수 있지만 우주왕복선은 그렇게 만들 수 없다는 것입니다.

- **고객**은 새롭고, 가격 대비 좋고, 품질이 높은 제품을 원합니다.
- **제조사** 쪽에서는 제품이 복잡해지고, 관여하는 엔지니어가 많아지고, 개발 기간은 짧아집니다.

그래서 **체계적인 설계 프로세스**가 필요합니다. 신제품의 문제(성능 부족, 긴 개발 기간, 높은 비용 등) 중 약 **85%**가 부실한 설계 프로세스에서 나온다는 추정도 있습니다.

설계 프로세스는 요구(needs)에서 최종 제품까지 빠르고 경제적으로 가는 방법을 알려 주는 지도입니다. 경로는 여러 개이고 **명확한 최선해는 없습니다**. BMW와 Audi, Galaxy와 iPhone처럼 같은 요구에 대한 서로 다른 답이 모두 시장에서 살아남습니다. 기계, 전기, 소프트웨어, 디자인, 마케팅 등 여러 분야가 동시에 관여합니다.

### 세 가지 척도: 비용, 품질, 시간

**비용**: Ford 자료의 그래프 두 개가 핵심입니다.

- 최종 제조 원가에서 설계 비용이 차지하는 비중은 아주 작지만, 제조 원가에 대한 **영향력**으로 보면 설계가 압도적으로 큽니다(그림상 70% 남짓).
- 시간에 따른 **확정된 비용(cost committed)**은 사양 개발·개념설계 단계에서 이미 급격히 올라가고, **실제 지출된 비용(cost incurred)**은 뒤늦게 따라 올라갑니다. 돈은 나중에 쓰지만 얼마를 쓸지는 앞에서 이미 정해집니다.

**품질**: 설계 프로세스는 제품 품질에도 큰 영향을 줍니다.

**시간**: 회사 A는 설계 초반에 변경이 많고 출시 전에는 거의 0으로 수렴하는 반면, 회사 B는 변경이 출시 직전·이후까지 이어집니다. 후반의 변경(조립라인 변경, 리콜 등)은 초반보다 훨씬 비싸고 오래 걸립니다. 초반 변경에는 엔지니어링 시간과 노력만 들고 **하드웨어 변경이 없습니다**. 해석과 최적화를 설계 초반에 돌리는 이유도 "하드웨어 없이 계산으로 변경"하기 위해서이고, 여기가 Part I과 Part II가 이어지는 지점입니다.

### 학습으로서의 설계

![설계가 진행될수록 늘어나는 지식과 줄어드는 설계 자유도]({{ site.baseurl }}/assets/images/2024-06-25-gt505-21-concept-generation/design-learning-freedom.png)

_설계 초반에는 자유도가 크지만 지식이 부족하고, 후반에는 지식이 늘어도 변경 여지가 작다._

설계가 진행될수록 문제에 대한 지식은 0에서 100%로 올라가고, **설계 자유도**는 100에서 0 근처로 떨어집니다. 두 곡선이 X자로 교차합니다. 가장 많이 바꿀 수 있을 때 가장 모르고, 알게 되었을 때는 이미 바꿀 수 없다는 딜레마입니다. 그래서 초반에 문제 이해를 빨리 끌어올리는 체계적 방법이 중요합니다.

### 설계 단계와 행위

| 설계 단계      | 설계 행위     |
| -------------- | ------------- |
| 사양 개발/계획 | 요구 확립     |
| 개념설계       | 문제 이해     |
| 제품설계       | 아이디어 생성 |
|                | 설계 평가     |
|                | 문서화        |

요구 확립과 문제 이해는 사양 개발 단계에서 거의 끝나고, 개념 생성은 개념설계 단계에서, 제품 생성·평가·문서화는 제품설계 단계까지 계속됩니다. 행위들이 단계별로 겹쳐서 진행됩니다.

일반적인 제품설계 흐름은 다음과 같습니다.

- **Phase 1 사양 개발/계획**: 시장·신기술·상위 시스템에서 요구 확립 → 설계팀 구성 → 문제 이해, 프로젝트 계획, 하위 시스템으로 분해 → Design review(통과 못 하면 종료)
- **Phase 2 개념설계**: 개념 생성 → 개념 평가 → 계획 갱신 → Design review, 필요하면 반복
- **Phase 3 제품설계**: 제품 생성 → 평가 → 설계 기록 → Design review → 생산, 서비스, 폐기

하위 문제가 다시 같은 설계 프로세스로 들어가는 재귀 구조라, 큰 제품은 쪼개서 각각 같은 프로세스를 돕니다.

## 2. 개념 생성

**구조(형태)는 기능을 따릅니다**(form follows function). 기능 → 개념 → 제품 순서이고, **개념**은 대략적인 스케치나 메모로 표현할 수 있는 수준의 아이디어입니다. 이번 강의는 개념설계 기법 두 가지, 기능 분해와 기능으로부터 개념 생성을 다룹니다.

## 3. 기능 분해

- **기능(function)**: 제품이 _무엇을_ 해야 하는가
- **형태(form, structure)**: 제품이 그것을 _어떻게_ 할 것인가

기능은 **에너지, 물질, 정보**의 논리적 흐름으로 기술합니다.

| 흐름   | 세부                                                      |
| ------ | --------------------------------------------------------- |
| 에너지 | 에너지의 종류와 그 작용                                   |
| 물질   | 통과 흐름(위치 이동 등), 분기 흐름(나눔), 합류 흐름(조립) |
| 정보   | 기계적 신호, 전기 신호, 소프트웨어                        |

**절차**: Step 1에서 달성할 전체 기능을 간결한 한 문장으로 찾고, Step 2에서 하위 기능으로 가능한 한 잘게 분해합니다. 분해 결과가 해 탐색의 방향을 정하고, 잘게 나눌수록 문제를 더 잘 이해하게 됩니다.

**분해 가이드라인**

1. **"how"가 아니라 "what"을 기록합니다.** "나사로 고정"이 아니라 "고정한다"입니다.
2. 가능하면 기능 블록 다이어그램 같은 표준 표기법을 씁니다.
3. 기능 간 논리 관계로 인과와 순서를 정합니다.
4. 각 기능의 입력은 이전 기능의 출력과 맞아야 합니다.
5. 가능한 한 잘게 분해합니다.

기계설계의 대표 기능 동사로 블록 이름을 붙이면 "what" 표현이 자연스러워집니다.

|                      |           |            |
| -------------------- | --------- | ---------- |
| Change               | Supply    | Transform  |
| Increase/decrease    | Position  | Translate  |
| Couple/interrupt     | Release   | Rotate     |
| Join/separate        | Dissipate | Start/stop |
| Assemble/disassemble | Orient    | Lift       |
| Guide                | Collect   | Hold       |
| Absorb/remove        | Secure    | Clear      |
| Store                | Convert   | Support    |

### 예제: 자전거 흙받이 "Splashgard"

요구는 뒷바퀴에 쉽게 탈착할 수 있고, 노면의 물로부터 라이더와 짐을 보호하는 장치입니다.

- **1레벨**: 물질 흐름 Attach(1.0) → Hold(2.0) → Detach(3.0), 물 흐름 Deflect water(4.0)
- **2레벨** (Attach 분해): Grasp with hands(1.1), Position(1.2), Secure(1.3), Verify attachment(1.4)
- **3레벨**: Grasp → Contact(1.1.1), Hold(1.1.2) / Position → Move into proximity(1.2.1), Orient(1.2.2), Guide(1.2.3), Stop(1.2.4)

전부 동사+목적어("what")로만 표현했고, 레벨이 내려갈수록 구체화되지만 "어떤 부품으로"는 아직 하나도 정하지 않았습니다.

## 4. 기능으로부터 개념 생성

### Step 1: 기능별로 개념 만들기

각 기능마다 **가능한 한 많은** 개념을 만듭니다. 개념이 하나밖에 떠오르지 않는 기능이 있다면, 기능을 너무 구체적으로("how"로) 적었을 가능성이 있으니 정의 자체를 다시 봐야 합니다. 개념은 최대한 추상적으로, 최소한 같은 추상화 수준을 유지합니다.

| 기능         | 하위 기능     | 개념들                                    |
| ------------ | ------------- | ----------------------------------------- |
| Grasp 1.1    | Contact 1.1.1 | 한 손가락 / 엄지와 검지 / 주먹 / 양손     |
|              | Hold 1.1.2    | 구멍 / 마찰 / 포스트 / 장치 감싸쥐기      |
| Position 1.2 | Move 1.2.1    | 모두 사용자 손으로 한다고 가정            |
|              | Orient 1.2.2  | 핀 / 벽 / 홈                              |
|              | Guide 1.2.3   | 핀 / 벽 / 레일 / 슬롯 / 구멍              |
|              | Stop 1.2.4    | 간섭 / 바닥닿음 / 끼임                    |
| Secure 1.3   |               | 나사 / 흡착 / 스냅 / 스프링 클립 / 벨크로 |
| Verify 1.4   |               | 당김 저항 / 소리 / 색 / 시각적 간극       |

### Step 2: 개념 조합

![기능별 개념을 조합할 때 확인할 주의점]({{ site.baseurl }}/assets/images/2024-06-25-gt505-21-concept-generation/concept-morphology.png)

_기능별 대안을 조합하면 전체 개념을 빠르게 늘릴 수 있지만, 기능 간 의존성과 현실성도 함께 확인해야 한다._

기능마다 개념을 하나씩 골라 하나의 설계로 결합하고, 전체 개념 설계안을 스케치해 봅니다. 주의할 점은 다음과 같습니다.

- 문자 그대로 하면 아이디어가 너무 많아집니다. 위 표만 해도 $$4\cdot4\cdot3\cdot5\cdot3\cdot5\cdot4=14{,}400$$가지입니다.
- 각 기능이 독립이고 각 개념이 한 기능만 만족한다고 잘못 가정하게 됩니다. 실제로는 슬롯 하나가 Guide와 Stop을 동시에 하듯 한 개념이 여러 기능을 만족하는 경우가 많습니다.
- 조합 결과가 말이 안 될 수 있습니다.
- 개념을 너무 쉽게, 너무 일찍 제거하면 안 됩니다.

개념 아이디어는 특허, 참고서·학술지, 전문가, 브레인스토밍에서 얻습니다. 조합이 폭발하므로 의미 있는 조합 위주로 고르고, 다음 단계인 개념 평가로 거릅니다.

## 5. 과제: 자전거 morphology

자전거에 대한 morphology(기능 분해 + 기능별 개념표)를 작성하는 과제였습니다. 강의의 분해 가이드라인과 Splashgard 표가 참고로 주어졌습니다.

### 접근

자전거는 기능이 너무 많아 "전체 기능 한 문장 → 하위 기능"으로 내려가기보다 **부품 단위로 먼저 나누고** 각 부품에 기능을 붙이는 방식을 택했습니다. 자전거 부품 목록 그림으로 구성품을 파악한 뒤 중요한 부품 6개(Handlebar, Wheel, Saddle, Frame, Pedal, Chain)를 골랐습니다. 각 부품에는 Splashgard의 **Position → Secure → Verify** 흐름을 공통 뼈대로 쓰고, 부품 특성에 맞는 기능을 더했습니다.

### 부품별 morphology

**Handlebar 1.0**: 잡고, 위치를 잡고, 고정하고, 확인하는 흐름이라 Splashgard의 Attach 표와 구조가 거의 같습니다.

| 기능         | 하위 기능     | 옵션                         |
| ------------ | ------------- | ---------------------------- |
| Grasp 1.1    | Contact 1.1.1 | Thumb & Finger, Two hands    |
|              | Hold 1.1.2    | Grip around device, Friction |
| Position 1.2 | Move 1.2.1    | Rotate, Adjust height        |
|              | Orient 1.2.2  | Fixed, Adjustable angle      |
|              | Guide 1.2.3   | Pin, Wall, Rail              |
|              | Stop 1.2.4    | Bottom out, Jam              |
| Secure 1.3   |               | Bolt, Screw, Snap, Clamp     |
| Verify 1.4   |               | Angle check, Tightness check |

**Wheel 2.0**: 회전하면서 정렬되어야 하고 멈출 수 있어야 해서 Stop에 브레이크 방식이 들어갑니다.

| 기능         | 하위 기능    | 옵션                                                 |
| ------------ | ------------ | ---------------------------------------------------- |
| Position 2.1 | Move 2.1.1   | Pin, Bearing, Torque                                 |
|              | Orient 2.1.2 | Position on axle, Spoke alignment, Rim centering     |
|              | Stop 2.1.3   | Interfere, Friction, Lever, Pad, Disc brake          |
| Secure 2.3   |              | Bolt, Quick release lever, Axle nut, Locking skewer  |
| Verify 2.4   |              | Spin test, Visual gap, Wheel truing, Alignment check |

**Saddle 3.0**: 다른 부품과 달리 **Absorb**(충격 흡수)가 추가됩니다.

| 기능         | 하위 기능    | 옵션                                         |
| ------------ | ------------ | -------------------------------------------- |
| Position 3.1 | Couple 3.1.1 | Frame, Position, Clip                        |
|              | Move 3.1.2   | Adjust height, Tilt                          |
| Absorb 3.2   |              | Cushion, Spring, Gel padding, Shock absorber |
| Secure 3.3   |              | Bolt, Clamp, Spring clip                     |
| Verify 3.4   |              | Height check, Tightness check                |

**Frame 4.0**: 움직이지 않는 뼈대라 하위 기능 없이 단순합니다.

| 기능         | 옵션                           |
| ------------ | ------------------------------ |
| Position 4.1 | Fixed                          |
| Secure 4.2   | Weld, Bolt, Rivet, Adhesive    |
| Verify 4.3   | Visual inspection, Noise check |

**Pedal 5.0**과 **Chain 6.0**

| 부품  | 기능         | 하위 기능    | 옵션                                           |
| ----- | ------------ | ------------ | ---------------------------------------------- |
| Pedal | Position 5.1 | Attach 5.1.1 | Hold crank, Clipless, Platform, Toe clip       |
|       |              | Rotate 5.1.2 | Screw, Bearing, Bushings                       |
|       | Secure 5.3   |              | Screw, Bolt, Locknut                           |
|       | Verify 5.4   |              | Spin test, Noise check, Bearing smoothness     |
| Chain | Position 6.1 | Attach 6.1.1 | Grip links                                     |
|       |              | Rotate 6.1.2 | Crank rotation                                 |
|       | Secure 6.3   |              | Chain tensioner, Locking pin                   |
|       | Verify 6.4   |              | Tension check, Noise check, Lubrication status |

> Wheel·Pedal·Chain은 번호가 x.1 → x.3으로 x.2가 비어 있습니다. Handlebar·Saddle의 틀을 복사하면서 Grasp 자리의 번호를 지우지 않은 것으로 보입니다.

Splashgard 표에서 그대로 가져온 개념(Friction, Pin, Wall, Rail, Bottom out, Jam, Snap, Spring clip, Visual gap 등)도 있고, Quick release lever, Locking skewer, Clipless/Platform/Toe clip, Disc brake, Wheel truing, Chain tensioner처럼 자전거 특유의 개념으로 바꾼 것도 있습니다. Verify는 Splashgard의 당김 저항·소리·색 같은 확인 수단을 부품별 점검 항목(Spin test, Tightness check 등)으로 구체화했습니다.

기능마다 개념 하나씩 골라 조합하면 Handlebar 하나만 해도 $$2\cdot2\cdot2\cdot2\cdot3\cdot2\cdot4\cdot2=768$$가지가 나옵니다. 그래서 다음 단계인 개념 평가가 필요합니다.

### 돌아보기

- 강의 예제는 탈착 장치 하나라 Attach → Hold → Detach 흐름이 자연스러웠지만, 자전거는 기능이 훨씬 많아 부품 기준으로 먼저 나눴습니다. 그 결과 엄밀히는 "기능 분해"보다 "부품별 조립 기능 분해"에 가까워졌습니다. 가이드라인 1("what" not "how")에 비춰 보면 부품 이름이 최상위 블록이 된 것은 이미 "how"가 들어간 셈입니다. 원래 취지대로라면 "체중 지지", "조향", "동력 전달", "제동" 같은 기능이 최상위에 와야 했습니다.
- 기능 블록 다이어그램, 논리 흐름, 입출력 일치(가이드라인 2–4)는 표만으로는 드러나지 않았습니다. 페달(사람 → 회전 에너지) → 체인(회전 전달) → 휠(추진력)로 이어지는 에너지 흐름을 블록으로 그렸다면 가이드라인 4를 보여 줄 수 있었을 것입니다.
- 기능 이름을 기계설계 동사 표에서만 골라 쓴 것은 "what" 표현을 유지하는 데 도움이 됐습니다. 다만 Saddle의 Couple 옵션 "Frame, Position"처럼 개념이 아닌 단어가 섞인 칸도 있습니다.
- 개념이 하나뿐인 칸(Frame Position, Chain Attach, Chain Rotate)은 강의 기준으로는 기능 정의를 다시 봐야 하는 신호입니다.
