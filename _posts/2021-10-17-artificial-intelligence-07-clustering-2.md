---
cover: "[인공지능] 머신러닝"
layout: post
title: "[인공지능] 7차 Clustering 2"
date: 2021-10-17 16:00:00 +0900
description: "인공지능 7차. 계층적 클러스터링과 군집 간 거리 정의, single-link 예제, 밀도 기반 클러스터링 DBSCAN의 core·border·outlier 개념과 알고리즘을 정리하고, 같은 데이터에 K-means와 DBSCAN을 비교한 과제2를 풀었습니다."
categories: [Study]
tags: [대학교, 머신러닝, Python]
image: assets/images/2021-10-17-artificial-intelligence-07-clustering-2/kmeans-result.png
math: true
---

2021년 10월 17일

7차는 K-means 이외의 두 가지 클러스터링, **계층적 클러스터링**과 **밀도 기반 클러스터링(DBSCAN)**입니다. 6차와 같은 7개 점 예제로 두 알고리즘을 따라가고, 과제2에서 K-means와 DBSCAN을 직접 비교했습니다.

## 1. 계층적 클러스터링

k가 주어졌을 때의 기본 절차는 다음과 같습니다.

1. 모든 점을 각자 하나의 군집으로 둡니다.
2. 가장 비슷한 두 군집을 찾습니다.
3. 둘을 부모 군집으로 합칩니다.
4. 군집이 k개가 될 때까지 반복합니다.

거리 행렬을 기준으로 쓰며, 군집 수 k를 꼭 입력받지 않아도 되지만 종료 조건은 필요합니다. 아래에서 위로 합쳐 가는 방식이 **AGNES**(agglomerative), 위에서 아래로 쪼개 가는 방식이 **DIANA**(divisive)입니다. 합쳐지는 과정은 **dendrogram**으로 그립니다.

## 2. 군집 사이의 거리

| 방식          | 정의                                                        |
| ------------- | ----------------------------------------------------------- |
| Single link   | 두 군집 원소 쌍 중 **가장 가까운** 거리                     |
| Complete link | 원소 쌍 중 **가장 먼** 거리                                 |
| Average       | 원소 쌍 거리의 평균                                         |
| Centroid      | 두 군집 중심(centroid) 사이 거리                            |
| Medoid        | 두 군집 medoid(군집 안에서 중심에 있는 실제 객체) 사이 거리 |

수치 데이터 군집의 크기를 나타내는 값도 함께 정의합니다. $$N$$은 군집 원소 수입니다.

- Centroid: $$C_m = \frac{1}{N}\sum_{i=1}^{N} t_{ip}$$
- Radius(점에서 중심까지 평균 제곱 거리의 제곱근): $$R_m = \sqrt{\frac{\sum_{i=1}^{N}(t_{ip} - c_m)^2}{N}}$$
- Diameter(모든 점 쌍 평균 제곱 거리의 제곱근): $$D_m = \sqrt{\frac{\sum_{i=1}^{N}\sum_{j=1}^{N}(t_{ip} - t_{jq})^2}{N(N - 1)}}$$

## 3. Single-link 예제

6차의 점 (1,1), (2,1), (1,2), (5,5), (6,5), (5,6), (7,7)에서 시작해, 매번 "두 군집에서 가장 가까운 원소끼리의 거리"가 최소인 군집 쌍을 합칩니다. 거리 1짜리 쌍부터 차례로 합쳐지고, 두 군집이 남았을 때 결과는 A = {(1,1), (2,1), (1,2)}, B = {(5,5), (6,5), (5,6), (7,7)}입니다.

## 4. 실습: scikit-learn 계층적 클러스터링

`enumerate`로 반복 인덱스를 받아 link 종류마다 그림을 하나씩 그리고 제목에 link 이름을 붙였습니다. 주요 인자는 다음과 같습니다.

- `n_clusters`: 찾을 군집 수
- `linkage`: `single`, `complete`, `average`, `ward`(군집 내 분산 증가를 최소화)
- `affinity`: 거리 척도(기본 `"euclidean"`)

## 5. 기존 방법들의 단점

- Partitioning 알고리즘은 큰 군집을 쪼갭니다. 중심 기반 방법은 크거나 구형이 아닌 군집을 쪼갭니다.
- Single-link는 이상치와 작은 위치 변화에 민감하고, 이상치가 줄지어 있으면 군집이 사슬처럼 이어지는 chaining effect가 생깁니다. 대용량 데이터로 확장하기도 어렵습니다.

## 6. 밀도 기반 클러스터링

밀도로 이어진 점들을 하나의 군집으로 봅니다.

- 임의 모양의 군집을 찾고 노이즈를 처리합니다.
- 데이터를 한 번만 훑습니다.
- 종료 조건으로 밀도 파라미터가 필요합니다.

대표 연구로 DBSCAN, OPTICS, DENCLUE, CLIQUE(격자 기반에 가까움)가 있습니다.

### 기본 개념

파라미터는 두 개입니다.

- **Eps**: 이웃의 최대 반경
- **MinPts**: Eps-이웃 안에 있어야 할 최소 점 수

| 개념                       | 정의                                                        |
| -------------------------- | ----------------------------------------------------------- |
| Eps-이웃                   | $$N_{Eps}(p) = \{q \in D \mid dist(p, q) \le Eps\}$$        |
| Core point                 | $$\lvert N_{Eps}(q) \rvert \ge MinPts$$인 점                |
| Border point               | core는 아니지만 어떤 core의 이웃인 점                       |
| Directly density-reachable | p가 core point q의 Eps-이웃 안에 있음                       |
| Density-reachable          | q에서 p까지 directly density-reachable한 점들의 사슬이 있음 |
| Density-connected          | 어떤 점 o에서 p와 q가 모두 density-reachable                |

**밀도 기반 군집** C는 두 조건을 만족합니다.

- Maximality: $$p_i \in C$$이고 $$p_j$$가 $$p_i$$에서 density-reachable하면 $$p_j \in C$$
- Connectivity: C 안의 모든 두 점은 density-connected

어느 군집에도 속하지 않는 점은 **outlier(노이즈)**입니다.

### DBSCAN 알고리즘

1. 임의의 점 p를 고릅니다.
2. p에서 density-reachable한 점을 모두 찾습니다.
3. p가 core point면 군집이 만들어집니다.
4. p가 border point면 p에서 density-reachable한 점이 없으므로 다음 점으로 넘어갑니다.
5. 모든 점을 처리할 때까지 반복합니다.

## 7. DBSCAN 예제 (Eps = 1, MinPts = 3)

| 시작점       | Eps-이웃 (자기 포함) | 판정   | 결과                           |
| ------------ | -------------------- | ------ | ------------------------------ |
| (1,1)        | (1,1), (1,2), (2,1)  | core   | 군집 A = {(1,1), (1,2), (2,1)} |
| (2,1), (1,2) | 각 2개               | border | A에 그대로                     |
| (5,5)        | (5,5), (5,6), (6,5)  | core   | 군집 B = {(5,5), (5,6), (6,5)} |
| (6,5), (5,6) | 각 2개               | border | B에 그대로                     |
| (7,7)        | 자기 자신뿐          | —      | outlier                        |

K-means와 달리 군집 수를 정하지 않았는데도 두 군집이 나오고, 멀리 떨어진 (7,7)은 노이즈로 빠집니다.

## 8. 실습: scikit-learn DBSCAN

- `eps`: 이웃 최대 반경, `min_samples`: core point가 되기 위한 이웃 점 수, `metric`: 거리 척도(기본 `"euclidean"`)
- `fit_predict` 결과에서 outlier는 **-1**로 표시됩니다.
- (eps, min_samples) 네 쌍을 반복하며 결과를 비교했습니다.

scikit-learn의 클러스터링 알고리즘 비교 예제 페이지도 함께 소개되었습니다.

## 9. 과제2: K-means vs DBSCAN

과제는 K-means와 DBSCAN을 비교하는 것으로, 코드와 1페이지 이내 보고서(그림 1개 이상 포함)를 제출했습니다. 실습과 같은 2차원 데이터 `cluster2.csv`를 썼습니다.

### 데이터

산점도를 그려 보면 위쪽의 아령 모양 군집, 왼쪽의 작은 원형 군집, 오른쪽의 큰 원형 군집이 있습니다.

### K-means

```python
k_means = KMeans(n_clusters=4, random_state=0)
y_pred = k_means.fit_predict(X)
```

아령 모양 군집이 둘로 쪼개지고 큰 원형 군집도 두 개로 나뉘었습니다. 구형이 아닌 군집에 약하다는 단점이 그대로 드러납니다.

![K-means(k=4) 군집 결과]({{ '/assets/images/2021-10-17-artificial-intelligence-07-clustering-2/kmeans-result.png' | relative_url }})

### DBSCAN

```python
for eps, min_samples in ((0.05,20), (0.06,20), (0.06,15), (0.06,6)):
    y_pred = DBSCAN(eps=eps, min_samples=min_samples).fit_predict(X)
```

eps = 0.06, min_samples = 6에서 아령, 작은 원, 큰 원 세 군집이 가장 자연스럽게 나뉘었습니다. min_samples가 크거나 eps가 작으면 군집이 잘게 쪼개지거나 노이즈로 분류되는 점이 많아졌습니다.

![DBSCAN의 (eps, min_samples) 네 조합별 군집 결과]({{ '/assets/images/2021-10-17-artificial-intelligence-07-clustering-2/dbscan-parameter-grid.jpg' | relative_url }})

### 비교

|      | K-means                                                        | DBSCAN                                                  |
| ---- | -------------------------------------------------------------- | ------------------------------------------------------- |
| 입력 | 군집 수 k                                                      | 최대 반경 Eps, 최소 개체 수 MinPts                      |
| 원리 | 중심과 점 사이 비용 최소화. k와 초기 중심에 따라 결과가 달라짐 | Eps 안의 점들을 군집으로, 이웃이 MinPts 미만이면 노이즈 |
| 장점 | 단순하고 빠름, 대용량에 적합, 사전 정보 불필요                 | 다양한 모양의 군집, 노이즈가 있는 데이터에 적합         |
| 단점 | 노이즈와 비구형 군집에 약함                                    | 고차원 데이터, 밀도가 서로 다른 군집에 약함             |

모양이 제각각이고 노이즈가 섞인 데이터에서는 DBSCAN이 더 적합하지만, 그만큼 Eps와 MinPts를 잘 조정해야 한다는 것을 실험으로 확인했습니다.
