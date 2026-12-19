---
cover: "[GT505] 유한요소해석과 최적설계"
layout: post
title: "[GT505] 24차 최급강하법"
date: 2024-07-16 10:00:00 +0900
description: "GT505 24차 과제. 3변수 2차 함수를 초기점 (2, 4, 10)에서 최급강하법으로 한 번 반복하며, 기울기로 탐색 방향을 정하고 세 점 2차 보간 선탐색으로 보폭을 구해 설계점을 갱신하는 과정을 MATLAB 기호연산과 손 계산으로 확인했습니다."
categories: [Study]
tags: [대학원, 최적설계]
image: assets/images/2024-07-16-gt505-24-steepest-descent/matlab-output.png
math: true
---

2024년 7월 16일

24차는 과제만 있습니다. 23차에서 본 "기울기(민감도)로 탐색 방향을 정하고 그 방향으로 이동"을 실제 알고리즘, 즉 최급강하법과 1차원 선탐색으로 한 번 돌려 보는 문제입니다.

## 1. 문제

다음 함수를 초기점 $$\mathbf x_0=(2,4,10)$$에서 최급강하법으로 **첫 번째 반복만** 최소화합니다. 1차원 선탐색은 샘플점 $$\alpha=0,1,2$$ 세 개를 씁니다.

$$f(x_1,x_2,x_3)=x_1^2+2x_2^2+2x_3^2+2x_1x_2+2x_2x_3$$

최급강하법 한 번은 "기울기로 방향 정하기 → 그 방향의 1차원 문제로 바꾸기 → 1차원 최소화로 보폭 정하기 → 점 갱신"입니다. 1차원 최소화는 세 점의 함숫값을 **2차 다항식으로 보간**하고 그 꼭짓점을 최적 보폭으로 씁니다. 전 과정을 MATLAB Symbolic Toolbox(`syms`, `diff`, `subs`, `solve`)로 작성했습니다.

## 2. 함수와 초기점

```matlab
syms x1 x2 x3 a
f = x1^2 + 2*x2^2 + 2*x3^2 + 2*x1*x2 + 2*x2*x3;
x_old = [2; 4; 10];
```

초기 함숫값은 $$f(\mathbf x_0)=4+32+200+16+80=332$$입니다.

## 3. Step 1: 탐색 방향

$$\nabla f=\begin{bmatrix}2x_1+2x_2\\2x_1+4x_2+2x_3\\2x_2+4x_3\end{bmatrix},\qquad \nabla f(\mathbf x_0)=\begin{bmatrix}12\\40\\48\end{bmatrix}$$

```matlab
del_f = [diff(f,x1); diff(f,x2); diff(f,x3)]
d = subs(del_f, [x1; x2; x3], x_old);
```

제출한 코드는 탐색 방향을 $$\mathbf d=\nabla f(\mathbf x_0)$$로 부호 그대로 두었습니다.

## 4. Step 2·3: 1차원 문제로 바꾸고 세 점에서 평가

$$\mathbf x(\alpha)=\mathbf x_0+\alpha\,\mathbf d,\qquad f(\alpha)=f(\mathbf x_0+\alpha\mathbf d)$$

```matlab
x_new = x_old + a * d;
f_alpha = subs(f, [x1; x2; x3], x_new);
f_vals = subs(f_alpha, a, [0, 1, 2]);
f_true_0 = f_vals(1); f_true_1 = f_vals(2); f_true_2 = f_vals(3);
```

| $$\alpha$$ | $$\mathbf x_0+\alpha\mathbf d$$ | $$f(\alpha)$$ |
| ---------- | ------------------------------- | ------------- |
| 0          | $$(2,4,10)$$                    | 332           |
| 1          | $$(14,44,58)$$                  | 17132         |
| 2          | $$(26,84,106)$$                 | 59436         |

$$\mathbf d=+\nabla f$$라서 $$\alpha>0$$ 쪽으로 갈수록 $$f$$가 급격히 커집니다.

## 5. Step 4: 2차 보간으로 최적 보폭

$$f_{app}(\alpha)=a_0+a_1\alpha+a_2\alpha^2$$

세 점 조건을 풀면

$$a_0=f_0,\qquad a_2=\frac{f_2-2f_1+f_0}{2},\qquad a_1=f_1-f_0-a_2$$

이고, 꼭짓점은 $$\alpha_{opt}=-\dfrac{a_1}{2a_2}$$입니다.

```matlab
syms a0 a1 a2 x
f_app = a0 + a1 * x + a2 * x^2;
eqns = [f_exp_0 == f_true_0, f_exp_1 == f_true_1, f_exp_2 == f_true_2];
coeffs = solve(eqns, [a0, a1, a2]);
a_opt = -coeffs.a1 / (2 * coeffs.a2);
x_new_opt = x_old + a_opt *d;
```

숫자를 넣으면 $$a_0=332$$, $$a_2=12752$$, $$a_1=4048$$이므로

$$\alpha_{opt}=-\frac{4048}{2\cdot12752}=-\frac{253}{1594}\approx-0.1587$$

$$\mathbf x_1=\mathbf x_0+\alpha_{opt}\mathbf d=\left(\tfrac{76}{797},\ -\tfrac{1872}{797},\ \tfrac{1898}{797}\right)\approx(0.0954,\ -2.3488,\ 2.3814)$$

입니다.

## 6. 결과

```matlab
f_new = subs(f, [x1; x2; x3], x_new_opt)
del_f_new = subs(del_f, [x1; x2; x3], x_new_opt)
```

| 항목          | 값                           |
| ------------- | ---------------------------- |
| Optimal alpha | −0.1587                      |
| New x         | (0.0954, −2.3488, 2.3814)    |
| New f(x)      | 8568/797 ≈ 10.7503           |
| New gradient  | ≈ (−4.5069, −4.4417, 4.8281) |

![MATLAB 실행 결과: 최적 보폭, 새 설계점, 새 함숫값과 기울기]({{ '/assets/images/2024-07-16-gt505-24-steepest-descent/matlab-output.png' | relative_url }})

한 번 반복으로 $$f$$는 332에서 10.75로 크게 줄었지만, 새 점의 기울기가 0이 아니므로 수렴하려면 반복이 더 필요합니다. 세 점의 함숫값과 보간 계수는 직접 다시 계산해 MATLAB 출력과 일치함을 확인했습니다.

> 제출물 본문에 "(−4.5069, −4.4417, 4.8281)을 얻었다"고 쓴 값은 갱신된 **설계점이 아니라 새 점의 기울기**입니다. 설계점은 (0.0954, −2.3488, 2.3814)입니다. "기울기가 0이 아니니 반복이 더 필요하다"는 결론 자체는 맞습니다.

> 최급강하법의 정의상 탐색 방향은 $$\mathbf d=-\nabla f$$입니다. 코드는 $$+\nabla f$$로 두었지만, $$f$$가 2차식이라 2차 보간이 정확하고 $$\alpha_{opt}$$가 음수로 나와서, 결과적으로 $$-\nabla f$$ 방향으로 0.1587만큼 간 것과 같아졌습니다. 샘플점 0, 1, 2가 모두 오르막 쪽이라 최소점을 샘플 구간 밖에서 외삽으로 찾은 셈이고, 2차식이 아니었다면 부정확했을 것입니다.

## 7. 돌아보기

이 함수는 2차형식 $$f=\mathbf x^TA\mathbf x$$입니다.

$$A=\begin{bmatrix}1&1&0\\1&2&1\\0&1&2\end{bmatrix}$$

선행 주소행렬식이 1, 1, 1로 모두 양수라 $$A$$는 양정치이고, 유일한 최소점은 $$\mathbf x^*=\mathbf 0$$, $$f^*=0$$입니다.

2차형식에서는

$$f(\mathbf x_0+\alpha\mathbf d)=f_0+\alpha\,\nabla f^T\mathbf d+\alpha^2\,\mathbf d^TA\mathbf d$$

이므로 보간 계수가 정확히 $$a_1=\nabla f^T\mathbf d=\Vert\nabla f\Vert^2=12^2+40^2+48^2=4048$$, $$a_2=\mathbf d^TA\mathbf d=12752$$와 일치합니다. 즉 세 점 보간이 정확한 선탐색(exact line search)이 됩니다.

정확한 선탐색이면 새 기울기는 이전 탐색 방향과 직교합니다. 실제로 $$\nabla f(\mathbf x_1)\cdot\mathbf d\propto(12)(-3592)+(40)(-3540)+(48)(3848)=0$$입니다. 그래서 최급강하법은 연속한 방향이 직각으로 꺾이는 지그재그 경로를 그리고, 등고선이 길쭉하면(조건수가 크면) 수렴이 느립니다.

- 다변수 최적화를 "방향 선택 + 1차원 최소화"로 쪼개는 구조가 23차 언덕 그림의 $$\mathbf x^0\to\mathbf s^1\to\mathbf x^1$$ 바로 그것이었습니다.
- 다항식 보간 선탐색은 함숫값 3개만으로 보폭을 정하므로, FEM처럼 함수 평가가 비싼 구조 최적화에서 평가 횟수를 줄이는 방법입니다.
- 수렴 판정은 $$\Vert\nabla f\Vert\approx0$$으로 하는데, 한 번 반복 후에도 기울기 크기는 약 7.9 수준이었습니다.
- 방향 부호를 헷갈려도 2차식에서는 $$\alpha$$ 부호가 알아서 보정되지만, 일반 함수에서는 샘플점을 내리막 쪽($$\mathbf d=-\nabla f$$, $$\alpha>0$$)에 두는 것이 원칙입니다.
- 결과를 보고할 때 "새 설계점", "새 함숫값", "새 기울기"를 구분해서 적어야 했습니다. 이번 제출물에서는 섞였습니다.
