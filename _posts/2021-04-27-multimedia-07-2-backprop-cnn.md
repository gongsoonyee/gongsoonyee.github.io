---
cover: "[멀티미디어정보처리] 영상 처리"
layout: post
title: "[멀티미디어정보처리] 7-2차 다층 신경망 학습과 CNN"
date: 2021-04-27 11:00:00 +0900
description: "멀티미디어정보처리 7-2차. 다층 신경망 학습이 왜 최적화 문제인지와 오류 역전파·chain rule, 심층 신경망의 등장 배경과 vanishing gradient·ReLU, 지역 연결·가중치 공유로 설계된 CNN의 구조와 pooling, CNN 학습 시 고려사항을 정리했습니다."
categories: [Study]
tags: [대학교, 컴퓨터 비전]
math: true
---

2021년 4월 27일

7-2차는 7-1차의 단층 신경망 학습을 **다층 신경망**으로 넓히고, 영상에 특화된 구조인 **CNN**을 다룹니다.

## 1. 다층 신경망의 학습

얼굴 검출을 예로 들어 봅니다. 5×5 입력(25픽셀)이 Layer1(가중치 $$p_1 \sim p_{100}$$)과 Layer2(가중치 $$q_1 \sim q_4$$)를 거쳐, 얼굴이면 1을 출력하는 신경망입니다.

활성화 함수를 항등함수로 두면 학습 데이터 1개는 "미지수 104개, 식 1개"인 방정식이 되어 해가 무수히 많습니다. 데이터가 N개 주어져도 $$N \ll 104$$라면 모든 식을 정확히 만족하는 해를 구할 수 없으니, **오류를 최소화하는 가중치**를 찾아야 합니다. 이것이 신경망 학습입니다.

## 2. 오류 역전파 알고리즘

오류 함수와 갱신식은 7-1차와 같습니다.

$$E(W) = \frac{1}{2m} \sum_{i=1}^{m} \left( y^{(i)} - y^{(i)}_{target} \right)^2, \qquad w_{i,j} \leftarrow w_{i,j} - \eta \frac{\partial E}{\partial w_{i,j}}$$

0. 가중치를 임의로 초기화합니다.
1. Feedforward로 출력 $$y$$와 오류 $$E$$를 계산합니다.
2. 출력층부터 거꾸로 각 가중치에 대한 gradient를 계산합니다. Layer $$n$$의 gradient는 Layer $$n+1$$의 gradient를 이용합니다.
3. 모든 가중치를 갱신하고, 오류가 최소가 될 때까지 1–3을 반복합니다.

뒤쪽 gradient를 앞쪽에서 재사용할 수 있는 것은 **chain rule** 덕분입니다. $$E = f(g(p_1))$$이면

$$\frac{\partial E}{\partial p_1} = \frac{\partial f}{\partial g} \cdot \frac{\partial g}{\partial p_1}$$

입니다. 출력이 여러 개면 $$E_{total} = E_1 + \dots + E_n$$이므로 각 출력 오류의 gradient를 더하면 됩니다.

## 3. 심층 신경망(DNN)

| 모델     | 연도 | 층 수 | 규모            | 성능                  |
| -------- | ---- | ----- | --------------- | --------------------- |
| AlexNet  | 2012 | 8층   | 가중치 6천만 개 | 84.7%                 |
| DeepFace | 2014 | 9층   |                 | 97.25% (인간 97.53%)  |
| FaceNet  | 2015 | 22층  | 가중치 1.4억 개 | 99.96%, 학습 약 2개월 |

층을 깊게 쌓을 수 있게 된 배경은 **GPU, 빅데이터, 새로운 학습 알고리즘**입니다. 그래도 방대한 계산량과 데이터, vanishing gradient, overfitting은 여전한 문제입니다.

### Vanishing gradient와 ReLU

sigmoid 함수와 그 도함수는 다음과 같습니다.

$$\sigma(x) = \frac{1}{1 + e^{-x}}, \qquad \sigma'(x) = \sigma(x)\,(1 - \sigma(x)) \in (0, 0.25]$$

역전파는 chain rule로 층마다 도함수를 곱해 나가는데, sigmoid의 도함수는 최대 0.25이므로 층이 깊을수록 1보다 작은 값이 계속 곱해집니다. 그 결과 입력층 쪽 gradient가 0에 가까워져 학습이 되지 않습니다. 이것이 **vanishing gradient**입니다.

해결책은 $$\mathrm{ReLU}(x) = \max(0, x)$$입니다. 양수 입력에서 기울기가 1이라 층을 거쳐도 gradient가 줄어들지 않습니다.

## 4. CNN이 필요한 이유

1000×1000 영상 두 층을 fully connected로 연결하면 가중치가 $$10^{12}$$개라 학습이 불가능합니다. CNN은 계층적 구조와 local receptive field를 가진 인간 시각 피질에서 착안해 이 문제를 풉니다.

- **지역 연결**: $$w \times w$$ 영역만 하나의 출력에 연결합니다.
- **가중치 공유**: 같은 kernel을 영상 전체에 씁니다.
- **유연성**: kernel을 여러 개 써서 다양한 특징을 학습합니다.

## 5. CNN 구조

CNN은 **Feature learning**(Convolution + ReLU + Pooling)과 **Classification**(Fully connected)으로 이루어집니다. 대표적으로 LeNet(1998, 필기체 인식, 입력 32×32, 가중치 약 6만 개)과 AlexNet(2012, 입력 224×224, 가중치 6천만 개, ReLU 사용)이 있습니다.

### 5.1 Convolution

4차에서 본 convolution과 같은 연산입니다.

$$O(x,y) = \sum_{(i,j) \in W} M(i,j)\, I(x+i, y+j)$$

이는 신경망의 가중합 $$\sigma(\sum w_i x_i)$$와 같은 형태라, 마스크 계수가 곧 학습할 가중치가 됩니다. 4차에서는 잡음 제거나 에지 검출용 마스크를 사람이 정했지만, CNN에서는 **학습을 통해 유용한 필터가 정해집니다**.

크기 예를 보면, 28×28 입력에 5×5 커널을 적용하면 24×24 출력이 나오고, 필터가 4개면 24×24 영상 4장이 됩니다. 숫자 인식 예에서 Layer1은 5×5 필터 4개(100), Layer3은 5×5 필터 3개(75), Layer5는 4×4 필터 10개(160)로, 학습할 계수가 총 335개뿐입니다. DeepFace는 152×152 RGB 입력에 C1(11×11 필터 32개) → M2(3×3 max pooling) → C3(9×9 필터 16개)로 시작하는 구조입니다.

### 5.2 Pooling

영역의 대표값을 뽑아 크기를 줄입니다. 주로 **Max pooling**을 쓰고 Average pooling도 있습니다. 다운샘플링으로 크기와 계산량이 줄고 receptive field가 넓어집니다. 예를 들어 24×24×4에 2×2 pooling을 하면 12×12×4가 됩니다.

## 6. CNN 학습 시 고려사항

| 항목           | 고려할 점                                                  |
| -------------- | ---------------------------------------------------------- |
| 데이터         | 해상도, 문제와 관련된 영상만 사용                          |
| 네트워크 구조  | 커널 크기, 채널 수, 총 파라미터·메모리, 입출력 설정        |
| 하이퍼파라미터 | 학습률, 초기값                                             |
| 손실 함수      | 문제에 맞는 손실 함수, 학습할 레이어 구분                  |
| 평가           | overfitting/underfitting 방지(regularization), 테스트 성능 |

Conv 레이어에서 정할 파라미터는 커널 개수·크기, stride(기본 (1,1)), padding(기본 'valid'), 활성화 함수, 초기화 함수, regularizer, normalization이고, Pooling은 종류(max/avg/min), 크기, stride, padding입니다(텐서플로 기준). 데이터는 Train / Validation / Test로 나눕니다(예: 10개를 4:3:3으로 랜덤 분할).

학습 과정을 의사코드로 쓰면 다음과 같습니다.

```
Load(Training data, label); Define/Init Model, Learning rate, Training count
For y = 0 to Training count
    For x = 0 to Num of data
        Prediction(Training data); Calculate Loss(Prediction, Target)
    Update Weight
    Weight Evaluation      # validation 데이터로 loss 계산·비교
Save Weight
```

대표 네트워크로는 AlexNet(2012), VGG(2014), GoogLeNet(2014), ResNet(2015)이 소개되었습니다. 강의는 Future of Life Institute, 한나 아렌트의 "악의 평범성", 소크라테스의 "숙고하지 않는 삶은 살 가치가 없다"를 인용하며 인공지능과 미래 사회에 대한 생각거리로 마무리되었습니다.
