---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 8차 Classification 2"
date: 2021-10-24 16:00:00 +0900
description: "인공지능 8차. 분류의 학습·평가 절차와 10-fold cross-validation, K-Nearest Neighbor와 scikit-learn 실습, Decision Tree의 information gain 기반 속성 선택, 수치 속성 분할, pruning을 정리했습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
math: true
---

2021년 10월 24일

8차는 다시 분류로 돌아와 **K-Nearest Neighbor(KNN)**와 **Decision Tree**를 다룹니다. 그 전에 분류 모델을 만들고 평가하는 절차부터 정리합니다.

## 1. 분류의 두 단계

1. **모델 구축**: 각 샘플은 class label로 정해진 클래스에 속합니다. 학습 데이터(training set)로 만든 모델은 규칙, 트리, 수식 등으로 표현됩니다. 예: `IF rank = 'professor' OR years > 6 THEN tenured = 'yes'`
2. **모델 사용**: test 샘플의 실제 label과 예측을 비교해 정확도를 추정합니다. test set은 training set과 독립이어야 하며, 그렇지 않으면 overfitting을 놓칩니다.

test set을 모델 선택에 쓰면 그 데이터는 **validation set**이라고 부릅니다.

## 2. Cross-validation

**10-fold cross-validation**은 데이터를 10등분해 하나씩 test로 빼고 나머지로 학습한 뒤, 10번의 결과를 평균합니다. 모든 데이터가 test에 한 번, train에 아홉 번 쓰입니다.

## 3. K-Nearest Neighbor

새 점에 가장 가까운 k개 이웃의 다수 클래스를 배정합니다. k = 3이냐 k = 5냐에 따라 결과가 달라질 수 있습니다.

- 정확한 편이지만 느립니다. 예측할 때마다 학습 데이터 전체를 훑어야 하므로 R-tree 같은 자료구조로 가속합니다(20차원 정도까지 효과적).
- 가장 단순한 학습입니다. 인스턴스 자체가 지식이고, 예측 요청이 올 때까지 아무것도 하지 않습니다(**lazy / instance-based learning**).

## 4. 실습: KNN (glass.csv)

범죄 수사에서 출발한 유리 종류 분류 데이터로, 특징은 RI(굴절률), Na, Mg 등입니다. `pandas`, `KNeighborsClassifier`, `KFold`, `cross_val_score`를 썼습니다.

- `KNeighborsClassifier`의 주요 인자: `n_neighbors`(k), `weights`(`'uniform'`, `'distance'`, 사용자 함수), `metric`(거리)
- `KFold(n_splits, shuffle, random_state)`를 만들고 `cross_val_score(clf, X, y, cv=kf)`로 10개 점수와 평균을 출력합니다.
- `fit(X, y)` 후 `predict`로 예측합니다. 입력은 2차원 배열이어야 합니다.
- k를 바꿔 가며 비교해 보면, k를 키운다고 항상 좋아지지는 않습니다.

## 5. Decision Tree

두 단계로 만듭니다.

- **Building**: 최적 분할 속성으로 노드를 재귀적으로 나눕니다. 각 노드가 한 클래스만 남을 때까지 반복합니다.
- **Pruning**: 과적합을 막기 위해 leaf를 가지치기합니다. 작고 불완전한 트리가 대개 더 정확합니다.

```text
Partition(S):
    if S의 모든 점이 같은 클래스: return
    각 속성 A에 대해 분할을 평가
    최적 분할로 S -> S1, S2
    Partition(S1); Partition(S2)
```

위에서 아래로 내려가는 재귀적 divide-and-conquer입니다.

## 6. 속성 선택: Information Gain

목표는 가장 작은 트리이고, 휴리스틱은 "가장 순수한 노드를 만드는 속성을 고른다"입니다. 순수함은 정보 이론으로 잽니다.

- Self-information $$I(x) = -\log P(x)$$: 자주 나오는 패턴은 짧게 인코딩할 수 있습니다.
- Entropy $$\text{entropy}(p_1, \dots, p_n) = -\sum_i p_i\log p_i$$

$$\text{Info}(D) = -\sum_{i=1}^{m} p_i\log_2 p_i, \quad \text{Info}_A(D) = \sum_{j=1}^{v}\frac{\lvert D_j \rvert}{\lvert D \rvert}\text{Info}(D_j), \quad \text{Gain}(A) = \text{Info}(D) - \text{Info}_A(D)$$

**예(buys_computer, yes 9 / no 5)**

- $$\text{Info}(D) = I(9, 5) = 0.940$$
- $$\text{Info}_{age}(D) = \frac{5}{14}I(2, 3) + \frac{4}{14}I(4, 0) + \frac{5}{14}I(3, 2) = 0.694$$

| 속성          | Gain  |
| ------------- | ----- |
| age           | 0.246 |
| student       | 0.151 |
| credit_rating | 0.048 |
| income        | 0.029 |

Gain이 가장 큰 age를 루트로 고릅니다.

## 7. 수치 속성 분할

값 사이의 중간점을 split point로 둡니다. 예를 들어 temperature < 71.5면 yes 4 / no 2, ≥ 71.5면 yes 5 / no 3이고, $$\text{Info}([4,2],[5,3]) = 0.939$$ bits입니다.

- 정렬($$O(n\log n)$$)은 루트에서 한 번만 하면 됩니다. 자식 노드의 정렬 순서는 부모에서 $$O(n)$$에 유도할 수 있습니다(속성별 정렬 인덱스 배열을 저장해야 함).
- 최적 split point는 클래스가 바뀌는 지점 사이에만 있습니다(Fayyad & Irani, 1992).

## 8. 과적합과 Pruning

- 방법 1: 분할이 통계적으로 유의하지 않으면 성장을 멈춥니다(**prepruning**). chi-squared test 같은 검정을 쓰며 빠르지만 너무 일찍 멈출 수 있습니다. ID3는 information gain과 chi-squared를 함께 썼습니다.
- 방법 2: 끝까지 키운 뒤 잘라냅니다(**postpruning**, 실전에서 선호). 아래에서 위로 서브트리를 leaf로 바꾸는 subtree replacement, 노드를 지우고 인스턴스를 재분배하는 subtree raising(느림)이 있습니다. 잘라낼지는 error estimation, significance testing, MDL 같은 기준으로 정합니다.

최적 트리는 별도의 validation set 성능으로 고릅니다.
