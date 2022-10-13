---
layout: post
title: "[데이터처리] 6차_범주형 전처리"
date: 2022-10-13 15:00:00 +0900
description: "데이터처리 6차. 범주형과 불리언형으로의 변환(R factor, pandas category), 더미 변수화, 60세 이상처럼 범주값을 집약하는 법, 두 범주를 조합해 새 범주를 만드는 법을 정리하고, 고객 테이블로 R과 파이썬에서 실습한 실습6을 담았습니다."
categories: [ Study ]
tags: [ 대학교, 데이터 분석, R, Python ]
---

2022년 10월 13일 · @gongsoonyee

데이터 내용 전처리 두 번째 주제는 **범주형**입니다. 범주형은 회원 구분, 성별, 연령대처럼 가질 수 있는 값의 종류가 정해진 데이터이고, 값이 두 가지뿐이면 플래그(불리언형)라고 부릅니다. 호텔 예약 데이터의 고객 테이블(`customer.csv`, 1000명)로 Q1~Q4를 풀었습니다. 강의자료의 코드 화면은 이미지라 코드는 실습 노트북 기준입니다.

## 1. 범주형으로 변환

**Q1.** 고객 성별(`sex`)을 불리언형과 범주형으로 바꿉니다.

```python
customer_tb[['sex_is_man']] = (customer_tb[['sex']] == "man").astype('bool')
customer_tb['sex_c'] = pd.Categorical(customer_tb['sex'], categories=["man", "woman"])
customer_tb['sex_c'].cat.codes        # 인덱스 데이터 (0/1)
customer_tb['sex_c'].cat.categories   # 마스터 데이터 ['man', 'woman']
```

```r
customer_tb$sex_is_man <- as.logical(customer_tb$sex == "man")   # FALSE 482 / TRUE 518
customer_tb$sex_c <- factor(customer_tb$sex, levels = c("man", "woman"))
```

- **R**: 불리언은 논리형(`as.logical`, 숫자는 0이면 FALSE, 나머지는 TRUE), 범주형은 팩터형(`factor`)입니다. `levels` 순서를 `c("woman", "man")`으로 바꾸면 `table` 출력 순서도 바뀝니다.
- **파이썬**: `astype(bool)`, `astype('category')` 또는 `pd.Categorical()`을 씁니다. 1차에서 본 대로 범주형은 마스터 데이터와 인덱스 데이터로 이루어지는데, `cat.categories`가 마스터 데이터, `cat.codes`가 인덱스 데이터입니다.

결과는 남성 518명, 여성 482명이었습니다.

## 2. 더미 변수화

범주값마다 0/1 열을 만드는 것이 **더미 변수화**입니다.

**Q2.** 성별을 더미 변수로 바꿉니다.

```python
dummy_vars = pd.get_dummies(pd.Categorical(customer_tb['sex']), drop_first=False)
```

```r
dummy_model <- caret::dummyVars(~sex, data = customer_tb, fullRank = FALSE)
dummy_vars <- predict(dummy_model, customer_tb)   # sexman, sexwoman 열
```

- R caret은 `dummyVars`로 변환 모델을 만들고 `predict`로 더미를 생성합니다. `fullRank=FALSE`면 모든 범주값을 더미로 만들고, `TRUE`면 하나를 줄입니다.
- 파이썬 `pd.get_dummies`는 `drop_first=True`일 때 첫 번째 열을 뺍니다.

R 노트북에서는 `which`로 `sexman`, `sexwoman` 열을 직접 0/1로 채우는 방법도 함께 보여 줬습니다.

## 3. 범주값의 집약

**Q3.** 나이를 10세 단위 범주로 만들고, 60세 이상은 `'60세 이상'` 하나로 묶습니다.

```python
customer_tb['age_rank'] = pd.Categorical(np.floor(customer_tb['age'] / 10) * 10)
customer_tb['age_rank'].cat.add_categories(['60세 이상'], inplace=True)
customer_tb.loc[customer_tb['age_rank'].isin([60.0, 70.0, 80.0]), 'age_rank'] = '60세 이상'
customer_tb['age_rank'].cat.remove_unused_categories(inplace=True)
```

```r
levels(customer_tb$age_rank) <- c(levels(customer_tb$age_rank), '60세 이상')
customer_tb[customer_tb$age_rank %in% c("60", "70", "80"), 'age_rank'] <- '60세 이상'
customer_tb$age_rank <- droplevels(customer_tb$age_rank)
```

범주형에는 마스터 데이터에 없는 값을 넣을 수 없으므로 먼저 새 범주를 추가하고(`add_categories`, `levels<-`), 값을 바꾼 뒤 쓰지 않는 범주를 지웁니다(`remove_unused_categories`, `droplevels`). 범주형은 `==`, `!=` 비교만 되므로 여러 값 중 하나인지는 `isin` / `%in%`으로 확인합니다.

결과는 20대 19명, 30대 245명, 40대 255명, 50대 155명, 60세 이상 326명이었습니다.

## 4. 범주값의 조합

**Q4.** 성별과 10세 단위 연령대를 이어 "성별_연령대" 같은 새 범주를 만듭니다.

```python
customer_tb['sex_and_age'] = pd.Categorical(
    customer_tb[['sex', 'age']].apply(
        lambda x: '{}_{}'.format(x[0], np.floor(x[1] / 10) * 10), axis=1))
customer_tb['sex_and_age'].value_counts().sort_index()
```

```r
customer_tb %>% mutate(sex_and_age = factor(paste(floor(age / 10) * 10, sex, sep = "_")))
```

R의 `paste`는 길이가 다른 벡터를 받으면 짧은 쪽을 재사용합니다. 예를 들어 `paste(c("M","F"), c(10,20,30,40,50,60), sep="_")`는 `"M_10" "F_20" "M_30" …`이 됩니다.
