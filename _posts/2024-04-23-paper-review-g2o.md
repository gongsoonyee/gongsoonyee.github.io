---
layout: post
title: "[논문리뷰] g2o: A General Framework for (Hyper) Graph Optimization"
date: 2024-04-23 12:00:00 +0900
description: "SLAM과 Bundle Adjustment의 백엔드로 널리 쓰이는 그래프 최적화 프레임워크 g2o를 정리했습니다. 하이퍼그래프로 표현한 최소제곱 문제, Gauss-Newton과 Levenberg-Marquardt, 희소 H 행렬, manifold 위의 증분 업데이트, Huber 커널, 라이브러리 구조와 2D SLAM 예제를 다룹니다."
categories: [ Research ]
tags: [ 논문, 로보틱스, 대학원 ]
math: true
---

2024년 4월 23일 · @gongsoonyee

[RE510 지능 로봇 설계 공학 실험 5차 Graph-Based SLAM](/re510-05-graph-slam/) 실습의 참고자료로 읽은 **g2o** 문서를 정리했습니다. 실습에서는 Python 바인딩(g2opy)으로 vertex와 edge를 넣고 `optimize()`만 호출했는데, 이 문서는 그 한 줄 안에서 어떤 일이 일어나는지를 설명합니다.

원 논문은 Kümmerle, Grisetti, Strasdat, Konolige, Burgard의 ICRA 2011 논문이고, 여기서 정리한 것은 저자들이 라이브러리와 함께 배포한 기술 문서(2017년판)입니다. 수식 유도와 코드 구조가 더 자세히 나와 있습니다.

한 줄로 요약하면, SLAM이나 Bundle Adjustment처럼 **그래프로 표현할 수 있는 비선형 최소제곱 문제**를, vertex 타입과 error 함수만 정의하면 풀 수 있게 만든 범용 C++ 최적화 프레임워크입니다.

## 1. 문제 정의: 그래프로 표현되는 최소제곱

로보틱스와 비전에는 여러 측정값을 가장 잘 설명하는 파라미터를 찾는 문제가 많습니다. g2o는 이를 다음 형태로 씁니다.

$$\mathbf{F}(\mathbf{x}) = \sum_{k \in \mathcal{C}} \mathbf{e}_k(\mathbf{x}_k, \mathbf{z}_k)^\top\,\boldsymbol{\Omega}_k\,\mathbf{e}_k(\mathbf{x}_k, \mathbf{z}_k), \qquad \mathbf{x}^* = \arg\min_{\mathbf{x}} \mathbf{F}(\mathbf{x})$$

- $$\mathbf{x} = (\mathbf{x}_1^\top, \dots, \mathbf{x}_n^\top)^\top$$: 전체 파라미터. 각 $$\mathbf{x}_i$$는 로봇 자세나 landmark 위치 같은 파라미터 블록입니다.
- $$\mathbf{x}_k$$: $$k$$번째 제약에 관여하는 파라미터들
- $$\mathbf{z}_k$$, $$\boldsymbol{\Omega}_k$$: 제약의 측정값(평균)과 정보행렬
- $$\mathbf{e}_k$$: 파라미터가 측정을 얼마나 잘 만족하는지 나타내는 오차. 예측 측정 $$\hat{\mathbf{z}}_k = h_k(\mathbf{x}_k)$$가 있다면 가장 간단하게 $$\mathbf{e}_k = h_k(\mathbf{x}_k) - \mathbf{z}_k$$로 둘 수 있습니다.

이 식은 그래프로 그대로 옮겨집니다. **파라미터 블록이 노드**, **제약이 엣지**입니다. 제목에 "Hyper"가 붙은 이유는 한 엣지가 노드 두 개가 아니라 **여러 개**를 이을 수 있기 때문입니다. 예를 들어 레이저 스캔 매칭 결과를 로봇 자세에 연결하려면 로봇에서 센서가 달린 위치(캘리브레이션 파라미터)도 알아야 하므로, 자세 두 개와 캘리브레이션 노드를 함께 잇는 3항 엣지가 됩니다.

## 2. Gauss-Newton과 Levenberg-Marquardt

좋은 초기값 $$\breve{\mathbf{x}}$$가 있으면, 오차를 1차 테일러 전개로 근사합니다.

$$\mathbf{e}_k(\breve{\mathbf{x}} + \Delta\mathbf{x}) \simeq \mathbf{e}_k + \mathbf{J}_k\,\Delta\mathbf{x}$$

이를 목적함수에 넣으면 $$\Delta\mathbf{x}$$에 대한 이차식이 됩니다.

$$\mathbf{F}_k(\breve{\mathbf{x}} + \Delta\mathbf{x}) \simeq \underbrace{\mathbf{e}_k^\top\boldsymbol{\Omega}_k\mathbf{e}_k}_{c_k} + 2\,\underbrace{\mathbf{e}_k^\top\boldsymbol{\Omega}_k\mathbf{J}_k}_{\mathbf{b}_k^\top}\Delta\mathbf{x} + \Delta\mathbf{x}^\top\underbrace{\mathbf{J}_k^\top\boldsymbol{\Omega}_k\mathbf{J}_k}_{\mathbf{H}_k}\Delta\mathbf{x}$$

모든 제약을 더하면 $$\mathbf{F} \simeq c + 2\mathbf{b}^\top\Delta\mathbf{x} + \Delta\mathbf{x}^\top\mathbf{H}\Delta\mathbf{x}$$이고, 이를 최소화하는 증분은 선형 시스템 하나를 풀면 나옵니다.

$$\mathbf{H}\,\Delta\mathbf{x}^* = -\mathbf{b}, \qquad \mathbf{x}^* = \breve{\mathbf{x}} + \Delta\mathbf{x}^*$$

**Gauss-Newton**은 선형화 → 선형 시스템 풀이 → 업데이트를 반복하며, 매번 직전 해를 새 선형화 지점으로 씁니다.

**Levenberg-Marquardt(LM)** 는 여기에 damping을 더합니다.

$$(\mathbf{H} + \lambda\mathbf{I})\,\Delta\mathbf{x}^* = -\mathbf{b}$$

$$\lambda$$가 클수록 한 번에 움직이는 양이 작아집니다. 업데이트 후 오차가 줄면 $$\lambda$$를 줄이고, 늘면 업데이트를 되돌리고 $$\lambda$$를 키웁니다. 곡면이 심하게 비선형인 곳에서 발산하지 않도록 보폭을 조절하는 셈입니다. 5차 실습의 `optimizer.py`가 `OptimizationAlgorithmLevenberg`를 쓴 이유가 이것입니다.

## 3. H 행렬은 희소하다

$$\mathbf{H} = \sum_k \mathbf{H}_k$$에서 각 제약의 오차는 그 제약에 연결된 노드에만 의존합니다. 그래서 야코비안은 대부분 0이고, 연결된 노드 위치에만 블록이 있습니다.

$$\mathbf{J}_k = \begin{pmatrix} \mathbf{0} & \cdots & \mathbf{J}_{k_1} & \cdots & \mathbf{J}_{k_i} & \cdots & \mathbf{J}_{k_q} & \cdots & \mathbf{0} \end{pmatrix}$$

따라서 $$\mathbf{H}_k = \mathbf{J}_k^\top\boldsymbol{\Omega}_k\mathbf{J}_k$$도 연결된 노드 쌍 $$(k_i, k_j)$$ 위치에만 $$\mathbf{J}_{k_i}^\top\boldsymbol{\Omega}_k\mathbf{J}_{k_j}$$ 블록이 생깁니다. 결과적으로 **H의 블록 구조는 그래프의 인접행렬과 같습니다.** 노드 $$q$$개를 잇는 하이퍼엣지 하나는 $$q^2$$개의 블록을 채우고, 일반 그래프라면 0이 아닌 블록 수는 대략 (제약 수 × 2 + 노드 수)입니다.

SLAM에서는 노드가 수천 개여도 각 노드는 몇 개의 이웃과만 연결되므로 H는 매우 희소합니다. 그래서 CSparse나 CHOLMOD 같은 **희소 Cholesky 분해**나 PCG(Preconditioned Conjugate Gradient)로 빠르게 풀 수 있습니다. 실습 코드의 `LinearSolverCholmodSE3`가 바로 CHOLMOD를 쓰는 선형 솔버입니다.

## 4. Manifold 위의 최소제곱

위 유도는 파라미터 공간이 유클리드 공간이라고 가정합니다. 그런데 로봇 자세의 회전 성분은 SO(2)나 SO(3)에 속해서 그냥 더할 수 없습니다.

- 회전행렬이나 쿼터니언처럼 **과매개변수화(over-parameterization)** 된 표현에 증분을 그냥 더하면, 직교성이나 단위 길이 같은 제약이 깨집니다.
- 오일러 각처럼 **최소 표현**을 쓰면 특이점(gimbal lock)이 생깁니다.

g2o는 공간을 **manifold**, 즉 전체적으로는 휘어 있어도 국소적으로는 유클리드인 공간으로 보고 연산자 $$\boxplus$$를 정의합니다. 이 연산자는 국소 유클리드 공간의 작은 증분 $$\Delta\tilde{\mathbf{x}}$$를 manifold 위의 변화로 옮깁니다.

$$\breve{\mathbf{e}}_k(\Delta\tilde{\mathbf{x}}_k) = \mathbf{e}_k(\breve{\mathbf{x}}_k \boxplus \Delta\tilde{\mathbf{x}}_k) \simeq \breve{\mathbf{e}}_k + \tilde{\mathbf{J}}_k\,\Delta\tilde{\mathbf{x}}, \qquad \tilde{\mathbf{J}}_k = \left.\frac{\partial\,\mathbf{e}_k(\breve{\mathbf{x}} \boxplus \Delta\tilde{\mathbf{x}})}{\partial\,\Delta\tilde{\mathbf{x}}}\right|_{\Delta\tilde{\mathbf{x}}=0}$$

상태 자체는 쿼터니언 같은 원래 표현으로 저장하고, 증분만 최소 표현으로 계산합니다. 3D 자세라면 증분을 6차원 벡터(이동 3 + 단위 쿼터니언의 벡터부 3)로 두는 것이 흔한 선택입니다. 선형 시스템 $$\tilde{\mathbf{H}}\,\Delta\tilde{\mathbf{x}}^* = -\tilde{\mathbf{b}}$$의 구조는 유클리드 경우와 같고, 업데이트만 바뀝니다.

$$\mathbf{x}^* = \breve{\mathbf{x}} \boxplus \Delta\tilde{\mathbf{x}}^*$$

즉 유클리드 버전에서 manifold 버전으로 가려면 $$\boxplus$$와 그에 대한 야코비안만 정의하면 됩니다. g2o는 유클리드 경우를 manifold의 특수한 경우로 보고 manifold 버전만 구현합니다. 야코비안은 수치 미분으로 자동 계산해 주지만, 시스템이 동작한 뒤에는 성능을 위해 해석적 야코비안을 구현하라고 권합니다.

## 5. Robust kernel

오차가 목적함수에 **제곱**으로 들어가기 때문에, 잘못된 loop closure 같은 outlier 하나가 결과 전체를 크게 망칠 수 있습니다. 그래서 큰 오차의 영향을 줄이는 **Huber 커널**을 쓸 수 있습니다.

$$\rho_H(x) = \begin{cases} x^2 & |x| < b \\ 2b|x| - b^2 & \text{otherwise} \end{cases}$$

작은 오차에서는 이차, 큰 오차에서는 선형입니다. 더 강한 robust 함수들과 달리 **여전히 볼록**이라 새로운 지역 최솟값을 만들지 않는다는 장점이 있습니다. 구현은 목적함수를 바꾸는 대신, 오차 $$\mathbf{e}_k$$에 가중치 $$w_k = \sqrt{\rho_H(\lVert\mathbf{e}_k\rVert_\Omega)}\,/\,\lVert\mathbf{e}_k\rVert_\Omega$$를 곱하는 방식입니다. 엣지마다 켜고 끌 수 있습니다.

## 6. 라이브러리 구조

그래프 최적화 문제는 다음 두 가지만 정하면 완전히 정의됩니다.

- **Vertex 타입**: 내부 표현의 정의역, 증분의 정의역, 그리고 $$\boxplus$$ 연산자
- **Edge 타입**: 연결된 vertex들의 증분으로부터 오차를 계산하는 error 함수

그래서 사용자는 아래 템플릿 클래스를 상속해 몇 개의 함수만 구현합니다.

| 클래스 | 용도 | 구현할 것 |
|---|---|---|
| `BaseVertex<D, T>` | 파라미터 블록(차원 D, 타입 T) | `oplusImpl()`(= $$\boxplus$$), `setToOriginImpl()` |
| `BaseUnaryEdge` | prior처럼 vertex 하나에 걸린 제약 | `computeError()` |
| `BaseBinaryEdge` | 두 vertex 사이 제약(odometry 등) | `computeError()` |
| `BaseMultiEdge` | 여러 vertex를 잇는 하이퍼엣지 | `computeError()` |

차원을 템플릿 인자로 받기 때문에 메모리 배치를 컴파일 시점에 알 수 있어 효율적입니다. 새 타입은 `G2O_REGISTER_TYPE(VERTEX_SE2, VertexSE2)`처럼 문자열 태그와 함께 factory에 등록하면 `.g2o` 파일로 저장하고 불러올 수 있습니다. 5차 실습에서 저장한 `beforeSLAM.g2o`, `afterSLAM.g2o`의 각 줄이 `VERTEX_SE3:QUAT`, `EDGE_SE3:QUAT` 같은 태그로 시작하는 이유입니다.

최적화 한 번은 다음 단계를 반복합니다.

1. **초기화**: 활성 vertex에 H의 행/열 인덱스를 매깁니다. gauge freedom(전체 그래프를 통째로 옮기거나 돌려도 오차가 같은 자유도)을 없애기 위해 일부 vertex는 `fixed`로 고정합니다. 실습에서 첫 노드를 고정한 이유입니다.
2. **오차 계산**: 각 엣지의 `computeError()`를 호출하고, robust kernel이 켜져 있으면 오차를 보정합니다.
3. **선형화**: `linearizeOplus()`로 야코비안을 구합니다. 직접 구현하지 않으면 중앙 차분으로 수치 계산합니다.
   $$\tilde{\mathbf{J}}_k^{\bullet l} = \frac{1}{2\delta}\left(\mathbf{e}_k(\mathbf{x}_k \boxplus \delta\mathbf{1}_l) - \mathbf{e}_k(\mathbf{x}_k \boxplus -\delta\mathbf{1}_l)\right)$$
4. **시스템 구성**: 엣지마다 `constructQuadraticForm()`으로 $$\mathbf{H}_k$$, $$\mathbf{b}_k$$를 더합니다.
5. **LM 업데이트**: H의 대각선에만 $$\lambda$$를 더하거나 뺍니다.

선형 시스템 풀이는 두 층으로 나뉩니다. **`BlockSolver`** 는 H를 희소 블록 행렬로 저장하고, 필요하면 Schur complement로 일부 변수(예: BA의 landmark)를 소거해 시스템을 줄입니다. 줄어든 시스템은 **`LinearSolver`**(PCG, CSparse, CHOLMOD)가 실제로 풉니다. 구조적 처리와 수치 풀이를 분리해서 외부 라이브러리를 갈아 끼울 수 있게 한 설계입니다. 실습 코드의 `BlockSolverSE3(LinearSolverCholmodSE3())`가 이 두 층을 조립하는 부분입니다.

그 밖에 파일의 그래프를 최적화하는 명령줄 도구 `g2o`, GUI인 `g2o_viewer`, 노드를 추가할 때마다 H를 rank update하는 실험적 증분 최적화 `g2o_incremental`도 함께 제공됩니다.

## 7. 예제: 2D SLAM

문서 마지막은 평면을 움직이는 로봇의 2D SLAM을 g2o로 정의하는 과정입니다. 로봇에는 odometry와, 주변 landmark의 위치를 로봇 좌표계에서 재는 센서가 있습니다(landmark는 서로 구분할 수 있다고 가정합니다).

### 상태 변수

- 로봇 자세 $$\mathbf{x}_t^s = (x, y, \theta)^\top \in SE(2)$$
- Landmark 위치 $$\mathbf{x}_i^l = (x, y)^\top \in \mathbb{R}^2$$ (방향은 재지 않음)

### 제약

- **Odometry 엣지**: 연속한 두 자세 사이의 상대 이동 $$\mathbf{z}_{t,t+1}^s \in SE(2)$$와 3×3 정보행렬. 문서는 이 정보행렬이 **움직임이 클수록 불확실성이 커지도록**, 즉 정보값이 작아지도록 정해야 한다고 말합니다.
- **Landmark 엣지**: 로봇 좌표계에서 본 landmark 위치 $$\mathbf{z}_{t,i}^l \in \mathbb{R}^2$$와 2×2 정보행렬

### 증분과 $$\boxplus$$

landmark는 유클리드 공간이라 $$\boxplus$$가 그냥 벡터 덧셈입니다. 자세는 $$(x, y, \theta)$$를 벡터처럼 더하면 각도를 매번 다시 정규화해야 하므로, $$\boxplus$$를 **운동 합성 연산자** $$\oplus$$로 정의합니다. 증분 $$(\Delta x, \Delta y, \Delta\theta)$$는 로봇 기준의 전진·측면·회전 변화입니다.

$$\mathbf{x}_t^s \boxplus \Delta\tilde{\mathbf{x}}_t^s = \begin{pmatrix} x + \Delta x\cos\theta - \Delta y\sin\theta \\ y + \Delta x\sin\theta + \Delta y\cos\theta \\ \mathrm{normAngle}(\theta + \Delta\theta) \end{pmatrix} = \mathbf{x}_t^s \oplus \Delta\tilde{\mathbf{x}}_t^s$$

반대 연산 $$\ominus$$는 $$\mathbf{x}_b$$에서 본 $$\mathbf{x}_a$$의 상대 자세입니다.

$$\mathbf{x}_a \ominus \mathbf{x}_b = \begin{pmatrix} (x_a - x_b)\cos\theta_b + (y_a - y_b)\sin\theta_b \\ -(x_a - x_b)\sin\theta_b + (y_a - y_b)\cos\theta_b \\ \mathrm{normAngle}(\theta_a - \theta_b) \end{pmatrix}$$

원문 식 (38)에는 세 번째 성분이 $$\theta_b - \theta_a$$로 적혀 있는데, 앞의 두 성분과 맞추려면 $$\theta_a - \theta_b$$여야 합니다.

### Error 함수

landmark 엣지는 로봇 자세에서 본 landmark의 예측 위치 $$h_{t,i}^l$$와 실제 측정의 차이입니다.

$$\mathbf{e}_{t,i}^l = \mathbf{z}_{t,i} - h_{t,i}^l(\mathbf{x}_t^s, \mathbf{x}_i^l)$$

odometry 엣지는 두 자세로부터 계산한 "이상적인 odometry" $$h_{t,t+1}^s = \mathbf{x}_{t+1}^s \ominus \mathbf{x}_t^s$$와 측정을 비교하는데, SE(2)는 유클리드가 아니므로 뺄셈 대신 $$\ominus$$를 씁니다.

$$\mathbf{e}_{t,t+1}^s = \mathbf{z}_{t,t+1} \ominus h_{t,t+1}^s(\mathbf{x}_t^s, \mathbf{x}_{t+1}^s)$$

### 구현

SE(2)를 회전과 이동으로 표현하는 helper 클래스를 만들고, `operator*`로 $$\oplus$$를, `inverse()`로 역변환을 구현합니다. 그다음 vertex와 edge는 몇 줄이면 됩니다.

```cpp
class VertexSE2 : public BaseVertex<3, SE2> {
  virtual void setToOriginImpl() { _estimate = SE2(); }
  virtual void oplusImpl(double* update) {
    SE2 up(update[0], update[1], update[2]);
    _estimate = _estimate * up;   // 증분을 오른쪽에 합성 = ⊞
  }
};

class EdgeSE2 : public BaseBinaryEdge<3, SE2, VertexSE2, VertexSE2> {
  void computeError() {
    const VertexSE2* v1 = static_cast<const VertexSE2*>(_vertices[0]);
    const VertexSE2* v2 = static_cast<const VertexSE2*>(_vertices[1]);
    SE2 delta = _measurement.inverse() * (v1->estimate().inverse() * v2->estimate());
    _error = delta.toVector();
  }
};
```

`EdgeSE2`의 오차는 "측정된 상대 이동의 역"과 "현재 추정으로 계산한 상대 이동"을 합성한 것입니다. 추정이 측정과 정확히 같으면 항등 변환이 되어 오차가 0입니다. 야코비안은 g2o가 수치적으로 구해 주므로, 문제를 정의하는 데 필요한 것은 사실상 이것이 전부입니다.

## 8. 실습과 연결해 보면

5차 실습 코드에서 막연하게 쓰던 부분들이 이 문서로 설명됩니다.

- `BlockSolverSE3` + `LinearSolverCholmodSE3` + `OptimizationAlgorithmLevenberg`: 희소 블록 행렬, CHOLMOD 희소 Cholesky, LM damping의 조합
- 첫 vertex를 `fixed=True`로 넣은 것: gauge freedom 제거
- `add_edge()`의 `robust_kernel` 인자: Huber 같은 robust kernel을 엣지별로 켜는 옵션. 잘못 매칭될 수 있는 loop closure 엣지에만 Huber 커널을 걸었습니다.
- 정보행렬: 문서의 2D SLAM 예제는 **많이 움직일수록 불확실성을 키우라고** 합니다. 실습에서 이동량에 비례해 표준편차를 키우고 그 역수를 정보값으로 넣은 것이 이 원칙을 따른 것입니다.

수식만 보면 "최소제곱을 Gauss-Newton으로 푼다"는 익숙한 이야기지만, H의 희소성을 그래프 구조로 이해하는 관점과 회전을 manifold 위에서 다루는 $$\boxplus$$ 연산자가 이 프레임워크의 핵심이라고 느꼈습니다.
