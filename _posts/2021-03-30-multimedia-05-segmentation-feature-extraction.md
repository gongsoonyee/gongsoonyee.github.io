---
cover: "[멀티미디어정보처리] 영상 처리"
layout: post
title: "[멀티미디어정보처리] 5차 영상 분할과 특징 추출"
date: 2021-03-30 11:00:00 +0900
description: "멀티미디어정보처리 5차. 이진화(Otsu)와 연결 요소 레이블링으로 하는 영상 분할, 경계·영역·모멘트 기반 특징, Harris corner와 SIFT 특징점 검출, SIFT·HOG·이진 기술자, 스테레오 비전을 정리하고, 특징점 매칭 실습과 Harris vs SIFT 비교 과제를 함께 정리했습니다."
categories: [Study]
tags: [대학교, 컴퓨터 비전, Python]
image: assets/images/2021-03-30-multimedia-05-segmentation-feature-extraction/hairclip-original-harris-sift.jpg
math: true
---

2021년 3월 30일

5차는 컴퓨터 비전의 **Intermediate-level** 단계입니다. 영상의 주요 내용을 정량적인 **특징 벡터**로 기술하는 단계로, 두 가지 접근이 있습니다.

- **영역 기반**: 영상 분할 + 특징 추출 → 영역별 특징
- **포인트 기반**: 특징점 검출 + 특징 기술자 → 위치별 특징

여기서 얻은 특징 벡터가 6차의 High-level 영상 인식에 입력으로 쓰입니다. 뒤에는 실습 #5·#6과 실습과제2(Harris vs SIFT)를 정리합니다. 실습 #6의 파노라마 부분과 중간고사 대체과제는 다음 글에서 따로 다룹니다.

## 1. 영상 분할

영상 분할의 목표는 영상 속 서로 다른 영역을 구분해 영역마다 다른 번호를 붙이는 것입니다. 가장 간단한 방법은 **[1] 이진화 + [2] 연결 요소 레이블링**입니다.

### 1.1 이진화 임계값 정하기

| 방법            | 내용                                               | 적합한 경우                                    |
| --------------- | -------------------------------------------------- | ---------------------------------------------- |
| Global (manual) | 정해진 T를 영상 전체에 적용                        | 환경 제어가 쉬운 경우 (PCB 검사 등)            |
| P-tile          | $$\sum_{i=0}^{T} H(i) = N_x N_y \cdot P$$가 되는 T | 물체 면적 비율이 일정한 경우 (지문 인식 등)    |
| Otsu            | 그룹 내 분산이 최소가 되는 T                       | 물체와 배경이 bimodal 히스토그램을 이루는 경우 |

**Otsu 방법**은 물체와 배경이 각각 거의 같은 밝기를 가진다(분산이 작다)고 가정합니다. 모든 $$t = 0 \sim 255$$에 대해 $$t$$ 왼쪽과 오른쪽의 평균 $$\mu_1(t), \mu_2(t)$$를 구하고,

$$\mu_1(t) = \frac{\sum_{i=0}^{t} i\,H(i)}{\sum_{i=0}^{t} H(i)}, \quad \mu_2(t) = \frac{\sum_{i=t+1}^{255} i\,H(i)}{\sum_{i=t+1}^{255} H(i)}$$

두 그룹의 분산을 합한 $$\sigma^2(t)$$가 최소가 되는 $$t$$를 임계값으로 고릅니다. 조명이 바뀌어도 임계값이 자동으로 조정되어 물체와 배경을 정확히 나눌 수 있습니다.

> 강의자료에는 왼쪽 분산과 오른쪽 분산을 그대로 더하는 식으로 되어 있지만, Otsu 방법의 원래 정의는 각 그룹 분산에 그 그룹의 화소 비율을 가중치로 곱해 더하는 within-group variance입니다.

### 1.2 연결 요소 레이블링

이진 영상에서 연결된 영역마다 다른 번호를 붙입니다(4-connected 기준). 영상을 두 번 훑으면 끝납니다.

1. 첫 번째 scan(왼→오, 위→아래): 0이 아닌 화소마다 위와 왼쪽 화소를 봅니다. 둘 다 0이면 새 레이블, 하나만 0이 아니면 그 레이블, 둘 다 0이 아니면 아무거나 붙이고 두 레이블이 **같다는 사실(equivalence)**을 기록합니다.
2. 두 번째 scan: 기록한 equivalence로 모든 화소의 레이블을 정리합니다(예: 3=1이면 3을 1로).

이 방법은 밝기가 균일한 물체에는 잘 맞지만, 염소처럼 여러 색과 밝기의 영역으로 이루어진 일반적인 물체를 하나로 분할하는 것은 **열린 문제**로 남습니다.

## 2. 영역 기반 특징 추출

분할된 영역마다 특징값을 계산해 벡터로 표현합니다. 좋은 특징은 같은 모양에는 같은 값, 다른 모양에는 다른 값을 주어야 하고, 이동·회전·크기 변화(T, R, S)에 불변이어야 합니다.

| 종류        | 특징                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 경계 기반   | 경계 길이(경계 화소 수), 지름(경계 화소 간 최대 거리), 이심률(장축 길이 / 단축 길이)                                                 |
| 영역 기반   | 면적, 밝기의 평균·최소·최대·분산, 평균 이상 화소 수, Compactness = 둘레² / 면적, Elongation = $$R_{max}/R_{min}$$ (둘 다 T·R·S 불변) |
| 모멘트 기반 | 면적, 중심, 방향, 이심률, Hu의 불변 모멘트                                                                                           |

모멘트 기반 특징은 다음 정의에서 출발합니다.

$$m_{pq} = \sum_x \sum_y f(x,y)\, x^p y^q, \qquad \mu_{pq} = \sum_x \sum_y f(x,y)\,(x - \bar{x})^p (y - \bar{y})^q$$

$$\bar{x} = m_{10}/m_{00}, \ \bar{y} = m_{01}/m_{00}$$

- 면적 $$= m_{00}$$, 중심 $$= (\bar{x}, \bar{y})$$, 방향 $$\theta = \frac{1}{2}\tan^{-1}\frac{2\mu_{11}}{\mu_{20} - \mu_{02}}$$
- 중심 모멘트 $$\mu_{pq}$$는 **이동 불변**입니다.
- 정규화 중심 모멘트 $$\eta_{pq} = \mu_{pq} / \mu_{00}^{\,r}$$, $$r = (p+q)/2 + 1$$은 **이동·크기 불변**입니다.
- Hu(1962)는 $$\eta_{pq}$$를 조합해 **T·R·S 모두에 불변인 7개 모멘트**를 만들었습니다. 첫 두 개는 $$\phi_1 = \eta_{20} + \eta_{02}$$, $$\phi_2 = (\eta_{20} - \eta_{02})^2 + 4\eta_{11}^2$$이고, 나머지는 3차 모멘트의 조합입니다. 물체 인식에 유용한 특징입니다.

## 3. 특징점 검출

특징점(keypoint)은 영상에서 중요한 정보를 담은 지점입니다. 원하는 물체를 찾거나, 물체를 추적·인식하거나, 영상끼리 매칭할 때 필요합니다.

특징점 없이 물체를 찾는 방법으로 **Block Matching**이 있습니다. 찾으려는 블록 $$f_1$$을 모든 변위 $$(dx, dy)$$로 옮겨 가며

$$E(dx, dy) = \sum_{y} \sum_{x} \left\lvert f_1(x,y) - f_2(x+dx, y+dy) \right\rvert$$

가 최소인 곳을 찾습니다. 하지만 물체의 크기·회전·조명·시점이 바뀌면 찾기 어려워집니다. 특징점을 검출하고 기술자로 매칭하면 이 문제를 풀 수 있고, 같은 방식으로 두 영상을 이어 붙여 파노라마도 만들 수 있습니다.

좋은 특징점은 카메라 위치·시점, 조명, 물체의 위치·크기·형태·회전이 바뀌어도 안정적으로 검출되어야 합니다. 대표 알고리즘이 Harris corner와 SIFT입니다.

### 3.1 Harris Corner Detector

작은 윈도우를 조금씩 옮겼을 때 **모든 방향으로 영상 변화가 큰 곳**이 코너입니다. Taylor 전개와 고유벡터 분석으로 정리하면 다음 절차가 됩니다.

1. 영상 전체에서 $$I_x = \partial I/\partial x$$, $$I_y = \partial I/\partial y$$와 $$I_x^2, I_y^2, I_x I_y$$를 계산합니다.
2. 각 픽셀에서 윈도우 W에 대한 합으로 행렬 $$H$$를 만들고 코너 반응값 $$R$$을 구합니다.

$$H = \begin{bmatrix} \sum I_x^2 & \sum I_x I_y \\ \sum I_x I_y & \sum I_y^2 \end{bmatrix}, \qquad R = \det(H) - k\,[\mathrm{trace}(H)]^2, \quad k = 0.04 \sim 0.06$$

3. $$R$$을 이진화한 뒤, 지역 최대가 아닌 점을 제거(non-maxima suppression)하면 코너가 남습니다.

구현 파라미터는 윈도우 크기, 미분 커널 크기, 코너 반응값의 threshold입니다.

### 3.2 SIFT 개요

SIFT(Scale Invariant Feature Transform)는 Harris가 **스케일 변화에 약한** 문제를 해결하려고 제안되었습니다. DoG로 여러 스케일에서 코너를 찾아 스케일 불변성을, 가장 강한 gradient 방향을 기준축으로 돌려 회전 불변성을, gradient를 써서 조명 불변성을 얻습니다. 검출과 동시에 기술자까지 출력합니다.

## 4. 특징 기술자

특징 기술자(descriptor)는 특징점 주변의 지역적 특성을 벡터로 나타내 특징점끼리 비교할 수 있게 해 줍니다. 서로 다른 점은 구별되어야 하고(분별력), 크기·회전·변형에도 변하지 않아야 하며(불변성), 데이터량은 작을수록 좋습니다.

### 4.1 SIFT

**Step 1. 특징점 검출**

1. **Gaussian blur**: 점점 큰 $$\sigma$$($$k$$배씩)의 가우시안으로 convolution하고, resampling으로 피라미드를 만듭니다(scale space).

$$L(x, y, \sigma) = G(x, y, \sigma) * f(x, y), \qquad G(x, y, \sigma) = \frac{1}{2\pi\sigma^2} e^{-(x^2 + y^2)/2\sigma^2}$$

2. **DoG**: 인접한 blur 영상의 차 $$D(x, y, \sigma) = L(x, y, k\sigma) - L(x, y, \sigma)$$를 구합니다.
3. **극점 검출**: 각 점을 같은 스케일의 이웃 8개와 위·아래 스케일의 9개씩, 총 26개와 비교해 최대·최소인 점을 후보로 둡니다.
4. **잡음 극점 제거**: 대비가 낮은 극점과 에지 위의 극점을 버립니다.

추천 파라미터는 스케일 레벨 4, 스케일별 blur 5장, $$\sigma = 1.6$$, $$k = \sqrt{2}$$, contrast threshold 0.03, edge threshold 10입니다.

**Step 2. 기술자 추출**

1. 특징점 주변 16×16 윈도우에서 gradient 크기와 방향을 구해 10도 간격 히스토그램을 만들고, 가장 강한 방향을 **dominant 방향**으로 정합니다(회전 불변).
2. dominant 방향으로 축을 맞춘 뒤, 주변을 4×4 화소짜리 영역 4×4개로 나누어 각 영역에서 8방향 gradient 히스토그램을 구합니다. 그러면 $$4 \times 4 \times 8 = 128$$차원 벡터가 됩니다.

### 4.2 HOG와 이진 기술자

**HOG**(Histogram of Oriented Gradient)는 일정 크기 셀마다 gradient 크기가 일정 이상인 픽셀을 방향별 히스토그램으로 나타냅니다. 구현 예로 64×128 영역을 8×8 셀 128개(8×16)로 나누고, 0, 20, …, 160의 9개 bin을 씁니다. 보행자 검출에 성능이 좋습니다.

|           | SIFT                                    | HOG                                                        |
| --------- | --------------------------------------- | ---------------------------------------------------------- |
| 기술 대상 | 특징점                                  | 사각형 영역                                                |
| 강점      | 내부 패턴이 복잡해 특징점이 풍부한 물체 | 내부 패턴이 단순하고 윤곽선이 뚜렷한 물체 (보행자, 자동차) |
| 약점      |                                         | 회전, 심한 형태 변화                                       |

**이진 기술자**는 실시간(초당 30프레임 이상) 처리와 모바일 환경을 위해 기술자를 0/1 비트열로 표현합니다. 비교쌍의 대소 관계로 비트를 정하며, 쌍을 고르는 방식에 따라 LBP, BRIEF, ORB, BRISK 등이 있습니다(예: LBP = 11110001 = 241).

## 5. 응용: 스테레오 비전

카메라 한 대로 찍은 영상만으로는 물체까지의 거리를 알 수 없습니다. 사람의 두 눈처럼 3차원의 한 점이 좌우 영상에서 서로 다른 좌표로 찍히는 차이, 즉 **disparity** $$x_l - x_r$$을 이용하면 거리를 구할 수 있습니다. 초점 거리를 $$f$$, 두 카메라 사이 거리를 $$b$$라 하면

$$Z = \frac{f\,b}{x_l - x_r}$$

이고, 가까운 물체일수록 disparity가 큽니다. disparity를 구하려면 좌우 영상에서 **대응점**을 찾아야 하는데, 이때 특징점 기술자 매칭을 씁니다. 3D 영화의 편광 안경 방식(stereoscopic display)도 같은 원리를 거꾸로 이용합니다.

## 6. 실습 #5·#6: 특징점 검출과 매칭

실습 #5에서는 같은 영상에 Harris corner(코너 반응 → 이진화 → 비최대 억제)와 SIFT를 적용해 비교하고, **Brute force** 방식으로 매칭했습니다.

```
for i in range(N):                  # image1의 kp1[i]
    for j in range(M):              # image2의 kp2[j]
        distance = dist(kp1[i], kp2[j])
    distance가 가장 작은 kp2[j]를 kp1[i]의 대응쌍으로 저장
```

이렇게 하면 잘못된 매칭이 섞이므로, 실습 #6에서는 **ratio test**를 더했습니다. 가까운 후보를 여러 개 찾아 가장 가까운 것과 그다음 것의 거리 차이가 클 때만 유효한 매칭으로 인정합니다.

실습 #6에서는 이어서 특징점으로 **영상 검색**을 해 봤습니다. INRIAPerson(사람 검출용) 데이터셋 100장에 대해 `SiftFeatureExtractor`로 특징점과 기술자를 뽑아 `ImageFeature` 객체로 저장소를 만들고, 임의의 질의 영상을 모든 영상과 비교합니다. 동작은 하지만 매우 느렸습니다.

## 7. 실습과제2: Harris Corner vs SIFT

물체에 회전·위치 변화 등을 주어 찍은 사진에서 특징점을 찾고, Harris와 SIFT 결과를 비교하는 과제였습니다. 두 검출기는 OpenCV 함수를 감싸 이렇게 구현했습니다.

```python
def Harris(img, blockSize=2, apertureSize=3, k=0.04, thresh=0.02):
    result_img = img.copy()
    gray_img = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    corner_response = cv2.cornerHarris(gray_img, blockSize, apertureSize, k)
    corner_response /= np.max(corner_response)      # 최대값으로 정규화
    h, w = gray_img.shape
    for y in range(h):
        for x in range(w):
            if corner_response[y, x] > thresh:
                cv2.circle(result_img, (x, y), 3, (255, 0, 0), 2)
    return result_img

def SIFT(img, nfeatures=0, nOctaveLayers=3, contrastThreshold=0.04,
         edgeThreshold=10, sigma=1.6):
    result_img = img.copy()
    gray_img = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
    sift = cv2.xfeatures2d.SIFT_create()            # 파라미터를 넣은 버전은 주석 처리
    kp = sift.detect(gray_img, None)
    for x, y in cv2.KeyPoint_convert(kp):
        cv2.circle(result_img, (x, y), 3, (255, 0, 0), 2)
    return result_img
```

Harris는 윈도우 크기 2, Sobel 커널 크기 3, k = 0.04를 쓰고, 정규화한 코너 반응값이 0.02를 넘는 픽셀에 빨간 원을 그렸습니다. SIFT는 `nfeatures=50`으로 호출했지만 `SIFT_create()`에 인자를 넘기지 않았기 때문에 실제로는 기본값으로 동작했습니다. 아래는 사진 4장의 원본, Harris 결과, SIFT 결과를 나란히 놓은 것입니다.

![집게핀 사진 4장의 원본, Harris corner, SIFT 특징점 비교]({{ '/assets/images/2021-03-30-multimedia-05-segmentation-feature-extraction/hairclip-original-harris-sift.jpg' | relative_url }})

- **사진**: 머리 집게핀을 흑백 필터로 촬영했습니다. 흑백이 특징점을 더 잘 찾고 표시도 잘 보여서입니다. ① 기본, ② 플래시(조명 변화), ③ 회전, ④ 회전 + 크기 변화의 4장을 준비했습니다.
- **Harris**: 회전이나 조명 변화에는 결과 차이가 크지 않았지만, 크기 변화가 있는 사진에서는 특징점이 적게 나와 **크기 변화에 민감**했습니다.
- **SIFT**: 기본 설정에서는 Harris보다 특징점이 너무 많아 `cv2.xfeatures2d.SIFT_create(nfeatures, nOctaveLayers, contrastThreshold, edgeThreshold, sigma)`로 파라미터를 조정해 봤지만, 이번에는 특징점이 거의 잡히지 않아 기본 코드를 그대로 썼습니다. 회전·조명·크기 변화와 상관없이 강인했습니다.

|               | Harris Corner  | SIFT |
| ------------- | -------------- | ---- |
| 소요 시간     | 적음           | 많음 |
| 평행이동·회전 | 불변           | 강인 |
| 조명 변화     | 어느 정도 강인 | 강인 |
| 크기 변화     | 민감           | 강인 |

결론으로는 정확도가 중요하면 SIFT를 쓰고, Harris를 쓴다면 여러 스케일에 대해 적용해 보는 것이 좋겠다고 정리했습니다. 강의에서 본 "SIFT는 Harris의 스케일 취약점을 보완하려고 나왔다"는 설명을 직접 확인한 셈입니다.
