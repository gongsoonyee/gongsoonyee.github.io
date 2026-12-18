---
layout: post
title: "[MO507] 25. III. 구면파와 방사: 안테나 기초"
date: 2023-05-29 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_25_page_368.png
---


- 원본 페이지: 367–419



## 먼저 보는 핵심

안테나에서 방사되는 구면파와 전자기파의 기본 특성을 공부했다. 파동이 공간으로 퍼져 나가고 수신 안테나에 도달하는 과정을 무선 통신의 출발점으로 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 368페이지](/assets/images/course-mo507/MO507_chapter_25_page_368.png)

### 페이지 367
> III. Spherical Waves and
> Radiation
> Antennas radiate spherical waves into free space
> Receiving antennas, reciprocity, path gain and path loss
> Noise as a limit to reception
> Ray model for antennas above a plane earth and in a
> street canyon
> Cylindrical waves
>
>
> 1

### 페이지 368
> Radio Channel Encompasses Cables,
> Antennas and Environment Between
>
> Radio Channel
> Transmitting Receiving
> Antenna Antenna
>
> Tx Rx
> Cable Cable Information
> Information
>
>
> • Transmitter impresses information • Receiver extracts the information
> onto the voltage of a high power from the voltage of a low power
> RF carrier for transmission received signal - called
> through the air - called modulation demodulation
>
> 2

### 페이지 369
> Examples of Different Cellular Antennas
>
> Half wave dipole
>
> λ /2
>
> Full wave monopole
> above ground plane Dipole in corner
> reflector
> λ /2
> λ /4
> λ /4
>
>
>
>
> 3

### 페이지 370
> PCS Antennas
>
>
>
>
> 4

### 페이지 371
> Base Station Antennas
>
>
>
>
> 5

### 페이지 372
> Antennas Radiate Electromagnetic Waves
>
> Transmitting
> Antenna
> • EM waves have:
> E
> – Electric field E (V/m)
> – Magnetic field H (A/m)
> • E and H Cable H
> – Perpendicular to each other and to direction
> of propagation - Polarization
> – Amplitude depends on direction of
> propagation - Radiation Pattern
>
> 6

### 페이지 373
> Spherical Waves Radiated by Antennas
> z
> E For large r, localized current sources
> θ ar radiate fields in the form of Spherical
> r Waves
> I H
> y e − jkr
> E = aE ZI f (θ,φ )
> r
> φ
> x 1
> H = ar × E
> I : terminal Current η
> Z : constant with units of ohms ar = a E = 1
> η : 120π
> Radial Power Flux
> 2
>
> P = Re{E × H }= a r
> 1 1 ZI
> ∗
> ( )
> 2
> f θ , φ (watts/m2
> )
> 2η r
> 2
> 2
> Antenna pattern = f (θ , φ ) 2
>
>
> 7

### 페이지 374
> Power Radiation Pattern
>
> P(θ)
>
> θ
>
>
>
>
> • Power density radiated by antenna
> P(θ) = ExH* watts/m2
> Poynting vector in the radial direction
>
> 8

### 페이지 375
> Omnidirectional Antennas
>
>
>
>
> 9

### 페이지 376
> Parabolic Reflector Antenna
>
>
>
>
> 10

### 페이지 377
> Horn Antennas
>
>
>
>
> 11

### 페이지 378
> Log Periodic Dipole Array
>
>
>
>
> 12

### 페이지 379
> Dual Polarization Patch Antenna
>
>
>
>
> 13

### 페이지 380
> Total Radiated Power
> PT = ∫∫ P ⋅ ar dA, where dA = r2 sinθ dθdφ P
> sphere
> 2π π ar
> ZI ∫ ∫ f (θ, φ ) sin θ dθdφ
> 1 2
> dA
> PT =
> 2
>
> 2η 0 0
> r
> PT is independent of r, as required by
> conservation of power.
>
> Normalization for f (θ , φ )
> 2
> is: 4πr 2 = area of sphere
> 2π π
>
> ∫ ∫ f (θ ,φ ) sinθdθ dφ = 4π
> 2
>
> 0 0
>
> f (θ, φ )
> 2
> 4π
> Then : PT = ZI and P = a rPT
> 2
> .
> 2η 4π r 2
>
>
> 14

### 페이지 381
> Antenna Gain and Radiation Resistance for
> No Resistive Loss
> Directive gain = g(θ,φ)= |f (θ,φ)|2 and
> Antenna gain = G = Max. value of g(θ,φ)
> If isotropic antennas could exist, then |f (θ,φ)|2 = 1, G = 1
>
> Radiation Resistance Rr = effective resistance seen at antenna terminals
>
> 1 2 4π 2
> I Rr = PT = ZI
> 2 2η
> 4π 2
> Rr = Z
> η
> Rrη
> Z =
> 4π
> 15

### 페이지 382
> Antenna Directivity, Gain, Efficiency
>
> Maximum Pointing Vector Pm (r)
> Directivity = =
> Average Pointing Vector Pav (r)
> Pm (r)
> =
> PT (4π r2 )
> Pm (r)
> Gain = includes the effect of antenna resistance
> Pter min al (4 πr )
> 2
>
>
> PT Gain
> Efficiency = =
> Pter min al Directivity
>
>
> 16

### 페이지 383
> Short (Hertzian) Dipole Antenna
> The radiated field can be
> z written in the desired form
> z
> E − jkr
> e
> L<<λ E = a E ZI sin θ
> θ r
> I r H I (z) if
> 3
> f (θ ) = sin θ
> 2
> 2 L
> Starting with Maxwell's equations, Z = jη
> 3 2λ
> it is found that
> G = f (90°) = 3 /2
> 2
> − jkr
> LI e
> E = aθ j η sin θ 2π  L 
> 2
> 2λ r Rr = η
> 3  λ
> 17

### 페이지 384
> Half Wave Dipole Antenna
> e − jkr
> The radiated field can be written: E = a E ZI f (θ )
> r
> where
> z
> π
> E
> λ /4 cos cosθ 
> 2 
> f (θ ) =
> θ H 0.781sinθ
> r 0.781
> I I (z) Z= j η
> 2π
> G = f (90°) = 1.64
> 2
>
>
>
> 10logG = 2.2dB
> −λ /4
> 4π
> 2
> 0.781
> Rr = j η = 73 Ω
> η 2π
> 18

### 페이지 385
> Summary of Antenna Radiation
> • Radiation in free space takes the form of spherical
> waves
> • E, H and r form a right hand system
> • Field amplitudes vary as 1/r to conserve power
> • Power varies as 1/r2, and varies with direction
> from the antenna
> • Direction dependence gives the directivity and
> gain of the antenna
> • Radiation resistance is the terminal representation
> of the radiated power
> 19

### 페이지 386
> Receiving Antennas and Reciprocity
>
> I1 I2
> +
> +
> V2
> V1 r -
> -
>
> For a linear two-port
> Reciprocity
> V1 =Z11I1 + Z12I2 Z12 = Z21
> V2 =Z21I1 + Z22I2
> Equivalent Circuit
> If I2 = 0, V2 = Z12I1 ~ 1/r I1 I2
> + Z11-Z12 Z22-Z12 +
> For r large,
> V1 Z12 V2
> |Z12| << |Z11|, |Z22 |
> − −
>
> 20

### 페이지 387
> Circuit Relation for Radiation into Free Space
>
> Z11-Z12 Z22-Z12
> + +
> I1 V1 Z12 V2 (open circuit)
> - -
>
> V1 = Z11I1 V2 = VOC= Z12I1
>
> Transmitted power
>
> (
> PT = (1 /2)Re(V1I1* )= (1 /2)Re Z11 I1
> 2
> )= (1 /2)Rr1 I1
> 2
>
>
>
> where Rr1 = radiation resistance of antenna 1
> Therefore : Z11 = Rr1 + jX 1
> Similarily : Z 22 = Rr2 + jX 2
> where Rr2 = radiation resistance of antenna 2
> 21

### 페이지 388
> Received Power and Path Loss Ratio
> I2
> Z11-Z12 + Z22-Z12
> + +
> I1 V1 Z12 V V2 Z22* Matched Load
> - Rr2 - jX2
> - −
>
>
> Z12 Z12
> = -I 1
> ( )
> Current I 1 divides between branches: I 2 = -I 1 ∗
> Z12 + Z 22 −Z 12 + Z22 2R r 2
>
> 2 2
> 1 2 1 I 1 Z12 2 Z12
> Received Power for Matched Load PR = I Rr 2 = = I1
> 2 2 2 2R r 2 8R r 2
> 2 2 2
> PR I 1 Z12 8Rr 2 Z 12
> Path Gain PG ≡ = 2 =
> PT I 1 R r1 2 4R r1 R r 2
>
> Final expression forPG is the same if antenna 2 radiates and antenna 1 receives.
> 22

### 페이지 389
> Effective Area of Receiving Antenna
>
> g(θ ,φ )
> Effective Area = Ae PR = P ⋅ ar Ae = PT 2 Ae
> 4π r
>
> Ae1
> PT Z*22
>
> Z*11 PT Ae2
>
>
> PR g 2 Ae1 PR g1 Ae 2
> PG = = and by reciprocity PG = =
> PT 4 πr 4π r
> 2 2
> PT
> Ae1 Ae 2
> Therefore g 2 Ae1 = g1 Ae 2 or = = same for all antennas
> g1 g2
>
> 23

### 페이지 390
> Effective Area for a Hertzian Dipole
> z
> I θ
> r I (z) e − jkr
> L<<λ E = aθ ZI f (θ)
> r
> g(θ ) = ( 3 2)(sin θ)
> 2
> E
> θ
> 2π  L 
> 2
>
> Rr = η
> 3  λ
> +
> − VOC = LE sin θ
>
> For matched termination
> + Z11 + RR
> 2 2
> 1 Voc 2 Voc
> or
> Voc
> + PR = =
> Voc Z11* RR Voc/2 2 RR 8RR
> - - -
> 24

### 페이지 391
> Effective Area for a Hertzian Dipole - cont.
>
> For matched termination :
> VOC 2 LE sinθ
> 2 2
> E  3 2  λ2 λ2
> PR = = = sin θ = (P ⋅ a r )g(θ )
> 8RR  2π  L   2η 2
> 2   4π 4π
> 8η 
>  3 λ 
> In terms of the effective area PR = P ⋅ ar Ae .
>
>
> λ2
> Comparing expressions, Ae = g(θ )
> 4π
>
>
>
>
> 25

### 페이지 392
> Path Gain and Path Loss in Free Space
> For any antenna
> Ae1 Ae 2  A  λ2 λ2
> = = = or Ae = g
> g1 g2  g  Hertz 4π 4π
> Path gain in free space
>  λ 
> 2
> PR g1 Ae 2 g2 Ae1
> PG ≡ = 2 = 2 = g1 g2
> PT 4 πr 4π r  4 πr 
> For isotropic antennas g1 = g2 = 1
>  λ 
> 2
>
> PG =
>  4 πr 
> 1  4π r  1
> 2
> P
> Path Loss ≡ T = =
> PR PG  λ  g1 g2
>
> 26

### 페이지 393
> Path Gain in dB for Antennas in Free Space
>
>   λ 2
> PGdB = −PLdB = 10log g1 g2
>   4π r  
> For isotropic antennas, g1 = g2 = 1
> For frequency in GHz, λ = c f = 0.3 f GH
> PGdB = −32.4 − 20log fGH − 20log r
>
> PGdB
> -32.4
> -52.4 fGH= 1
> -72.4 Slope=20
> -92.4
>
> r=1 r =10 r =100 r =1000
> 27

### 페이지 394
> Summary of Antennas as Receivers
>
> • Directive properties of antennas is the same for
> reception and transmission
> • Effective area for reception Ae = gλ2/4π
> • For matched terminations, same power is received
> no matter which antenna is the transmitter
> • Path gain PG = PR/PT < 1
> • Path loss PL = 1/PG > 1
>
>
> 28

### 페이지 395
> Noise Limit on Received Power
>
> • Minimum power for reception set by noise and
> interference
> • Noise power set by temperature T, Boltzman’s
> constant k and bandwidth ∆f of receiver: N = kT∆f
> • For analog system, received power PR must be at
> least 10N
> • For digital systems, the maximum capacity C
> (bits/s) in presence of white noise is given by the
> limit
>  PR 
> C = ∆f log 2 1+
>  N
> 29

### 페이지 396
> Sources of Thermal Noise
>
> Sky Temp ~5o -150o K
>
> Physical Temp
> of Line = TL
>
> TA
>
> Temp of
> Receiver TR Physical Temp of
> Antenna TAP
> Ground Temp ~300o K
>
>
>
> 30

### 페이지 397
> Thermal Noise Power N
> N = kTs ∆f
> – Boltsman’s constant = k =1.38x10-23 watts/(Hz oK)
> – System temperature = TS oK
> – Bandwidth = ∆f Hz
> – For TS = 300o K and ∆f = 30x103 Hz
> • N = 1.24x10-16 watts
> • (N)dB = -159.1 dBw = -129.1 dBm
> – Noise figure of receiver amplifier F ~ 5 dB
> – Effective noise = N + F
> • For the example, N + F = -124.1 dBm
>
> 31

### 페이지 398
> WalkAbout Phones
>
> Frequency band 450 MHz λ = 0.667 m
> Band width 12.5 kHz
> Thermal noise 4x10-18 mW /Hz 5x10-14 mW -133 dBm
> Receiver noise figure 5 dB typical
> SNR for reception 10 dB for FM
> Minimum received power 2x10-12 mW -118 dBm
> Transmitted power 500 mW 27 dBm
> Maximum allowed path loss (PTr)dB - (PRec)dB 145 dB
> Minimum path gain PRec /PTr = 10-14.5 3.2x10-15
> Antenna gain / Antenna height Assume 0 dB 1.6 m
>
> 32

### 페이지 399
> Maximum Range WalkAbouts in Free
> Space
>
>
>  λ   λ 
> 2 2
>
> PG = G1G2 = > 3.2 × 10−15 = 32 × 10−16
>  4π R   4 πR 
> or
> λ 1
> R< = 9.4 ×10 5
> m = 940 km or 563 miles
> 4π 32 × 10 −8
>
>
>
>
> 33

### 페이지 400
> Summary of Noise
>
> • Noise and interference set the limit on the
> minimum received power for signal detection
> • Thermal noise can be generated in all parts of the
> communications system
> • Miracle of radio is that signals ~ 10-12 mW can be
> detected
>
>
>
>
> 34

### 페이지 401
> Ground and Buildings Influence Radio
> Propagation
> • Reflection and transmission at ground, walls
> • Diffraction at building corners and edges
>
>
> Diffraction Path
>
> Transmission
> Reflection
>
>
>
>
> 35

### 페이지 402
> Two Ray Model for Antennas Over Flat Earth
> (Antennas are Assumed to be Isotropic)
> E1 r1
> Antenna
> E2
> h1 r2 θ
> α h2
>
> R
> θ
> Image
> 2
>  λ  1
> 2
> 1
> Pr = Pt exp(− jkr1 ) + Γ(θ ) exp(− jkr2 )
>  4π  r1 r2
> cos θ − a ε r − sin 2 θ
> Γ(θ ) =
> cos θ + a εr − sin θ
> 2
>
>
> where θ = 90° − α and a = 1 ε r for vertical (TM) polarization, or
> a = 1 horizontal (TE) polarization
> 36

### 페이지 403
> Reflection Coefficients at Plane Earth
> Vertical (TM) and Horizontal (TE) Polarizations
>
> 1
>
> 0.9
> 0.8 Horiz. Pol. εr=15-j0.1
> 0.7
> 0.6
> |Γ(θ )|
>
>
>
>
> 0.5
> 0.4
>
> 0.3 Vert. Pol. εr=15-j0.1
> 0.2
>
> 0.1
> 0
> 0 10 20 30 40 50 60 70 80 90
> Incident Angle θ, degree
> 37

### 페이지 404
> Path Gain vs. Antenna Separation
> (h1 = 8.7 m and h2 = 1.8 m)
> -40
>
>
> -50 Brewster’s angle
> Path Gain (dB)
>
>
>
>
> -60
>
>
> -70
>
>
> -80
>
>
> -90
>
> Vertical pol.
> -100 Horizontal pol
> Γ = −1 f = 900MHz
> -110 0 1 2 3
> 10 10 10 10
> Distance (m)
> 38

### 페이지 405
> Sherman Island/Rural
>
>
>
>
> 39

### 페이지 406
> Sherman Island Measurements vs. Theory
>
>
>
>
> 40

### 페이지 407
> Flat Earth Path Loss Dependence for Large R
> If R >> h1 and h2 then
>
> r1,2 = R2 + (h1 m h2 ) ≈ R +
> 2 1
> 2R
> ( 1 2)
> h m h
> 2
> = R +
> 2R
> (
> 1 2
> h1 + h2)
> 2
> m
> h1h2
> R
> and Γ(θ ) ≈ -1
> 2
>  λ  1
> 2
> 1
> Received power Pr = Pt exp(− jkr1 ) + Γ (θ ) exp (− jkr2 )
>  4π  r1 r2
>  λ 
> 2 2
>  hh 
> exp jk 1 2  − exp − jk 1 2 
> hh
> is approximately Pr = Pt
>  4π R   R   R 
>
>
>  λ   λ 
> 2 2 2 2
>  hh  hh
> or Pr = Pt 2sin k 1 2  = Pt 2sin 2π 1 2 
>  4π R  R  4π R  λR
>
> 41

### 페이지 408
> Path Gain of Two Ray Model
> 2
>  λ   hh 
> 2
>
> PG = 2sin 2π 1 2
>  4 πR   λR 
> 4h1h2
> At the break point, R = the path gain has a local maximum
> λ
>  λ 
> 2
>
> PG = 4
>  4 πR 
> Past the break point
> 2
>  λ   2π h1h2 
> 2
> h12 h22
> PG ≈ 2 = 4
>  4π R   λ R  R
> Past the break point, PG is :
> Independent of frequency
> Varies as 1 R 4 instead of 1 R 2 .
>
> 42

### 페이지 409
> Maximum Range for WalkAbouts
> on Flat Earth
> 2
> 4h1 h2 4(1.6)
> For h1 = h2 = 1.6 m, RB = = = 15.3 m
> λ 0.667
> For R > RB
> (h1h2 )2
> PG = 4
> > 3.2 ×10 −15
>
> R
> Solving the inequality for R
> (1.6 ×1.6) 2
> R < = ×10
> 4 15
> 0.8
> 3.2 ×10−15
> or
> R < 5.3× 103 m = 5.3 km or 3.2 miles
> 43

### 페이지 410
> Fresnel Zone Gives Region of Propagation
>
>
> r1
> r2- r1= λ /2 r2
>
>
>
> Fresnel zone is ellipsoid about ray connecting source and receiver
> and such that r2-r1 =λ/2
> – Ray fields propagates within Fresnel zone
> – Objects placed outside Fresnel zone generate new rays, but
> have only small effect on direct ray fields
> – Objects placed inside Fresnel zone change field of direct ray
>
> 44

### 페이지 411
> Fresnel Zone Interpretation of Break Point
>
> Fresnel zone
> r1 (r2- r1= λ /2)
>
> r2
>
>
> RB
>
> Fresnel zone definition : λ 2 = r2 − r1
> Horizontal antenna separation RB for Fresnel zone to touch the ground
> 2h1h2
> λ 2 = r2 − r1 = RB2 + (h1 + h2 )2 − RB2 + (h1 − h2 )2 ≈
> RB
> 4h1h2
> or RB ≅
> λ
> 45

### 페이지 412
> Regression Fits to the 2-Ray Model on Either
> Side of the Break Point
> -50
>
> -60
> n1=1.3
> Path Gain (dB)
>
>
>
>
> -70
>
> -80
> n2=3.6
> -90
> f=1850MHz
> -100 h1=8.7
> h2=1.6
> -110 Model: 2ray,
> εr=15
> -120
> 100 101 102 103
> Distance (m) RB
> 46

### 페이지 413
> Six Ray Model to Account for Reflections
> From Buildings Along the Street
>
> Ray lengths :
> Rb
> R0 As seen from above
> w
> zR R0 = x 2 + (zT − z R )
> 2
> zT Ra
> αp
> Ra = x 2 + (w + zT + z R )
> 2
>
>
> Top view of street canyon showing relevant rays
> Rb = x 2 + (w − zT − z R )
> 2
>
>
> Each ray seen from above represents two rays
> when viewed from the side: In 3D
>
> rn1, 2 = Rn2 + (h1 m h2 )
> 2
> 1. Ray propagating directly from Tx to Rx
> 2. Ray reflected from ground
> 47

### 페이지 414
> Six Ray Model of the Street Canyon
> For x >> h1 ,h2 polarization coupling at walls can be neglected.
>  Rn 
> Angle of incidence on ground θn = arctan 
>  h1 + h2 
> For each ray pair (vertical polarization)
> e − jkrn1 e− jkrn 2
> Vn = + ΓH (θ n )
> rn1 rn2
>  x 
> Wall reflection angle ψ a,b = arctan  
>  w ± (zT + zR )
> Path Gain of six rays
>  λ 
> 2
>
> V + ΓE (ψ a )Va + ΓE (ψb )Vb
> 2
> PG =
>  4π  0
> 48

### 페이지 415
> Six Ray Model for Street Canyon
> f = 900 MHz, h1= 10 m, h2= 1.8 m, w = 30 m, zT = zR = 8 m
>
> -40
>
> -50
> Received Power (dBW)
>
>
>
>
> -60
>
> -70 6 ray model
> -80
>
> -90
>
> -100
>
> -110
> 2 ray model
> -120
>
> -130
>
> -140
> 101 102 103 104
> Distance (m)
> 49

### 페이지 416
> Received Signal on LOS Route
> f = 1937 MHz, hBS= 3.2 m, hm = 1.6 m
>
>
>
>
> Telesis Technology Laboratories, Experimental License Progress Report to the FCC, August, 1991.
>
> 50

### 페이지 417
> Summary of Ray Models for
> Line-of-Sight (LOS) Conditions
> • Ray models describes ground reflection for
> antennas above the earth
> • Presence of earth changes the range dependence
> from 1/R2 to 1/R4
> • Propagation in a street canyon causes fluctuations
> on top of the two ray model
> • Fresnel zone identifies the region in space through
> which fields propagate
>
> 51

### 페이지 418
> Cylindrical Waves Due to Line Source
> The concept of a cylindrical wave will
> be useful for discussing diffraction Line
> Source
> Phase is constant over the surface
> of a cylinder y
> H E
> For ρ >> λ radiated fields are
> − jkρ θ ρ
> e
> E = a E ZI f (θ ) x
> ρ
> 1
> H= aρ × E z
> η
> Field amplitudes vary as 1/ ρ
> to conserve power.
> 52

### 페이지 419
> Diversity Schemes
