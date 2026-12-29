---
cover: "[확률론] 확률론"
layout: post
title: "[확률론] 5차 음이항 초기하 포아송"
date: 2020-04-05 12:00:00 +0900
categories: [Study]
tags: [대학교, 확률·통계]
math: true
---

5차는 이산 분포 세 가지를 더 봅니다. 이항분포를 뒤집은 **음이항분포**, 비복원추출의 **초기하분포**, 그리고 "일정 시간 동안 몇 번 일어나는가"를 다루는 **포아송분포**입니다. 포아송은 Poisson process와 함께 보면 6~7차의 지수·감마 분포로 자연스럽게 이어집니다.

## 1. 음이항분포

|        | 고정        | 변하는 것 |
| ------ | ----------- | --------- |
| 이항   | 시행 횟수 n | 성공 횟수 |
| 음이항 | 성공 횟수 r | 시행 횟수 |

X를 r번째 성공까지 필요한 시행 횟수라고 하면, **마지막 시행은 성공**이고 앞의 $$x-1$$번 중 $$r-1$$번이 성공입니다.

$$P[X=x]=\binom{x-1}{r-1}(1-p)^{x-r}p^r,\quad x=r,r+1,\dots$$

|      | 값                               |
| ---- | -------------------------------- |
| MGF  | $$\dfrac{(pe^t)^r}{(1-qe^t)^r}$$ |
| 평균 | $$\dfrac rp$$                    |
| 분산 | $$\dfrac{rq}{p^2}$$              |

r = 1이면 기하분포입니다. MGF가 기하분포 MGF의 r제곱이라는 점에서, 기하분포 r개를 이어 붙인 것으로 볼 수 있습니다.

## 2. 초기하분포

유한 모집단에서 뽑을 때, 복원추출이면 매번 독립이지만 **비복원추출이면 독립이 아닙니다.** 그때 쓰는 분포가 초기하분포입니다.

바둑알 N개 중 흰 돌이 r개일 때, 비복원으로 n개를 뽑아 흰 돌이 x개일 확률은

$$f_X(x)=\frac{\binom rx\binom{N-r}{n-x}}{\binom Nn},\quad \max[0,\,n-(N-r)]\le x\le\min(n,r)$$

x의 범위가 눈여겨볼 부분입니다. N = 20, 흰 돌 9, 검은 돌 11이면 13개를 뽑을 때 검은 돌이 11개뿐이라 흰 돌이 적어도 2개는 나옵니다.

$$E[X]=n\frac rN,\qquad \mathrm{Var}[X]=n\frac rN\cdot\frac{N-r}{N}\cdot\frac{N-n}{N-1}$$

평균은 이항분포($$p=r/N$$)와 같고, 분산에는 **유한모집단 보정** $$\frac{N-n}{N-1}$$이 붙어 이항분포보다 작아집니다. 이미 뽑은 만큼 불확실성이 줄기 때문입니다.

## 3. 포아송분포

$$f_X(x)=\frac{e^{-k}k^x}{x!},\quad x=0,1,\dots,\ k>0$$

$$\sum k^x/x!=e^k$$이므로 합이 1입니다.

|      | 값               |
| ---- | ---------------- |
| MGF  | $$e^{k(e^t-1)}$$ |
| 평균 | $$k$$            |
| 분산 | $$k$$            |

평균과 분산이 같다는 게 특징입니다.

## 4. Poisson process

확률과정(stochastic process)은 시간 같은 인덱스 위에 놓인 확률변수의 모음 $$\{X(t), t\in T\}$$입니다. Poisson process는 두 관점으로 볼 수 있습니다. 시간 T 동안 몇 번 도착하는지(counting), 도착과 도착 사이가 얼마나 걸리는지(interarrival time)입니다.

### 도착 과정의 정의

1. **무기억**: 길이 $$\Delta t$$인 구간의 도착은 앞뒤 구간과 독립입니다.
2. $$\Delta t$$ 동안 1번 도착할 확률은 $$\lambda\Delta t+o(\Delta t)$$입니다. λ는 도착률입니다.
3. 0번 도착할 확률은 $$1-\lambda\Delta t+o(\Delta t)$$입니다. 따라서 짧은 구간에 2번 이상 도착할 확률은 무시할 수 있습니다.

이로부터 시간 T 동안 k번 도착할 확률은

$$P[K=k]=\frac{(\lambda T)^ke^{-\lambda T}}{k!}$$

평균 $$k=\lambda T$$인 포아송분포입니다. $$E[K]=\lambda T$$이므로 $$\lambda=E[K]/T$$는 단위 시간당 평균 도착 수이고, 분산도 $$\lambda T$$입니다.

### 이항분포의 극한으로 유도하기

T를 길이 $$\Delta t$$인 칸 m개로 나누면($$T=m\Delta t$$), 각 칸은 확률 $$p=\lambda\Delta t$$로 도착이 있거나 없는 Bernoulli trial입니다.

$$P(K=k)=\binom mk(\lambda\Delta t)^k(1-\lambda\Delta t)^{m-k}$$

$$m\to\infty$$로 보내면서 $$m(m-1)\cdots(m-k+1)\approx m^k$$와 $$\lim(1-b/x)^x=e^{-b}$$를 쓰면 $$\dfrac{(\lambda T)^ke^{-\lambda T}}{k!}$$가 나옵니다.

### 도착 간격은 지수분포

다음 도착까지 걸리는 시간 τ가 t보다 크다는 건, 시간 t 동안 한 번도 도착하지 않았다는 뜻입니다.

$$P[\tau>t]=P[K=0]=e^{-\lambda t}$$

$$F_\tau(t)=1-e^{-\lambda t},\quad f_\tau(t)=\lambda e^{-\lambda t},\quad \mu_\tau=\frac1\lambda,\quad \sigma_\tau^2=\frac1{\lambda^2}$$

### 합쳐도 Poisson process

도착률이 $$\lambda_1,\dots,\lambda_m$$인 독립 Poisson process를 합치면 도착률 $$\lambda=\sum\lambda_i$$인 Poisson process가 됩니다. 정의 세 가지를 확인하면 됩니다. 예를 들어 짧은 구간에 아무도 안 올 확률은

$$\prod(1-\lambda_i\Delta t+o(\Delta t))=1-\lambda\Delta t+o(\Delta t)$$

### 예제: 지진

일주일에 평균 2번 일어나는 지진이라면($$\lambda=2$$)

- 2주 안에 적어도 3번: $$\lambda T=4$$이므로 $$1-e^{-4}(1+4+8)=1-13e^{-4}$$
- 다음 지진까지의 시간: $$F_\tau(t)=1-e^{-2t}$$

## 5. 이항분포를 포아송으로 근사하기

n이 크고 p가 아주 작으면 $$np=q$$로 두고

$$\binom nkp^k(1-p)^{n-k}\approx\frac{q^ke^{-q}}{k!}$$

**불량 볼트**: 불량률 0.05%, 1000개 중 불량이 없을 확률은 $$q=0.5$$이므로 $$e^{-0.5}\approx0.607$$입니다.

**생일 문제**: n명 중 두 사람씩 짝을 지으면 $$\binom n2$$쌍이 있고, 각 쌍의 생일이 같을 확률은 $$1/365$$입니다. 쌍끼리 약하게만 의존하므로 포아송 근사를 쓸 수 있습니다.

$$P[\text{같은 생일 없음}]\approx e^{-q},\quad q=\frac{n(n-1)}{2}\cdot\frac1{365}$$

$$\exp[-n(n-1)/730]\le\frac12$$이 되는 가장 작은 n은 **23**입니다.

## 6. 무기억성 정리

|                 | 성질                                                       |
| --------------- | ---------------------------------------------------------- |
| 기하분포        | $$P[X>t+s\mid X>t]=P[X>s]$$                                |
| 지수분포        | $$e^{-\lambda(t+s)}/e^{-\lambda t}=e^{-\lambda s}=P[X>s]$$ |
| Poisson process | $$P[X(t+s)=i+j\mid X(t)=i]=P[X(s)=j]$$                     |

Poisson process에서 앞으로의 도착 수는 지금까지 몇 번 왔는지와 무관합니다. 이것이 4차에서 "Poisson"을 무기억성 목록에 넣었던 이유이고, 엄밀히는 분포가 아니라 과정의 성질입니다.

## 7. 과제: 음이항·초기하·포아송분포

손으로 풀이 과정을 모두 써서 PDF로 내는 과제였습니다.

### Q1. 백신 바이알 (r = 3, p = 0.9)

규격에 맞는 바이알 3개를 채울 때까지 검사하는 개수 X는 음이항분포입니다.

- $$f(x)=\binom{x-1}{2}0.9^3\,0.1^{x-3}\quad(x=3,4,\dots)$$
- $$E[X]=\frac rp=\frac{3}{0.9}\approx3.333$$, $$V(X)=\frac{rq}{p^2}=\frac{3\cdot0.1}{0.81}\approx0.3704$$
- 7개 이상 검사할 확률은 6개 안에 끝나지 않을 확률입니다.

$$P(X\ge7)=1-P(X\le6)=1-0.729(1+0.3+0.06+0.01)\approx0.0013$$

0.13% 정도이므로 7개 이상 검사해야 했다면 놀랄 만한 일입니다.

### Q2. 문이 잘못 달린 차 (N = 15, r = 4, n = 3)

- $$f(x)=\frac{\binom4x\binom{11}{3-x}}{\binom{15}{3}}$$, x의 범위는 $$\max(0,\,3-11)\le x\le\min(3,4)$$에서 $$0\le x\le3$$
- $$E[X]=n\frac rN=3\cdot\frac4{15}=0.8$$
- $$\mathrm{Var}X=n\frac rN\frac{N-r}{N}\frac{N-n}{N-1}=3\cdot\frac4{15}\cdot\frac{11}{15}\cdot\frac{12}{14}\approx0.5029$$
- $$P(X\le1)=\frac{165}{455}+\frac{4\cdot55}{455}=\frac{385}{455}\approx0.8462$$ (0.3626 + 0.4835)

### Q3. 원전 가스 방출 (한 달 평균 2회)

- 한 달에 4회 이하: $$P(X\le4)=e^{-2}\left(1+2+\frac{4}{2}+\frac{8}{6}+\frac{16}{24}\right)\approx0.9473$$
- 3개월 동안의 기대 횟수: $$k=\lambda s=2\cdot3=6$$
- 3개월에 12회 이상: $$1-P(X\le11)=1-e^{-6}\sum_{x=0}^{11}\frac{6^x}{x!}\approx1-0.9799=0.0201$$

2% 정도이므로 12회 이상이 관측되면 "한 달 평균 2회"라는 보고 수치를 의심할 만하다고 답했습니다.

### Q4. 캘리포니아 파괴적 지진 (1년 평균 1회)

6개월이면 $$k=1\cdot\frac12=0.5$$입니다.

- 적어도 한 번: $$1-e^{-0.5}\approx1-0.6065=0.3935$$
- 3회 이상: $$1-e^{-0.5}\left(1+0.5+\frac{0.25}{2}\right)\approx1-0.9856=0.0144$$

  1.4%이므로 6개월에 3회 이상은 드문 일입니다.

### Q5. 부품의 버(burr) (부품당 평균 2개)

부품 7개면 $$k=2\cdot7=14$$이고

$$P(X\le4)=e^{-14}\left(1+14+\frac{14^2}{2!}+\frac{14^3}{3!}+\frac{14^4}{4!}\right)\approx0.0018$$

### Q6. 동작 감지등 (주당 평균 0.5회)

- 2주 동안의 기대 횟수: $$k=0.5\cdot2=1$$
- 2주에 5회 이상: $$1-e^{-1}\left(1+1+\frac12+\frac16+\frac1{24}\right)\approx1-0.9963=0.0037$$

매우 작은 확률이므로 감도를 조정해야 한다고 판단했습니다.

### Q7. 음이항분포의 확률 합이 1임을 보이기

$$x$$를 $$x+r$$로 옮기고 음의 이항계수 $$\binom{x+r-1}{r-1}=(-1)^x\binom{-r}{x}$$를 쓰면

$$\sum_{x=r}^{\infty}\binom{x-1}{r-1}q^{x-r}p^r=p^r\sum_{x=0}^{\infty}\binom{-r}{x}(-q)^x=p^r(1-q)^{-r}=1$$

### Q8. 음이항분포의 MGF, 평균, 분산

같은 급수를 $$qe^t$$에 대해 쓰면

$$m_X(t)=\sum_{x=r}^{\infty}e^{tx}\binom{x-1}{r-1}q^{x-r}p^r=(pe^t)^r\sum_{x=0}^{\infty}\binom{x+r-1}{r-1}(qe^t)^x=\frac{(pe^t)^r}{(1-qe^t)^r}$$

- $$m_X'(t)=\frac{rp^re^{rt}}{(1-qe^t)^{r+1}}$$이므로 $$E[X]=\frac rp$$
- $$m_X''(0)=\frac{r(r+q)}{p^2}$$이므로 $$\sigma^2=\frac{r(r+q)}{p^2}-\frac{r^2}{p^2}=\frac{r(1-p)}{p^2}$$

1절에서 정리한 평균과 분산이 MGF로도 그대로 나옵니다.
