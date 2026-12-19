---
cover: "[딥러닝] 딥러닝"
layout: post
title: "[딥러닝] 프로젝트2 Text Classification"
date: 2022-05-29 12:00:00 +0900
description: "딥러닝 텀 프로젝트 2. 영어 문장을 ICT, economy, education, mechanics 네 분야로 분류하는 RNN 모델을 만들면서, dropout 추가, epoch·학습률·배치 크기 실험, NLTK 토큰화와 불용어 제거, 어휘 크기 조정을 거쳐 테스트 정확도 0.84에 도달한 과정을 정리했습니다."
categories: [Study]
tags: [대학교, 딥러닝, Python]
image: assets/images/2022-05-29-dl-2022-project2-text-classification/epoch-train-test-accuracy.png
---

2022년 5월 29일

두 번째 텀 프로젝트는 **텍스트 분류**입니다. 17차 실습에서 배운 RNN 텍스트 분류를 실제 데이터에 적용하고, 성능을 끌어올리는 과정을 보고서로 정리했습니다.

## 1. 과제

- 영어 문장을 **ICT, economy, education, mechanics** 네 클래스로 분류합니다(`train.csv`: text, label).
- 스켈레톤 코드가 주어집니다.

| 파일         | 역할                 |
| ------------ | -------------------- |
| `train.py`   | 학습, 모델 저장      |
| `model.py`   | 모델 구조와 파라미터 |
| `vocab.py`   | 어휘 구축            |
| `util.py`    | 배치 패딩            |
| `dataset.py` | 데이터 로더          |
| `test.py`    | 저장한 모델로 테스트 |

- 제출물은 4쪽 이하 보고서, 실행 가능한 코드, `state_dict`(300MB 미만)입니다.
- 채점은 성능 30점(순위에 따라 차등)과 보고서 70점(분석 50, 아이디어 20)이었습니다. 성능보다 **분석과 아이디어**의 비중이 컸습니다.

## 2. 모델

임베딩 → RNN → 마지막 시점 출력 → dropout → 선형층 구조입니다.

```python
# nn.Embedding(vocab, 100) → nn.RNN(100, 64) → Dropout(0.25) → Linear(64, 4)
embedding = self.embedding(x)
outputs, hidden = self.rnn(embedding, None)
outputs = outputs[:, -1, :] if self.batch_first else outputs[-1, :, :]
output = self.fc(self.dropout(outputs))
```

처음에는 정확도가 70 근처에서 더 오르지 않았습니다. 과적합을 의심해 마지막에 dropout을 넣었더니 테스트 정확도가 0.81로 올랐습니다.

## 3. 학습

- CrossEntropyLoss와 Adam을 썼습니다.
- 학습 데이터 150,000개 중 5%(7,500개)를 무작위로 떼어 `valid.csv`로 두고, epoch마다 검증 정확도를 출력했습니다.
- train loss가 가장 낮을 때 `model.pt`로 저장했습니다.

## 4. 하이퍼파라미터 실험

**Epoch** (batch 64, 학습률 0.001): 뚜렷한 경향이 없었습니다. 테스트 정확도는 epoch 5(40)에서 가장 높았고, train loss는 epoch 18에서 가장 낮았습니다.

![epoch별 train 정확도와 테스트 정확도(batch 64, 학습률 0.001)]({{ '/assets/images/2022-05-29-dl-2022-project2-text-classification/epoch-train-test-accuracy.png' | relative_url }})

**학습률** (batch 64, epoch 5): 0.0001에서 loss가 가장 빨리 줄고 train 정확도도 가장 빨리 올랐습니다(epoch 5에서 loss 1.2156, 정확도 41.85).

**배치 크기** (epoch 5, 학습률 0.0001): 배치가 작을수록 정확도가 높았습니다.

| 배치      | 1024 | 128  | 64   | 16   | 8    | 4    | 2    |
| --------- | ---- | ---- | ---- | ---- | ---- | ---- | ---- |
| Train acc | 28.4 | 40.4 | 40.7 | 44.3 | 60.5 | 69.4 | 75.8 |
| Test acc  | 21   | 34   | 40   | 38   | 59   | 77   | 73   |

배치가 클수록 가장 긴 문장에 맞춰 붙는 패딩이 많아져 학습을 방해한다고 분석했습니다. 17차에서 본 packed sequence가 필요한 이유이기도 합니다.

## 5. 전처리

**토큰화**: 스켈레톤은 공백으로만 잘라서 구두점, `'s`, 대소문자를 구분하지 못했습니다. NLTK `word_tokenize`와 소문자화를 쓰자 토큰 수가 91,554개에서 63,969개로 줄고, train loss 0.684, 정확도 74.2가 나왔습니다.

**불용어**: NLTK 영어 불용어에 자주 나오지만 의미 없는 토큰을 추가로 뺐습니다. 토큰 수가 56,564개로 줄고 train 정확도 77.8, 테스트 정확도 75가 나왔습니다.

```python
stop_words = stopwords.words('english')
stop_words.extend([',', '.', 'may', '\'s', ')', '(', 'according', 'first'])
```

![NLTK 토큰화만 했을 때(왼쪽)와 불용어까지 뺐을 때(오른쪽)의 상위 10개 토큰 빈도]({{ '/assets/images/2022-05-29-dl-2022-project2-text-classification/top10-tokens-stopwords.png' | relative_url }})

불용어를 빼기 전에는 the, 마침표, 쉼표, of 같은 토큰이 상위를 차지했고, 뺀 뒤에는 device, information, unit, data처럼 분야를 가르는 데 쓸 만한 단어가 올라왔습니다.

**어휘 크기**: 50,000부터 100까지 바꿔 봤고(batch 32), 10,000에서 테스트 정확도가 가장 높았습니다. vocab 10,000, epoch 10, batch 4에서는 train 정확도 78.1, 테스트 75였습니다.

## 6. 결과와 돌아보기

최종 설정은 epoch 10, 학습률 0.0001, batch 4, vocab 30,000이었고, 최종 **테스트 정확도는 0.84**였습니다. 스켈레톤 모델은 모든 문장을 ict로 예측했는데, 수정한 모델은 정답과 일치하는 예측을 냈습니다.

보완할 점도 정리했습니다.

![최종 모델이 틀린 예측. 가로축이 정답, 막대 색이 예측한 라벨]({{ '/assets/images/2022-05-29-dl-2022-project2-text-classification/misclassified-labels.png' | relative_url }})

- mechanics를 ict로 잘못 분류하는 경우가 많았습니다(mechanics 오분류 7개 중 5개가 ict). 두 클래스에 공통으로 자주 나오는 단어를 불용어에 추가하면 나아질 것 같습니다.
- 클래스 비율(economy : education : ict : mechanics = 32,773 : 42,721 : 37,464 : 37,042)이 고르지 않아 불균형을 해소할 필요가 있습니다.

> 숫자로 보면 economy가 가장 적고 education이 가장 많습니다. 보고서에 economy가 상대적으로 많다고 쓴 부분은 잘못 적은 것입니다.
