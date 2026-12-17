---
cover: "[알고리즘 설계와 분석] 알고리즘"
layout: post
title: "[알고리즘 설계와 분석] 2차_분할정복"
date: 2020-09-17 12:00:00 +0900
description: "알고리즘 설계와 분석 2차. 분할정복의 세 단계, 재귀 이진 탐색과 꼬리 재귀, 합병 정렬의 시간·공간 복잡도, 마스터 정리, 퀵 정렬의 최악·평균 분석, 쉬트라센 행렬 곱셈을 정리하고, 퀵 정렬 피벗 선택 방법을 실험으로 비교한 HW1을 풀었습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, C++ ]
math: true
---

2020년 9월 17일 · @gongsoonyee

2차는 첫 번째 설계 기법인 **분할정복(Divide-and-Conquer)**입니다. 문제를 작게 나눠 각각 풀고 합치는 하향식(top-down) 접근으로, 이진 탐색, 합병 정렬, 퀵 정렬, 쉬트라센 행렬 곱셈이 모두 이 틀에 들어갑니다. 끝에는 퀵 정렬의 피벗 선택을 실험으로 비교한 HW1을 적습니다.

## 1. 분할정복의 세 단계

- **Divide**: 사례를 두 개 이상의 작은 사례로 나눕니다. 여전히 크면 더 나눕니다.
- **Conquer**: 작은 사례를 풉니다. 대개 원래 문제와 같은 형태입니다.
- **Combine**: 부분해를 합쳐 원래 사례의 해를 얻습니다.

## 2. 재귀 이진 탐색

```cpp
index location(index low, index high) {
  index mid;
  if (low > high) return 0;              // 없음
  mid = (low + high) / 2;
  if (x == S[mid]) return mid;
  else if (x < S[mid]) return location(low, mid-1);
  else return location(mid+1, high);
}
locationout = location(1, n);
```

바뀌지 않는 n, S, x는 매번 넘기지 않고 전역처럼 씁니다.

재귀 호출 뒤에 할 일이 없는 **꼬리 재귀**라서 반복문으로 쉽게 바꿀 수 있습니다. 반복 버전은 활성 레코드 스택 메모리를 아끼지만, **상수배**만 좋아질 뿐 차수는 같습니다.

**최악 시간복잡도** (기본 연산: x와 S[mid] 비교)

- n이 2의 거듭제곱이면 $$W(n)=W(n/2)+1$$, $$W(1)=1$$에서 $$W(n)=\lg n+1$$
- 일반적인 n이면 $$W(n)=1+W(\lfloor n/2\rfloor)$$에서 $$W(n)=\lfloor\lg n\rfloor+1$$ (n이 짝수·홀수인 경우로 나눠 귀납 증명)

## 3. 합병 정렬

배열을 반으로 나눠 각각 재귀로 정렬한 뒤 합병합니다.

```cpp
void merge(int h, int m, const keytype U[], const keytype V[], keytype S[]) {
  index i = 1, j = 1, k = 1;
  while (i <= h && j <= m) {
    if (U[i] < V[j]) { S[k] = U[i]; i++; }
    else             { S[k] = V[j]; j++; }
    k++;
  }
  if (i > h) copy V[j..m] to S[k..h+m];
  else       copy U[i..h] to S[k..h+m];
}
```

- merge의 최악: $$W(h,m)=h+m-1$$
- mergesort: $$W(n)=2W(n/2)+n-1$$, $$W(1)=0$$이므로 $$W(n)\in\Theta(n\lg n)$$

**공간 복잡도**: 합병 정렬은 **제자리 정렬(in-place sort)이 아닙니다.** 단순한 구현은 추가 배열이 $$n+\frac n2+\frac n4+\cdots\approx2n$$만큼 필요합니다. 임시 배열 `U[low..high]`에 합병한 뒤 S로 복사하는 `mergesort2`/`merge2`로 바꾸면 n까지 줄일 수 있지만, 제자리 정렬로 만들 수는 없습니다.

```cpp
void mergesort2(index low, index high) {
  if (low < high) {
    index mid = (low + high) / 2;
    mergesort2(low, mid);
    mergesort2(mid+1, high);
    merge2(low, mid, high);
  }
}
```

## 4. 마스터 정리

분할정복 알고리즘의 점화식 $$T(n)=a\,T(n/b)+f(n)$$은 $$f(n)$$과 $$n^{\log_b a}$$를 비교해 풉니다.

1. 어떤 $$\epsilon>0$$에 대해 $$f(n)\in O(n^{\log_b a-\epsilon})$$이면 $$T(n)\in\Theta(n^{\log_b a})$$
2. $$f(n)\in\Theta(n^{\log_b a})$$이면 $$T(n)\in\Theta(n^{\log_b a}\lg n)$$
3. 어떤 $$\epsilon>0$$에 대해 $$f(n)\in\Omega(n^{\log_b a+\epsilon})$$이고, 충분히 큰 n에서 $$af(n/b)\le cf(n)$$인 상수 $$c<1$$이 있으면 $$T(n)\in\Theta(f(n))$$

| 점화식 | 비교 대상 | 결과 |
|---|---|---|
| $$T(n)=9T(n/3)+n$$ | $$n^{\log_3 9}=n^2$$ | 경우 1, $$\Theta(n^2)$$ |
| $$T(n)=T(2n/3)+1$$ | $$n^{\log_{3/2}1}=1$$ | 경우 2, $$\Theta(\lg n)$$ |
| $$T(n)=3T(n/4)+n\lg n$$ | $$n^{\log_4 3}\approx n^{0.793}$$ | 경우 3 (c = 3/4), $$\Theta(n\lg n)$$ |
| $$T(n)=2T(n/2)+n\lg n$$ | $$n$$ | $$n\lg n$$이 n보다 다항식만큼 크지 않아 경우 3을 쓸 수 없음 |

마지막 경우는 **보조 마스터 정리**로 풉니다. $$f(n)\in\Theta(n^{\log_b a}\lg^k n)$$ ($$k\ge0$$)이면 $$T(n)\in\Theta(n^{\log_b a}\lg^{k+1}n)$$이므로, $$T(n)=2T(n/2)+n\lg n$$은 $$\Theta(n\lg^2n)$$입니다.

## 5. 퀵 정렬

Hoare가 1962년에 발표한 정렬로, partition exchange sort라고도 합니다. 피벗을 기준으로 나눈 뒤 양쪽을 재귀로 정렬합니다.

```cpp
void quicksort(index low, index high) {
  index pivotpoint;
  if (high > low) {
    partition(low, high, pivotpoint);
    quicksort(low, pivotpoint-1);
    quicksort(pivotpoint+1, high);
  }
}

void partition(index low, index high, index& pivotpoint) {
  index i, j; keytype pivotitem = S[low];   // 첫 원소가 피벗
  j = low;
  for (i = low + 1; i <= high; i++)
    if (S[i] < pivotitem) { j++; exchange S[i] and S[j]; }
  pivotpoint = j;
  exchange S[low] and S[pivotpoint];
}
```

partition은 every-case $$T(n)=n-1$$입니다.

**최악**: 이미 정렬된 배열이면 피벗이 매번 맨 앞에 남아 한쪽이 비게 됩니다.

$$T(n)=T(n-1)+n-1\ \Rightarrow\ \frac{n(n-1)}{2}\in\Theta(n^2)$$

일반적으로 $$W(n)\le W(p-1)+W(n-p)+n-1$$을 귀납으로 증명하는데, 핵심 항 $$p^2+(n-p)^2-n-2p$$가 p = 1 또는 p = n일 때 최대 $$n^2-n$$이 됩니다.

**평균**: 피벗 위치가 1~n 중 똑같은 확률로 정해진다고 하면

$$A(n)=\sum_{p=1}^{n}\frac1n[A(p-1)+A(n-p)]+n-1=\frac2n\sum_{p=1}^{n}A(p-1)+n-1$$

$$nA(n)-(n-1)A(n-1)$$을 정리하고 $$a_n=\frac{A(n)}{n+1}$$로 두면

$$a_n=a_{n-1}+\frac{2(n-1)}{n(n+1)}\ \Rightarrow\ a_n\approx2\ln n$$

$$A(n)\approx(n+1)\,2\ln n\approx1.38(n+1)\lg n\in\Theta(n\lg n)$$

## 6. 쉬트라센 행렬 곱셈

표준 행렬 곱셈은 3중 루프로 $$\Theta(n^3)$$입니다. 쉬트라센은 2×2 곱을 곱셈 8번 대신 **7번**으로 합니다.

$$\begin{aligned}
m_1&=(a_{11}+a_{22})(b_{11}+b_{22}) & m_2&=(a_{21}+a_{22})b_{11}\\
m_3&=a_{11}(b_{12}-b_{22}) & m_4&=a_{22}(b_{21}-b_{11})\\
m_5&=(a_{11}+a_{12})b_{22} & m_6&=(a_{21}-a_{11})(b_{11}+b_{12})\\
m_7&=(a_{12}-a_{22})(b_{21}+b_{22})
\end{aligned}$$

$$C=\begin{pmatrix}m_1+m_4-m_5+m_7 & m_3+m_5\\ m_2+m_4 & m_1+m_3-m_2+m_6\end{pmatrix}$$

n×n 행렬이면 원소 대신 부분행렬로 재귀 적용하고, n이 임계값 이하가 되면 표준 곱셈을 씁니다.

- 곱셈 횟수: $$T(n)=7T(n/2)$$, $$T(1)=1$$이므로 $$7^{\lg n}=n^{\lg7}\approx n^{2.81}$$
- 덧셈·뺄셈 횟수: $$T(n)=7T(n/2)+18(n/2)^2$$, $$T(1)=0$$이므로 역시 $$\Theta(n^{2.81})$$

Coppersmith–Winograd(1987)는 $$O(n^{2.38})$$까지 낮췄지만 상수가 매우 커서 실용적으로는 쉬트라센이 낫습니다. $$\Theta(n^2)$$ 알고리즘은 아직 없고, 불가능하다는 증명도 없습니다.

## 7. HW1: 퀵 정렬 피벗 선택 비교

퀵 정렬을 구현해 난수 배열로 **비교·교환 횟수와 실행 시간**을 n = 100 ~ 5,000에서 재고, 피벗 선택 방법 세 가지를 비교하는 과제였습니다.

- **First**: 첫 번째 원소 (교재 방식)
- **Random**: low~high 사이의 무작위 원소
- **Median**: 첫·중간·마지막 원소의 중앙값 (Sedgewick의 median-of-three)

C++로 구현하고 시간은 나노초로 쟀습니다.

### 기본 측정 (첫 원소 피벗)

| n | 비교 | 교환 | 시간(ms) |
|---|---|---|---|
| 100 | 707 | 347 | 0.0034 |
| 500 | 8,136 | 3,321 | 0.0188 |
| 1,000 | 21,475 | 8,285 | 0.0420 |
| 2,000 | 27,820 | 15,712 | 0.0940 |
| 5,000 | 74,552 | 59,767 | 0.2530 |

### 피벗 선택 방법별 비교

| n | 비교 First | 비교 Random | 비교 Median | 교환 First | 교환 Random | 교환 Median | 시간(μs) First | Random | Median |
|---|---|---|---|---|---|---|---|---|---|
| 100 | 642 | 860 | 718 | 348 | 253 | 429 | 3.9 | 3.2 | 3.5 |
| 500 | 4,822 | 9,951 | 4,888 | 2,573 | 1,845 | 2,743 | 21.3 | 22.5 | 21.5 |
| 1,000 | 12,657 | 24,268 | 11,394 | 6,177 | 5,146 | 5,890 | 47.2 | 49.5 | 45.6 |
| 2,000 | 26,182 | 73,912 | 25,041 | 14,291 | 9,612 | 12,746 | 102.5 | 137.2 | 98.4 |
| 3,000 | 44,692 | 130,890 | 40,912 | 23,054 | 17,943 | 22,986 | 161.6 | 245.2 | 154.4 |
| 4,000 | 57,427 | 204,235 | 61,730 | 28,843 | 20,273 | 26,857 | 215.5 | 365.7 | 218.0 |
| 5,000 | 76,564 | 289,187 | 71,233 | 45,221 | 30,173 | 35,460 | 276.0 | 508.4 | 270.7 |

> 보고서 본문의 표에는 First 피벗 n = 4,000의 교환 횟수가 288,443, n = 5,000의 시간이 0.275986으로 적혀 있었는데, 원자료(엑셀)는 각각 28,843과 275,986ns였습니다. 표기 실수라 원자료 값으로 옮겼습니다. 두 표는 따로 돌린 실행이라 같은 n에서도 값이 다릅니다.

### 결과

- 배열이 커질수록 비교·교환·시간이 모두 늘고, 세 방법의 차이도 커졌습니다.
- Random 피벗은 비교 횟수가 크게 많아 대체로 가장 오래 걸렸습니다.
- Median 피벗은 First보다 교환이 적어 조금 더 빨랐습니다.
- 무작위성 때문에 여러 번 반복해 봤지만 수치만 바뀌고 경향은 같았습니다.

결론으로는 **median-of-three**를 골랐습니다. 분할이 가운데에서 일어나 양쪽이 고르게 나뉘기 때문입니다. Random은 운에 따라 빠를 수도 있지만 최악 $$\Theta(n^2)$$ 가능성이 있어 안정적이지 않다고 봤습니다. 더 나은 아이디어로는, 재귀 깊이의 상한을 정해 두고 그 깊이를 넘으면 데이터가 치우친 것으로 보고 다른 정렬로 바꾸는 방법을 제안했습니다. 실제로 쓰이는 introsort와 같은 발상입니다.

> Random 피벗의 비교 횟수가 First의 3~4배나 된 건 이상한 결과입니다. 입력이 무작위 배열이면 첫 원소도 사실상 무작위 피벗이라, 이론상 두 방법의 비교 횟수는 비슷해야 합니다. 무작위로 고른 피벗을 맨 앞으로 옮기는 과정이나 비교 횟수를 세는 위치에 구현상 문제가 있었을 가능성이 크고, 원인을 찾지 못한 것은 다음에 보완할 점입니다.
