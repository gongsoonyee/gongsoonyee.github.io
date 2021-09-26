---
cover: "[데이터처리] 데이터 전처리"
layout: post
title: "[데이터처리] 4-2차 데이터 구조 전처리 (3)"
date: 2022-09-29 15:00:00 +0900
description: "데이터처리 4-2차. 교차 검증과 홀드아웃 검증을 위한 데이터 분할, 시간 데이터의 슬라이딩 윈도 분할, 불균형 데이터를 SMOTE로 오버샘플링하는 생성, 세로 데이터를 가로 데이터와 희소 행렬로 바꾸는 전개를 정리하고 R·파이썬 실습4를 담았습니다."
categories: [Study]
tags: [대학교, 데이터 분석, R, Python]
image: assets/images/2022-09-29-data-processing-05-split-generate-spread/preprocessing-patterns.svg
---

2022년 9월 29일

데이터 구조 전처리의 마지막 부분입니다. 예측 모델을 평가하기 위한 **분할**, 불균형한 데이터를 보완하는 **생성**, 집계 결과를 표 모양으로 바꾸는 **전개**를 다룹니다. 데이터는 공장 제조 레코드(`production.csv`), 월별 지표(`monthly_index.csv`), 호텔 예약 레코드를 썼습니다.

![데이터 분할, 시계열 검증, SMOTE, long-to-wide 변환 개요]({{ '/assets/images/2022-09-29-data-processing-05-split-generate-spread/preprocessing-patterns.svg' | relative_url }})

검증 목적과 시간 순서를 지키고, 불균형을 보완하며, 분석 단위에 맞게 표 구조를 바꾸는 네 가지 판단이 서로 연결됩니다.

## 1. 분할: 모델 검증을 위한 데이터 나누기

예측 모델을 평가하려면 데이터를 나눠야 합니다.

- **학습 데이터**: 모델을 만들 때 쓰는 데이터
- **검증 데이터**: 모델의 정확도를 측정하는 데이터
- **독립변수**는 모델에 넣는 열, **종속변수**는 예측 대상 열입니다.

### 교차 검증과 홀드아웃 검증

**교차 검증(cross validation)**은 데이터를 몇 조각으로 나눠 하나는 평가용, 나머지는 학습용으로 쓰고, 모든 조각이 한 번씩 평가용이 되도록 반복해 정확도를 재는 방법입니다. 과학습의 영향을 배제하고 정확도를 잴 수 있습니다.

**과학습(overfitting)**은 모델이 학습 데이터에 지나치게 맞춰져 그 밖의 데이터는 제대로 예측하지 못하는 상태입니다. 예를 들어 키를 예측하는 모델의 학습 데이터에 33세가 한 명뿐이고 그 사람이 175cm라면, 과학습한 모델은 33세면 무조건 175cm라고 예측합니다.

그런데 교차 검증 점수를 올리려고 튜닝을 반복하다 보면, 이번에는 교차 검증 데이터 자체에 과학습된 상태에 가까워집니다. 그래서 교차 검증용과 별개로 **최종 검증용 데이터를 미리 떼어 두고** 마지막에 한 번만 평가합니다. 이것이 **홀드아웃 검증(hold-out validation)**입니다.

**Q1.** 제조 레코드의 20%를 홀드아웃 데이터로 떼어 두고, 나머지로 교차수 4의 교차 검증을 준비합니다.

```python
from sklearn.model_selection import train_test_split, KFold
train_data, test_data, train_target, test_target = train_test_split(
    production_tb.drop('fault_flg', axis=1), production_tb[['fault_flg']], test_size=0.2)
k_fold = KFold(n_splits=4, shuffle=True)
for train_cv_no, test_cv_no in k_fold.split(row_no_list):
    train_cv = train_data.iloc[train_cv_no, :]
    test_cv  = train_data.iloc[test_cv_no, :]
```

```r
library(caTools); library(cvTools)
set.seed(71)
test_tf <- sample.split(production_tb$fault_flg, SplitRatio = 0.2)
train <- production_tb %>% filter(!test_tf)
private_test <- production_tb %>% filter(test_tf)

cv_no <- cvFolds(nrow(train), K = 4)
train_cv <- train %>% slice(cv_no$subsets[cv_no$which != test_k])   # test_k: 검증에 쓸 폴드 번호
```

- `set.seed`는 난수 시드를 정해 결과를 재현할 수 있게 합니다.
- `sample.split`은 입력과 같은 길이의 TRUE/FALSE 벡터를 돌려주며, FALSE가 학습, TRUE가 검증 데이터입니다. 비율은 `SplitRatio`로 정합니다.
- `cvFolds`는 무작위로 섞인 행 번호(`subsets`)와 각 행의 폴드 번호(`which`)를 돌려줍니다.
- 파이썬 `train_test_split`은 행을 섞어서 나누므로 인덱스가 흩어지고, `reset_index`로 정리합니다. `KFold`는 `shuffle=True`를 주지 않으면 연속된 행이 같은 폴드에 들어가 무작위가 아니게 됩니다.

흐름을 정리하면, 학습 데이터 안에서 교차 검증으로 모델을 고르고, 마지막에 홀드아웃(`private_test`)으로 최종 검증합니다.

### 시간 데이터의 분할

시간 데이터에 단순 교차 검증을 쓰면 정확도가 부당하게 높게 나오기 쉽습니다. 미래 데이터로 학습해 과거를 검증하는 경우가 섞이기 때문입니다. 부동산 가격 예측이라면, 무작위 분할에서는 시세의 장기 변동을 고려하지 않아도 점수가 잘 나오지만, 실제 운용(미래 예측)에서는 정확도가 떨어집니다.

대안은 시간축을 따라 학습/검증 구간을 옮기는 것입니다.

| 방식             | 1회차                   | 2회차          | 3회차            | 특징                                                                  |
| ---------------- | ----------------------- | -------------- | ---------------- | --------------------------------------------------------------------- |
| 고정 윈도 이동   | 학습 1~6월 / 검증 7~8월 | 3~8월 / 9~10월 | 5~10월 / 11~12월 | 검증이 7~12월에 한정되어 계절성이 크면 불충분, 최소 1년 검증이 바람직 |
| 학습 데이터 확장 | 1~6월 / 7~8월           | 1~8월 / 9~10월 | 1~10월 / 11~12월 | 회차마다 학습량이 달라 정확도 비교가 어려움, 데이터가 적을 때 사용    |

학습 데이터를 늘려 가는 방식을 쓸 때는 데이터 양과 정확도 향상의 관계도 함께 파악해 두어야 합니다.

**Q2.** 월별 지표에서 학습 24개월, 검증 12개월, 이동 폭 12개월로 학습/검증 데이터를 만듭니다.

```python
while True:
    test_window_end = train_window_end + horizon
    train = monthly_index_tb[train_window_start:train_window_end]
    test  = monthly_index_tb[train_window_end:test_window_end]
    if test_window_end >= len(monthly_index_tb.index):
        break
    train_window_start += skip
    train_window_end += skip
```

`train_window_start`를 움직이지 않으면 학습 데이터를 늘려 가는 방식이 됩니다. R은 caret의 `createTimeSlices`를 씁니다.

```r
timeSlices <- caret::createTimeSlices(1:nrow(target_data),
                                      initialWindow = 24, horizon = 12,
                                      skip = (12 - 1), fixedWindow = TRUE)
```

`initialWindow`는 학습 데이터 수, `horizon`은 검증 데이터 수, `skip`은 이동 폭, `fixedWindow=TRUE`는 학습 데이터 크기를 고정한 채 이동(FALSE면 늘려 감)입니다.

> 문제 문장에는 "한 달씩 이동하면서"라고 되어 있지만, 단서 조건과 코드 기준으로 이동 기간은 12개월입니다.

## 2. 생성: 불균형 데이터와 오버샘플링

정상 그룹이 100만 건인데 질병 그룹은 100건뿐인 것처럼, 한 클래스의 데이터가 다른 클래스보다 매우 적은 상태를 **불균형 데이터**라고 합니다. 이대로 학습하면 예측 정확도가 떨어지기 쉽습니다. 대처법은 두 가지입니다.

1. 모델을 학습할 때 가중치를 준다.
2. 데이터를 바꿔 불균형을 없앤다. 적은 쪽을 늘리는 **오버샘플링**, 많은 쪽을 줄이는 **언더샘플링**, 또는 둘을 함께 쓴다.

가장 단순한 오버샘플링은 적은 쪽을 중복 허용 랜덤 샘플링으로 늘리는 것인데, 똑같은 데이터가 복제되므로 과학습이 생길 수 있습니다. 이를 보완한 대표 기법이 **SMOTE**(Synthetic Minority Over-sampling Technique)입니다.

**SMOTE 알고리즘**

1. 원본(소수 클래스) 데이터에서 무작위로 하나를 고른다.
2. 1~k 중 무작위 정수 n을 정합니다.
3. ①에서 고른 데이터에서 n번째로 가까운 데이터를 고른다.
4. 두 데이터 사이에서 새 데이터를 만든다: [새 값] = [① 값] + ([③ 값] − [① 값]) × [0~1 균일 난수]
5. 원하는 개수가 될 때까지 반복합니다.

> 식으로 쓰면 [①] + ([③] − [①]) × 난수입니다. 두 점을 잇는 선분 위의 값을 만들려면 두 점의 차이에 난수를 곱해야 합니다.

SMOTE로 만든 데이터는 원본의 특성을 유지하면서 약간의 노이즈를 더한 값이라, 단순 복제보다 자연스러운 데이터에 가깝고 모델 정확도도 높아질 수 있습니다. 다만 원본 데이터끼리 잇는 **직선 위에서만** 샘플링하므로, 차원(열 수)이 크면 넓은 공간 중 일부에만 편중되기 쉽습니다. 그럴 때는 언더샘플링과 **배깅**(여러 모델을 독립적으로 만들어 예측을 종합하는 기법)을 조합하는 편이 안정적입니다.

**Q3.** 제조 레코드는 `fault_flg`가 False인 레코드가 927건, True가 73건입니다. True 레코드를 SMOTE(k=5)로 늘려 False 건수에 가깝게 만듭니다.

```python
# conda install -c conda-forge imbalanced-learn
from imblearn.over_sampling import SMOTE
sm = SMOTE(sampling_strategy='auto', k_neighbors=5, random_state=71)
balance_data, balance_target = sm.fit_sample(production_tb[['length', 'thickness']],
                                             production_tb['fault_flg'])
```

`sampling_strategy='auto'`는 소수 클래스를 다수 클래스 수만큼, 0.5면 그 절반까지 늘립니다. R은 `unbalanced` 패키지의 `ubBalance` 함수를 씁니다.

- 첫 번째 매개변수에 오버샘플링할 열, 두 번째에 분류 결과(factor로 변환)를 주고 `type='ubSMOTE', positive='TRUE', percUnder=0, k=5`로 실행합니다.
- `percOver`는 늘릴 비율로, `round(False 건수 / True 건수) * 100 - 100`으로 정했습니다. 200이면 원래의 3배가 됩니다.
- `percUnder`를 0이 아닌 값으로 주면 다수 클래스도 중복 허용 랜덤 샘플링으로 뽑아 중복이 생깁니다. 0으로 두면 다수 클래스는 돌려주지 않고 SMOTE로 만든 소수 클래스만 돌려주므로, 원본 False 데이터와 `bind_rows`로 합칩니다.

## 3. 전개: 가로 데이터와 희소 행렬

**전개**는 집계 결과를 표 형식으로 바꾸는 전처리로, 집계 결과를 보기 좋게 만들거나 추천용 데이터를 준비할 때 씁니다.

|      | 세로 데이터                           | 가로 데이터                       |
| ---- | ------------------------------------- | --------------------------------- |
| 형식 | 레코드 형식, 한 행 = 데이터 요소 하나 | 표 형식, 한 행 = 데이터 집합 하나 |
| 구성 | 집합 키값 + 요소 종류 키값 + 요소 값  | 집합 키값 + 여러 요소의 값        |
| 모양 | 행이 많고 열이 적음                   | 행이 적고 열이 많음               |

데이터를 집약하면 보통 세로 데이터가 나옵니다. 예를 들어 연령대·성별 인원수를 group by로 세면 (연령대, 성별, 인원수) 행이 나오고, 이를 (연령대, 남성 수, 여성 수) 표로 바꾸는 것이 가로 변환입니다.

| 연령대 | 성별 | 인원수 |
| ------ | ---- | ------ |
| 20     | 남성 | 50     |
| 20     | 여성 | 37     |
| 30     | 남성 | 64     |
| 30     | 여성 | 68     |
| 40     | 남성 | 57     |
| 40     | 여성 | 49     |

| 연령대 | 남성 수 | 여성 수 |
| ------ | ------- | ------- |
| 20     | 50      | 37      |
| 30     | 64      | 68      |
| 40     | 57      | 49      |

**Q4.** 예약 테이블에서 고객 ID를 행, 투숙객 수를 열, 예약 건수를 값으로 하는 표를 만듭니다.

```python
pd.pivot_table(reserve_tb, index='customer_id', columns='people_num',
               values='reserve_id', aggfunc=lambda x: len(x), fill_value=0)
```

```r
reserve_tb %>% group_by(customer_id, people_num) %>%
  summarise(rsv_cnt = n()) %>%
  spread(people_num, rsv_cnt, fill = 0)
```

R `spread`는 첫 매개변수에 요소 종류 키(열이 될 값), 두 번째에 요소 값을 줍니다. 파이썬 `pivot_table`은 `index`(집합 키), `columns`(요소 종류 키), `values`(값), `fill_value`(빈칸 채울 값)를 지정합니다.

### 희소 행렬

가로로 펼쳤을 때 대부분의 값이 0이고 극히 일부만 값을 가지는 거대한 행렬이 되는 경우가 있습니다. 이를 **희소 행렬(sparse matrix)**이라고 합니다. 세로 데이터는 0인 요소를 레코드로 갖지 않으면 되지만, 가로 데이터는 0도 칸을 차지하므로 크기가 매우 커집니다. 그래서 세로 표현을 유지한 채 행렬로 다루는 희소 행렬 자료형을 씁니다.

**Q5.** Q4의 표를 희소 행렬로 만듭니다. 먼저 행·열 키를 범주형으로 바꿔 인덱스 번호를 얻습니다.

```python
from scipy.sparse import csc_matrix
customer_id = pd.Categorical(cnt_tb['customer_id'])
people_num  = pd.Categorical(cnt_tb['people_num'])
csc_matrix((cnt_tb['rsv_cnt'], (customer_id.codes, people_num.codes)),
           shape=(len(customer_id.categories), len(people_num.categories)))
```

```r
Matrix::sparseMatrix(as.numeric(cnt_tb$customer_id), as.numeric(cnt_tb$people_num),
                     x = cnt_tb$rsv_cnt,
                     dims = c(length(levels(cnt_tb$customer_id)),
                              length(levels(cnt_tb$people_num))))
```

`scipy.sparse`의 주요 형식은 다음과 같습니다.

| 형식         | 특징                         |
| ------------ | ---------------------------- |
| `lil_matrix` | 값 갱신이 빠르고 연산은 느림 |
| `csr_matrix` | 행 접근이 빠르고 연산이 빠름 |
| `csc_matrix` | 열 접근이 빠르고 연산이 빠름 |
