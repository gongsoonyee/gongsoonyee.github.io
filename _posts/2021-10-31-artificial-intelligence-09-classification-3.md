---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 9차 Classification 3"
date: 2021-10-31 16:00:00 +0900
description: "인공지능 9차. Decision Tree의 과적합과 reduced-error post-pruning, one-hot encoding과 export_graphviz를 쓴 scikit-learn 실습, confusion matrix 기반 평가 지표(accuracy, sensitivity, specificity, precision, recall, F1)를 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2021년 10월 31일

9차는 Decision Tree를 마무리하고, 분류 모델을 평가하는 지표를 정리합니다. 시작은 지난 시간 내용(Building과 Pruning 두 단계, buys_computer 예제의 Gain(age) = 0.246)의 복습이었습니다.

## 1. 과적합과 Post-pruning

과적합된 트리는 노이즈나 이상치를 반영한 가지가 많아 처음 보는 데이터에서 정확도가 떨어집니다. 예를 들어 튜플 20001개짜리 노드를 20000개와 1개로 나누는 분할은 불필요합니다.

Prepruning은 너무 일찍 멈출 수 있어서 postpruning이 선호됩니다. **Reduced-error pruning** 절차는 다음과 같습니다.

1. 데이터를 training / validation으로 나누고, training으로 트리를 끝까지 만듭니다.
2. 각 노드(와 그 아래)를 잘라냈을 때 validation 정확도에 미치는 영향을 평가합니다.
3. validation 정확도를 가장 많이 올리는 노드를 greedy하게 제거합니다. 더 자르면 오히려 나빠질 때까지 반복합니다.

결과는 가장 정확한 서브트리 중 가장 작은 것입니다. 구체적인 방법으로 subtree replacement(bottom-up)와 subtree raising(느림)이 있습니다.

## 2. 실습: scikit-learn Decision Tree

- scikit-learn의 트리는 범주형 데이터를 직접 받지 못하므로 **one-hot encoding**을 합니다. Weather가 Sunny면 [1, 0, 0]처럼 바꾸는 식입니다. 예를 들어 `['rainy', 'mild', 'high', True]`는 `0 1 0 0 0 1 1 0 0 1`이 됩니다.
- 마지막 열이 class label, 나머지가 feature입니다.
- 학습 후 test 데이터도 같은 방식으로 인코딩해(2차원 배열) `predict`와 `predict_proba`로 예측합니다.
- Cross-validation은 8차 KNN 코드를 그대로 쓰되 X 대신 인코딩된 `en_X`를 넣습니다.
- `export_graphviz(feature_names, class_names, filled=True, special_characters=True)`로 트리를 그립니다. 노드에는 분할 조건, 클래스 분포, 라벨이 표시되고 색이 진할수록 엔트로피가 낮습니다.
- 주요 인자: `criterion`(`"entropy"` / `"gini"`), `max_depth`, `min_samples_split`, `min_samples_leaf`. 깊이를 3으로 제한한 트리와 제한 없는 트리를 비교했습니다.

## 3. Confusion Matrix

| 실제 \ 예측  | Positive | Negative |
| ------------ | -------- | -------- |
| Positive (P) | TP       | FN       |
| Negative (N) | FP       | TN       |

$$CM_{i,j}$$는 실제 클래스 i인데 j로 분류된 튜플 수입니다. buys_computer 예에서는 yes 7000개 중 6954개, no 3000개 중 2588개를 맞혔습니다.

$$\text{Accuracy} = \frac{TP + TN}{All}, \quad \text{Error rate} = \frac{FP + FN}{All}$$

## 4. 클래스 불균형과 다른 지표

사기 거래, HIV 양성처럼 관심 클래스가 드물면 accuracy만으로는 부족합니다.

| 지표        | 식                                  | 의미                                |
| ----------- | ----------------------------------- | ----------------------------------- |
| Sensitivity | $$TP / P$$                          | 양성을 얼마나 잡았나                |
| Specificity | $$TN / N$$                          | 음성을 얼마나 맞혔나                |
| Precision   | $$\frac{TP}{TP + FP}$$              | 양성이라 한 것 중 진짜 비율(정확성) |
| Recall      | $$\frac{TP}{TP + FN}$$              | 진짜 양성 중 잡아낸 비율(완전성)    |
| F1          | $$\frac{2 \cdot P \cdot R}{P + R}$$ | precision과 recall의 조화평균       |

Precision과 recall은 서로 반비례하는 경향이 있습니다.

**예(cancer)**: TP 90, FN 210, FP 140, TN 9560

| 지표                 | 값                    |
| -------------------- | --------------------- |
| Sensitivity = Recall | 90 / 300 = 30.00%     |
| Specificity          | 9560 / 9700 = 98.56%  |
| Accuracy             | 9650 / 10000 = 96.50% |
| Precision            | 90 / 230 = 39.13%     |

> 강의자료에는 accuracy가 96.40%로 되어 있지만, (90 + 9560) / 10000 = 96.50%가 맞습니다.

Accuracy는 96%가 넘지만 실제 암 환자의 30%만 찾아냅니다. 불균형 데이터에서 accuracy만 보면 안 되는 이유입니다.
