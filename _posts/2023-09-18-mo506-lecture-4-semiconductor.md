---
layout: post
title: "[MO506] Lecture 4 — Semiconductors"
date: 2023-09-18 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo506/MO506_lecture_04_semiconductor_p004.png
---

강의일: 2023-09-18

- 원본: [Lecture_4_Semiconductor.pdf](<../../original/MO506/Lecture_4_Semiconductor.pdf>)
- 페이지 수: 67
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

반도체 소자의 기본 동작과 전류·전압 특성을 공부했다. 소자 수준의 스위칭과 제어가 차량 전자 회로와 전력 변환의 기반이 된다는 점을 연결해 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 4페이지](/assets/images/course-mo506/MO506_lecture_04_semiconductor_p004.png)

### 페이지 1

> MO506 (PD551)
>
> Fundamentals of Vehicular Electric Systems
>
> Semiconductors
>
>
> 2023. 09. 18.
>
> Seungyoung Ahn
>
> KAIST

### 페이지 2

> Questions
>
> q Why do we study the ‘Semiconductor’?
>
> q What are PN junction and diode?
>
> q What is the difference between BJT and FET?
>
> q What are the roles of transistor in electronic system?
>
> q How does the circuits with transistors work?
>
> q How do we manufacture the integrated circuit (IC)?
>
>
>
>
> 2

### 페이지 3

> Contents
>
> q Fundamentals of Semiconductor
> Ø Doping
> Ø PN Junction
>
>
> q Diode
> Ø Principle
> Ø Application of Diode
>
>
> q Transistors
> Ø Bipolar Junction Transistor
> Ø Field Effect Transistor
> Ø IC Fabrication
>
>
>
>
> 3

### 페이지 4

> Semiconductors in modern automobiles
>
>
>
>
> 4

### 페이지 5

> Semiconductor Business for Automotive
>
>
>
>
> Source: Hyundai Autron
> 5

### 페이지 6

> Semiconductor Business Ecosystem
>
>
>
>
> Chip
> Foundry
>
>
>
>
> Fabless IDM
>
>
>
>
> Wafer Fab
> Equipment
>
>
> Material and
> Subsystems
> Electronic Design
> Automation Tools
>
> Chip IP Core
>
>
> Source: https://semiwiki.com/semiconductor-manufacturers/307494-the-semiconductor-ecosystem-explained
> 6

### 페이지 7

> Growth of Automotive Semiconductor Market
>
> q Automotive semiconductor, a $24 billion business, have experienced
> one of the fastest growth rates of any large segment in the $300 billion
> worldwide chip market.
> q An increasing number of powered systems requiring microcontrollers,
> sensors, and analog devices have lead the growth.
>
>
>
>
> 7

### 페이지 8

> Electronics in Automobile
>
> q Lexus Crash
> Ø http://www.dailymail.co.uk/news/article-1248177/Toyota-recall-Last-words-
> father-family-died-Lexus-crash.html
>
>
>
>
> 8

### 페이지 9

> Conductors
>
> q Materials can be classified by their ability to conduct electricity. This
> ability is related to the valence electrons.
>
>
>
>
> Core (+1)
> Copper is an example of an excellent
> conductor.
> It has only one electron in its valence
> Valence
> band, which can easily escape to the band
> +29
> conduction band, leaving behind a
> positive ion (the core).
> Like all metals, copper has many free
> electrons which are loosely held by the
> attraction of the positive metal ions.
>
>
> Ref.) Floyd, “Electronic Devices,” PEARSON
>
> 9

### 페이지 10

> Insulators
>
> q Insulators have tightly bound electrons with few electrons available
> for conduction.
> q Nonmetals, such as glass, air, paper, and rubber are excellent
> insulators and widely used in electronics.
> q Even these materials can break down and conduct electricity if the
> voltage is high enough.
>
>
>
>
> 10

### 페이지 11

> Semiconductors
>
> q A semiconductor is a material whose electrical conductivity is poor
> at low temperatures but is improved by minute additions of certain
> substances or by the application of heat, light, or voltage.
>
> q In intrinsic silicon, a few electrons can jump the energy gap between
> the valence and conduction band. Having moved into the
> conduction band, a “hole” (vacancy) is left in the crystal structure.
>
>
>
> Conduction Free
> band electron
> Energy gap Heat
> Energy
> Valence Hole
> band
> Electron-hole pair
>
> 11

### 페이지 12

> Semiconductors
>
> q Within the crystalline structure, there are two types of charge
> movement (current):
>
> 1. The conduction band electrons are free to move under the influence
> of an electric field.
> 2. The bound (valence) electrons move between atoms, effectively
> moving holes from one atom to another as illustrated. Holes act like
> positive charges, with their own mobility.
>
>
> Holes Electrons
>
>
>
>
> Si Si Si
>
>
>
>
> 12

### 페이지 13

> Periodic Table
>
>
>
>
> 13

### 페이지 14

> Doping of Semiconductors (N-Type)
>
> q Certain impurities will change the conductivity of silicon.
> q An impurity such as Antimony (pentavalent) has an electron that is not
> part of the bonding electrons so is free.
> q This creates an n-material.
>
>
>
> Free (conduction) electron
> Si from Sb atom
>
>
>
>
> Si Sb Si
>
>
>
>
> Si
>
>
>
>
> 14

### 페이지 15

> Doping of Semiconductors (P-Type)
>
> q An impurity such as boron (trivalent) leaves a vacancy in the valence
> band, creating a p-material.
> q Both p- and n- materials have energy levels that are different than
> intrinsic silicon.
>
>
>
>
> Si Hole from
> B atom
>
>
>
> Si B Si
>
>
>
>
> Si
>
>
>
>
> 15

### 페이지 16

> PN Junction
>
> q A p- and an n-material together form a pn junction.
> q When the junction is formed, conduction electrons move to the p-
> region, and fall into holes.
> Ø Filling a hole makes a negative ion and leaves behind a positive ion in the
> n-region.
> Ø This creates a thin region that is depleted of free charges at the boundary.
> Ø Typical barrier potential of a pn junction is approximately 0.7 V for silicon.
>
> Depletion region
> p region n region
> – +
> – +
> – +
> – +
> – +
> – +
> – +
> – +
>
>
>
> 16

### 페이지 17

> PN Junction
>
> Energy
>
>
>
> Conduction
> band
>
> Valence
> band
>
>
> 0
> p region n region
> Depletion
> Depletion region
> region
> p region n region
> – +
> – +
> – +
> – +
> – +
> – +
> – +
> – +
>
>
>
> 17

### 페이지 18

> PN Junction
>
>
>
>
> 18

### 페이지 19

> Forward Bias and Reverse Bias
>
> q Current flows through a pn junction when forward bias is applied.
>
> Depletion region
> p region n region
> – +
> – +
> – +
> – +
> – +
> – +
> – +
> – +
>
> Current
>
>
>
> + -
> Battery (1.5V)
>
>
>
>
> 19
> 19

### 페이지 20

> Diode
>
> q A diode is a semiconductor device with a single pn junction and metal
> connections to leads. It has the ability to pass current in only one
> direction.
>
>
>
>
> p n
>
>
>
> Depletion
> region
>
>
>
>
> 20

### 페이지 21

> Diode
>
> q Forward Bias q Reverse Bias
> Ø Forward bias is the condition Ø Reverse bias is the condition in
> which allows current in the which current is blocked.
> diode. The bias voltage must
> be greater than the barrier
> potential
>
>
> VF I F (mA) VBIAS VBR 0
> + – – + VR 0
> Knee
> IF I=0A
> – C
>
> R R
> + VBIAS VBIAS
> + – B Knee – +
> A VF
> 0
> 0 0.7 V IR
>
>
>
>
> 21

### 페이지 22

> Approximation of Diode Characteristic
>
> q Three diode approximations are:
>
>
> IF IF IF
>
>
>
>
> VR VF VR VF VR VF
> 0.7 V 0.7 V
>
>
> IR IR IR
>
> Ideal Practical Complete
>
>
>
>
> q In addition, the complete model includes the effect of a large reverse
> resistance that accounts for a tiny current when reverse-biased.
>
>
> 22

### 페이지 23

> Example
>
>
>
>
> R
>
> 3.3 kW
> +
> VBIAS 12 V
> –
>
>
>
>
> VR = VBIAS - 0.7 V = 12 V - 0.7 V = 11.3 V
> VR 11.3 V
> I= = = 3.4 mA
> R 3.3 kW
>
>
>
>
> 23

### 페이지 24

> Half-Wave Rectifier
>
> q When the source voltage Vs(t) is positive/negative, the diode is in the
> forward/reverse-bias region.
> q The current in the diode flows only in the forward bias region.
>
>
>
>
> 24

### 페이지 25

> Half-Wave Rectifier for Battery Charger
>
> q Current flows whenever the instantaneous ac source voltage is higher
> than the battery voltage.
> q Current limiting resistor is necessary to limit the current.
>
>
>
>
> 25

### 페이지 26

> Half-Wave Rectifier with Smoothing Capacitor
>
> q When the ac source reaches a positive peak, the capacitor is charged
> to the peak voltage.
> q When the source voltage drops below the voltage stored on the
> capacitor, the diode is reverse biased and there is no current.
> q The capacitor continues to supply current to the load slowly
> discharging until the next positive peak of the ac input.
> 𝑄 ≅ 𝐼! 𝑇 = 𝐶𝑉"
> 𝐼! 𝑇
> 𝐶=
> 𝑉"
>
>
>
>
> 𝑉"
> 𝑉! ≅ 𝑉# −
> 2
> 26

### 페이지 27

> Full-Wave Rectifier Circuits
>
> q Full-wave rectifier with 2 source and 2 diodes.
>
>
>
>
> 27

### 페이지 28

> Full-Wave Rectifier Circuits
>
> q Full-wave rectifier with 1 source and 4 diodes.
>
>
>
>
> 28

### 페이지 29

> Clipper Circuit
>
> q A portion of an input signal waveform is ”clipped” off.
>
>
>
>
> 29

### 페이지 30

> Clamp Circuit
>
> q Add a dc component to an ac input waveform so that the positive (or
> negative) peaks are forced to take a specified value.
> q The peak of the waveform are “clamped” to a specified voltage.
> q The capacitance is a large value so it discharges very slowly.
>
> 𝑣! (𝑡) = 𝑣"# (𝑡) − 𝑉$
>
>
>
>
> 30

### 페이지 31

> Linear Small-Signal Circuits
>
> q Quiescent point
> q For sufficient small ac signal, the characteristic is straight.
> &"$
> ∆𝑖% ≅ ∆𝑣%
> &'$ (
>
> q Dynamic resistance is
> &"$ )*
> 𝑟% ≅
> &'$ (
> '$ [Shockley Equation]
> 𝑖% = 𝐼+ 𝑒𝑥𝑝 −1
> #,%
> &"$ * ' &"$ * '$&
> = 𝐼+ 𝑒𝑥𝑝 $ è = 𝐼+ 𝑒𝑥𝑝
> &'$ #,% #,% &'$ ( #,% #,%
> '$&
> 𝐼%( ≅ 𝐼+ 𝑒𝑥𝑝 if 𝑣%( ≫ 𝑉-
> #,%
> &"$ .
> = $&
> &'$ ( #,%
> #,
> 𝑟% = . %
> $&
> 31

### 페이지 32

> Linear Small-Signal Circuits
>
> q As the Q point moves higher, a fixed-amplitude ac voltage produces an
> ac current of larger amplitude.
>
>
>
>
> 32

### 페이지 33

> Light Emitting Diode
>
> q Diodes can be made to emit light (electroluminescence) or sense light.
> Light-emitting diodes (LEDs) vary widely in size and brightness – from
> small indicating lights and displays to high-intensity LEDs that are used
> in traffic signals, outdoor signs, and general illumination.
>
>
>
> q LEDs are very efficient light emitters, and extremely reliable, so even
> wider use of LEDs can be expected in the future. Even automobile
> headlamps may use LEDs in the future.
>
>
>
>
> 33

### 페이지 34

> Light Emitting Diode
>
> q The forward voltage drop can vary from about 1.5 V to over 3 V
> depending on the type of diode, its color, and the amount of forward
> current. You need to take into account the specified maximum current
> allowed and the diode’s forward drop when choosing a limiting resistor.
>
>
>
> q Example
> Ø A certain bright red LED drops 2.2 V at a maximum current of 20 mA. What
> series resistor is required to limit the current to 20 mA from a 5.0 V source?
>
>
> Ø Answer
>
> Vs - VLED 5.0 V - 2.2 V
> R= = = 140 W
> I 20 mA
>
>
>
>
> 34

### 페이지 35

> Transistor
>
>
>
>
> 35

### 페이지 36

> Diode
>
> q Current flows through a pn junction when forward bias is applied.
>
> Depletion region
> p region n region
> – +
> – +
> – +
> – +
> – +
> – +
> – +
> – +
>
> Current
>
>
>
> + -
> Battery (1.5V)
>
>
>
>
> 36
> 36

### 페이지 37

> Bipolar Junction Transistor (BJT)
>
> q The BJT has three regions called the emitter, base, and collector.
> Between the regions are junctions as indicated.
> q The base is a thin lightly doped region compared to the heavily doped
> emitter and moderately doped collector regions.
>
>
> C (collector) C
>
>
>
>
> n Base-Collector p
> junction
> B p B n
> (base) Base-Emitter
> n p
> junction
>
>
>
>
> E (emitter) E
> npn pnp
>
>
>
>
> 37

### 페이지 38

> Bipolar Junction Transistor (BJT)
>
> q The direction of conventional current is in the direction of the arrow on
> the emitter terminal. The emitter current is the sum of the collector
> current and the small base current.
>
> 𝐼/ = 𝐼$ + 𝐼0
>
> + –
> + –
> IC IC
> IC IC
> n p
> IB IB IB IB
> + p + – n –
> n p
> IE IE
> IE IE
> – +
> – +
> npn pnp
>
>
>
>
> 38

### 페이지 39

> V-I Characteristic of BJT
>
> q The collector characteristic curves show the relationship of the three
> transistor currents.
>
>
> IC
>
> Ø The curve shown is for a fixed Breakdown
> based current. The first region is region
> C
> the saturation region. B Active
> Ø As VCE is increased, IC increases region
> until B.
> Then it flattens in region between
> points B and C, which is the Saturation
> active region. region
> Ø After C, is the breakdown region. A
> VCE
> 0 0.7 V VCE(max)
>
>
>
>
> 39

### 페이지 40

> V-I Characteristic of BJT
>
> q The collector characteristic curves illustrate the relationship of the three
> transistor currents.
>
> q By setting up other values of base current, a family of collector curves
> is developed.
>
>
>
>
> b is the ratio of collector current
> to base current.
>
> 𝑖! 𝛼
> 𝛽= =
> 𝑖" 1 − 𝛼
>
>
>
> 40

### 페이지 41

> BJT Amplifiers
>
> q A BJT amplifies AC signals by converting some of the DC power from
> the power supplies to AC signal power. An ac signal at the input is
> superimposed in the dc bias by the capacitive coupling. The output ac
> signal is inverted and rides on a dc level of VCE.
>
>
> RC
> Vin
>
>
>
> VBB
> RB +
> 0 r e′ VCC
> Vc –
> Vc
> +
> Vin VBB Vb
> –
> VCE
>
>
>
> 0
>
>
>
>
> 41

### 페이지 42

> BJT Switches
>
> q A BJT can be used as a switching device in logic circuits to turn on or
> off current to a load. As a switch, the transistor is normally in either
> cutoff (load is OFF) or saturation (load is ON).
>
>
>
> + VCC +VCC +VCC +VCC
>
>
> RC IC = 0 RC RC IC(sat) RC IC(sat)
>
> RB C RB C
> +
> 0V +VBB
> IB = 0 E IB E
> –
>
>
>
> In cutoff, the transistor In saturation, the transistor
> looks like an open switch. looks like a closed switch.
>
>
>
>
> 42

### 페이지 43

> Enhancement Metal-Oxide-Silicon Field Effect Transistor
>
> q The metal oxide semiconductor FET uses an insulated gate to isolate
> the gate from the channel. Two types are the enhancement mode (E-
> MOSFET) and the depletion mode (D-MOSFET).
> q An E-MOSFET has no channel until it is induced by a voltage applied
> to the gate, so it operates only in enhancement mode. An n-channel
> type is illustrated here; a positive gate voltage induces the channel.
>
>
> MOSFET
> Drain RD
> ID
>
>
> Induced
> SiO2
> n channel n
> + –
> + – +
> Gate p substrate VDD
> + –
> –
> + –
>
> n + n
> VGG
> –
>
>
> Source
>
>
>
> 43

### 페이지 44

> The D-MOSFET
>
> q The D-MOSFET has a channel that can is controlled by the gate
> voltage. For an n-channel type, a negative voltage depletes the
> channel; and a positive voltage enhances the channel.
> q A D-MOSFET can operate in either mode, depending on the gate
> voltage.
>
>
> RD
> D-MOSFET RD
>
>
>
>
> n n
> – + + –
> – + + –
> – + + + – +
> – +
> p VDD + – p VDD
> – –
> – + + –
> – + + –
> – +
> VGG n VGG n
> + –
>
>
>
>
> operating in D-mode operating in E-mode
>
>
> 44

### 페이지 45

> The D-MOSFET
>
> q In operation, the D-MOSFET has the unique property in that it can be
> operated with zero bias, allowing the signal to swing above and below
> ground. This means that it can operate in either D-mode or E-mode.
>
>
>
>
> ID
>
>
>
>
> ent
> em
> nc
> ha
> +VDD
>
>
>
>
> En
> Q
> RD C2
> Vout
> n Id
> tio
> C1 p le
> e
> D
>
> RL –VGS 0 +VGS
> Vin RG
> Vgs
>
>
>
>
> 45

### 페이지 46

> The E-MOSFET
>
> q The E-MOSFET is a normally off device. The n-channel device is
> biased on by making the gate positive with respect to the source. A
> voltage-divider biased E-MOSFET amplifier is shown.
>
>
> ID
>
>
>
> +VDD Enhancement
>
>
>
> RD C3
> R1 Vout Q
> IDQ
> C1
>
> Id
> RL
>
> Vin C2
> R2 RS VGS
> 0 VGS(th)
>
> Vgs
>
>
> VGSQ
>
>
>
>
> 46

### 페이지 47

> Structure of Field-Effect Transistors
>
>
>
>
> 47

### 페이지 48

> N-channel MOSFET (NMOS)
>
> q For vGS > Vto, a channel of n-type material is induced in the region
> under the gate.
>
>
>
>
> 48

### 페이지 49

> NMOS in Triode Region
>
> q As vGS increases, the channel becomes thicker.
> q For small values of vDS, iD is proportional to vDS.
> q The device behaves as a resistance whose value depends on vGS
>
>
>
>
> 49

### 페이지 50

> NMOS in Triode and Saturation Regions
>
> q As vDS increases, the channel pinches down at the drain end and iD
> increases more slowly. Finally, for vDS > vGS – Vto, iD becomes constant.
>
>
>
>
> 50

### 페이지 51

> Characteristic Curves for an NMOS transistor
>
>
>
>
> 51

### 페이지 52

> Transfer Curve of MOSFET
>
> q The transfer curve for a MOSFET
> Ø Parabolic shape
> Ø Entirely in the first quadrant for n-channel E-MOSFET
>
>
>
> ID
>
> The curve starts at VGS(th), which is a
> nonzero voltage that is required to
> have channel conduction. The
> equation for the drain current is
>
> I D = K (VGS - VGS(th) )
> 2
>
>
>
>
> 0 VGS(th) +VGS
> DI D
> gm =
> DVGS
>
> 52

### 페이지 53

> MOSFET as a Switch
>
> Full Bridge Inverter
>
>
>
>
> 53
> 53

### 페이지 54

> Contact and Non-Contact Switches
>
> q Non-Contact (Semiconductor) Switch
> Ø Advantages
> § Small size
> § Fast switching
> § Long lifetime
> Ø Disadvantages
> § Small load capacity
> § Low temperature durability
> § Noise sensitive
>
>
>
>
> 54
> 54

### 페이지 55

> Integrated Circuit (IC) Fabrication
>
> q Wafer
> Ø A thin slice of semiconductor material, such as a crystalline silicon, used in
> electronics for the fabrication of integrated circuits.
> ① Chip: Thin small piece of wafer where including
> electronic integrated circuits
> ② Scribe Line: Borderline between chips
> ③ TEG(Test Element Group): Chip for test operation
> ④ Edge Die: Loss area
> ⑤ Flat Zone: Flat part for detection of round wafer
> Ref.) http://samsungsemiconstory.com
>
>
>
>
> 55

### 페이지 56

> IC Fabrication Process
>
> q Semiconductor Technology at TSMC (with narration)
> Ø https://www.youtube.com/watch?v=4Q_n4vdyZzc
>
>
> q Wafer Manufacturing Process
> Ø https://www.youtube.com/watch?v=3TOpg1niATg
>
>
> q Wafer Fabrication (SK Hynix)
> Ø https://www.youtube.com/watch?v=AcDn4bvW5IU
>
>
>
>
> 56

### 페이지 57

> CMOS Structures
>
>
>
>
> 57

### 페이지 58

> CMOS Process
>
>
>
>
> 58

### 페이지 59

> Examples of Static Logic Gates
>
>
>
>
> 59

### 페이지 60

> Examples of Static Logic Gates
>
> q Inverter
>
>
>
>
> 60

### 페이지 61

> Examples of Static Logic Gates
>
> q Driver Size Control
>
>
>
>
> 61

### 페이지 62

> Examples of Static Logic Gates
>
> q NOR Gate
>
>
>
>
> 62

### 페이지 63

> Examples of Static Logic Gates
>
>
>
>
> 63

### 페이지 64

> Resistance
>
> q The resistance of a material is a function of the material's resistivity, ρ,
> and the material's dimensions.
>
> 𝜌 𝐿 5 𝑠𝑐𝑎𝑙𝑒 𝜌 𝐿
> 𝑅= 5 = 5
> 𝑡 𝑊 5 𝑠𝑐𝑎𝑙𝑒 𝑡 𝑊
>
> 𝐿 𝜌
> 𝑅 = 𝑅123456 5 𝑅123456 =
> 𝑊 𝑡
>
>
>
>
> 64

### 페이지 65

> Capacitors
>
> q Metal-to-metal capacitor and poly-to-poly capacitor
>
>
>
>
> 65

### 페이지 66

> IC Packages
>
> q Examples of Transistor Packages
>
>
>
> 3 Collector 3 Collector
> 3 Collector
> 3
> 2 2
> Base 1
> 1 Base Base
> 1 1 Emitter
> 2 1 Emitter
> 2 2 Emitter
> 3 3 2
> 1
>
>
>
> E
> B
> C
>
> C (case)
>
> B E
> C C
> E B
>
>
>
>
> 66

### 페이지 67

> IC Packages
>
> q IC Packages
> Ø A case for semiconductor chip on which integrated circuit is formed.
> Ø There are a variety of packages from a single chip package to SiP, System
> In Package in which several chips form an electronic system.
> Ø Package Functions
> 1. Shut out environmental influences
> 2. Provide electrical connectivity
> 3. Dissipate heat
> 4. Improve handling
>
>
>
>
> 67
