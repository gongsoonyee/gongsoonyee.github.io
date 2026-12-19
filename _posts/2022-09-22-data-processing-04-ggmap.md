---
cover: "[데이터처리] 데이터 전처리"
layout: post
title: "[데이터처리] 4차 지도 그리기 ggmap"
date: 2022-09-22 15:00:00 +0900
description: "데이터처리 4차. 구글 지도 API 키 발급, 도분초와 십진 도 좌표 변환, R ggmap 패키지의 get_map·get_googlemap·geocode와 maptype·zoom 옵션을 정리하고, 호텔 예약 데이터의 고객 거주지를 연령대별로 지도에 찍고 좌표를 보정한 실습을 담았습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R]
image: assets/images/2022-09-22-data-processing-04-ggmap/seoul-roadmap.png
math: true
---

2022년 9월 22일

4차는 전처리 흐름에서 잠시 벗어나 **위치 데이터를 지도 위에 그리는 법**을 다룹니다. 호텔 예약 데이터의 고객 테이블에는 자택 위도·경도가 있는데, 이를 R `ggmap` 패키지로 구글 지도 위에 찍어 봅니다. 교재 발췌(ggmap 패키지 소개)도 함께 정리했습니다.

![ggmap으로 불러온 서울 광역 도로 지도]({{ '/assets/images/2022-09-22-data-processing-04-ggmap/seoul-roadmap.png' | relative_url }})

`get_googlemap()`으로 불러온 서울 광역 도로 지도입니다. 중심 좌표와 `zoom` 값에 따라 한 화면에 담기는 범위가 달라집니다.

![대전을 중심으로 확대한 ggmap 지도]({{ '/assets/images/2022-09-22-data-processing-04-ggmap/daejeon-zoom-map.png' | relative_url }})

같은 방식으로 중심을 대전으로 옮기고 확대하면 동 단위의 위치와 점 좌표를 함께 확인할 수 있습니다.

## 1. 구글 지도 API 키 발급

2018년 Google Maps Platform 정책이 바뀐 뒤로 ggmap으로 구글 지도를 쓰려면 **API 키**를 등록해야 합니다.

1. Google Maps Platform(mapsplatform.google.com) 또는 구글 개발자 페이지에 접속합니다.
2. 프로젝트를 만들고 약관에 동의한 뒤 결제 정보를 연동합니다. 교재 기준으로 12개월간 300달러 무료 크레딧이 주어지고, 평가판이 끝나도 자동으로 청구되지는 않습니다.
3. Maps Platform 사용을 설정하고 API 키를 발급합니다. 필요 없으면 삭제할 수 있습니다.

API 키는 개인 결제 정보와 연결되므로 코드를 공유할 때 키를 그대로 남기지 않도록 주의해야 합니다.

## 2. GPS 좌표: 도분초와 십진 도

위도·경도는 도°분'초" 표기와 십진 도(degree) 표기를 서로 바꿀 수 있습니다.

**도분초 → 도**

$$\text{도} + \frac{\text{분}}{60} + \frac{\text{초}}{3600}$$

예: 35°44'7.22" → $$35 + 44/60 + 7.22/3600 = 35.7353388889$$

**도 → 도분초** ($$x$$는 십진 도)

$$\text{도} = \lfloor x \rfloor,\quad \text{분} = \lfloor (x-\text{도})\times 60 \rfloor,\quad \text{초} = \big((x-\text{도})\times 60 - \text{분}\big)\times 60$$

예: 35.7353388889 → 35°44'7.22"

## 3. ggmap 패키지 기본

GitHub 버전 ggmap을 설치하고 키를 등록합니다.

```r
library(devtools)
install_github("dkahle/ggmap")
library(ggmap)
register_google(key = 'API키')
```

주요 함수는 다음과 같습니다.

| 함수                            | 역할                                             |
| ------------------------------- | ------------------------------------------------ |
| `register_google()`             | API 키 등록                                      |
| `get_map()` / `get_googlemap()` | 위치(중심 좌표 또는 지명)로 지도 이미지 가져오기 |
| `ggmap()`                       | 가져온 지도 그리기                               |
| `geocode()`                     | 지명 → 위도·경도                                 |
| `geom_point()`                  | 지도 위에 점 찍기 (ggplot2 레이어)               |

`maptype`으로 `"terrain"`, `"satellite"`, `"roadmap"`, `"hybrid"` 중 지도 종류를 고르고, `zoom`으로 확대 수준을, `color="bw"`로 흑백 지도를 지정합니다.

교재 예제는 두 가지였습니다. `get_googlemap("seoul", maptype=...)`으로 서울 지도를 가져와 `ggmap()`으로 그리는 것, 그리고 `geocode()`로 대전역의 위·경도를 구해 그 좌표를 중심(`center`)으로 `zoom=13` 지도를 가져온 뒤 `geom_point()`로 위치를 표시하는 것입니다. 교재의 코드 블록은 글꼴이 깨져 추출되지 않아 설명만 옮겼습니다.

## 4. 실습: 고객 거주지 지도

### 지도 중심 잡기

고객 좌표의 평균을 지도 중심으로 삼았습니다.

```r
tmp.lon <- mean(unique(customer_tb$home_longitude))
tmp.lat <- mean(unique(customer_tb$home_latitude))
ggmap(get_map(location = c(lon = tmp.lon, lat = tmp.lat),
              zoom = 5, maptype = "hybrid", color = "bw"))
```

`zoom`을 4~6으로 바꿔 가며 범위를 비교했습니다.

### 연령대별 산점도

나이를 10세 단위로 내림해 연령대 factor를 만들고, 색으로 구분해 찍었습니다.

```r
customer_tb$ages <- factor((customer_tb$age %/% 10) * 10,
                           levels = c(20, 30, 40, 50, 60, 70, 80))
p1 <- ggmap(get_map(location = c(lon = tmp.lon, lat = tmp.lat), zoom = 5,
                    maptype = "hybrid", color = "bw")) +
  geom_point(data = customer_tb,
             aes(x = home_longitude, y = home_latitude, fill = ages, color = ages),
             size = 1.5)
```

### 지역 확대

도쿄 지역(경도 137~142, 위도 33~37)만 `which`로 뽑아 zoom 8, 10, 11, 12로 확대해 비교했습니다.

### 좌표 보정

마지막으로 좌표를 보정했습니다. 고객 좌표의 소수부를 십진 도가 아니라 "분(2자리)·초"를 이어 쓴 도분초 표기로 보고, 실습 스크립트에서 `strsplit`과 `substr`로 소수부를 분과 초로 쪼갠 뒤, 2절의 식(도 + 분/60 + 초/3600)으로 십진 도로 바꿨습니다. 그리고 보정 전과 후의 지도를 나란히 그려 차이를 확인했습니다.
