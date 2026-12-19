---
layout: post
title: "[프로그래밍 기초] 6장 재귀와 반복: 검색"
date: 2019-04-16 12:00:00 +0900
description: "순차 검색과 이분 검색을 재귀와 반복으로 구현하고 성능 비교, 파일 처리와 문자열 검색을 정리했습니다."
categories: [Study]
tags: [대학교, Python, 개발 기초, 알고리즘]
image: assets/images/2019-03-05-programming-basics-00-introduction/python-logo.png
---

2019년 4월 16일

| 글  | 내용                             |
| --- | -------------------------------- |
| 1   | 0장: 강의 소개와 인터프리터 준비 |
| 2   | 1장: 식과 기본 자료형            |
| 3   | 2장: 변수와 함수                 |
| 4   | 3장: 제어 구조                   |
| 5   | 4장: 재귀와 반복(자연수 계산)    |
| 6   | 5장: 재귀와 반복(정렬)           |
| 7   | 6장: 재귀와 반복(검색)           |
| 8   | 7장: 표채워풀기                  |
| 9   | 8장: 스도쿠 프로젝트             |
| 10  | 9장: 블랙잭 프로젝트             |
| 11  | 10장: 예외 처리                  |
| 12  | 파이썬 기초: 문자열과 산술       |
| 13  | 과제1: 함수·재귀·루프            |
| 14  | 과제2: 6x6 스도쿠 퍼즐게임       |
| 15  | 과제3: 블랙잭 게임과 회원 관리   |

## 들어가며

이 장은 리스트에서 원하는 키를 찾는 두 가지 방법을 비교합니다. 순차 검색은 앞에서부터 원소를 하나씩 검사합니다. 이분 검색은 정렬된 리스트의 가운데 원소를 검사하고 검색 범위를 절반으로 줄입니다. 강의 후반에는 두 검색 함수의 실행 시간을 재고, 텍스트 파일을 읽고 쓰는 방법과 문자열 검색 메서드를 실습합니다.

## 1. 강의 영상

1. [6-0. 재귀와 반복 : 검색](https://www.youtube.com/watch?v=8jz5LdDtg-k)
2. [6-1. 순차 검색](https://www.youtube.com/watch?v=j0u3eeyJztE)
3. [6-2. 이분 검색](https://www.youtube.com/watch?v=ZQVQrgGGQd0)
4. [6-3. 성능 비교 : 순차 vs. 이분 검색](https://www.youtube.com/watch?v=W1_W2cFT2Zk)
5. [6-4. 텍스트 파일 처리](https://www.youtube.com/watch?v=0iSxSOMLmXA)
6. [6-5. 문자열 검색](https://www.youtube.com/watch?v=HeEnjZCvyTQ)

## 2. 재귀와 반복을 이용한 검색

영상: https://www.youtube.com/watch?v=8jz5LdDtg-k

### 검색 문제

검색은 여러 정보 가운데 원하는 정보를 찾는 작업입니다. 각 정보를 구별하려면 검색 키가 필요합니다. 메신저 가입자 정보에서는 이메일 주소, 수강생 정보에서는 학번처럼 정보마다 알맞은 검색 키를 정할 수 있습니다.

이 장에서 다루는 입력은 키가 들어 있는 리스트와 찾으려는 키입니다. 출력은 키의 존재 여부 또는 키가 있는 위치 인덱스입니다.

### 두 검색 방법

1. 순차 검색
   리스트가 정렬되어 있지 않으면 앞에서부터 키를 하나씩 검사합니다. 찾는 키가 끝부분에 있거나 리스트에 없으면 전체를 검사해야 합니다.
2. 이분 검색
   리스트를 먼저 정렬합니다. 가운데 원소와 검색 키를 비교한 뒤 왼쪽 또는 오른쪽 절반만 남깁니다. 비교할 때마다 검색 대상이 절반으로 줄어듭니다.

파이썬의 `index` 메서드로 위치를 구할 수 있지만, 이 장에서는 검색 알고리즘과 제어 구조를 익히기 위해 함수를 직접 구현합니다.

## 3. 순차 검색

영상: https://www.youtube.com/watch?v=j0u3eeyJztE

### 존재 여부를 구하는 문제

입력은 검색 대상 리스트 `s`와 검색 키 `x`입니다. 리스트에 `x`가 있으면 `True`, 없으면 `False`를 반환합니다.

재귀 버전의 종료 조건과 계산 순서는 다음과 같습니다.

1. 리스트가 비어 있으면 더 검사할 원소가 없으므로 `False`를 반환합니다.
2. 선두 원소가 검색 키와 같으면 `True`를 반환합니다.
3. 두 값이 다르면 선두 원소를 뺀 나머지 리스트를 재귀 호출합니다.

```python
def seq_search_exists(s, x):
    if not s:
        return False
    if s[0] == x:
        return True
    return seq_search_exists(s[1:], x)
```

이 함수는 재귀 호출 뒤에 추가 계산이 없는 꼬리 재귀 함수입니다. 같은 계산을 `while` 루프로 옮길 수 있습니다.

```python
def seq_search_exists_while(s, x):
    while s:
        if s[0] == x:
            return True
        s = s[1:]
    return False
```

리스트는 시퀀스이므로 `for` 루프로 원소를 직접 검사하면 매번 꼬리 리스트를 만들지 않아도 됩니다.

```python
def seq_search_exists_for(s, x):
    for key in s:
        if key == x:
            return True
    return False
```

논리값을 반환하는 재귀 함수는 다음처럼 논리식으로도 표현할 수 있습니다.

```python
def seq_search_exists_expr(s, x):
    return bool(s) and (s[0] == x or seq_search_exists_expr(s[1:], x))
```

### 위치 인덱스를 구하는 문제

키를 찾으면 위치 인덱스를 반환하고, 키가 없으면 `None`을 반환합니다. 꼬리 리스트를 잘라 재귀 호출하면 처음 리스트의 인덱스를 잃으므로 현재 검사하는 인덱스 `i`를 함께 전달합니다.

종료 조건은 `i`가 리스트 길이와 같아지는 때입니다. 이때 전체를 검사했으므로 `None`을 반환합니다.

```python
def seq_search_index_recursive(s, x):
    def loop(i):
        if i == len(s):
            return None
        if s[i] == x:
            return i
        return loop(i + 1)

    return loop(0)
```

같은 계산을 `while`과 `for`로 표현할 수 있습니다.

```python
def seq_search_index_while(s, x):
    i = 0
    while i < len(s):
        if s[i] == x:
            return i
        i += 1
    return None


def seq_search_index_for(s, x):
    for i in range(len(s)):
        if s[i] == x:
            return i
    return None
```

재귀, `while`, `for`는 같은 의미를 다른 제어 구조로 표현합니다. 강의에서는 알고리즘과 데이터 구조, 평가 기준에 따라 알맞은 제어 구조를 선택해야 한다고 설명합니다.

## 4. 이분 검색

영상: https://www.youtube.com/watch?v=ZQVQrgGGQd0

### 입력 조건

이분 검색의 입력 리스트는 크기 순서대로 정렬되어 있어야 합니다. 정렬되지 않은 리스트에는 가운데 값을 기준으로 검색 범위를 버릴 수 없습니다.

### 존재 여부를 구하는 재귀 함수

1. 리스트가 비어 있으면 검색에 실패했으므로 `False`를 반환합니다.
2. 가운데 인덱스를 구합니다.
3. 가운데 원소가 검색 키와 같으면 `True`를 반환합니다.
4. 검색 키가 가운데 원소보다 작으면 왼쪽 절반을 재귀 호출합니다.
5. 검색 키가 가운데 원소보다 크면 오른쪽 절반을 재귀 호출합니다.

```python
def binary_search_exists(s, x):
    if not s:
        return False

    mid = len(s) // 2
    if x == s[mid]:
        return True
    if x < s[mid]:
        return binary_search_exists(s[:mid], x)
    return binary_search_exists(s[mid + 1:], x)
```

검색을 시작하기 전에 리스트를 정렬합니다.

```python
s.sort()
found = binary_search_exists(s, x)
```

꼬리 재귀를 `while` 루프로 바꾸면 다음과 같습니다.

```python
def binary_search_exists_while(s, x):
    while s:
        mid = len(s) // 2
        if x == s[mid]:
            return True
        if x < s[mid]:
            s = s[:mid]
        else:
            s = s[mid + 1:]
    return False
```

### 위치 인덱스를 구하는 함수

리스트를 절반으로 잘라 새 리스트를 만들면 원래 인덱스를 잃습니다. 원래 리스트를 유지하고 검색 구간의 시작 인덱스 `low`와 끝 인덱스 `high`를 바꿉니다.

반복 조건은 `low <= high`입니다. `low > high`가 되면 검색할 원소가 없으므로 `None`을 반환합니다.

```python
def binary_search_index(s, x):
    low = 0
    high = len(s) - 1

    while low <= high:
        mid = (low + high) // 2
        if x == s[mid]:
            return mid
        if x < s[mid]:
            high = mid - 1
        else:
            low = mid + 1

    return None
```

검색 키가 가운데 원소보다 작으면 `high`를 `mid - 1`로 바꾸고, 크면 `low`를 `mid + 1`로 바꿉니다. 비교할 때마다 남은 구간이 절반으로 줄어듭니다.

## 5. 순차 검색과 이분 검색의 성능 비교

영상: https://www.youtube.com/watch?v=W1_W2cFT2Zk

### 비교 횟수

검색 키가 리스트에 없는 경우 순차 검색은 리스트 전체를 검사합니다. 리스트 길이가 늘면 비교 횟수도 같은 비율로 늘어납니다.

이분 검색은 한 번 비교할 때마다 검색 범위를 절반으로 줄입니다. 강의에서는 약 43억 개의 키를 검색할 때 순차 검색은 전체 키를 비교해야 하지만, 이분 검색은 33번 정도의 비교로 키가 없음을 판단할 수 있다고 설명합니다.

검색 키가 있는 경우에도 순차 검색의 비교 횟수는 키의 위치에 따라 1번부터 리스트 길이만큼 달라집니다. 이분 검색의 비교 횟수는 훨씬 좁은 범위에 들어갑니다.

### 시험 데이터 만들기

`random.sample`은 모집단에서 중복 없이 지정한 개수만큼 무작위로 뽑아 리스트를 만듭니다. `random.randrange`는 정수 범위에서 검색 키 하나를 무작위로 뽑는 데 사용합니다.

```python
from random import sample, randrange

population = range(20)
data = sample(population, 10)
key = randrange(20)
```

강의의 성능 시험에서는 0부터 9,999,999까지의 정수 가운데 8백만 개를 무작위로 뽑아 검색 대상 리스트를 만듭니다. 순차 검색과 이분 검색을 각각 열 번 실행하고 매번 검색 키를 새로 뽑습니다.

### 실행 시간 재기

`time.perf_counter`로 함수 실행 직전과 직후의 시각을 구하고 두 값의 차이를 계산합니다.

```python
from time import perf_counter

start = perf_counter()
result = search_function(data, key)
finish = perf_counter()
elapsed = finish - start
```

이분 검색을 실행하기 전에는 리스트를 정렬합니다.

```python
data.sort()
```

강의의 시험에서는 순차 검색 시간이 키의 존재 여부와 위치에 따라 크게 달라졌습니다. 이분 검색은 검색 키의 존재 여부와 관계없이 훨씬 짧은 시간이 걸렸고, 시험 결과에서는 순차 검색보다 약 7만 배 이상 빨랐습니다. 정렬에도 시간이 들지만 한 번 정렬한 뒤 이분 검색을 반복하면 검색 시간이 크게 줄어듭니다.

## 6. 텍스트 파일 처리

영상: https://www.youtube.com/watch?v=0iSxSOMLmXA

### 파일을 사용하는 이유

프로그램 변수에 저장한 계산 결과는 프로그램이 끝나면 사라집니다. 계산 결과를 계속 보관하려면 외부 저장장치의 파일에 기록해야 합니다. 텍스트 파일은 키보드로 입력할 수 있는 문자로 구성되며 문자열 형태로 저장됩니다.

### 파일 쓰기

`open` 함수의 첫 인수에는 파일 이름을, 둘째 인수에는 접근 모드를 전달합니다. `w`는 쓰기 모드입니다. 사용이 끝난 파일은 `close`로 닫습니다.

```python
out_file = open('sample.txt', 'w')
out_file.write('first line\n')
out_file.write('second line\n')
out_file.close()
```

`write`는 문자열을 이어서 기록합니다. 줄을 바꾸려면 문자열에 줄바꿈 문자 `\n`을 넣습니다.

### 파일 읽기

`r` 모드로 파일을 열고 `read` 또는 `readline`을 사용합니다.

```python
in_file = open('sample.txt', 'r')
text = in_file.read()
in_file.close()
```

`read()`는 남은 내용을 모두 읽습니다. `read(1)`처럼 문자 개수를 지정하면 그 개수만큼 읽습니다. 파일 객체는 어디까지 읽었는지 기억하므로 다음 `read`는 이전 위치부터 이어서 읽습니다. `readline()`은 한 줄씩 읽습니다.

### 접근 모드

1. `r`: 읽기 모드입니다. 파일이 없으면 오류가 발생합니다.
2. `w`: 쓰기 모드입니다. 같은 이름의 파일이 있으면 기존 내용을 지우고 새로 씁니다.
3. `x`: 쓰기 모드입니다. 같은 이름의 파일이 있으면 기존 파일을 지우지 않고 오류를 냅니다.
4. `a`: 기존 파일의 끝에 내용을 이어 씁니다.

## 7. 문자열 검색

영상: https://www.youtube.com/watch?v=HeEnjZCvyTQ

### 문자열 검색 메서드

강의는 긴 문자열에서 특정 패턴을 찾는 데 다음 메서드를 사용합니다.

1. `index(pattern)`
   앞에서부터 패턴을 찾아 처음 나타나는 위치를 반환합니다. 패턴이 없으면 `ValueError`가 발생합니다.
2. `find(pattern)`
   앞에서부터 패턴을 찾아 처음 나타나는 위치를 반환합니다. 패턴이 없으면 `-1`을 반환합니다.
3. `find(pattern, start)`
   `start` 인덱스부터 끝까지 검색합니다.
4. `find(pattern, start, end)`
   `start`는 검색 범위에 포함하고 `end`는 포함하지 않습니다.
5. `rfind(pattern)`
   뒤에서부터 검색하여 마지막에 나타나는 패턴의 위치를 반환합니다.
6. `startswith(pattern)`
   문자열이 지정한 패턴으로 시작하는지 논리값으로 알려줍니다.
7. `endswith(pattern)`
   문자열이 지정한 패턴으로 끝나는지 논리값으로 알려줍니다.

```python
position = text.find(pattern)
last_position = text.rfind(pattern)
starts = text.startswith(pattern)
ends = text.endswith(pattern)
```

### 파일에서 첫 번째 패턴 찾기

입력은 검색 대상 텍스트 파일 이름과 찾을 문자열 패턴입니다. 파일 전체를 읽은 다음 `find`로 처음 나타나는 위치를 구하고 결과 파일에 기록합니다.

```python
def find_first(filename, pattern):
    in_file = open(filename, 'r')
    text = in_file.read()
    in_file.close()

    position = text.find(pattern)

    out_file = open('result.txt', 'w')
    if position == -1:
        out_file.write('찾지 못했습니다.')
    else:
        out_file.write(f'{position} 위치에서 찾았습니다.')
    out_file.close()

    print('Done')
```

### 두 번째 패턴 찾기

첫 번째 위치를 찾은 뒤 그 다음 인덱스부터 다시 검색합니다.

```python
first = text.find(pattern)
if first == -1:
    second = -1
else:
    second = text.find(pattern, first + 1)
```

### 이어지는 실습

강의에서는 다음 함수를 직접 작성하도록 제시합니다.

1. 마지막으로 나타나는 패턴의 위치를 구하는 함수
2. 패턴이 나타나는 모든 위치 인덱스를 결과 파일 한 줄에 기록하는 함수
3. 모든 위치와 패턴의 빈도수를 함께 기록하는 함수
4. 큰따옴표로 둘러싸인 인용문을 모두 찾아 결과 파일에 기록하고 개수를 쓰는 함수

모든 위치를 찾을 때는 `find`의 시작 위치를 이전에 찾은 위치 다음으로 바꾸면서 반복합니다. `find`가 `-1`을 반환하면 검색을 끝냅니다.

```python
def find_all(text, pattern):
    positions = []
    start = 0

    while True:
        position = text.find(pattern, start)
        if position == -1:
            return positions
        positions.append(position)
        start = position + 1
```

## 정리

1. 정렬되지 않은 리스트에서 순차 검색이 필요한 이유를 설명합니다.
2. 순차 검색의 존재 여부 함수와 위치 인덱스 함수가 사용하는 종료 조건을 비교합니다.
3. 이분 검색에서 입력 리스트를 먼저 정렬해야 하는 이유를 설명합니다.
4. `low`, `high`, `mid`가 검색 구간을 어떻게 줄이는지 실행 순서대로 적습니다.
5. 순차 검색과 이분 검색에서 리스트 길이가 늘 때 비교 횟수가 어떻게 달라지는지 설명합니다.
6. `perf_counter`로 검색 함수의 실행 시간을 재는 코드를 작성합니다.
7. 파일 접근 모드 `r`, `w`, `x`, `a`의 차이를 적습니다.
8. `index`와 `find`가 패턴을 찾지 못했을 때 보이는 차이를 설명합니다.
9. `find`를 반복 호출하여 모든 위치를 구할 때 시작 인덱스를 갱신하는 이유를 설명합니다.

## 참고

- [프로그래밍의 정석 : 파이썬 강의 재생목록](https://www.youtube.com/playlist?list=PL0UNsS2daHTyoDTctKpITfbW1UtR5ig6L) (도경구, 2021년에 공개된 강의 영상)
- 도경구, 프로그래밍의 정석 : 파이썬, 생능출판사, 2020
