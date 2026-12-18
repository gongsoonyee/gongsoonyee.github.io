---
layout: post
title: "[MO507] 30. IV. 매크로·마이크로 셀 전파 특성"
date: 2023-06-14 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_30_page_527.png
---


- 원본 페이지: 524–598



## 먼저 보는 핵심

매크로·마이크로 셀 환경의 전파 특성을 비교했다. 셀 크기와 주변 지형·건물, 이동 환경에 따라 전파 손실과 다중경로가 달라진다는 점을 메모했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 527페이지](/assets/images/course-mo507/MO507_chapter_30_page_527.png)

### 페이지 524
> IV. Propagation Characteristics
> Observed in Macro / Micro Cells
>
> • Ray model of multipath propagation
> • Effects caused by multipath for narrowband
> (CW) signals
> • Shadow fading
> • Range dependence in macrocells and
> microcells
>
>
> 1

### 페이지 525
> Direct Observation of Multipath at
> the Mobile and at the Base Station
>
>
> • Direction of arrival measurements at the mobile
> • Time delay measurements
> • Measurement of space-time rays
> • Ray model of propagation
>
>
>
> 2

### 페이지 526
> Angles of Arrival at a Street Level
> - CW Measurement at 900 MHz in Tokyo using 22º spot beam antenna -
> From base station
> Rows of
> buildings Mobile locations
> along street
>
>
>
>
> Received signal versus azimuth for various elevations
> T. Taga, "Analysis for Mean Effective Gain of Mobile Antennas in Land Mobile Radio Environments", IEEE Trans., VT 39, May 1990, p. 117.
>
>
> 3

### 페이지 527
> Received Power Envelope P(t) for
> Omnidirectional Subscriber Antennas
> Paris, France Red Bank, NJ
>
>
>
>
> Rays come in clusters that decay rapidly. Successive clusters have lower amplitudes.
> J. Fuhl, J-P. Rossi and E. Bonek, ”High-Resolution 3-D D.M.J. Devasirvatham, "Radio Propagation Studies in a Small
> Direction-of-Arrival Determination for Urban Mobile Radio, City for Universal Portable Communications,” Proc. of the
> " IEEE Trans. Ant. and Prop., vol. 45, pp. 672- 682, 1997. IEEE VTC'88, pp. 100-104,1988.
>
>
> 4

### 페이지 528
> Delay Spread for Continuous Time Signals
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
> T.S. Rappaport, Wireless Communications, Prentice Hall PTR, Upper Saddle River,
> NJ, p.163, 1996.
>
>
> 5

### 페이지 529
> CDF of tRMS for Outdoor Links
> - Measured at 1800 MHz for many subscriber location in Sweden
> - Signals received at base station by horizontal and vertical antennas for
> vertical subscriber antenna
>
> RMS delay spread somewhat
> larger in urban areas than
> in suburban areas.
>
> Co and cross Polarization
> have nearly the same RMS
> delay.
>
> RMS delay of the average
> power delay profile is
> approximately the same as M. Nilsson, B. Lindmark, M. Ahlberg, M. Larsson and C. Beckmanm,
> the mean RMS delay spread. "Measurements of the Spatio-Temporal Polarization Characteristics of a Radio
> Channel at 1800 MHz,” Proc. IEEE Vehicular Technology Conference, 1999.
>
> 6

### 페이지 530
> Greenstein Model of Measured DS in Urban and
> Suburban Areas
>
> DS = T1km Rkm ξ
> where T1km is 0.3 -1.0 µs and
> 10 log ξ
> is a Gaussian random variable
> with standard deviation 2 - 6
>
>
>
>
> Greenstein, et al., “A New Path Gain/Delay Spread Propagation Model for Digital Cellular Channels,” IEEE Trans. VT 46, May 1997.
>
>
>
> 7

### 페이지 531
> Space-Time Rays Measured at Street Level
> - 890 MHz Measurement in Paris -
>
>
> - Azimuth and time delay
> of arriving rays
>
> - Measured with system
> having 0.1 µs time resolution
>
> - Street runs North and South
>
> - Many rays arrive along
> the street direction
>
>
> J. Fuhl, J-P. Rossi and E. Bonek, "High-Resolution 3-D
> Direction-of-Arrival Determination for Urban Mobile Radio,”
> IEEE Trans. Ant. and Prop., vol. 45, pp. 672- 682, 1997.
>
>
> 8

### 페이지 532
> Space-Time Rays at an Elevated Base Station
> - 1800 MHz measurements in Aalborg, Denmark -
>
> - Rays arrive at base station
> from a limited range of
> angles
>
> - Rays are grouped into
> clusters
>
> - Time delay between clusters
> ~ 1 µs, representing
> scattering
> from more distant buildings
>
> - Time delay within a cluster K.I. Pedersen, et al., "Analysis of Time, Azimuth and Doppler Dispersion
> ~ 100 µs in Outdoor Radio Channels,” Proc. ACTS, 1997.
>
>
>
>
> 9

### 페이지 533
> Delay Spread (DS) and Angle Spread (AS) for
> Discrete Arrivals
> From mth ray from the jth mobile
> Am ( j ) = amplitude
> τ ( j ) = arrival time delay
> m
>
> φ m ( j ) = angle of arrival at base station (measured from direction to mobile)
> Delay Spread 2
>
> ( j)
> ∑A ( j) 2
> m (τ ( j)
> m −τ ( j)
> m ) 2
> ∑ Am( j ) τ m( j )
> DS = m
> 2 where τ m( j ) = m 2
> ∑ Am( j )
> m
> ∑ Am( j )
> m
>
> Angle Spread (approximate expression for small spread)
> 2
> ∑A ( j) 2
> m (φ − φ )
> ( j)
> m
> ( j)
> m ∑A ( j) 2 ( j)
> m mφ
> AS ( j ) = m
> 2 where φ m( j ) = m 2
> ∑ Am( j )
> m
> ∑ Am( j )
> m
>
> 10

### 페이지 534
> Coordinate Invariant Method for
> Computing AS
>
> Coordinate invariant method :
> Ray arrival angle φ n measured from any x - axis
> Define the vector : u n = ( a x cos φ n + a y sin φ n )
>
>
> 180  180 
> AS =   ∑ n
>  π  n
> u − U
> 2 2
> An ∑  π 
> n
> A 2
> =
> n 1 − (
> U
> 2
> )
>
> where U = ∑ ( u n ) An2 ∑A 2
> n
> n n
>
>
>
>
> 11

### 페이지 535
> CDF of RMS Angle Spreads
> - Measured at 1800 MHz for many subscriber locations in Sweden
> - Signals received at base station by horizontal and vertical antennas for
> vertical subscriber antenna
>
> RMS angle spread is larger
> in urban areas than in in
> suburban areas.
>
> Co- and cross polarization
> have nearly the same RMS
> angle spread.
>
>
> M. Nilsson, et al., "Measurements of the
> Spatio-Temporal Polarization Characteristics
> of a Radio Channel at 1800 MHz,” Proc. IEEE
> Vehicular Technology Conference, 1999.
>
>
>
>
> 12

### 페이지 536
> Ray Model for Street Level Mobiles
> Rays arrive from all directions in the horizontal plane and up to 45º in the
> vertical direction
>
>
>
>
> ∆L ~ 3 km
> ∆t ~ 10 µs
> ∆ L ~ 30 m
> Base Station ∆ t ~ 100 ns
>
> Ray paths shown for propagation from base station to subscriber
> Reverse directions of arrows for propagation from subscriber to base station
>
> 13

### 페이지 537
> Ray Model of Received Voltage and Power
> Complex received voltage envelope at position x along the street
> V ( x )e jψ ( x ) = ∑ An e− jkLn e jφ n
> n
>
> where
> An = amplitude of the ray contribution
> Ln = path length of ray
> φ n = additional phase changes upon reflection, scattering
> k = 2π / λ = 2πf / c
> Received power
> jψ ( x ) 2
> PR ( x ) = V ( x )e = ∑ ∑ An Am e j (φ n −φ m )e− jk( Ln − L m )
> n m
>
>
> 14

### 페이지 538
> Ray Fields Are Locally Like Plane Waves
>
> νn
>
> Narrow family x
> of rays
>
>
> Ln(x) Phase Front
>
> For narrow bundle of rays, An and φ n are approximately constant
> over a distance of several wave lengths.
> Over a small region of space the phase front is approximately a
> plane perpendicular to the direction v n of the central ray.
>
> 15

### 페이지 539
> Relation to Plane Wave Interference
>
> Phase variation for small displacement s about a location x,
> is approximately that of a plane wave
> kLn ( x + s) ≈ kLn 0 + ( kv n ) ⋅ ( sa x ) = kLn 0 + ks(v n ) x
> where (v n ) x is the x component of the unit vector v n and
> kLn 0 is the phase of the central ray
> Received voltage is then
> V ( x )e jψ ( x ) = ∑ An e j (φ n − kLn 0 ) exp[− jks(v n ) x ]
> n
>
> This expression is like that found for plane waves having
> complex amplitude An e j (φ n − kLn 0 ) and (v n ) x = cosθ n
>
> 16

### 페이지 540
> Small Area Average Power
>
> jψ ( x ) 2
> Received power PR ( x ) = V ( x )e = ∑ ∑ An Am e j (φ n −φ m )e− jk( L n − L m )
> n m
>
> The spatial average PR ( x ) of the power over x is
> 1 W
> ∫
> 2W −W
> PR ( x + s) ds =
>
> 1 W
> ∑∑ A A e n m
> j (φ n −φ m ) − jk ( L n 0 − L m 0 )
> e
> W
> ∫
> 2 −W
> exp[− jks(v n − v m ) x ] ds
> n m
>
> 1 W
> Provided 2W > 1 k (v n − v m ) x for n ≠ m, ∫ exp[− jks(v n − v m ) x ] ds ≈ 0.
> 2W −W
> 1 W
> Hence ∫ exp[− jks(v n − v m ) x ] ds ≈ δn ,m and PR ( x ) = ∑ An2
> 2W −W n
>
> Thus the spatial average power is equal to the sum of the ray powers.
>
> 17

### 페이지 541
> Summary of the Ray Model of Propagation
>
> • Propagation to or from the mobile can take place along
> multiple paths (rays)
> • Multiple rays give RMS delay spreads ~ 0.5 µs at R = 1 km
> • Rays arrive at the mobile from all directions in the horizontal
> plane, and up to 45o in the vertical plane
> • Rays at the base station arrive in a wedge of width ~ ±10o
> • Interference effects of multipath contributions over distances
> ~ 10 m are like those of plane waves
>
>
>
>
> 18

### 페이지 542
> Effects Caused by Multipath
> for CW Excitation
>
>
> • Fast fading at street level
> • Correlation at mobile and base station
> • Other effects
> – Doppler spread
> – Slow time fading
> – Cross polarization coupling
>
>
>
>
> 19

### 페이지 543
> Multipath Arrivals Set Up a Standing Wave
> Pattern in Space
>
>
>
>
> 20

### 페이지 544
> Interference Effects of Multiple Rays
> 1
>   2
> V ( x ) = ∑ An e− jkLn e jφ n = ∑ ∑ An Am e j (φ n −φ m )e− jk( L n − L m ) 
> n
>  n m 
> Scattered rays coming from all directions result in :
> 1. Spatial fading - as subscriber moves a distance ∆x ~ λ,
> the phases k ( Ln - Lm ) change by ~ 2π
> 2. Doppler spread - a subscriber moving with velocity u sees
> 1 d u
> an apparent frequency changes ν = k Ln = cosθ
> 2π dt λ
> 3. Frequency fading - the phase k ( Ln - Lm ) = (ω c )( Ln - Lm )
> changes with frequency
> 4. Slow time fading - moving scatterers change some Ln 's
>
> 21

### 페이지 545
> Received Signal as Omni Antenna Moves
> Through Standing Wave Pattern
>
>
>
>
> - Rapid Fluctuation of 20dB or more Small area average
> - Separations between minima ~ 0.2 m L 2
> - Wavelength at 910 MHz is λ = 0.33 m 1
> V ( x ) = ∫ V ( x + s) ds
> - Slow fluctuation of the small area average L −L 2
>
> M. Lecours, I.Y. Chouinard, G.Y. Delisle and J. Roy, ”Statistical Modeling of the Received Signal Envelope in a
> Mobile Radio Channel,” IEEE Trans. on Veh. Tech., Vol. VT-37, pp. 204-212, 1988.
>
>
> 22

### 페이지 546
> Rayleigh and Rician
> Cumulative Distribution Function (CDF)
> 1.0
> Define the random
> varriable
> 0.8 Median value
> = 0.939
> r = V ( x) V ( x)
> 0.6
> CDF
>
>
> For line - of - sight
> (LOS) paths, r is
> 0.4
> approximately Rician
> Rayleigh CDF
> Rician CDF
> 0.2
> For non - LOS
> K=5
> paths, r is
> 0
> approximately Rayleigh 0 0.5 1.0 1.5 2.0 2.5
> r
>
> 23

### 페이지 547
> Complex Autocorrelation Function
> Measures the degree to which the signal V ( x )e jψ ( x ) received at one antenna
> is predicted by the signal V ( x − s)e jψ ( x − s) received at a second antenna
> separated by a distance s .
>
> Ergodic assumption : Statistical dependence over different embodiements
> is same as averaging over many locations x .
>
> For complex signals
>  1 W   1 W 2
> 
> C ( s) =  ∫
>  2W −W
> jψ ( x )
> V ( x )e V ( x − s)e − jψ ( x − s)
> dx   ∫
>   2W −W
> [V ( x )] dx 
> 
> where 2W >> λ is the correlation window, assumed to be centered at x = 0.
>
>
>
> 24

### 페이지 548
> Autocorrelation Function for Ray Fields
> If the voltage is the sum of ray fields V ( x )e jψ ( x ) = ∑ An e− jkLn ( x )e jφ n
> n
>
> Over distances of 10 - 20 λ, we may approximate Ln ( x ) ≈ Ln 0 + x (v n ) x . Then
> 1 W
> ∫
> 2W −W
> V ( x )e jψ ( x )V ( x − s)e− jψ ( x − s)dx =
>
>  1 W 
> = ∑ ∑ An Am e j (φ n −φ m ) − jk ( L n 0 − L m 0 ) − jks( v m )x
> e e  ∫ exp[− jkx (v n − v m ) x ] dx 
> n m  2W −W 
> ≈ ∑ ∑ An Am e j (φ n −φ m )e− jk( Ln 0 − Lm0 )e− jks( v m )x {δnm } = ∑ An2e− jks( v n )x
> n m n
>
> 1 W 2
> Similarly ∫ [V ( x )] dx ≈ ∑ An2
> 2W −W n
>
> so that C ( s) = ∑ An2e− jks( v n )x ∑A 2
> n
> n n
>
>
>
> 25

### 페이지 549
> C(s) Measured Street Level
>
> Measurements made at
> f = 821 MHz
> λ = 0.365 m
>
> Signal de-correlated
> after s >λ /4
>
>
>
>
> Sample Number
>
> 0.26 1 2 4
> s (m)
>
> S-B. Rhee and G.I. ZYsman, "Results of Suburban Base Station Spatial Diversity Measurements
> in the UHF Band," IEEE Trans. on Comm., vol. COM-22, pp. 1630-1636, 1974.
>
>
>
> 26

### 페이지 550
> Correlation at Elevated Base Station
> CR(s)
> Ray theory for small θ M :
> sin( ksθ M sin α )
> C ( s) ≈
> ksθ M sin α
>
>
> For α → 0, C ( s) → 1
> For α = 90 o
> sin( ksθ M )
> C ( s) ≈
> ksθ M
> has first zero at
> s = λ 2θM
>
> Measured at 900 MHz in Liverpool, England
> If θ M = 5 o = π 36 rad
> then s = 6 λ F. Adachi, et al., "Cross correlation between the envelopes of 900 MHz signals
> received at a mobile radio base station site," IEE Proc., vol. 133, Pt. F, pp. 506-
> 512, 1980.
>
> 27

### 페이지 551
> Summary of Fading at Both Ends of Link for an
> Elevated Base Station
>
>
>
>
> xBS xM
> Elevated Base Station Mobile in Clutter
>
> Signal
> Signal
>
>
>
>
> xBS xM
> λ/2 λ/2
> 28

### 페이지 552
> Measured Doppler Spread
>
>
> f = 1800 MHz
>
>
>
>
> K.I. Pedersen, et al., "Analysis of Time, Azimuth and Doppler Dispersion in Outdoor
> Radio Channels,” Proc. ACTS, 1997.
>
>
> 29

### 페이지 553
> Frequency Fading Due to Multipath
> (910 MHz in Toronto)
>
> Individual terms in the
> expression for V ( x ) go
> through 2π phase change
> for frequency changes ∆f
> satisfying
> 2π∆f
> c
> ( Li − L j ) = 2π
>
> solving for ∆f
> c
> ∆f =
> (Li − L j )
> For differences in path
> length ( Li − L j ) ≈ 1.2 km
> E.S. Sousa, et al, “Delay Spread Measurements for the Digital Cellular
> ∆f = 0.25 MHz Channel in Toronto,”IEEE Trans. on VT, VT-43, pp. 837-847, 1994.
>
>
> 30

### 페이지 554
> Slow Time Fading Measured by
> a Stationary Subscriber (900 MHz)
>
> For a wave incident on a
> moving scatterer at angle θ
> relative to the velocity u of
> the scatterer, the scattered
> wave will undergo 2π
> phase change in time such
> that u∆t ~ λ.
>
> At walking speed u = 1
> m/s, and at 900 MHz,
> ∆t ~ 0.33 sec.
>
> N.H. Shepherd, et al., "Special Issue on Radio
> Propagation,” IEEE Trans. On
> Veh.Tech., vol. VT-37, pp. 45, 1988.
>
>
> 31

### 페이지 555
> Local Scattering Produces
> Cross-Polarization
>
> EV
> EV
> EV
>
>
> EV
> EV
>
> EH EH
>
>
>
>
> 32

### 페이지 556
> Cross Polarization Coupling Measured at Base
> Stations in Sweden
> Horizontal-to
> Mobile
> Measured ratios of the Environment -vertical power
> configuration
> ratio (dB)
> sector average power Roof-mounted -7 ± 2
> received in the horizontal Kungsholmen, Portable, outdoors -4 ± 2
> and vertical polarized urban Portable, inside van -3 ± 2
> fields (H/V) at 1800 MHz. Portable, indoors -1 ± 4
> Roof-mounted -8 ± 2
> The error limits represent Kista, Portable, outdoors -2 ± 1
> suburban Portable, inside van -1 ± 1
> one standard deviation
> Portable, indoors -3 ± 1
> Roof-mounted -13 ± 1
> Veddesta, Portable, outdoors -6 ± 1
> Lotse, et al., "Base Station Polarization
> Diversity Reception in Macrocellular
> suburban Portable, inside van -7 ± 1
> Systems at 1800 MHz", Proc. VTC 96, Portable, indoors -7 ± 1
> pp. 1643 - 1646
>
>
>
>
> 33

### 페이지 557
> Cross Correlation of Complex and Real Signals
>
> Cross correlation of two complex functions with zero mean
> E {U ( x )V ∗ ( x )}
> CR =
> {
> E U ( x)
> 2
> } {
> E V ( x)
> 2
> }
> Cross correlation of two real functions with non - zero mean
> E {[U ( x ) − U ( x ) ][V ( x ) − V ( x ) ]}
> CR =
> { 2
> }{
> E [U ( x ) − U ( x ) ] E [V ( x ) − V ( x ) ]
> 2
> }
> E {•} is the expectation value or average.
> 34

### 페이지 558
> Fast Fading Patterns of Horizontal and Vertical
> Polarization Are Uncorrelated
> Cross correlations of
> the signals received by
> horizontally and
> vertically polarized base
> station antennas for a
> roof mounted mobile
> antenna. Integration
> taken as the mobile
> travels over a travel
> distance 2W = 10λ.
>
>
> Lempiainen, et al.,"Experimental Results of
> Cross Polarization Discrimination and Signal
> Correlation Values for a Polarization Diversity
> Scheme", Proc. VTC 97, pp.1498-1502.
>
>
> 35

### 페이지 559
> Summary of Multipath Effects
>
> • Multipath arrivals set up a standing wave pattern in space
> that is perceived as fast fading by a moving mobile
> • Fast fading approximates Rayleigh statistics on Non-LOS
> links
> • Interference patterns have correlation length of λ/4 at the
> mobile, and 6λ or greater at an elevated base station
> • Multipath causes frequency fading, Doppler spread and slow
> time fading
> • The scattering processes that create multipath also cause
> depolarization of the waves
>
>
>
> 36

### 페이지 560
> Statistical Properties of the
> Shadow Fading
>
> • Separating the shadow fading from fast fading and range
> dependence
> • Statistical distribution of shadow fading
> • Correlation distance of shadow fading
> • Correlation of shadow fading for signals from different base
> stations
>
>
>
>
> 37

### 페이지 561
> How to Find Shadow Fading From
> Drive Test Measurements
> • Drive tests conducted over many small areas of
> length > 20λ at different distances R from base station
> • Find Uk(R) = 10log 〈 V(x)2 〉 for each small area k = 1, 2, ...
> • Plot Uk(R) versus log R and fit data with a least squares line
> having dependence of the form
> U LS ( R) = 10 log A − 10n log R
>
> • For each sector compute U k ( R) − U LS ( R ). For the resulting
> set of numbers form the distribution function
> P(U k ( R) − U LS ( R) )
> • The distribution function is typically found to be Gaussian
>
> 38

### 페이지 562
> Separating Shadow Fading from Range
> Dependence
> Small area average power plotted versus logR
>
> Uk − U LS Least Squares Fit
>
>
> U LS = 10 log PT + 10 log A − n10 log R
> corresponds to power law
> P = PT A / Rn
>
>
>
>
> Small Area Average
>
>
>
> 39

### 페이지 563
> CDF of Shadow Fading Measured Simultaneously
> at Two Frequencies (955 MHz and 1845 MHz)
> Fading distributions of small
>  U − U LS 
> area averages normalized to CDF k 
> Standard deviation σ for:  σ 
> Small area averages σ
> Uk(955) 8.0dB
> Uk(1845) 8.1dB
>
> Difference Mean σ
>
> Uk(955) 10.5 3.3dB
> - Uk(1845)
>
> Straight line plots for distorted scale
> indicate that (U k − U LS ) σ is Gaussian
> Morgensen, et al., “Urban Area Radio Propagation Measurements at 955
> and 1845 MHz for Small and Micro Cells,” Proc. Of Globecom, 1991 (U − U ) σ
> k LS
>
> 40

### 페이지 564
> Interpreting the Shadow Fading Statistics
>
> (U − U ) dB
> k U k (955) − U (955)
> U k (1845) − U (1845)
> ±3.3 dB
>
>
> ±8 dB x
>
>
>
>
> At each frequency the shadow loss fluctuates by σ = ±8 dB about its average
> Shadow loss at the two frequencies are highly correlated, differing from each
> other by only σ = ± 3.3 dB (correlation coefficient C = 0.92)
> Shadow loss has weak frequency dependence.
> 41

### 페이지 565
> Multiple Distance Scales of Signal Variation
> Shadow Fading U k − U
> Small Area Average
> Overall Average U
> Signal Strength (dB)
>
>
>
>
> Distance
> λ/2
>
> • Travel distances ~ λ/2 -- Fast fading
> • Travel distances ~ 10 m ~ 20λ -- Shadow fading
> • Entire cell out to ~ 20 km -- Range dependence A/R n
>
> 42

### 페이지 566
> Shadow Fading Statistics
> • For many small areas (sectors) k = 1, 2, ... at the same
> distance R from the base station
> • Treat 〈 V(x)2 〉 over each small area as a random variable
> • Define new random variable Uk = 10log 〈 V(x)2 〉
> • Probability distribution of Uk about its mean value U
> is typically found to be the Gaussian distribution
>
> 1
> p(U − U ) =
> 2πσ SF
> [ 2
> exp −(U − U ) / 2σ SF
> 2
> ]
> 2σSF
>
> • In cities σSF ≈ 8 -10 dB
> 4 2
> • Note: if V(x) is Rayleigh distributed, then V ( x ) = [V ( x )]
> 2
>
> π
> 43

### 페이지 567
> Autocorrelation of the Shadow Fading at
> 900MHz
>
>
>
>
> Suburban Environment Urban Environment
>
> 250 m Decorrelation Distance 5m
>
> M.Gudmundson, “ Correlation Model for Shadow Fading in Mobile Radio Systems,” Electronics Letts., vol. 27 pp. 2145-2146, 1991.
>
>
>
>
> 44

### 페이지 568
> Cross Correlation of the Shadow Loss for Links
> to Two Different Base Stations
>
>
>
> θ
>
> C(θ )
>
>
>
>
> A. Mawira, ”Models for the Spatial
> Correlation Functions of the (Log)-
> Normal Component of the Variable-
> ity of VHF/UHF Field Strength in θ
> Urban Environment,”
> IEEE 0-7803-0841-7/92, 1992.
>
>
>
> 45

### 페이지 569
> Propagation Model for Shadow Fading
> As the subscriber moves along street, the received signal passes over
> buildings of different height, or misses the last row of buildings
>
>
>
>
> side walks
> Street and
> Full width of Fresnel
> zone near one end of link :
> Subscriber
> 2 w F = 2 λs
> For 900 MHz at mid street
> s = 20 m, λ = 1 3 m
> 2 w F = 5.2 m
> about the width of a house.
> Shadow loss is not sensitive
> to frequency. From base station
>
>
> 46

### 페이지 570
> Summary of Shadow Fading Statistics
>
>
> • Shadow fading has lognormal distribution (power in dB has a
> normal distribution)
> • Shadow fading has weak frequency dependence
> • Correlation length of the shadow fading is on the order of
> building dimensions in cities and on street length in suburban
> areas
> • There is correlation of the fading to different base stations
> when they are located in the same direction from the mobile
>
>
>
>
> 47

### 페이지 571
> Range Dependence of the Received Signal
>
>
> • High base station antenna measurements for macrocells
> ( for R out to 20 km )
> • Low base station antenna measurements for microcells
> ( for R out to 2 km )
> – Line of sight(LOS) paths
> – Obstructed paths
>
>
>
>
> 48

### 페이지 572
> Range Dependence of Macrocells & Microcells
>
> • Early system using macrocells (R < 20 km)
> – Base station antennas well above buildings
> n
> – Isotropic propagation with range variation A/R
> – Hexagonal tessellation of plane
> – Frequency reuse independent of antenna height
> • Modern systems using microcells (R < 2 km)
> – Base station antenna near (or below) rooftops
> – Anisotropic propagation- A, n depend on:
> • Direction of propagation relative to street grid
> • Base station antenna height, location relative to buildings
> – Cell shape is open issue
>
> 49

### 페이지 573
> Scale of City Blocks Compare to Cell Size
>
>
>
> FLUSHING
> EAST
> ELMHURST
>
>
>
>
> JACKSON HEIGHTS FLUSHING
>
>
> CORONA
> MEADOWS
>
>
>
>
> ELMHURST
>
>
> UTOPIA
> REGO PARK HILLCREST
>
>
> 0km 1 2 3 4
> 50

### 페이지 574
> Measurements of Propagation Characteristics in
> Different Cities for High Base Station Antennas
> • Field Strength and Its Variability in VHF and UHF
> Land-Mobil Radio Service
>
>
>
>
> 51

### 페이지 575
> Range Dependence Measured in Tokyo
>
>
>
>
> Y. Okumura, E. Ohmori, T. Kawano and K. Fukuda, “Field Strength and Its Variability in VHF and UHF Land-Mobile
> Radio Service,” Re. Elec. Com. Lab., vol. 16, pp. 825-873, 1968.
>
>
> 52

### 페이지 576
> Range Dependence Measurements in
> Philadelphia at 820 MHz
>
>
>
>
> Base station in a high rise Base station in a residential
> Building environment environment
> G.D. Ott and A. Plitkins, “Urban Path-Loss Characteristics at 820 MHz,” IEEE Trans. Veh. Tech., vol. VT-27,
> pp. 189-197, 1978.
>
> 53

### 페이지 577
> Range Dependence for Composite of Five Base
> Station Sites in Philadelphia at 820 MHz
>
> Power law variation
> PdBm = ( PT ) dBm + 10 log A − n10 log R
> or
> P = PT ( A R n )
> Path loss index
> n = 3.68
>
>
>
> G.D. Ott and A. Plitkins, “Urban Path-Loss Characteristics
> at 820 MHz,” IEEE Trans. Veh. Tech., vol. VT-27, pp. 189-
> 197, 1978.
>
>
> 54

### 페이지 578
> Definition of Path Loss and Path Gain
> Power Received
> PG ≡ Path Gain =
> Power Transmitted
> ( PG is always less than 1 )
>
>
> Power Transmitted 1
> PL ≡ Path Loss = =
> Power Received PG
> ( PL is always greater than 1 )
>
> When expressed in dB, PGdB = 10 log PG = − L where
> L ≡ 10 log PL
> If P = PT A / R n , then PGdB = 10 log A − 10 n log R and
> L = −10 log A + 10 n log R
>
>
> 55

### 페이지 579
> Hata-Okumura Model for Median Path Loss
>
> • Urban area:
> L50 = 69.55 + 26.16 log fc - 13.82 log hb- a(hm) + (44.9-6.55 log hb) log R
> where
> fc frequency (MHz)
> L50 mean path loss (dB)
> Hb base station antenna height
> a(hm) correction factor for mobile antenna height (dB)
> R distance from base station (km)
>
> – The range of the parameters for which Hata’s model is valid is
> 150 ≤ fc ≤ 1500 MHz
> 30 ≤ hb ≤ 200 m
> 1 ≤ hm ≤ 10 m
> 1 ≤ R ≤ 20 km
>
>
> 56

### 페이지 580
> Hata-Okumura Model (cont.)
> • Urban area (cont.):
> – For a small or medium-sized city:
> a(hm)=(1.1 log fc - 0.7) hm - (1.56 log fc - 0.8 ) dB
>
> – For a large city:
> a(hm)=8.29(log 1.54 hm)2 - 1.1 dB, fc ≤ 200 MHz
> or
> a(hm)=3.2(log 11.75 hm)2 - 4.97 dB, fc ≥ 400 MHz
>
> • Suburban area:
>    f 2 
> L50 = L50 ( urban ) - 2log c  + 5.4  dB
>    28  
> • Open Area:
> L50 = L50(urban) - 4.78 (log fc)2+18.33 (log fc) -40.94
>
> 57

### 페이지 581
> Range index of Hata-Okumura Model
>
> n = ( 44.9 - 6.55 loghb ) / 10
>
>
>
> 3.84
>
>
>
>
> 2.98
>
> hb (m)
> 20 200
>
>
>
> 58

### 페이지 582
> Measurement of Path Loss for
> Low Base Station Antennas of Microcells
>
>
>
>
> 59

### 페이지 583
> Drive Routes for Microcell Measurements
> in San Francisco
>
>
>
>
> • LOS drive route
> • Staircase drive route
> • Zig-Zag drive route
> – Transverse paths - directly over buildings
> – Lateral paths - to side streets perpendicular to the LOS street
>
> 60

### 페이지 584
> Mission District of San Francisco
>
>
>
>
> 61

### 페이지 585
> Drive Routes In the Mission District
>
>
>
>
> 62

### 페이지 586
> Received Signal on LOS Route in Mission
> f = 1937 MHz, hBS= 3.2 m, hm = 1.6 m
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
>
> 63

### 페이지 587
> Received Signal on Staircase Route in
> the Sunset District vs. Distance Traveled
> f = 1937 MHz, hBS= 8.7 m, hm = 1.6 m
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
> 64

### 페이지 588
> Regression Fit to Received Signal Versus R
> on Staircase Route in Sunset District
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
> 65

### 페이지 589
> Received Signal on Zig-Zag Route in
> the Sunset District vs. Distance Traveled
> f = 1937 MHz, hBS= 8.7 m, hm = 1.6 m
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
> 66

### 페이지 590
> Regression Fit to Received Signal Versus R on the
> Transverse Portions of the Zig-Zag Route
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
> 67

### 페이지 591
> Regression Fit to Received Signal Versus R
> on the Lateral Portions of the Zig-Zag Route
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
>
> 68

### 페이지 592
> Comparison of Regression Fits on
> Different Paths in Sunset
>
>
>
>
> H.H. Xia, et al., “Microcellular Propagation Characteristics for Personal Communications in Urban and
> Suburban Environments,” IEEE Trans. Veh. Tech., vol. 43, no. 3, pp. 743-752, 1994.
> 69

### 페이지 593
> Har-Xia-Bertoni Model for
> Low Base Station Antennas
> • Expressions fit to regression lines for:
> – 900 MHz and 1900 MHz
> – hBS = 3.2, 8.7 and 13.4 m
> – hm = 1.6 m
>
>
> • Separate expressions for:
> – LOS paths
> – Obscured paths in residential environment
> – Obscured paths in high rise environment
>
>
>
> 70

### 페이지 594
> Har-Xia-Bertoni Model for LOS Paths
> f G = frequency in GHz
> Rk = distance in km
> 4hb hm
> Rbk ≅ (hm = 1.6 m)
> 1000λ
>
> Near - in segment ( Rk < Rbk )
> L(Rk ) = 81.14 + 39.40 log f G − 0.09 log hb + (15.80 − 5.73 log hb )log Rk
>
>
> Far - out segment ( Rk > Rbk )
> L(Rk ) = [48.38 − 32.10 log Rbk ]+ 45.70 log f G + (25.34 − 13.90 log Rbk )log hb
> + (32.10 + 13.90 log hb )log Rk
>
>
>
> 71

### 페이지 595
> Har-Xia-Bertoni Model for Obscured Paths in
> Residential Environments
> f G = frequency in GHz
> Rk = distance in km
> ∆h = height of base station above (below) buildings in m
>
> Combined staircase and transverse paths :
> L(Rk ) = [138.31 + 38.88 log f G ]− [13.74 + 4.58 log f G ] sgn (∆h )log(1 + ∆h )
> + [40.06 − 4.35 sgn (∆h )log(1 + ∆h )]log Rk
>
>
> Lateral Paths :
> L(Rk ) = [127.39 + 31.63 log f G ]− [13.05 + 4.35 log f G ] sgn (∆h )log(1 + ∆h )
> + [29.18 − 6.70 sgn (∆h )log(1 + ∆h )]log Rk
> 72

### 페이지 596
> Har-Xia-Bertoni Model for Obscured Paths
> in High Rise Environments
> fG = frequency in GHz
> Rk = distance in km
> hb = height of base station above ground in m
>
>
> Combined staircase paths and transverse paths
> L( Rk ) = 143.21 + 29.74 log fG − 0.99 log hb + ( 47.23 + 3.72 log hb ) log Rk
>
>
> Lateral paths
> L( Rk ) = 135.41 + 12.49 log fG − 4.99 log hb + ( 46.84 + 2.34 log hb ) log Rk
>
>
>
> 73

### 페이지 597
> Comparison of Hata and Har Models
> For base station antenna heights outside measurement
> limits of both models
> ∆h = 9 m
> hBS = 20 m
> For f = 1 GHz hm = 1.6 m
>
> Hata urban area
> L = 69.55 + 26.16 log1000 − 13.82 log 20 + ( 44.9 − 6.55 log 20) log Rk
> = 130.0 + 36.4 log Rk
>
>
> Har combined staircase and transverse (residential)
> L = 138.31 − 13.74 log(1 + 9) + [ 40.06 − 4.35 log(1 + 9)] log Rk
> = 124.6 + 35.7 log Rk
>
> Two models go into each other for middle height base station antennas
> 74

### 페이지 598
> Summary of Range Dependence
>
> • Range dependence over large distances takes the form
> (PR/PTr) = A/Rn in watts or
> 10log (PR/PTr) = 10logA + 10nlogR in dB
> • The slope index n ranges between 3 and 4 for base station
> antennas above the rooftops, and is the same for all cities
> • Simple formulas fit to measurements give the path gain or
> path loss as a function of antenna height and frequency
> • Measurements made with high base station antennas match
> continuously with measurements made with low antennas
>
>
>
> 75
