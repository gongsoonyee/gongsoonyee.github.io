---
layout: post
title: "[MO507] 28. 무선통신 DSP 주제와 시공간 부호화"
date: 2023-06-07 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_28_page_458.png
---


- 원본 페이지: 456–472



## 먼저 보는 핵심

매치드 필터 원리와 다이버시티, 시공간 부호화 등 무선 통신 DSP 주제를 살펴봤다. 수신 신호에서 원하는 정보를 뽑고 여러 안테나의 공간 자유도를 활용하는 흐름을 연결했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 458페이지](/assets/images/course-mo507/MO507_chapter_28_page_458.png)

### 페이지 456
> Outline
> • The Matched Filter Principle
> • Diversity
> – Diversity Techniques: The choice of the domain
> – Diversity Techniques: The signal processing
> – Performance
> – Space time coding
> • Code Division Multiple Access
> – Direct Sequence Basics
> – Rake receiver

### 페이지 457
> Fundamentals of Diversity
> Reception
> • What is diversity?
> • Diversity is a technique to combine several
> copies of the same message received over
> different channels.
>
>
> • Why diversity?
> • To improve link performance

### 페이지 458
> Signals received by two antennas

### 페이지 459
> Methods for obtaining multiple
> replicas
>
> • Antenna Diversity
> • Site Diversity
> • Frequency Diversity
> • Time Diversity
> • Polarization Diversity
> • Angle Diversity

### 페이지 460
> Antenna (or micro) diversity.
> • - at the mobile
> – Covariance of received signal amplitude
> J 02(2πf Dτ) = J 02(2πd/λ).
> – antenna spacing of λ/2 is enough
>
> • - at the base station
> – All signal come from approximately the same direction
> – received signals are highly correlated
> – Larger antenna separation needed
> – Relevant parameter:
> • distance between scattering objects antenna (typically, a is
> 10 .. 100 meters), and
> • distance between mobile and base station.

### 페이지 461
> Site (or macro) diversity
>
> • Receiving antennas are located at
> different sites.
> – Example: at the different corners of
> hexagonal cell.
> • Advantage: multipath fading, shadowing,
> path loss and interference all become
> "independent"

### 페이지 462
> Angle diversity
>
> • Waves from different angles of arrival are
> combined optimally, rather than with
> random phase
> • Directional antennas receive only a
> fraction of all scattered energy.

### 페이지 463
> Frequency diversity
>
> • Each message is transmitted at different
> carrier frequencies simultaneously
> • Frequency separation >> coherence
> bandwidth

### 페이지 464
> Time diversity
>
> • Each message is transmitted more than
> once.
> • Useful for moving terminals

### 페이지 465
> Selection Methods
> • Selection Diversity
> • Equal Gain Combining
> • Maximum Ratio Combining
>
>
>
> • Post-detection combining:
> – Signals in all branches are detected
> separately
> – Baseband signals are combined.

### 페이지 466
> Pure selection diversity
> • Select only the strongest signal
> • In practice: select the highest signal +
> interference + noise power.
> • Use delay and hysteresis to avoid ping-
> pong effects (excessive switching back
> and forth)
>
> • Simple implementation: Threshold
> Diversity

### 페이지 467
> Outage Probability Versus
> Fade Margin
> •Performance improves very
> slowly with increased transmit
> power
> •Diversity Improves
> performance by orders of
> magnitude
> •Slope of the curve is
> proportional to order of
> diversity
> •Only if fading is independent
> for all antennas
>
>
> Better signal combining methods exist:
> Equal gain, Maximum ratio, Interference Rejection Combining

### 페이지 468
> Performance of Diversity
> • In a fading channel, diversity helps to
> improve the slope of the BER curve.
> • Explain why coding can play the same
> role.
> • Diversity can be used to combat noise
> and fading, but also to separate different
> user signals.

### 페이지 469
> Diversity Combining Methods
> • Each branch is
> • co-phased with the other branches
> • weighted by factor ai where ai depends on
> amplitude ρi
>
> • Selection diversity
> – ai = 1 if ρi, > ρj, for all j ≠ i and 0 otherwise.
> • Equal Gain Combining: ai =1 for all i.
> • Maximum Ratio Combining: ai = ρi.

### 페이지 470
> Maximum ratio combining
> • Weigh signals proportional to their
> amplitude.
>
> MRC:
> ai = constant ri

### 페이지 471
> Comparison
> Technique: Circuit Complexity: C/N improvement factor:
> Threshold simple, cheap 1 + γT/Γ exp(-γT/Γ) for L = 2
> single receiver optimum for γT/Γ: 1 + e ≈1.38
> Selection L receivers 1 + 1/2 + .. + 1/L
>
> EGC L receivers 1 + (L - 1) π/4
> co-phasing
>
> MRC L receivers L
> co-phasing
> channel estimator

### 페이지 472
> Space-Time Coding (MIMO)
> • Multiple Input Multiple Output concept:
>
> • In a rich multipath environment, a
> system with N transmit antennas and M
> receive antennas can handle min(N,M)
> simultaneous communication streams.
