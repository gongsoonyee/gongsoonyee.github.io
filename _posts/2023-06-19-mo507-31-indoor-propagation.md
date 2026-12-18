---
layout: post
title: "[MO507] 31. V. 실내 전파 영향"
date: 2023-06-19 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_31_page_603.png
---


- 원본 페이지: 599–651



## 먼저 보는 핵심

실내에서의 다중경로 페이딩과 벽체 손실 등 전파 영향을 공부했다. 실내 구조와 재료가 신호에 미치는 영향을 고려해야 실제 무선 링크 품질을 예측할 수 있다는 점을 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 603페이지](/assets/images/course-mo507/MO507_chapter_31_page_603.png)

### 페이지 599
> V. Propagation Effects Observed
> Indoors
>
> • Multipath fading for narrowband signals
> • Wall loss and range dependence
> • Spatial fading of pulsed signals
> • Delay spread and coherence bandwidth
>
>
>
>
> 1

### 페이지 600
> Multipath Fading for CW Signals
>
>
> • Fading at both ends of symmetric links
> • Fast fading statistics
>
>
>
>
> 2

### 페이지 601
> Summary of Fading at Both Ends of the
> Link to an Elevated Base Station
>
>
>
>
> xBS xM
>
> Elevated Base Station Mobile in Clutter
> Signal
>
>
>
>
> Signal
>
>
>
>
> xBS xM
> λ/2 λ/2
> 3

### 페이지 602
> Fading When Both Ends of Link in Clutter
>
>
>
>
> xT xR
> Transmitter in Clutter Receiver in Clutter
> Signal
>
>
>
>
> Signal
> xT2
> xT1
> xT xR
> xT2 xT
> 1
> λ/2
>
> 4

### 페이지 603
> Measuring Fading on a Circular Path
>
> Antenna on a
> rotating arm
>
> RF Signal Spectrum
> Generator Analyzer
>
> GPIB/PCMCIA
> Interface
>
>
> Small area average is obtained in confined
> space by rotating the antenna in a circle with
> circumference ~ 20λ
>
>
> 5

### 페이지 604
> Fast Fading on a Non-LOS Indoor Link
> - Tx rotated around a circle of radius ≈ 1 m
> - One complete revolution corresponds to 300 samples of received signal
>
>
> f = 900 MHz
>
>
>
>
> W. Honcharenko, H. L. Bertoni, J. Dailing, "Bi-Lateral Averaging Over Receiving and Transmitting
> Areas for Accurate Measurements of Sector Average Signal Strength Inside Buildings," IEEE Trans.
> on Ant. and Prop., AP-43, pp. 508-512, 1995.
>
> 6

### 페이지 605
> Single and Double Ended Averages
> - Averages obtained rotating Tx only versus rotating both Tx and Rx around
> circles inside a building. Tx and Rx locate one floor apart in hallways
> - Resulting averages are plotted versus horizontal offset of the centers of the
> Tx and Rx circles. F = 879.99 MHz
>
>
>
>
> R.A. Valenzuela, 0. Landron
> and D.L. Jacobs, "Estimating
> Local Mean Signal Strength of
> Indoor Multipath Propagation,"
> IEEE Trans. on Veh. Tech.,
> vol. VT-46, pp. 203-212, 1997.
>
>
>
>
> 7

### 페이지 606
> Averaging at One or Both Ends of Link
>
> Tx ν Tn Rx ν Rn
> R
> ∆r
> T
> ∆r
> Unfolded path length = Ln0
>
> Received power for a summation of ray contributions
> P ( r, f ) = ∑ ∑ an am∗ exp[− jk ( Ln − Lm )]
> n =1 m =1
>
> an = An e jφ n = complex ray amplitude, Ln = ray path lenth
> T R
> For small displacements ∆ r at the Tx end and ∆ r at the Rx end of link
>
> { [ ( ) (
> P ( r, f ) = ∑ ∑ an am∗ e− jk( L n 0 − L m0 ) exp − jk ∆ r • ν Tn − ν Tm − ∆ r • ν Rn − ν Rm
> n =1 m =1
> T R
> )]}
> where ν Tn , ν Rn are in the directions of ray propagation at the Tx, Rx ends
>
> 8

### 페이지 607
> Averaging at One End of Link
> The single end space average is
>
> [ ( )]
> P R = ∑ ∑ an am∗ e− j (ω c )( Ln 0 − Lm0 ) exp − jk∆ r • ν Tn − ν Tm ×
> n =1 m =1
> T
>
>
>
>  1 
> × ∫∫
>  AR area [ R
> ( )]
> exp − jk∆ r • ν Rn − ν Rm dAR 
> 
> R
> For rays that are different at the receiving end ν Rn − ν Rm >> 1 k ∆ r and
> 1
> ∫∫
> AR area
> [ R
> ( )]
> exp − jk∆ r • ν Rn − ν Rm dAR ≈ δn ,m
>
> However, some rays that are different at the transmitting end will be
> nearly parallel at the receiving end and will not satisfy the condition
> ν Rn − ν Rm >> 1 k ∆ r R
>
>
> 9

### 페이지 608
> Averaging at Both Ends of Link
> The double ended space average is
> 1 
> P R = ∑ ∑ an am e
> n =1 m =1
> ∗ − j (ω c )( L n 0 − L m 0 )
>  [
> ∫∫
>  AT area
> T
> ( )]
> exp − jk∆ r • ν Tn − ν Tm dAT  ×
> 
>  1 
> × ∫∫
>  AR area [ R
> ( )]
> exp − jk∆ r • ν Rn − ν Rm dAR 
> 
> R
> Rays will either satisfy ν Rn − ν Rm >> 1 k ∆ r at the receiving end or
>
> ν Tn − ν Tm >> 1 k ∆ rT at the transmitting end. Thus
> 1 
>  ∫∫
>  AT area [ T
> ( )]
> exp − jk∆ r • ν Tn − ν Tm dAT  ×
> 
>  1 
> × ∫∫
>  AR area [
> R
> (
> exp − jk∆ r • ν Rn − ν Rm dAR  ≈ δnm
>  )]
> 10

### 페이지 609
> Double Ended and Frequency Averages
> 2
> Thus the double ended space average P = ∑ an is the sum of the
> n
>
> ray powers
> Since k = ω c the frequency average of the power is
> 1
> P ( r, f ) = ∑ ∑ an am∗ ∫ exp[− j (ω c )( Ln − Lm )]dω
> n =1 m =1 ∆ω ∆ω
> If ∆ω >> c ( Ln − Lm ) for all rays, then
> 1
> ∫
> ∆ω ∆ω
> exp[− j (ω c )( Ln − Lm )]dω ≈ δnm
> 2
> and again P = ∑ an
> n
>
> For smaller values of ∆ω, combining averaging at one end with
> frequency averaging will result in summing ray powers
>
> 11

### 페이지 610
> Fading on LOS and Non-LOS Indoor Links
>
> f = 5.2 GHz
> Rx rotated around a circle
> Received Power (dBm)
>
>
>
>
> of 0.4 m diameter in 1 min
> 600 samples taken of the
> received power
>
>
>
>
> H.K. Chung and H.L. Bertoni, "Indoor
> Propagation Characteristics at 5.2 GHz in
> Home and Office Environments," Journal
> of Communication and Networks; Vol. 4;
> No. 3; pp. 176-188, 2002.
>
>
> Sample number around a 22λ circle
> 12

### 페이지 611
> CDF of Fading for LOS and Non-LOS Links
>
> f = 5.2 GHz
>
>
>
>
> H.K. Chung and H.L. Bertoni, "Indoor
> Propagation Characteristics at 5.2 GHz in
> Home and Office Environments," Journal
> of Communication and Networks; Vol. 4;
> No. 3; pp. 176-188, 2002.
>
>
> Normalized Power (dB to mean)
> 13

### 페이지 612
> Frequency Dependent Fading at 5.2 GHz
> H.K. Chung and H.L. Bertoni, "Indoor Propagation Characteristics
> at 5.2 GHz in Home and Office Environments," Journal of
> Communication and Networks; Vol. 4; No. 3; pp. 176-188, 2002.
>
>
>
>
> 10 - 15 dB fades on LOS links 15 - 20 dB fades on N-LOS links
> Fade separation ~ 25 MHz corresponds to path length differences Li - Lj ~ 12 m
>
> 14

### 페이지 613
> Summary of Fading Characteristics for
> In-Building Links
>
> • Symmetric links experience fading at both ends
> • Motion at one end effects the spatial average at the other end
> • Double ended averaging is required to measure properties
> from one small area to another small area
> • Averaging over frequency is equivalent to a double ended
> average over space
> • Indoor spatial fading has Rayleigh, even for LOS links
> • Deep frequency fading with separation ~ 25 MHz
>
>
>
> 15

### 페이지 614
> Amplitude Dependence of Indoor
> Signals
>
> • Wall and floor loss
> • Range dependence
> • Blockage by people
>
>
>
>
> 16

### 페이지 615
> Approximate Measure of Wall Loss
> Receiving antenna on rotor is placed in
> Living Room and transmitting antenna
> placed at locations throughout building.
> The received power is averaged (in watts)
> over the rotor circle.
> Excess path loss is obtained by subtracting
> (in dB) the calibrated free space path loss
> Calibrated free space loss is that measured
> with the antennas outdoors and adjusted to
> the actual antenna separation using 1/r2
> distance dependence
> H.K. Chung and H.L. Bertoni, "Indoor Propagation
> Characteristics at 5.2 GHz in Home and Office
> Environments," Journal of Communication and
> Networks; Vol. 4; No. 3; pp. 176-188, 2002.
>
> 17

### 페이지 616
> Excess Path Loss Measured at 5.2 GHz
> One interior wall between Tx,Rx Two interior walls between Tx, Rx
>
>
>
>
> Through floor loss Exterior and filled closed loss
>
>
>
>
> 18

### 페이지 617
> Summary of Excess Wall Loss at 5.2 GHz
>
>
>
>
> H.K. Chung and H.L. Bertoni, "Indoor Propagation
> Characteristics at 5.2 GHz in Home and Office
> Environments," Journal of Communication and
> Networks; Vol. 4; No. 3; pp. 176-188, 2002.
>
>
> 19

### 페이지 618
> Wall Loss at 2.45 GHz
>
>
>
>
> 20

### 페이지 619
> Wall Loss at 900 - 1800 MHz
> • COST Action 231 (ISBN 92-828-5416-7) for 900 - 1800 MHz:
> – Light wall loss = 3.4 dB
> – Concrete or brick wall loss = 6.9 dB
> – Floor penetration loss = 18.3 dB
> • D. Pena, et al, “…Losses in Brick and Concrete Walls for 900-
> MHz..”, IEEE Trans, AP-51, p.31.
> – Brick wall loss ~ 5.6 dB
> – Reinforced concrete wall ~ 15 dB
> • Lafortune and M. Lecours, “… Losses in a Building at 900
> MHz,” IEEE Trans, VT 39, p. 101.
> – Light concrete wall loss ~ 5 dB
> – Reinforce concrete floor loss ~ 25 dB
>
>
>
> 21

### 페이지 620
> Floor Plan of an Academic Building
>
>
>
>
> J. Lafortune and M. Lecours, “Measurement and Modeling of Propagation Losses in a Building at 900
> MHz,” IEEE Trans. on Veh. Tech., vol 39, pp. 101-108, 1990.
>
>
> 22

### 페이지 621
> Path Loss Over Floor of Academic Building
>
>
>
>
> 23

### 페이지 622
> Distance Dependence of Average Signal
> Inside Large Building at 850 MHz
>
> Excess Loss
> at 100 m is
> ~ 45 dB
> so that
> 45
> α= = 0.45
> 100
>
>
>
>
> Devastravatham, et al., Proc. IEEE ICC’90, p. 1334
> 24

### 페이지 623
> Estimating Average Path Loss by Accounting
> for Wall Transmission Only
>
> 2
>  λ  2
>
>  4πR  ∏
> PG = Tn
> n
> R
> If the average wall separation is S,
> we define α (dB / m) from relation
> S -1
> Tn
> 2
> = 10 -αS/10 or α =
> S
> (10log Tn
> 2
> )
> 2
>  λ   λ 
> Now PG = 10 −αR / 10 or PGdB = 20 log − 20 log R − αR
>  4πR   4π 
> At 850 MHz, wall loss ~ 2 dB, and if S = 5 m, then α = 0.4 dB / m
>
>
>
> 25

### 페이지 624
> WalkAbouts Inside a Building
> For propagation over one floor :
>  λ  2 −αR /10
> PG =   10 > 3.2 × 10−15
>  4 πR 
> Rearanging the inequality
> 2
> 2 αR /10  λ  1 12
> R × 10 <  = 0 .88 × 10
>  4 π  3.2 × 10−15
> Solve by trial and error assuming α = 0.45 :
> for R = 165 m
> R 2 × 10αR /10 = 0.72 × 1012
> Maximum horizontal size of many buildings < 75 m
>
> 26

### 페이지 625
> Path Loss Between Floors
>
>
> 2.62 m
> 9.20 m
>
>
>
> TX
> ⊗
> 1.3 m
>
>
>
>
> 1.3 m
> ⊗
> RX
>
>
> 2.1 m 7.50 m
>
> Number of floors separating Tx and Rx
>
> Other paths that go outside of the building will dominate the path gain when
> floor loss becomes large.
>
> 27

### 페이지 626
> ~ 20 dB Fades Due to People Blocking Path
>
>
>
>
> Time in seconds Time in seconds
>
> Belt mounted Tx as wearer rotates Person crossing the path between
> while standing in same location Tx and Rx 70 cm in front of Tx
>
> 28

### 페이지 627
> Summary of Amplitude Dependence Indoors
>
> • Wall and floor loss increase somewhat with frequency
> – Plaster board walls ~ 3 - 6 dB, wood floors ~ 9 dB
> – Concrete walls ~ 7 dB, concrete floors ~ 10 - 20 dB
> • Range dependence
> – Some guiding in hallways reduces loss compared with free space
> – Excess loss due to propagation through walls gives exponential decrease
> with distance
> – Propagation between floors may take diffraction paths when floor loss is
> high
> • Blockage by people moving close to one end of link results in 20
> dB fades
>
>
> 29

### 페이지 628
> Spatial Fading of Pulsed Signals
>
> • Envelope Detector
> • Impulse versus pulse response
> • Power delay profiles
> • Fading statistics
>
>
>
>
> 30

### 페이지 629
> Detector Output for Pulsed Source
> Transmitted Pulse Envelope of received voltage
> p(t) e jω t Ve(t)
> Example :
> f = 2 GHz, T = 1 f = 0.5 n
> t t
> Bandwidth = BW = 5 MHz
> Period Average Received Power
> Pulse width ~ 1 BW = 200 ns
> 2
> P ( t) = V ( t) (1 R)
> Received Pulse
> Power delay profile
> Ve( t ) e jω t P(t)
>
>
>
> t t
>
>
>
> 31

### 페이지 630
> Time Delay Profiles for Pulsed Sources
>
>
>
>
> Transmission in a Transmission in a city
> large office building of mixed size buildings
>
> Experimental License Progress Report to FCC from Telesis Technology Laboratory, August, 1991.
>
>
>
> 32

### 페이지 631
> Impulse Response Due to Multipath
> V(t)
> Source
> δ(t)
>
>
> t
>
> Received Voltage V ( t) = ∑ anδ ( t − τ n )
> n
>
> an = amplitude of n th ray
> τ n = Ln / C = travel time of the n th ray
> For non - overlapping impulses,
> 2
> P ( t) = V ( t) = ∑ an2δ ( t − τ n )
> n
>
> = sum of ray powers
> 33

### 페이지 632
> Multipath Response for Finite Width Pulse
> V(t)
> Source Overlapping Pulse Envelopes
> p(t) e jω t
>
>
> t
> Clusters of rays arrivals that overlap in time
>
>
>
> Received Voltage V ( t) = ∑ an p( t − τ n )e− jkLn e jωt
> n
>
> For partially overlapping pulses,
> 2
> P ( t) = V ( t) = ∑ ∑ an a∗m p( t − τ n ) p( t − τ m )e− jk( Ln − Lm )
> n m
>
> Phase differences lead to fading of ray clusters
>
> 34

### 페이지 633
> Spatial Fading of Ray Clusters
> Seen from Power Delay Profiles at 16 Points Along a Line and Separated by λ /4
>
>
>
> LOS N-LOS
> Tx location location
>
>
>
>
> x
>
>
> x λ/4
> x1
> λ/4
> x1
>
> 35

### 페이지 634
> Indoor Power Delay Profiles at 2.4 GHz
>
>
>
>
> Line-of-Sight link Obscured link
>
> H.L. Bertoni, S. Kim and W. Honcharenko, "Review of In-Building Propagation Phenomena at UHF Frequencies,", Proc. of the IEEE
> ASILOMAR-29, pp. 761-765, 1996.
>
>
>
>
> 36

### 페이지 635
> Determining the Fading Statistics of Individual
> Receive Pulses
> 1. Divide received signal into N time bins of duration Tc.
> 2. Average voltage envelope at each location xm over time bins
> nT
> 1 c
> Vm ,n = ∫ Ve ( xm , t)dt
> T ( n −1)Tc
>
> 3. Normalize voltage in each time bin to the average over all locations xm
>
> Vm ,n
> rm ,n =
> 1 15
> ∑
> 16 m = 0
> Vm ,n
>
>
> 4. Construct CDF for the 16×N values of the random variable rm,n
>
>
>
>
> 37

### 페이지 636
> CDF of Indoor Pulse Fading Statistics
>
>
>
>
> (a) Engineering Building (b) Retail Store
> S. Kim, H. L. Bertoni and A Stem, "Pulse Propagation Characteristics at 2.4 GHz Inside Buildings,” IEEE
> Trans. on Veh. Tech., Vol. 45, pp. 579-592,1996.
>
> 38

### 페이지 637
> Spatial Averaging of Power Delay Profile
> 1
> P ( t) = ∫∫
> A areea
> P ( t, ∆ r) dA
>
>
> In terms of individually arrival rays
> ∆r
> P ( t, ∆ r) = ∑ ∑ an am∗ p( t − τ n ) p( t − τ m ) e− jk( Ln − L m ) A
> n =1 m =1
> νn
> where an is the complex ray amplitude. νm
> ν n • ∆r
> If ν n is a unit vector in the direction of
> the n th ray at the center of the area then, Ln Lm 0
> Ln ≈ Ln 0 + ∆ r ⋅ ν n Ln 0
> τ n ≈ Ln c = τ n 0 + ∆τ n
> where
> ∆τ n = ∆ r ⋅ ν n c Tx
>
>
>
> 39

### 페이지 638
> Spatial Average Power Profile (cont.)
> Tc = width of pulse ≈ 1 BW < 1 10 MHz = 100 ns.
> Relative delay ∆τ n ≈ 1m c = 3.3 ns << Tc .
> Because ∆τ n << TC
> p( t − τ n 0 − ∆τ n ) p( t − τ m 0 − ∆τ m ) ≈ p( t − τ n 0 ) p( t − τ m 0 )
> and
> P ( t, ∆ r) = ∑ ∑ an am∗ p( t − τ n 0 ) p( t − τ m 0 ) e− jk( L n 0 − L m0 ) exp[− jk∆ r ⋅ (ν n − ν m )]
> n =1 m =1
>
> The spatial average becomes
> 1
> P ( t) = ∑ ∑ an am∗ p( t − τ n 0 ) p( t − τ m 0 ) e− jk( Ln 0 − Lm0 ) ∫ ∫ exp[− jk∆ r ⋅ (ν n − ν m )] dA
> n =1 m =1 A area
> 1
> If ν n − ν m >> 1 k ∆ r for all n ≠ m, then ∫ ∫ exp[− jk∆ r ⋅ (ν n − ν m )] dA ≈ δn,m
> A area
> 2
> and P ( t) = ∑ an p 2 ( t − τ n ).
> n
>
>
>
> 40

### 페이지 639
> Method for Finding Small Area Time Delay Profile
>
> Fixed Unit
>
>
>
>
> 1.2 meter
> (4 Foot)
> Square
>
>
>
>
> Individual power delay profiles (offset 50 dB)
>
>
> D. M. J. Devasirvatham, "Multipath Time Delay Spread in the Digital
> Portable Radio Environment," IEEE Communications Magazine, vol. 25,
> pp. 13-21, 1987.
>
>
>
>
> Average of power delay profiles
>
> 41

### 페이지 640
> Delay Spread and Coherence
> Bandwidth
>
> • Measures of delay spread
> • Comparison of time and frequency response
> • Coherence Bandwidth
>
>
>
>
> 42

### 페이지 641
> Excess Delay and RMS Delay Spread
>
> Mean Excess Delay
> ∞
>
> ∫ tP(t )dt
> T0 = 0∞
> ∫ P(t )dt
> 0
>
>
>
> RMS Delay Spread
> ∞
> 2
> ( )
> ∫ 0 P(t )dt
> t − T
> 2
> τ RMS = 0 ∞
>
> ∫ P(t )dt
> 0
>
>
>
>
> T.S. Rappaport, Wireless Communications, Prentice Hall PTR, Upper Saddle River,
> NJ, p.163, 1996.
>
>
> 43

### 페이지 642
> Delay Spread vs Distance and Room Size
> 50
> House4
> 40 House3
> House2
> 30
> Mean RMS Delay Spread (nsec)
>
>
>
>
> 20
>
> 10
>
>
>
> 0 2 4 6 8 10
>
> Separation on LOS Paths (m)
> 70
> 60
> 50
> 40
> 30
> House
> 20
> Office1
> 10 Office2 H.K. Chung and H.L. Bertoni, "Indoor Propagation
> Characteristics at 5.2 GHz in Home and Office
> 0 100 200 300 400 Environments," Journal of Communication and
> Networks; Vol. 4; No. 3; pp. 176-188, 2002.
> Room Area (m2)
> 44

### 페이지 643
> Coherence Bandwidth of the Channel
> • Pulse response carries information about the frequency
> dependence of the channel
> – Fourier transform of the complex voltage envelope for pulsed
> source gives the channel transfer function over the bandwidth
> of the transmitted pulse
> 1 ∞
> H( f ) = ∫
> 2π −∞
> V ( t)exp( j 2πft) dt
>
> Requires phase information of V ( t ).
> – Fourier transform of the received power envelope for pulse sources
> gives the coherence function for frequencies separated by ∆ω = 2π∆f
>
> 1 ∞ 2
> R(∆f ) = ∫
> 2π −∞
> V ( t ) exp( j 2π∆ft) dt
>
> Does not require phase information
>
> 45

### 페이지 644
> Fourier Transform Pair of Channel Response
>
>
>
>
> Multiple rays on non-LOS path Dominant ray on LOS path
> A.A.M. Saleh, et al, “Distributed Antennas for Indoor Radio
> Communications,”IEEE, CH2424-0/87/0000-0076, 1987
> 46

### 페이지 645
> Coherence Function from Measured |H(f)|
> C(f,∆f)
>
>
>
>
> For real voltages,
> Correlation function
> 2
> E {Vi ( f )Vi ( f + ∆f )} − [ E {Vi ( f )}]
> C ( f , ∆f ) =
> { 2
> }
> E [Vi ( f )] − [ E {Vi ( f )}]
> 2
>
>
>
> 47

### 페이지 646
> Coherence Bandwidth of Channels
> (f = 5.2 GHz)
>
>
>
>
> 48

### 페이지 647
> Coherence Function from Impulse Response
> Channel response h ( t) in the time domain and H ( f ) in the frequency domain
> Coherence function : R(∆f ) = E [ H ∗ ( f + ∆f ) H ( f )]
> Using the Fourier representation for H ( f ) in terms of h ( t)
>  ∞ * j 2 π [ ( f + ∆f ) t1 − f t 2 ]
> 
> R(∆f ) = E  ∫ ∫ h ( t1 ) h ( t2 )e dt1dt2 
>  −∞ 
> ∞
> j 2 π [ ( f + ∆f ) t1 − f t 2 ]
> = ∫ ∫ E { h * ( t1 ) h ( t2 )} e dt1dt2
> −∞
>
> For random uncorrelated scatterers E { h * ( t1 ) h ( t2 )} = E { h ( t1 )
> 2
> } δ(t − t )
> 1 2
>
> ∞
> and R(∆f ) = ∫ E
> −∞
> { h ( t1 )
> 2
> } e j 2 π∆ft1 dt1
>
> Making the spatial ergodic assumption E { h ( t ) } = h ( t ) = P ( t)
> 1
> 2
> 1
> 2
>
>
> ∞
> then R(∆f ) = ∫ P ( t) e j 2 π∆ft dt1
> −∞
> 49

### 페이지 648
> Example of Coherence Function
> Suppose that the power delay profile is
> P(t) dB
> exponential in time
> 1
> P ( t) = exp(− t τ RMS )U ( t)
> 2πτ RMS
> Then the coherence function is given by t
> ∞
> 1
> R(∆f ) = ∫ exp(− t τ RMS )e j 2 π∆ft dt
> 0 2πτ RMS
>
> 1  1 
> =  
> 2π 1 + j 2π∆fτ RMS 
> 1 1
> Magnitude of the coherence function R(∆f ) =
> 2π 1 + (2π∆fτ ) 2
> RMS
>
> will have value equal to 1/2 its maximum when 2π∆fτ RMS = 3 or
> 3
> ∆f =
> 2πτ RMS
> 50

### 페이지 649
> Measured Delay Profile and Its Transform
> (Retail Store, f = 2.4 GHz)
> P(t) R(∆f)
>
>
>
>
> S. Kim, H. L. Bertoni and A Stem, "Pulse Propagation Characteristics at 2.4 GHz Inside Buildings,” IEEE
> Trans. on Veh. Tech., Vol. 45, pp. 579-592,1996.
> 51

### 페이지 650
> Coherence Bandwidth of Channels
> (Engineering Building and Retail Store, f = 2.4 GHz)
>
> Engineering Building Retail Store
> Site ∆ f = f 1- f 2 (MHz) site ∆ f = f 1- f 2 (MHz)
> east1 42.62 ke1 >100
> east2 45.82 kn1 36
> LOS Path
> s1 18.5
> s2 44
> ne2 30.3 kse1 5.94
> Lightly Obstructed Path east3 10.75 ksw1 7.45
> nw1 8.46 kw2 5.53
> s3 8.85 kne1 5.03
> Heavily Obstructed Path s4 6.5 kw1 6.71
> sw1 7.11
>
>
> f1 and f2 are the values at which R(∆f) is 1/2 its maximum value
>
> S. Kim, H. L. Bertoni and A Stem, "Pulse Propagation Characteristics at 2.4 GHz Inside Buildings,” IEEE
> Trans. on Veh. Tech., Vol. 45, pp. 579-592,1996.
>
> 52

### 페이지 651
> Summary of Delay Spread and Coherence
> Bandwidth
> • Indoor LOS paths at 1.5 and 2.4 GHz
> – Impulse response and derived coherence function show dominant early
> arrival that has slow spatial fading
> – Weak frequency dependence of the channel transfer function H( jω ) and
> wide coherence bandwidth {for R(∆f)/R(0) = 1/2}
> • Indoor LOS paths at 5.2 GHz
> – No dominant arrival, Rayleigh spatial fading, rapid variations of H( jω )
> similar to n-LOS paths
> • N-LOS paths have many rays of nearly equal amplitudes
> – Many echoes stretched over time
> – Rapid spatial fading of individual peaks
> – Rapid frequency fading of H( jω )
> – Narrow coherence bandwidth
>
> 53
