---
layout: post
title: "[MO507] 26. 1. 무선 채널"
date: 2023-05-31 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_26_page_424.png
---

수업일 추정: 2023-05-31

- 원본 페이지: 420–430



## 대표 이미지

![대표 슬라이드 — 원본 PDF 424페이지](/assets/images/course-mo507/MO507_chapter_26_page_424.png)

## 페이지 420
> Course Outline
>
> 1. The Wireless Channel
>
> 2. Diversity
>
> 3. Capacity of Wireless Channels

## 페이지 421
> 1. The Wireless Channel

## 페이지 422
> Wireless Mulipath Channel
>
>
>
>
> Channel varies at two spatial scales:
> large scale fading
> small scale fading

## 페이지 423
> Large-scale fading
> • In free space, received power attenuates like 1/r2.
>
> • With reflections and obstructions, can attenuate even
> more rapidly with distance. Detailed modelling
> complicated.
>
> • Time constants associated with variations are very long
> as the mobile moves, many seconds or minutes.
>
> • More important for cell site planning, less for
> communication system design.

## 페이지 424
> Small-scale multipath fading
> • Wireless communication typically happens at very high
> carrier frequency. (eg. fc = 900 MHz or 1.9 GHz for
> cellular)
> • Multipath fading due to constructive and destructive
> interference of the transmitted waves.
> • Channel varies when mobile moves a distance of the
> order of the carrier wavelength. This is 0.3 m for Ghz
> cellular.
> • For vehicular speeds, this translates to channel variation
> of the order of 100 Hz.
> • Primary driver behind wireless communication system
> design.

## 페이지 425
> Physical Models
>
> • Wireless channels can be modeled as linear time-
> varying systems:
>
>
>
> where ai(t) and τi(t) are the gain and delay of path i.
> • The time-varying impulse response is:
>
>
>
> • Consider first the special case when the channel is time-
> invariant:

## 페이지 426
> Flat and Frequency-Selective Fading
>
> • Fading occurs when there is destructive interference of
> the multipaths that contribute to a tap.

## 페이지 427
> [OCR 추출]
> Det
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> Le
>
> a
>
> Let
>
> cn
>
> bet
>
> i
>
> Amplitude
>
> Power Epacturm
>
> (linanr ecal aj
>
> -bEt
>
> <r
>
> =bEe
>
> (dB)
>
> =e
>
> -Ln
>
> -F
>
> =DEL
>
> et
>
> “bes
>
> rs
>
> =bEt
>
> L
>
> l
>
> L
>
> L
>
> l
>
> L
>
> L
>
> L
>
> L
>
> l
>
> =
>
> |
>
> 1
>
> 1
>
> 1
>
> |
>
> 1
>
> 1
>
> it
>
> 1
>
> ia
>
> 1
>
> ET
>
> ih Fe
>
> im
>
> de
>
> 4
>
> 1
>
> E
>
> Gat
>
> ba
>
> aa
>
> Lay
>
> Galt
>
> rat
>
> a
>
> i |
>
> EE
>
> ba
>
> Ly
>
> 1
>
> tima (ne
>
> frequency (GHz
>
> nn
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> T
>
> Leo
>
> —fa-
>
> Le
>
> Lear
>
> =H
>
> Leer
>
> Aroplituda
>
> ak
>
> ce
>
> (linasr ocala)
>
> Power Spectrum
>
> “bear
>
> (dB)
>
> “LEH
>
> ur
>
> “LE
>
> -r
>
> I
>
> “ba
>
> in Hz——*
>
> I
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> L
>
> i
>
> L
>
> L
>
> L
>
> J
>
> L
>
> L
>
> L
>
> et
>
> t
>
> ®
>
> =
>
> wy
>
> =
>
> ae
>
> oo]
>
> Jt
>
> wi
>
> “nn
>
> |
>
> an
>
> a |
>
> ba
>
> aa
>
> iar
>
> oat
>
> a
>
> 4
>
> al
>
> ets
>
> bal
>
> ah
>
> bu
>
> Lo
>
> tima [ne
>
> frequency (GHz)

## 페이지 428
> Two-path Example
> v= 60 km/hr, f_c = 900 MHz:
>
> direct path has Doppler shift of + 50 Hz
> reflected path has shift of - 50 Hz
> Doppler spread = 100 Hz

## 페이지 429
> Correlation over Time
> • Specifies by autocorrelation
> function and power spectral
> density of fading process.
> • Example: Clarke’s (or Jake’s)
> model.

## 페이지 430
> Additive Gaussian Noise
>
> • Complete baseband-equivalent channel model:
>
>
>
>
> • Will use this throughout the course.

---

## 학습 기록

이번 장에서는 송신기와 수신기 사이에서 신호가 겪는 무선 채널의 영향을 살펴봤다. 전파 경로와 환경이 신호 세기와 품질을 바꾸며, 이후 다이버시티와 채널 용량 분석의 바탕이 된다는 점을 메모했다.

