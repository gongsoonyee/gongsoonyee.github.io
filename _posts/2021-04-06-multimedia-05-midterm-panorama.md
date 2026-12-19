---
cover: "[멀티미디어정보처리] 영상 처리"
layout: post
title: "[멀티미디어정보처리] 5차 중간고사대체과제 영상 파노라마 생성"
date: 2021-04-06 11:00:00 +0900
description: "멀티미디어정보처리 중간고사 대체과제. 특징점 매칭과 RANSAC으로 파노라마를 만드는 방법을 정리하고, 영상 4장으로 OpenCV Stitcher를 쓴 결과와 쓰지 않은 결과를 비교해 문제점과 해결방안을 정리했습니다."
categories: [Study]
tags: [대학교, 컴퓨터 비전, Python]
image: assets/images/2021-04-06-multimedia-05-midterm-panorama/stitcher-panorama.jpg
---

2021년 4월 6일

5차 실습 #6의 두 번째 과제는 중간고사를 대신하는 과제였습니다. 영상 4장으로 파노라마를 만들되, OpenCV의 `cv2.Stitcher_create()`를 쓴 경우와 쓰지 않은 경우를 비교하고 문제점과 해결방안을 논의하는 것입니다. 먼저 실습 #6에서 배운 파노라마 생성 방법을 정리하고, 이어서 과제 결과를 정리합니다.

## 1. 특징점을 이용한 파노라마

여러 장의 사진은 촬영 각도와 시점이 조금씩 달라서, 단순히 옆으로 붙이면 맞지 않습니다. 회전, 이동, 시점 변화 같은 **기하 변환**을 추정해 한 영상을 다른 영상 좌표계로 옮긴 뒤 합성해야 합니다. 직접 구현하는 흐름은 다음과 같습니다.

1. 두 영상에서 SIFT 특징점과 기술자를 추출합니다.
2. BFMatcher와 ratio test로 대응점 쌍을 찾습니다.
3. 대응점으로 **RANSAC**을 돌려 변환 행렬을 구합니다.
4. 매칭 쌍을 시각화해 확인합니다.
5. 변환 행렬로 한 영상을 기하 변환해 다른 영상과 합성합니다.

매칭 결과에는 잘못된 쌍이 섞여 있기 마련이라, 모든 쌍을 그대로 쓰면 변환 행렬이 틀어집니다. **RANSAC**은 가장 많은 데이터가 들어맞는 모델을 찾는 방법입니다.

1. 무작위로 샘플을 뽑습니다.
2. 샘플로 모델(변환 행렬)을 추정합니다.
3. 전체 데이터에 적용해 보고, 이전 모델보다 많은 데이터가 맞으면 저장합니다.
4. 1–3을 N번 반복합니다.

OpenCV의 `cv2.Stitcher_create()`를 쓰면 이 과정을 알아서 처리해 주며, 실습에서는 3장의 영상을 입력 순서와 무관하게 자동으로 이어 붙이는 것을 확인했습니다.

## 2. 과제: 영상 4장으로 파노라마 만들기

과제 문항은 두 가지였습니다.

1. 영상 4개로 파노라마 생성: (a) `cv2.Stitcher_create()` 사용, (b) OpenCV 함수 없이 생성
2. 두 결과를 비교하고 문제점 분석 및 해결방안 논의

입력은 같은 장면을 옆으로 이어 찍은 `hotel-01.png`~`hotel-04.png` 4장입니다.

### 2.1 Stitcher 사용

코드는 영상 4장을 읽어 Stitcher에 넘기는 것이 전부입니다. 제가 쓴 OpenCV 버전에서는 `cv2.createStitcher()`라는 이름으로 호출했습니다.

```python
img_names = ['hotel-01.png', 'hotel-02.png', 'hotel-03.png', 'hotel-04.png']
imgs = [cv2.imread(name) for name in img_names]

stitcher = cv2.createStitcher()
status, dst = stitcher.stitch(imgs)
```

![위아래 가장자리에 검은 빈 공간이 남은 OpenCV Stitcher 파노라마]({{ '/assets/images/2021-04-06-multimedia-05-midterm-panorama/stitcher-panorama.jpg' | relative_url }})

여러 영상이 자연스럽게 이어지는 것이 장점이었습니다. 다만 결과 가장자리에 검은 빈 공간이 남아서, crop 코드를 추가해 빈 공간이 보이지 않도록 잘라냈습니다. 영상을 이진화해 검은 영역을 마스크로 만든 뒤, 마스크에 검은 화소가 하나도 없을 때까지 상하좌우를 한 줄씩 깎는 방식입니다.

```python
gray = cv2.cvtColor(dst, cv2.COLOR_BGR2GRAY)
thresh = cv2.bitwise_not(cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY)[1])
thresh = cv2.medianBlur(thresh, 5)
dst_copy, thresh_copy = dst.copy(), thresh.copy()

while np.sum(thresh_copy) > 0:
    thresh_copy = thresh_copy[1:-1, 1:-1]
    dst_copy = dst_copy[1:-1, 1:-1]
```

![빈 공간을 잘라낸 Stitcher 파노라마]({{ '/assets/images/2021-04-06-multimedia-05-midterm-panorama/stitcher-panorama-cropped.jpg' | relative_url }})

### 2.2 Stitcher 미사용

직접 구현할 때는 1절의 흐름을 그대로 따랐습니다. SIFT로 특징점과 기술자를 뽑고, BFMatcher의 `knnMatch(k=2)`로 후보 2개를 찾은 뒤 ratio test(0.79)를 통과한 쌍만 남깁니다. 쌍이 4개 이상이면 `cv2.findHomography`를 RANSAC(재투영 오차 임계값 4.0)으로 돌려 호모그래피를 구합니다.

```python
def KeypointsMatching(keyPoints_L, keyPoints_R, descriptors_L, descriptors_R):
    bf = cv2.BFMatcher()
    raw_matches = bf.knnMatch(descriptors_L, descriptors_R, k=2)
    matches = []
    for m in raw_matches:
        if len(m) == 2 and m[0].distance < m[1].distance * 0.79:
            matches.append((m[0].trainIdx, m[0].queryIdx))
    if len(matches) >= 4:
        keyPoints_L = np.float32([keyPoints_L[i] for (_, i) in matches])
        keyPoints_R = np.float32([keyPoints_R[i] for (i, _) in matches])
        H, status = cv2.findHomography(keyPoints_L, keyPoints_R, cv2.RANSAC, 4.0)
    return matches, H, status
```

4장을 한 번에 합치지 않고, 앞에서 합친 결과에 다음 영상을 하나씩 붙였습니다. `hotel-01`을 호모그래피로 변환해 두 영상 폭을 더한 캔버스에 놓고, 왼쪽에 `hotel-02`를 덮어씁니다. 그 결과를 다시 `hotel-03`, `hotel-04`와 같은 방식으로 합쳤습니다.

```python
matches, H, status = KeypointsMatching(keyPoints_1, keyPoints_2, descriptors_1, descriptors_2)
result1 = cv2.warpPerspective(image_1, H, (image_1.shape[1] + image_2.shape[1], image_1.shape[0]))
result1[0:image_2.shape[0], 0:image_2.shape[1]] = image_2
# result1 → hotel-03 → result2, result2 → hotel-04 → result3 반복
```

![사진 경계의 밝기 차이가 그대로 보이는, SIFT 매칭과 호모그래피로 직접 만든 파노라마]({{ '/assets/images/2021-04-06-multimedia-05-midterm-panorama/manual-sift-homography-panorama.jpg' | relative_url }})

직접 구현한 결과에서는 세 가지가 눈에 띄었습니다.

- 명도 차이가 큰 사진끼리는 경계의 연결부가 뚜렷하게 보였습니다. 영상을 겹칠 때 블렌딩 없이 그대로 덮어썼기 때문입니다.
- Stitcher 결과보다 영상이 옆으로 길게 나왔습니다. Stitcher 결과는 폭이 약 2,500픽셀이었는데, 직접 구현한 결과는 4,000픽셀이 넘었습니다.
- 입력 사진의 순서에 따라 결과가 조금씩 다르게 왜곡되었습니다.

## 3. 문제점과 해결방안

| 문제점                           | 해결방안                                                                |
| -------------------------------- | ----------------------------------------------------------------------- |
| Stitcher 결과의 가장자리 빈 공간 | crop 적용 (실제로 적용)                                                 |
| 직접 구현 시 경계 연결부가 보임  | 경계에 블렌딩 처리, 사진 간 명도 차이를 전처리로 보정                   |
| 입력 순서에 따라 왜곡이 달라짐   | 입력 순서와 상관없이 가장 비슷한 특징점을 가진 영상끼리 연결하도록 개선 |

정리하면, OpenCV Stitcher는 연결이 자연스럽지만 빈 공간 처리가 필요했고, 직접 구현한 방식은 명도 차이와 입력 순서에 취약했습니다. 블렌딩, 명도 보정, 순서와 무관한 매칭이 개선 방향으로 남았습니다.
