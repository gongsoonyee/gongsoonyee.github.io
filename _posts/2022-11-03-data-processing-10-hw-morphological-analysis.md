---
cover: "[데이터처리] 데이터 전처리"
layout: post
title: "[데이터처리] HW_문자열 형태소 분석"
date: 2022-11-03 15:00:00 +0900
description: "데이터처리 과제. 잡플래닛 기업 리뷰를 파이썬 requests·BeautifulSoup으로 수집하고, R KoNLP로 장점·단점 텍스트의 명사를 추출해 빈도 막대그래프와 워드클라우드를 그린 뒤, 장단점의 특징어를 해석한 형태소 분석 과제를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 데이터 분석, R, Python ]
image: assets/images/2022-11-03-data-processing-10-hw-morphological-analysis/lab-speech-noun-comparison.png
---

2022년 11월 3일 · @gongsoonyee

문자열 처리와 자연어 처리 부분의 과제로, **직접 수집한 텍스트를 형태소 분석해 시각화하고 해석하는** 과제를 했습니다. 보고서는 1. 대상 데이터, 2. 분석 결과 plot, 3. 연구 과정 및 결과 해석으로 구성했습니다. 대상은 잡플래닛에 올라온 (주)우아한형제들 기업 리뷰의 **장점**과 **단점** 텍스트입니다. 작업은 크롤링(파이썬) → 장점/단점 텍스트 분리(R) → 형태소 분석·시각화(R) → 보고서 순으로 진행했습니다.

## 1. 데이터 수집 (파이썬)

공개 블로그의 크롤링 코드를 참고해, `requests` 세션으로 로그인한 뒤 리뷰 페이지(`?page=1` ~ `129`)를 차례로 돌며 `BeautifulSoup`으로 파싱했습니다. 페이지마다 리뷰 5개에서 다음 항목을 뽑았습니다.

- 직무, 재직 상태, 지역, 작성일
- 총점(별점 이미지의 style 폭으로 계산)
- 세부 평점 5종: 승진 기회, 복지·급여, 워라밸, 사내 문화, 경영진
- 총평, 장점, 단점, 바라는 점

텍스트는 `clean_str()` 함수로 정리한 뒤 DataFrame으로 만들어 엑셀로 저장했습니다.

```python
pattern = '([ㄱ-ㅎㅏ-ㅣ]+)'   # 한글 자음·모음만 있는 부분 제거
pattern = '<[^>]*>'           # HTML 태그 제거
pattern = '[^\w\s]'           # 특수기호 제거
```

수집한 엑셀을 보면 일부 행은 열이 한 칸씩 밀려(직무 자리에 "현직원"이 들어가는 등) 파싱 오차가 있었습니다.

## 2. 장점/단점 텍스트 분리 (R)

`xlsx::read.xlsx`로 엑셀을 읽어 `장점`, `단점` 열만 각각 텍스트 파일(`Adv.txt`, `Disadv.txt`)로 저장했습니다. `write.table`에서 행 이름, 따옴표, 열 이름은 모두 빼고 텍스트만 남겼습니다.

## 3. 형태소 분석과 시각화 (R)

`tidytext`, `KoNLP`(`useNIADic()` 사전), `dplyr`, `stringr`, `ggwordcloud`, `showtext` 패키지를 썼습니다.

1. 장점과 단점 텍스트에 `Type` 라벨을 붙여 `bind_rows`로 합칩니다.
2. 한글 이외의 문자를 공백으로 바꾸고 연속 공백을 정리합니다.
3. `unnest_tokens(token = extractNoun)`으로 명사를 추출합니다.
4. 두 글자 이상인 단어만 남겨 Type별로 빈도를 셉니다.

```r
data <- bind_data %>%
  mutate(value = str_replace_all(value, "[^가-힣]", " "),
         value = str_squish(value))

frequency <- data %>% count(Type, word) %>% filter(str_count(word) > 1)
top20 <- frequency %>% group_by(Type) %>% slice_max(n, n = 20, with_ties = F)
```

의미 없는 단어(`하지`, `들이`, `로운`, `하기`)를 불용어로 뺀 뒤, Type별 상위 단어 막대그래프(30개, 20개 두 가지, `facet_wrap`)와 상위 20개 단어 워드클라우드(`geom_text_wordcloud`, Black Han Sans 폰트)를 그렸습니다. 마지막으로 `unnest_tokens(token = "sentences")`로 문장 단위로 나누고 `str_detect(sentence, "자유")`처럼 특정 키워드가 들어간 원문 문장을 찾아 맥락을 확인했습니다.

이 흐름은 수업의 텍스트 마이닝 실습을 바탕으로 했습니다. 실습에서는 2022년 3월 10일 대통령 당선 연설문과 5월 10일 취임 연설문을 같은 방식으로 전처리하고, 띄어쓰기 기준 토큰화(`token = "words"`)와 명사 추출(`extractNoun`)을 비교한 뒤, 두 연설문의 상위 명사를 `facet_wrap`과 `reorder_within`으로 나란히 그렸습니다. 과제에서는 두 연설문 자리에 장점과 단점 텍스트를 넣었습니다.

![실습: 두 연설문의 상위 20개 명사 빈도 비교]({{ '/assets/images/2022-11-03-data-processing-10-hw-morphological-analysis/lab-speech-noun-comparison.png' | relative_url }})

![실습: 두 연설문의 명사 워드클라우드]({{ '/assets/images/2022-11-03-data-processing-10-hw-morphological-analysis/lab-speech-wordcloud.png' | relative_url }})

`reorder_within`은 facet마다 막대를 따로 정렬해 주는 함수라, 장점과 단점처럼 단어 구성이 다른 두 그룹을 한 그림에 그릴 때도 각 패널이 빈도순으로 정리됩니다.

## 4. 분석 결과

**데이터 규모**: 2014년 4월 ~ 2022년 11월 리뷰 650건. 장점 텍스트는 공백 포함 37,647자(제외 28,358자), 단점은 45,788자(제외 34,552자)였습니다.

**고빈도어(100회 이상)**

| 장점 | 단점 |
|---|---|
| 복지 201, 분위기 131, 회사 122, 자유 119, 문화 112, 연차 107 | 업무 154, 회사 145, 사람 119, 야근 104 |

![장점과 단점 텍스트의 상위 명사 빈도 막대그래프]({{ '/assets/images/2022-11-03-data-processing-10-hw-morphological-analysis/noun-frequency-bar.png' | relative_url }})

양쪽에 공통으로 많이 나온 단어를 빼고 보면 특징어는 다음과 같았습니다.

- **장점**: 자유, 연차, 눈치, 지원, 출근, 월요일, 도서구입, 무제한
- **단점**: 생각, 체계, 단점, 경우, 팀장, 조직

![장점(왼쪽)과 단점(오른쪽)의 상위 20개 명사 워드클라우드]({{ '/assets/images/2022-11-03-data-processing-10-hw-morphological-analysis/wordcloud.png' | relative_url }})

**해석**

- 장점으로는 자유로운 분위기, 눈치 보지 않는 연차 사용, 월요일 오후 1시 출근, 도서구입비 무제한 지원이 꼽혔습니다.
- 단점으로는 많은 업무량과 잦은 야근, 조직 내 인간관계, 체계 부족, 그리고 "생각보다 ~"처럼 입사 전 기대에 못 미쳤다는 의견이 많았습니다. 복지 제도는 많지만 실제로 쓰기는 어렵다는 의견도 있었습니다.

## 5. 한계와 후속 연구

이번 분석의 한계는 다음과 같습니다.

- 띄어쓰기와 오탈자를 교정하지 않고 분석했습니다.
- 리뷰는 주관적이고 악의적인 평가가 섞여 있을 수 있습니다.
- 스타트업 시기부터 대기업으로 성장하고 인수되기까지 긴 기간의 리뷰가 섞여 있어, 한 시점의 회사 모습으로 보기에는 신뢰성에 한계가 있습니다.

후속 연구로는 직무별·작성 시기별로 나눠 분석하는 것과, 같은 업계의 다른 기업(요기요 등) 리뷰와 비교하는 것을 제안했습니다.
