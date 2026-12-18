---
layout: post
title: "[MO506] Lecture 3 — Signal and Responses"
date: 2023-09-05 12:30:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo506/MO506_lecture_03_responses_p004.png
---

강의일: 2023-09-06

- 원본: [Lecture_3_Responses (1).pdf](<../../original/MO506/Lecture_3_Responses (1).pdf>)
- 페이지 수: 65
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

전기 회로에 입력이 들어왔을 때 신호와 응답이 어떻게 나타나는지 살펴봤다. 시간에 따른 응답을 입력과 시스템 특성의 관계로 읽는 관점을 중심으로 공부했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 4페이지](/assets/images/course-mo506/MO506_lecture_03_responses_p004.png)

### 페이지 1

> MO506 (PD551)
>
> Fundamentals of Vehicular Electric Systems
>
> Signal and Responses
>
>
> 2023. 09. 06.
>
> Seungyoung Ahn
>
> KAIST

### 페이지 2

> Questions
>
> q Why do we study the ‘Signal and Response’?
>
> q What is the signal?
>
> q What are the natural response and the forced response?
>
> q What are the time domain and frequency domain responses?
>
> q What are the Fourier series?
>
> q How can we solve the circuit?
>
>
>
>
> 2

### 페이지 3

> Contents
>
> q Transient Response
> Ø First-Order Circuit Analysis
> Ø Second-Order Circuit Analysis
> Ø General Solutions
>
> q DC and AC Steady-State Response
> Ø Sinusoidal Steady-State Response
> Ø Phasor for Sinusoidal Signal
> Ø Complex Impedance
>
> q Signals
> Ø Analog and Digital Signals
> Ø Time Domain and Frequency Domain Signals
> Ø Fourier Transform
>
> q Frequency Response
> Ø Filters
>
>
> 3

### 페이지 4

> Transient Response and Steady-State Response
>
> q Transient Response (Natural Response)
> Ø Time-varying voltage and current resulting from the sudden application of
> sources.
> q Steady-State Response (Forced Response)
> Ø Forced response for constant or periodic (eg. sinusoidal) sources which
> persists indefinitely.
>
>
>
>
> q Capacitance and Inductance
> Ø Capacitor
> 𝑑𝑄(𝑡) 𝑑𝑣(𝑡)
> 𝑖 𝑡 = =𝐶
> 𝑑𝑡 𝑑𝑡
> Ø Inductor
> 𝑑𝑖(𝑡)
> 𝑣 𝑡 =𝐿
> 𝑑𝑡
> 4

### 페이지 5

> RC Circuit
>
> q Discharging
>
> 𝑑𝑣! (𝑡) 𝑣! (𝑡)
> 𝐶 + =0
> 𝑑𝑡 𝑅
>
> 𝑑𝑣! (𝑡)
> 𝑅𝐶 + 𝑣! 𝑡 = 0
> 𝑑𝑡
>
> 𝑣! 𝑡 = 𝐾𝑒 "#
>
> "# "#
> 1
> 𝑅𝐶𝑠𝐾𝑒 + 𝐾𝑒 =0 →𝑠=−
> 𝑅𝐶
> #
> $%!
> 𝑣! 𝑡 = 𝐾𝑒
>
> 𝑣! 0 = 𝑉& → 𝑉& = 𝐾
>
> # #
> $ $
> ∴ 𝑣! 𝑡 = 𝑉& 𝑒 %! = 𝑉& 𝑒 '
>
>
> 5

### 페이지 6

> RC Circuit
>
> q Charging
>
> 𝑑𝑣! (𝑡) 𝑉" − 𝑣! 𝑡
> 𝐶 =
> 𝑑𝑡 𝑅
>
> 𝑑𝑣! (𝑡)
> 𝑅𝐶 + 𝑣! 𝑡 = 𝑉"
> 𝑑𝑡
>
> 𝑣! 𝑡 = 𝐾# + 𝐾$ 𝑒 "%
>
> 𝑅𝐶𝑠 + 1 𝐾$ 𝑒 "% + 𝐾# = 𝑉"
> 1
> → 𝑅𝐶𝑠 + 1 = 0 → 𝑠 = −
> 𝑅𝐶
> → 𝐾# = 𝑉"
>
> %
> &
> 𝑣! 𝑡 = 𝑉" + 𝐾$ 𝑒 '!
>
>
> 𝑣! 0 = 𝑉" → 0 = 𝑉" + 𝐾$ → 𝐾$ = −𝑉"
>
> % %
> & &
> ∴ 𝑣! 𝑡 = 𝑉" − 𝑉" 𝑒 '! = 𝑉" − 𝑉" 𝑒 ( 𝜏 = 𝑅𝐶
>
> 6

### 페이지 7

> RC Circuit
>
> q Solution in frequency domain
>
> 𝑑𝑣! (𝑡) 𝑣! 𝑡 − 𝑣" 𝑡
> 𝐶 + =0 𝑣" 𝑡 instead of 𝑉"
> 𝑑𝑡 𝑅
>
> 𝑑𝑣! (𝑡)
> 𝑅𝐶 + 𝑣! 𝑡 = 𝑣" 𝑡
> 𝑑𝑡
>
> 𝑑
> When 𝑠 = = 𝑗𝜔 (Laplace Transform)
> 𝑑𝑡
>
> 𝑣! 𝑠𝑅𝐶 + 𝑣! = 𝑣"
>
> 𝑣" 𝑣"
> 𝑣! = =
> 𝑠𝑅𝐶 + 1 𝑗𝜔𝑅𝐶𝑠 + 1
>
>
>
> 𝜏 = 𝑅𝐶
>
> 7

### 페이지 8

> RC Circuit
>
> q Solution in frequency domain
>
> 𝑣" 𝑣" 1 𝑣"
> 𝑣! = = =
> 𝑠𝑅𝐶 + 1 𝑠𝜏 + 1 𝜏 𝑠 + 1
> 𝜏
> 1
> 𝐴𝑠 𝑒 $(# L 𝑢 𝑡 ↔
> 𝑠+𝛼
>
> #
> $'
> 𝑣) 𝑡 = 𝐾* + 𝐾+ 𝑒
>
>
>
>
> 8

### 페이지 9

> RL Circuit
>
> q Kirchhoff’s voltage law
> 𝑑𝑖(𝑡)
> 𝑅𝑖 𝑡 + 𝐿 = 𝑉"
> 𝑑𝑡
>
> 𝑖 𝑡 = 𝐾# + 𝐾$ 𝑒 "%
>
> 𝑅𝐾# + 𝑅𝐾$ + 𝑠𝐿𝐾$ 𝑒 "% = 𝑉"
> 𝑅
> → 𝑅𝐾$ + 𝑠𝐿𝐾$ = 0 → 𝑠 = − 𝐿
> 𝐿 𝜏= = 0.002
> 𝑉" 𝑅
> → 𝐾# =
> 𝑅 #
> $'
> 𝑖 𝑡 = 2 − 2𝑒
> 𝑉" &
> %'
> 𝑖 𝑡 = + 𝐾$ 𝑒 *
> 𝑅
>
> 𝑉" 𝑉"
> 𝑖 0 =0→0= + 𝐾$ → 𝐾$ = −
> 𝑅 𝑅
> 𝑉" 𝑉" &%' 𝑉" 𝑉" & %
> ∴𝑖 𝑡 = − 𝑒 * = − 𝑒 (
> 𝑅 𝑅 𝑅 𝑅
> (Napier’s number, base of natural logarithm)
> 9

### 페이지 10

> RC and RL Circuits with General Sources
>
>
> 𝑑𝑖(𝑡)
> 𝐿 + 𝑅𝑖 𝑡 = 𝑣! 𝑡
> 𝑑𝑡
>
> 𝐿 𝑑𝑖(𝑡) 𝑣! (𝑡)
> +𝑖 𝑡 =
> 𝑅 𝑑𝑡 𝑅
>
> 𝑑𝑥(𝑡)
> 𝜏 + 𝑥 𝑡 = 𝑓(𝑡)
> 𝑑𝑡
>
>
>
>
> 10

### 페이지 11

> Particular Solution and Complementary Solution
>
> q General solution
> Ø Particular solution: Forced response
> Ø Complementary solution: Natural response
>
>
>
>
> 11

### 페이지 12

> Solution of RC and RL Circuits with General Sources
>
> q Particular Solution
> 𝑑𝑥, (𝑡)
> 𝜏 + 𝑥, 𝑡 = 𝑓 𝑡 → 𝑥, 𝑡 = 𝐴𝑐𝑜𝑠 200𝑡 + 𝐵𝑠𝑖𝑛(200𝑡)
> 𝑑𝑡
> q Complementary Solution
> 𝑑𝑥) (𝑡) $#
> 𝜏 + 𝑥) 𝑡 = 0 → 𝑥) 𝑡 = 𝐾𝑒 '
> 𝑑𝑡
> q General Solution
> $#
> 𝑥 𝑡 = 𝑥, 𝑡 + 𝑥) 𝑡 = 𝐴𝑐𝑜𝑠 200𝑡 + 𝐵𝑠𝑖𝑛 200𝑡 + 𝐾𝑒 '
>
>
>
>
> 12

### 페이지 13

> Example: First-Order Circuit
>
>
>
>
> q Find i(t).
>
>
>
>
> 13

### 페이지 14

> Mechanical Analog
>
> q Electrical and Mechanical Variables
> Ø The displacement x of the mass is analogous to electrical charge.
> Ø The velocity dx/dt is analogous to current.
> Ø The force is analogous to voltage.
> Ø The mass plays the role of the inductance.
> Ø The spring plays the role of the capacitance.
> Ø The viscous damping plays the role of resistance
>
>
>
>
> 14

### 페이지 15

> Solution of Second-Order Equation
>
> 𝑑𝑖(𝑡) 1 *
> 𝐿 + 𝑅𝑖 𝑡 + + 𝑖 𝑡 𝑑𝑡 + 𝑣+ 0 = 𝑣, 𝑡
> 𝑑𝑡 𝐶 )
>
> 𝑑 - 𝑖(𝑡) 𝑑𝑖(𝑡) 1 𝑑𝑣, 𝑡
> 𝐿 +𝑅 + 𝑖 𝑡 =
> 𝑑𝑡 - 𝑑𝑡 𝐶 𝑑𝑡
>
> 𝑑 - 𝑖(𝑡) 𝑅 𝑑𝑖(𝑡) 1 1 𝑑𝑣, 𝑡
> + + 𝑖 𝑡 =
> 𝑑𝑡 - 𝐿 𝑑𝑡 𝐿𝐶 𝐿 𝑑𝑡
>
> Damping coefficient
> 𝑅
> 𝛼=
> 2𝐿
>
> 1
> Undamped resonant frequency 𝜔) =
> 𝐿𝐶
>
> 𝑑 - 𝑥(𝑡) 𝑑𝑥(𝑡) -
> + 2𝛼 + 𝜔) 𝑥 𝑡 = 𝑓(𝑡)
> 𝑑𝑡 - 𝑑𝑡
> 15

### 페이지 16

> Solution of Second-Order Equation
>
> 𝑑 - 𝑥(𝑡) 𝑑𝑥(𝑡) -
> + 2𝛼 + 𝜔) 𝑥 𝑡 = 𝑓 𝑡
> 𝑑𝑡 - 𝑑𝑡
>
> 𝑥 𝑡 = 𝑥. 𝑡 + 𝑥/ 𝑡
>
> Particular Solution 𝑑 - 𝑥. (𝑡) 𝑑𝑥. (𝑡) -
> + 2𝛼 + 𝜔) 𝑥. 𝑡 = 𝑓 𝑡
> (Forced Response) 𝑑𝑡 - 𝑑𝑡
> Ø f(t) is AC.
> § 𝑥! 𝑡 = 𝑓(𝑡)
> § Easy to solve in frequency domain.
> Ø f(t) is DC.
> § Là Short
> § Cà Open
>
> -
> Complementary Solution 𝑑 𝑥/ (𝑡) 𝑑𝑥/ (𝑡) -
> (Natural Response) + 2𝛼 + 𝜔) 𝑥/ 𝑡 = 0
> 𝑑𝑡 - 𝑑𝑡
>
> 𝑥/ 𝑡 = 𝐾𝑒 0*
>
> 16

### 페이지 17

> Complementary Solution
>
> 𝑑 ( 𝑥) (𝑡) 𝑑𝑥) (𝑡) (
> + 2𝛼 + 𝜔* 𝑥) 𝑡 = 0
> 𝑑𝑡 ( 𝑑𝑡
>
> (
> 𝑠 ( 𝐾𝑒 +! + 2𝛼𝑠𝐾𝑒 +! + 𝜔* 𝐾𝑒 +! = 0
>
> ( (
> 𝑠 + 2𝛼𝑠 + 𝜔* =0
>
> ( (
> 𝑠( = −𝛼 + 𝛼 ( − 𝜔* , 𝑠( = −𝛼 − 𝛼 ( − 𝜔*
>
> 𝑅
> Damping Ratio 𝛼 2𝐿 𝑅 𝐿𝐶 𝑅 𝐶
> ζ= = = =
> 𝜔* 1 2𝐿 2 𝐿
> 𝐿𝐶
> Consider three cases.
> ζ > 1, ζ = 1, ζ<1
> 17

### 페이지 18

> Complementary Solution
>
> q Overdamped case ζ > 1,
>
> 𝑥) 𝑡 = 𝐾, 𝑒 ++! + 𝐾( 𝑒 +,!
>
> q Critically damped case ζ = 1,
>
> 𝑥) 𝑡 = 𝐾, 𝑒 ++! + 𝐾( 𝑡𝑒 ++!
>
> q Underdamped case ζ < 1,
>
> 𝑠, = −𝛼 + 𝑗𝜔- , 𝑠( = −𝛼 − 𝑗𝜔-
> (
> 𝜔- = 𝜔* − 𝛼(
>
>
> 𝑥) 𝑡 = 𝐾, 𝑒 ./! cos(𝜔- 𝑡) + 𝐾( 𝑒 ./! sin(𝜔- 𝑡)
>
> ∵ 𝑒 0123 = 𝑒 0 (cos 𝑏 + 𝑗 sin 𝑏)
> 18

### 페이지 19

> Step Response
>
>
>
>
> 0.5
>
> 1
> 2
>
>
>
>
> 19

### 페이지 20

> Example: Second-Order Circuit
>
> q The switch closes at t=0.
> Write the differential equation for vc(t).
> Solve vc(t) if R=300, 200, and 100 ohm.
>
>
>
>
> 20

### 페이지 21

> DC Steady State
>
> q At steady state,
> Ø Capacitor is open circuit.
> Ø Inductor is short circuit.
>
>
>
>
> 21

### 페이지 22

> Signals
>
>
>
>
> 22

### 페이지 23

> Frequency and Period
>
> q Frequency (𝑓)
> Ø Number of occurrences of a repeating event per unit time
> § Pulse of a Person : ~ 1 Hz
> § AC Electricity: 50 ~ 60 Hz
>
>
> q Period (𝑇)
> Ø Duration of time of one cycle in a repeating event
>
> 1
> 𝑇=
> 𝑓
>
>
> q Angular frequency (𝜔)
> Ø A scalar measure of rotation rate
>
> 𝜔 = 2𝜋𝑓
>
>
>
> 23

### 페이지 24

> Continuous vs. Discrete Signals
>
>
>
>
> 24

### 페이지 25

> Continuous vs. Discrete Signals
>
> q A signal is a set, or sequence of numbers.
>
> q A continuous-time signal is an infinite and uncountable set of numbers,
> as are the possible values each number can have.
> Ø Between a start and end time, there are infinite possible values for time t
> and instantaneous amplitude, x(t).
>
>
> q When continuous signals are brought into a computer, they must be
> digitized or discretized.
>
> q In a discrete-time signal, the number of elements in the set, as well as
> the possible values of each element, is finite, countable, and can be
> represented with computer bits, and stored on a digital storage medium.
>
>
>
>
> 25

### 페이지 26

> Analog to Digital Conversion
>
> q In audio system, a “real-world” signal is captured using a microphone.
> Ø The microphone transforms this displacement into a time-varying voltage –
> an analog electrical signal.
> q An analog signal can be digitized.
> Ø The digitization process is called analog-to-digital or “a-to-d” conversion.
> Ø A hardware called an analog-to-digital converter (ADC) digitizes analog
> signals.
> q In order to properly represent the electrical signal within the computer,
> the ADC must accomplish two tasks:
> Ø 1. Digitize the time variable, t, a process called sampling
> Ø 2. Digitize the instantaneous amplitude of the pressure variable, x(t), a
> process called quantization
>
>
>
> Digitization
>
>
>
>
> 26

### 페이지 27

> Sampling
>
> q Sampling is the process of taking a sample value, individual values of a
> sequence, of the continuous waveform at regularly spaced time
> intervals.
>
>
>
>
> q The time interval (in seconds) between samples is called the sampling
> period, Ts, and is inversely related to the sampling rate, fs. That is, Ts =
> 1/fs seconds.
> q Common sampling rates:
> Ø Professional studio technology: fs = 48 kHz
> Ø Compact disk (CD) technology: fs = 44.1 kHz
> Ø Broadcasting applications: fs = 32 kHz
>
>
> 27

### 페이지 28

> Quantization
>
> q Quantization is the process of assigning an amplitude value to that
> sample.
> q Computers use bits to store such data and the higher the number of
> bits used to represent a value, the more precise the sampled amplitude
> will be.
> q If amplitude values are represented using n bits, there will be 2n
> possible values that can be represented.
> Ø For CD quality audio, it is typical to use 16 bits to represent audio sample
> values. This means there are 65,536 possible values each audio sample
> can have.
> q Quantization involves assigning one of a finite number of possible
> values (2n) to the corresponding amplitude of the original signal. Since
> the original signal is continuous and can have infinite possible values,
> quantization error will be introduced in the approximation (more on this
> later).
>
>
>
> 28

### 페이지 29

> Types of Signals (Analog and Digital)
>
>
>
>
> Quantization
>
>
>
>
> Sampling Sampling
>
>
>
>
> Quantization
>
>
>
>
> 29

### 페이지 30

> Time and Frequency Domains
>
>
>
>
> 30

### 페이지 31

> Time Domain and Frequency Domain Signals
>
> q Domain and Region
> Ø When the set A is mapped to the set B by a function, the set A is called a
> Domain and the set B is called Region.
>
>
>
>
> q Time Domain and Frequency Domain
>
>
>
>
> 31

### 페이지 32

> Time Domain and Frequency Domain Signals
>
> q Rectangular Waveform in Time domain and Frequency Domain
>
>
>
>
> 32

### 페이지 33

> Application of Fourier Series
>
>
>
>
> 33

### 페이지 34

> Fourier Transform
>
> q Fourier Series
> Ø Fourier series is a way to represent a (wave-like) function as the sum of
> simple sine waves.
> Ø It decomposes any periodic function or periodic signal into the sum of a set
> of simple oscillating functions, namely sines and cosines (or, equivalently,
> complex exponentials).
>
> /
>
> 𝑥 𝑡 = Y 𝐶- 𝑒 0-1"#
> -.$/
>
>
> 1 2/+
> where 𝐶- = [ 𝑥 𝑡 𝑒 $0-1"# 𝑑𝑡
> 𝑇 $2/+
>
>
>
>
> 34

### 페이지 35

> Fourier Transform
>
> q Fourier Series (expansion to non-periodic waveform)
> Ø Fourier series can be expanded to non-periodic waveform by increasing the
> period to ∞.
>
> /
> 0-1%
> 1 2/$
> 𝑥 𝑡 = 7 𝐶- 𝑒 where 𝐶- = = 𝑥 𝑡 𝑒 &0-1% 𝑑𝑡
> 𝑇 &2/$
> -.&/
>
>
> 1 2/$ 1 2𝜋 2/$
> lim 𝐶- = lim = 𝑥 𝑡 𝑒 &0-1% 𝑑𝑡 = lim = 𝑥 𝑡 𝑒 &0-1% 𝑑𝑡
> 2→/ 2→/ 𝑇 &2/$ 2→/ 2𝜋 𝑇 &2/$
>
>
> 2/$
> 1 2𝜋
> = lim = 𝑥 𝑡 𝑒 &0-1% 𝑑𝑡 𝑑𝜔 ∵ lim = lim 2𝜋𝑓 = 𝑑𝜔
> 2𝜋 2→/ &2/$ 2→/ 𝑇 2→/
>
>
> /
> 1
> = = 𝑥 𝑡 𝑒 &01% 𝑑𝑡 𝑑𝜔 ∵ lim 𝑘𝜔 = 𝑑𝜔
> 2𝜋 &/ 2→/
>
>
> /
> Fourier Transform 𝑋 𝜔 = = 𝑥 𝑡 𝑒 &01% 𝑑𝑡
> &/
>
> 35

### 페이지 36

> Fourier Transform Pairs
>
>
>
>
> 36

### 페이지 37

> Question
>
> q What is the difference between “Fourier Transform” and “Laplace
> Transform”?
>
> 4
> 𝐹𝑓 𝑡 = F 𝑒 .25! 𝑓 𝑡 𝑑𝑡 = 𝐹 𝜔
> .4
>
> 4
> 𝐿𝑓 𝑡 = F 𝑒 .+! 𝑓 𝑡 𝑑𝑡 = 𝐹 𝑠
> .4
>
>
>
>
> 37

### 페이지 38

> Frequency Response
>
>
>
>
> 38

### 페이지 39

> Definition of Impedance
>
> q Impedance
> 𝑉𝑜𝑙𝑡𝑎𝑔𝑒 𝑉
> 𝐼𝑚𝑝𝑒𝑑𝑎𝑛𝑐𝑒 𝑍 =
> 𝐶𝑢𝑟𝑟𝑒𝑛𝑡 𝐼
>
> 𝑍 = 𝑅 + 𝑗𝑋
> 1
> 𝑅𝑒𝑠𝑖𝑠𝑡𝑎𝑛𝑐𝑒 𝑅 = 𝑅𝑒 𝑍 R 𝑍=𝑅 𝑌=
> 𝑅
> 𝑅𝑒𝑎𝑐𝑡𝑎𝑛𝑐𝑒 𝑋 = 𝐼𝑚 𝑍
> 1
> L 𝑍 = 𝑗𝜔𝐿 𝑌=
> q Admittance 𝑗𝜔𝐿
> 𝐶𝑢𝑟𝑟𝑒𝑛𝑡
> 𝐴𝑑𝑚𝑖𝑡𝑡𝑎𝑛𝑐𝑒 =
> 𝑉𝑜𝑙𝑡𝑎𝑔𝑒 1
> C 𝑍= 𝑍 = 𝑗𝜔𝐶
> 𝑗𝜔𝐶
> 1
> 𝑌= = 𝐺 + 𝑗𝐵
> 𝑍
>
> 𝐶𝑜𝑛𝑑𝑢𝑐𝑡𝑎𝑛𝑐𝑒 𝐺 = 𝑅𝑒 𝑌
> 𝑆𝑢𝑠𝑐𝑒𝑝𝑡𝑎𝑛𝑐𝑒 𝐵 = 𝐼𝑚 𝑌
>
> 39

### 페이지 40

> Application of Phasor (Frequency Response)
>
>
>
>
> 40

### 페이지 41

> General Two-Port Network
>
>
>
>
> In Freq. Domain: 𝑉45# 𝑓 = 𝑉&6 𝑓 ×𝐻 𝑓
>
>
>
> In Time Domain: 𝑣45# 𝑡 = 𝑣&6 𝑡 ∗ ℎ 𝑡
> Convolution
>
>
>
> 41

### 페이지 42

> Transfer Function
>
>
>
>
> 42

### 페이지 43

> dB Scale
>
>
>
>
> 43

### 페이지 44

> dB Scale
>
> q Power, Voltage, and Current
> Ø P (dB) : 10 log P (watt)
> § 1 mW (mili-watt) ó 0 dBµ (dB mili-watt)
> § 10 mW (mili-watt) ó 10 dBµ (dB mili-watt)
> § 0.01 mW (mili-watt) ó -20 dBµ (dB mili-watt)
>
>
> Ø V (dB) : 20 log V (volt) (𝑃 = 𝑉 + /𝑅)
> § 1 µV (micro-volt) ó 0 dBµ (dB micro-volt)
> § 10 µV (micro-volt) ó 20 dBµ (dB micro-volt)
> § 0.01 µV (micro-volt) ó -40 dBµ (dB micro-volt)
>
>
> Ø I (dB) : 20 log I (ampere) (𝑃 = 𝐼 + 𝑅)
> § 1 µV (micro-ampere) ó 0 dBµ (micro-ampere)
> § 10 µV (micro-ampere) ó 20 dBµ (micro-ampere)
> § 0.01 µV (micro-ampere) ó -40 dBµ (micro-ampere)
>
>
>
>
> 44

### 페이지 45

> Example of Low Pass Filter
>
>
> 1
> 𝑗𝜔𝐶 1
> 𝑉!"# = 𝑉$% = 𝑉$%
> 1 𝑗𝜔𝑅𝐶 + 1
> 𝑅 + 𝑗𝜔𝐶
>
>
>
>
> 𝐴𝑡 𝑤ℎ𝑎𝑡 𝑓𝑟𝑒𝑞𝑢𝑒𝑛𝑐𝑦, 𝑍& = 𝑍' ?
> 1 𝜔 1 1
> 𝑅= ,𝑓 = = = = 1000 𝐻𝑧
> 𝜔𝐶 2𝜋 2𝜋𝑅𝐶 2𝜋 1000 10()
> 2𝜋
>
> 45

### 페이지 46

> Phasor Representation
>
>
>
>
> 46

### 페이지 47

> RC Circuit in Steady State
>
> q Solution in frequency domain
> Ø Steady-State Analysis
>
> 𝑣" 𝑣" 1 𝑣"
> 𝑣! = = =
> 𝑠𝑅𝐶 + 1 𝑠𝜏 + 1 𝜏 𝑠 + 1
> 𝜏
>
> 1
> 𝐴𝑠 𝑒 $(# L 𝑢 𝑡 ↔
> 𝑠+𝛼
>
> #
> $'
> 𝑣) 𝑡 = 𝐾* + 𝐾+ 𝑒
>
>
>
>
> 47

### 페이지 48

> Sinusoidal Signals
>
>
>
>
> Peak Phase Angle
>
> General Form: 𝑣 𝑡 = 𝑉6 cos(𝜔𝑡 + 𝜃)
> Angular Frequency
>
> 1
> Period=1/frequency: 𝑇=
> 𝑓
>
> Angular Frequency: 𝜔 = 2𝜋𝑓 ∵ 𝜔𝑇 = 2𝜋
>
>
> 48

### 페이지 49

> Definition of Phasor
>
> 𝑣, 𝑡 = 𝑉, cos(𝜔𝑡 + 𝜃, )
>
> Definition 𝑽, = 𝑉, ∠𝜃,
>
> 𝑣( 𝑡 = 𝑉( sin(𝜔𝑡 + 𝜃( ) = 𝑉( cos(𝜔𝑡 + 𝜃( − 90°)
>
> 𝑽( = 𝑉( ∠(𝜃( − 90°)
>
> Euler’s formula imaginary
> 𝑒 0123 = 𝑒 0 (cos 𝑏 + 𝑗 sin 𝑏)
>
> cos 𝑏 = 𝑅𝑒 𝑒 23 = 𝑅𝑒 cos 𝑏 + 𝑗 sin 𝑏
> b real
> a
>
>
>
>
> 49

### 페이지 50

> Meaning of Phasor
>
>
>
>
> Peak Phase Angle
>
> 𝑣 𝑡 = 𝑉6 cos(𝜔𝑡 + 𝜃)
> 3 cos(𝜔𝑡 + 40°)
> Angular Frequency
>
>
>
>
> 4 cos(𝜔𝑡 − 20°)
>
>
>
>
> 50

### 페이지 51

> Example 1 – Phasor Calculation (1)
>
> 𝑣 𝑡 = 10 cos(𝜔𝑡) + 5 sin(𝜔𝑡 + 60°) + 5 cos(𝜔𝑡 + 90°)
>
> = 10𝑅𝑒 𝑒 IJ* + 5𝑅𝑒 𝑒 I(J*LM)°) + 5𝑅𝑒 𝑒 I(J*PQ)°)
>
> = 𝑅𝑒 10𝑒 IJ* + 5𝑒 I(J*LM)°) + 5𝑒 I(J*PQ)°)
>
> = 𝑅𝑒 10 + 5𝑒 I(LM)°) + 5𝑒 I(Q)°) 𝑒 IJ*
>
> = 𝑅𝑒 10∠0° + 5∠(−30°) + 5∠(90°) 𝑒 IJ*
>
> 3 1
> = 𝑅𝑒 10 + 𝑗0 + 5× − 𝑗5× + 0 + 𝑗5 𝑒 IJ* = 𝑅𝑒 14.33 + 𝑗2.5 𝑒 IJ*
> 2 2
>
> 2.5
> = 𝑅𝑒 14.33- + 2.5- ∠ tanLR 𝑒 IJ* = 𝑅𝑒 14.54∠9.90° 𝑒 IJ*
> 14.33
>
> 𝑣 𝑡 = 14.54 cos(𝜔𝑡 + 9.90°)
>
> 51

### 페이지 52

> Example 2 – Phasor Calculation (2)
>
> 𝑣, 𝑡 = 20 cos(𝜔𝑡 − 45°)
> 𝑣( 𝑡 = 10 sin(𝜔𝑡 + 60°)
>
> 𝑣+ 𝑡 = 𝑣, 𝑡 + 𝑣( 𝑡 =?
>
> 𝑽, = 20∠ −45°
> 𝑽( = 10∠(−30°)
>
> 𝑽+ = 𝑽, + 𝑽(
> = 20∠ −45° + 10∠ −30°
> 2 2 3 1
> = 20× +𝑗 + 10× +𝑗
> 2 2 2 2
> = 22.80 + 𝑗19.14
> = 27.77∠ −40.01°
>
> 𝑣+ 𝑡 = 27.77 sin(𝜔𝑡 − 40.01°)
>
> 52

### 페이지 53

> Complex Impedance (1) – Inductance
>
> q Inductance
> 𝑖7 𝑡 = 𝐼6 sin 𝜔𝑡 + 𝜃
>
> 𝑰7 = 𝐼6 ∠(𝜃 − 90°)
>
> 𝑑𝑖(𝑡)
> 𝑣7 𝑡 = 𝐿
> 𝑑𝑡
>
> 𝑣7 (𝑡) = 𝜔𝐿𝐼6 cos(𝜔𝑡 + 𝜃)
>
> 𝑽7 = 𝜔𝐿𝐼6 ∠(𝜃)
> = 𝜔𝐿∠ 90° ×𝐼6 ∠ 𝜃 − 90°
> = 𝜔𝐿∠ 90° ×𝑰7 = 𝑗𝜔𝐿×𝑰7
> 𝑽7 = 𝑗𝜔𝐿×𝑰7
>
> ∴ 𝑍7 = 𝑗𝜔𝐿 = 𝜔𝐿∠ 90°
>
> 53

### 페이지 54

> Complex Impedance (2) – Current and Voltage of Inductor
>
> q Current lags voltage by 90º in a pure inductance.
>
>
>
>
> 54

### 페이지 55

> Complex Impedance (3) – Capacitance
>
> q Capacitance
> 𝑣+ 𝑡 = 𝑉S sin 𝜔𝑡 + 𝜃
>
> 𝑽+ = 𝑉S ∠(𝜃 − 90°)
>
> 𝑑𝑣(𝑡)
> 𝑖+ 𝑡 = 𝐶
> 𝑑𝑡
>
> 𝑖+ (𝑡) = 𝜔𝐶𝑉S cos(𝜔𝑡 + 𝜃)
>
> 𝑰+ = 𝜔𝐶𝑉S ∠(𝜃)
> = 𝜔𝐶∠ 90° ×𝑉S ∠ 𝜃 − 90°
> = 𝜔𝐶∠ 90° ×𝑽+ = 𝑗𝜔𝐶×𝑽+
> 1
> 𝑽+ = ×𝑰
> 𝑗𝜔𝐶 +
>
> 1 1
> ∴ 𝑍+ = = ∠ −90°
> 𝑗𝜔𝐶 𝜔𝐶
> 55

### 페이지 56

> Complex Impedance (4) – Current and Voltage of Capacitor
>
> q Current leads voltage by 90º in a pure capacitance.
>
>
>
>
> 56

### 페이지 57

> Complex Impedance (5) – Resistance
>
> q Resistance
>
>
>
>
> 𝑽8 = 𝑅×𝑰8
>
> 𝑍8 = 𝑅
>
>
>
> 57

### 페이지 58

> Circuit Analysis using Phasors and Impedances
>
> q Step-by-step Procedure
>
> 1. Replace the time descriptions of the voltage and current source with the
> corresponding phasors.
>
> 2. Replace inductances and capacitances by their complex impedances.
>
> 𝑍7 = 𝑗𝜔𝐿 = 𝜔𝐿∠ 90°
> 1 1
> 𝑍! = = ∠ −90°
> 𝑗𝜔𝐶 𝜔𝐶
> 𝑍% = 𝑅
>
> 3. Analyze the circuit by using any techniques and perform the calculation
> with complex arithmetic.
>
>
>
>
> 58

### 페이지 59

> Example
>
> q Find i(t).
> <Problem> <Solution>
>
>
>
>
> 𝑽" = 100∠ 30°
> 𝑍* = 𝑗𝜔𝐿 = 500×0.3 = 𝑗150 Ω
> 1 1
> 𝑍! = = −𝑗 = −𝑗50 Ω
> 𝑗𝜔𝐶 500×40×10&5
> 𝑍67 = 𝑅 + 𝑍* + 𝑍! = 100 + 𝑗100 = 141.4∠(45°)
> 𝑽" 100∠ 30°
> 𝑰= = = 0.707∠ −15°
> 𝑍 141.4∠(45°)
>
> ∴ 𝑖(𝑡) = 0.707 cos(500𝑡 − 15°)
>
> 59

### 페이지 60

> More Complex Passive Circuit Components
>
> q Mutual Inductance and Mutual Capacitance
>
> H Signal current
>
>
>
>
> E
> I2 (Z + DZ)
>
> LmDZ +
> V2 (Z + DZ)
> Ground return current -
> L2 DZ
> C2DZ CmDZ I1 (Z + DZ)
>
> LmDZ +
> +
> I2 (Z) V1 (Z + DZ)
> V2 DZ L1DZ C1DZ
> - -
>
>
> +
> I1 (Z) V1DZ
> -
>
>
>
>
> 60

### 페이지 61

> Example of Circuit Analysis: Wireless Power Transfer System
>
> q Equivalent Circuit Model of WPT System in OLEV
>
>
>
>
> R1 C1 C2
> M
>
>
> V1 L1 LL2 R2 V2
>
> I1 I2
>
>
>
>
> j wM
> I2 = V1
> æ 1 ö æ 1 ö
> çç R1 + + jwL1 ÷÷ ´ çç R2 + + jwL2 ÷÷ + w 2 M 2
> è jwC1 ø è j wC 2 ø
>
> 61

### 페이지 62

> Root-Mean-Square Value
>
> 𝑣(𝑡)$
> Power 𝑝 𝑡 =
> 𝑅
> 2
> Energy for one period 𝐸2 = 6 𝑝 𝑡 𝑑𝑡
> 8
>
>
> Average power 𝐸2 1 2 1 2 𝑣(𝑡)$
> 𝑃9:; = = 6 𝑝 𝑡 𝑑𝑡 = 6 𝑑𝑡
> for one period 𝑇 𝑇 8 𝑇 8 𝑅
>
> $
> 1 2
> 𝑣(𝑡)$𝑑𝑡
> 𝑇 ∫8 𝑉<=" $
> 𝑃9:; = =
> 𝑅 𝑅
>
> 1 2
> RMS voltage 𝑉<=" = 6 𝑣(𝑡)$𝑑𝑡
> 𝑇 8
>
>
> 1 2
> RMS current 𝐼<=" = 6 𝑖(𝑡)$𝑑𝑡
> 𝑇 8
>
>
> 62

### 페이지 63

> RMS of a Sinusoid
>
>
> 𝑣 𝑡 = 𝑉= cos(𝜔𝑡 + 𝜃)
>
>
> 1 2
> 𝑉<=" = 6 𝑉 cos(𝜔𝑡 + 𝜃) $𝑑𝑡
> 𝑇 8 = 1 1
> ∵ cos $(𝑥) = + cos(2𝑥)
> 2 2
> 𝑉= $ 2
> 𝑉<=" = 6 1 + cos(2𝜔𝑡 + 2𝜃) 𝑑𝑡
> 2𝑇 8
> 2
> 𝑉= $ 1
> = 𝑡+ sin(2𝜔𝑡 + 2𝜃)
> 2𝑇 2𝜔 8
>
> 𝑉= $ 1 1
> = 𝑇+ sin(2𝜔𝑇 + 2𝜃) − sin(2𝜃)
> 2𝑇 2𝜔 2𝜔
> =0
>
> 𝑉=
> ∴ 𝑉<=" =
> 2
>
>
>
> 63

### 페이지 64

> Power Calculation
>
>
> 2𝜋𝑓 = 100𝜋 à 𝑓 = 50 𝐻𝑧, 𝑇 = 20 𝑚𝑠
>
> V = 100 cos (100πt) V
>
> 50 Ω
>
>
>
>
> 𝑣 𝑡 = 100 cos 100𝜋𝑡 𝑉𝑜𝑙𝑡
> Voltage
> 𝑣(𝑡)$
> 𝑝 𝑡 =
> 𝑅
> 100$cos $ 100𝜋𝑡
> =
> 50
> = 100cos 200𝜋𝑡 + 100
>
> 𝑝9:; = 100 𝑊𝑎𝑡𝑡
>
> 𝑉= $
> 𝑉<=" $ 2 𝑉= $ 100$ Power
> 𝑝9:; = = = = = 100 𝑊𝑎𝑡𝑡
> 𝑅 𝑅 2𝑅 2×50
>
> 64

### 페이지 65

> Questions
>
> q Why do we study the ‘Signal and Response’?
>
> q What is the signal?
>
> q What are the natural response and the forced response?
>
> q What are the time domain and frequency domain responses?
>
> q What are the Fourier series?
>
> q How can we solve the circuit?
>
>
>
>
> 65
