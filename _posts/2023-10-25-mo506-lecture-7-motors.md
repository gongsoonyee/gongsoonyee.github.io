---
layout: post
title: "[MO506] Lecture 7 — Motors"
date: 2023-10-25 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo506/MO506_lecture_07_motors_p004.png
---

강의일: 2023-10-25

- 원본: [Lecture_7_Motors.pdf](<../../original/MO506/Lecture_7_Motors.pdf>)
- 페이지 수: 68
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

전동기가 전기 에너지를 회전 운동으로 바꾸는 원리를 공부했다. 토크와 속도, 전류 및 자기장의 관계를 중심으로 모터 종류와 차량 구동에서의 역할을 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 4페이지](/assets/images/course-mo506/MO506_lecture_07_motors_p004.png)

### 페이지 1

> MO506 (PD551)
>
> Fundamentals of Vehicular Electric Systems
>
> Motors
>
>
> 2023. 10. 25.
>
> Seungyoung Ahn
>
> KAIST

### 페이지 2

> History of Electric Vehicle
>
> I. Beginning (1828~1904)
>
>
> Ø In 1828, Stephen Anyos Jedlik invented the world's first
> electric motor and a small model car.
> Ø In 1837, Robert Davidson invented the first electric car
> powered by galvanic cells.
> Ø In 1865, Gaston Plante invented lead–acid battery.
> Ø In 1873, gasoline vehicle development started.
> Ø In 1886, Karl Benz invented Patent Motorwagen.
> Ø In 1886, electric taxi is produced in UK
> Ø In 1890s, gasoline and diesel technology advanced in Europe.
> Ø Electric vehicle became popular in US in 1900s. About 50% of cars in New
> York are electric vehicles.
> 2

### 페이지 3

> History of Electric Vehicle
>
> II. Dark Ages (1908~2008)
>
> Ø After Ford made Model T in 1908, the gasoline cars occupied the car
> market.
> Ø In 1920s, huge amount of oil was found in Texas, the price of gasoline went
> down. (Gasoline vehicle: $500~1,000, electric vehicle: $3,000)
> Ø Until 1980s, EV was used only in specific application such as golf cart.
> Ø In 1980, Zero Emission Law is announced in California, US.
> Ø In 1990, GM showed EV1 in LA auto show, and sold 1150 units in 1996.
> EV1 run 160km for 4-hour charging. Max speed was 130km/h.
>
>
>
>
> Ø In 2003, ZE Law was withdrawn due to oil industry and car industry.
>
>
> 3

### 페이지 4

> History of Electric Vehicle
>
> III. Revisited (2008~Present)
>
> Ø Toyota produced hybrid EV Prius.
> Ø Due to increase of oil price and environmental regulation, the EVs are
> developed again.
> Ø In 2011, major car makers GM, Benz, Volvo, Audi, Volkswagen, Renault,
> and more companies showed EV models in Frankfurt motor show.
> Ø Tesla EVs are included to government support in Korea.
> § Korean laws on the limitations (< 10h charging, > 120 km/charge, > 25˚ slope)
> will be abolished.
>
>
>
>
> 4

### 페이지 5

> Category of Electric Motors
>
>
>
> Electric Motors
>
>
>
> DC Motors AC Motors
>
>
>
>
> Brush DC Brushless DC Induction Synchronous Linear
>
>
>
> • Wound Field • Wound rotor • Reluctance • Induction
> • PM Field • Squirrel Cage • Hysteresis • Synchronous
> • 1-phase, 3-phase • 1-phase, 3-phase
>
>
>
>
> 5

### 페이지 6

> Power Range of Motors
>
> Type Power
>
> Wound Field 7.5 kW ~ 15 kW
> DC
> PM Field 30 W ~ 7.5 kW
>
> Single Phase 250 W ~ 3.75 kW
> Induction
> (Asynchronous)
> Three Phase 750 W ~ 3.75 MW
>
> Three Phase
> AC 750 W ~ 3.75 kW
> (PM)
> Three Phase
> Synchronous 750 kW ~ 37.5 MW
> (DC Field Winding)
>
> Single Phase ~ 75W
>
>
> 6

### 페이지 7

> Motor and Internal Combustion Engine
>
> q Electric vehicle has very good acceleration at low speed.
>
>
>
>
> RPM RPM
>
> Engine Motor
>
> Power = Torque x RPM
>
> 7

### 페이지 8

> DC Motors
>
>
>
>
> 8

### 페이지 9

> DC Motor
>
>
>
>
> 9

### 페이지 10

> DC Motor for EV
>
>
>
>
> 10

### 페이지 11

> Advantages and Disadvantages of DC Motors
>
> q Advantages of DC motors
> Ø Controllability
> Ø Size
>
>
> q Disadvantages of DC motors
> Ø Brush Wearing
> Ø Sparks
> Ø RF Noise
> Ø Cost
>
>
>
>
> 11

### 페이지 12

> Applications of DC Motors
>
> q DC power systems are not very common in the contemporary
> engineering practice. However, DC motors have been used in industrial
> applications for years.
>
> q Coupled with a DC drive, DC motors provide very precise control DC
> motors can be used with conveyors, elevators, extruders, marine
> applications, material handling, paper, plastics, rubber, steel, and
> textile applications, automobile, aircraft, and portable electronics, in
> speed control applications.
>
>
>
>
> 12

### 페이지 13

> DC Motor
>
>
>
>
> 13

### 페이지 14

> Rotor Assembly of DC Motor
>
>
>
>
> 14

### 페이지 15

> DC motor and generator
>
> q DC motor
>
>
>
>
> I
> I
>
>
>
>
> 15

### 페이지 16

> DC motor and generator
>
> q DC generator
>
>
>
>
> + -
>
>
>
>
> 16

### 페이지 17

> DC motor
>
>
>
>
> 17

### 페이지 18

> Two-Pole DC Motor
>
>
>
>
> 18

### 페이지 19

> Four-Pole DC Motor
>
>
>
>
> 19

### 페이지 20

> Brushless DC (BLDC) Motor
>
> q Current A, B, and C are changing in time with difference phase.
> q Hall sensors are used to detect the position of the rotor.
> q Electric speed controller (ESC) is used to control the speed of the
> period of the current.
> q Without friction of brush, the lifetime of the system is much extended.
>
>
>
>
> 20

### 페이지 21

> Equivalent Circuit of DC Motor
>
>
>
>
> Field Generation Part Motor Driving Part
>
>
> Voltage for magnetic Field: 𝑉! = 𝑅! 𝐼!
> Induced Armature Voltage: 𝐸" = 𝐾𝜙𝜔#
> Developed Torque: 𝑇$%& = 𝐾𝜙𝐼"
> Developed Power: 𝑃$%& = 𝜔# 𝑇$%& = 𝐸" 𝐼"
>
> 𝜙 : magnetic flux produced by each stator pole
> 𝐾 : machine constant
> 𝜔# : angular velocity of the rotor
> 21

### 페이지 22

> Series-Connected DC Motors
>
> q The field winding is in series with the armature.
> q Useful torque-speed characteristic.
> q Larger diameter wire for field winding and smaller resistance of field
> resistor are required to avoid much voltage drop.
>
>
>
>
> 22

### 페이지 23

> Series-Connected DC Motors
>
>
>
> ϕ = 𝐾! 𝐼! = 𝐾! 𝐼"
> ∝H
>
> 𝐸" = 𝐾ϕ𝜔# = 𝐾𝐾! 𝜔# 𝐼"
>
> 𝑇$%& = 𝐸" ×𝐼" = 𝐾𝐾! 𝜔# 𝐼"'
>
> 𝑉( = 𝐼" 𝑅! + 𝐼" 𝑅" + 𝐸"
>
> 𝑉(
> 𝐼" =
> 𝑅! + 𝑅" + 𝐾𝐾! 𝜔#
>
> 𝐾𝐾! 𝑉('
> 𝑇$%& =
> 𝑅! + 𝑅" + 𝐾𝐾! 𝜔# '
>
>
>
> 23

### 페이지 24

> Series-Connected DC Motors: Torque-Speed Characteristic
>
> q At very low speed, 𝐼! = 𝐼" becomes large, and magnetic saturation
> occurs.
> q At high speed, rotational loss due to windage and eddy current become
> large.
>
>
>
>
> 𝐾𝐾! 𝑉'(
> 𝑇$%& =
> 𝑅! + 𝑅" + 𝐾𝐾! 𝜔# (
>
>
>
>
> 24

### 페이지 25

> Magnetization Curve
>
> q Initial magnetization
> Ø The magnetic fields of the atoms in a small domains are aligned.
> Ø However, the field directions are random for the various domains, and
> external macroscopic field is zero.
> q When field is applied,
> Ø The domains tend to align with the applied field.
> Ø For weak magnetic field, the magnetization is reversible.
> Ø When stronger magnetic field is applied, the domains tend to maintain their
> alignment even if the applied field is reduced to zero.
>
>
>
>
> 25

### 페이지 26

> Core Loss
>
>
> *
> 𝑊 = - 𝐴𝑙𝐻 𝑑𝐵
> )
>
>
>
>
> 26

### 페이지 27

> Magnetic Energy
>
> q Energy Stored in a Magnetic Field
> Ø For constant permeability,
>
> 𝐵$ 1
> 𝑊!"# = # 𝑑𝑣 = 𝐵𝐻 (J/𝑚% )
> 2𝜇 2
>
>
> Ø For nonlinear B-H curve,
>
> 𝑊!"# = # 𝐻 0 𝑑𝐵 (J/𝑚% )
>
>
>
>
> 27

### 페이지 28

> Magnetization Curve
>
> q Relation between field current and induced armature voltage
> q As 𝐸" = 𝐾𝜙𝜔# , and 𝐻 ∝ 𝐼, the magnetization curve has the same
> shape as B-H curve.
> 𝐸"+ 𝑛+ 𝜔+
> = =
> 𝐸"' 𝑛' 𝜔'
>
>
>
>
> 28

### 페이지 29

> Shunt-Connected DC Motor
>
>
>
>
> Adjustable
> resistor
>
>
>
>
> 29

### 페이지 30

> Shunt-Connected DC Motor
>
> q Power Flow
>
> Input Power : 𝑃&' = 𝑉( 𝐼)
>
> 1! "
> Field Loss : 𝑃*&+,-.,/00 = = 𝑉( 𝐼4
> 2# 32$%&
>
>
> Armature Loss : 𝑃"5!.,/00 = 𝐼6 $ 𝑅6
>
> Developed Power: 𝑃-+7 = 𝐼6 𝐸6 = 𝜔! 𝑇-+7
>
>
>
>
> 30

### 페이지 31

> Torque-Speed Characteristic
>
>
>
> 𝐸" = 𝐾𝜙𝜔#
>
> 𝐸" 𝐼"
> = 𝐾𝜙𝐼" = 𝑇
> 𝜔#
>
>
>
> 𝑉' = 𝑅" 𝐼" + 𝐸"
>
> 𝑇$%&
> 𝐼" =
> 𝐾𝜙
>
> 𝑅" 𝑇$%&
> 𝑉' = + 𝐾𝜙𝜔#
> 𝐾𝜙
>
> 𝐾𝜙
> 𝑇$%& = 𝑉 − 𝐾𝜙𝜔#
> 𝑅" '
>
>
>
>
> 31

### 페이지 32

> Example: DC Machine Performance Calculations
>
> q A DC machine below is operating with a speed of 800 rpm with 𝐼" =
> 30𝐴 and 𝐼! = 2.5𝐴. Find 𝑉! , 𝑉( , 𝑇$%& , and 𝑃$%& .
>
>
>
>
> 50 Ω
> 0.3 Ω
>
>
>
>
> 2.5
>
>
>
>
> 32

### 페이지 33

> Example: DC Machine Performance Calculations
>
> q Solution
> Ø 𝑉4 = 𝐼4 𝑅4 = 50×2.5 = 125 𝑉
>
> Ø 𝑇-+7 = 𝐾𝜙𝐼6 ,
> 899
> As 𝐸6 = 145× = 96.67 𝑉 = 𝐾𝜙𝜔! ,
> :$99
>
> ;' =>.>@
> 𝐾𝜙 = = ") = 1.154
> <( 899×( )
> *+
>
> 𝑇-+7 = 𝐾𝜙𝐼6 = 1.154×30 = 34.62 𝑁𝑚
>
> Ø 𝑃-+7 = 𝜔! 𝑇-+7 = 83.78×34.62 = 2900 𝑊
> 𝑃-+7 = 𝐼6 𝐸6 = 30×96.67 = 2900 𝑊
>
> Ø 𝑉( = 𝑅6 𝐼6 + 𝐸6 = 0.3 30 + 96.67 = 105.67 𝑉
>
>
>
>
> 33

### 페이지 34

> Example: Shunt-Connected DC Motor
>
> q At a speed of 1200 rpm, the rotational loss is 𝑃,-. = 1450 𝑊. When
> 𝑇-/. = 250𝑁𝑚, determine the motor speed and efficiency.
>
>
>
>
> 34

### 페이지 35

> Example: Shunt-Connected DC Motor
>
> q Solution
> Ø For 𝜔, = 280,
> .
> 𝐼- = / 0/! = 10 𝐴
> " #$%
>
> 1& 345
> 𝐾𝜙 = = () = 2.228
> 2' 6355
> *+
>
> Ø For 𝑇789 = 250,
> ; 6<=5
> 𝑇:79 = 2,-. = () = 11.54, 𝑇789 = 250
> ' 6355( )
> *+
> 𝑇@AB = 𝑇:79 + 𝑇789 = 261.5 𝑁𝑚
> D
> $/0 3G6.=
> 𝐼C = EF = 3.334 = 117.4 𝐴
> 𝐸C = 𝑉D − 𝑅C 𝐼C = 240 − 0.065 117.4 = 232.4 𝑉
> & 1 3I3.<
> 𝜔, = EF = 3.334 = 104.3 𝑟𝑎𝑑/𝑠
>
> Ø 𝑃789 = 𝑇789 ×𝜔, = 250 104.3
> 𝑃JK = 𝑉D × 𝐼- + 𝐼C = 240 10 + 117.4 = 30.58 𝑘𝑊
> ; 3G.54
> 𝜂 = -1. = ×100% = 85.3%
> ;23 I5.=4
>
>
> 35

### 페이지 36

> Other DC Motors
>
> q Separately Excited Motors
> Ø Can control the speed by varying 𝑉4 or 𝑉( .
>
>
>
>
> q Permanent Magnet Motors
> Ø Pros
> § Small size
> § Less power consumption
> Ø Cons
> § Magnet can be demagnetized by over heating or excessive armature current.
> § Torque is smaller
>
>
> 36

### 페이지 37

> Speed Control of DC Motors
>
> q For automotive applications, DC motor is useful for small power system:
> starting, wind shield wipers, fans, and power windows.
> q Efficient control of DC level can be implemented by using electronic
> switch, rectifier, and low pass filter.
>
>
>
>
> 37

### 페이지 38

> Speed Control of DC Motors
>
> q Effect of varying armature resistance
>
> 𝐾𝜙
> 𝑇-+7 = 𝑉 − 𝐾𝜙𝜔!
> 𝑅6 (
>
>
>
>
> 38

### 페이지 39

> Speed Control of DC Motors
>
> q Effect of varying armature supply voltage VT
>
> 𝐾𝜙
> 𝑇-+7 = 𝑉 − 𝐾𝜙𝜔!
> 𝑅6 (
>
>
>
>
> 39

### 페이지 40

> Speed Control of DC Motors
>
> q Effect of varying IF
>
> 𝐾𝜙
> 𝑇-+7 = 𝑉 − 𝐾𝜙𝜔!
> 𝑅6 (
>
>
>
>
> What if RF suddenly becomes too large? (Open in field generation circuit)
> à IA becomes very large, and the machine speeds up very rapidly.
> 40

### 페이지 41

> Video Clip on Motors
>
> q DC Motor
> Ø DC motor
> § https://www.youtube.com/watch?v=LAtPHANEfQo
>
>
> Ø Universal motor using DC and AC
> § https://www.youtube.com/watch?annotation_id=annotation_145077053&feature
> =iv&src_vid=LAtPHANEfQo&v=0PDRJKz-mqE
>
>
> Ø BLDC Motor
> § https://www.youtube.com/watch?v=bCEiOnuODac
>
>
>
>
> 41

### 페이지 42

> AC Motors
>
>
>
>
> 42

### 페이지 43

> Arago’s Disk
>
>
>
>
> 43

### 페이지 44

> Mechanism of Induction Motor
>
>
>
>
> q Ref.) Sang-Hoon Kim, Electric Motor Control, Chapter 3 - Alternating
> current motors: Synchronous motor and induction motor, 2017.
> 44

### 페이지 45

> Induction Motor with Squirrel Cage Rotor
>
>
>
>
> 45

### 페이지 46

> Three-Phase Induction Motor
>
> q Magnetic field generation
>
>
>
>
> 46

### 페이지 47

> Balanced Three-Phase Circuits
>
> q What is three-phase?
>
>
>
>
> q Why three-phase?
> Ø Low wire cost (Smaller current due to higher voltage)
> § Single Phase: 2 wire, 𝐿𝑜𝑠𝑠)*+,-%
> § Three Phase: 3 Wire, 𝐿𝑜𝑠𝑠'./%% = 𝐿𝑜𝑠𝑠)*+,-% /3
> Ø Easy to handle for AC motors
>
>
> 47

### 페이지 48

> Three-Phase Induction Motor
>
> q Magnetic field in the air gap:
>
> 𝐵U = 𝐾𝑖U 𝑡 cos 𝜃
>
>
>
>
> 48

### 페이지 49

> Rotating Operation of Induction Motor
>
> 1. Current is generated in rotor
> 2. The generated current in rotor makes rotating torque
>
>
>
>
> 49

### 페이지 50

> Three-Phase Induction Motor
>
>
> 𝐵" = 𝐾𝑖" 𝑡 𝑐𝑜𝑠 𝜃 𝑖" = 𝐼! cos 𝜔𝑡
> 𝐵D = 𝐾𝑖D 𝑡 𝑐𝑜𝑠 𝜃 − 120° 𝑖D = 𝐼! cos 𝜔𝑡 − 120°
> 𝐵E = 𝐾𝑖E 𝑡 𝑐𝑜𝑠 𝜃 − 240° 𝑖E = 𝐼! cos 𝜔𝑡 − 240°
>
>
>
>
> 50

### 페이지 51

> Three-Phase Induction Motor
>
>
> 𝐵" = 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 𝑐𝑜𝑠 𝜃
> 𝐵D = 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 − 120° 𝑐𝑜𝑠 𝜃 − 120°
> 𝐵E = 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 − 240° 𝑐𝑜𝑠 𝜃 − 240°
>
> 𝐵#"F = 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 𝑐𝑜𝑠 𝜃
> +𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 − 120° 𝑐𝑜𝑠 𝜃 − 120° cos 𝑥 cos 𝑦
> +𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 − 240° 𝑐𝑜𝑠 𝜃 − 240° 0
> = (
> cos 𝑥 + 𝑦 + cos 𝑥 − 𝑦
> :
> 𝐵#"F = $ 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 + 𝜃 + 𝑐𝑜𝑠 𝜔𝑡 − 𝜃
> :
> + $ 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 + 𝜃 − 240° + 𝑐𝑜𝑠 𝜔𝑡 − 𝜃
> :
> + $ 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 + 𝜃 − 480° + 𝑐𝑜𝑠 𝜔𝑡 − 𝜃
> =0
> 3
> 𝐵#"F = 𝐾𝐼! 𝑐𝑜𝑠 𝜔𝑡 − 𝜃
> 2
> = 𝐵! 𝑐𝑜𝑠 𝜔𝑡 − 𝜃
>
>
> 51

### 페이지 52

> Three-Phase Induction Motor
>
> q Magnetic flux in the gap:
> 𝐵VUW = 𝐵# cos 𝜔𝑡 − 𝜃
> q Maximum flux density occur when 𝜃 = 𝜔𝑡.
> Ø In two-pole machine:
> 𝑑𝜃
> 𝜃 = 𝜔𝑡 → =𝜔
> 𝑑𝑡
>
>
>
>
> 52

### 페이지 53

> Induction Motor
>
> q Two rotor types
> Ø Squirrel-cage rotor
> Ø Wound rotor
>
>
> q Operation of Induction Motor
> Ø http://www.youtube.com/watch?v=HWrNzUCjbkk
>
>
>
>
> 53

### 페이지 54

> Induction Motor – Skew of Cage Bars
>
> q The cage bars are arranged in an offset pattern to the axis of rotation in
> order to prevent torque fluctuations. This is called "skew".
>
>
>
>
> 54

### 페이지 55

> Synchronous Speed
>
> q Synchronous Angular Velocity for P-pole system is
> Y
> 𝜔X = .
> ([/')
> q In rpm,
> +')]
> 𝑛X = [
> .
>
>
>
>
> Synchronous speed for f=60Hz
>
>
>
>
> 55

### 페이지 56

> Induction Motor – Slip and Speed
>
> q Slip
> Ø Relative speed as a function of synchronous speed
>
> 𝜔X − 𝜔#
> 0≤𝑠= ≤1
> 𝜔X
> 𝜔X^_W = 𝑠𝜔
> 𝜔X : synchronous speed
> 𝜔# : mechanical speed
>
> q Rotor Impedance
>
>
> 𝑍` = 𝑅` + 𝑗𝑠𝜔𝐿`
>
> 𝑉_a$/`%$ 𝑠𝑉#Ub
> 𝐼` = =
> 𝑅` + 𝑗𝑠𝜔𝐿` 𝑅` + 𝑗𝑠𝜔𝐿`
>
>
> 56

### 페이지 57

> Torque-Speed Characteristic for Induction Motor
>
> q At low speed, the torque produced by the motor is larger than that
> needed to drive the load.
> Ø The excess torque causes the system to accelerate.
> q Eventually, the speed stabilizes at the point for which the torque
> produced by the motor equals the torque needed to drive the load.
>
>
>
>
> (Load)
>
>
>
>
> 57

### 페이지 58

> Torque-Speed Characteristic for Induction Motor
>
>
>
>
> 58

### 페이지 59

> Torque-Speed Characteristic for Induction Motor
>
> q When the starting torque is less than the starting torque of load;
> Ø If power is applied, the system does not move, and excessive currents are
> drawn by the motor and the motor could overheat and be destroyed.
> Ø The motor is capable of keeping the load moving once the speed exceeds
> 𝑛: by using a mechanical clutch.
>
>
>
>
> 59

### 페이지 60

> Torque-Speed Characteristic
>
> q At high speed
> Ø The slip decreases to zero and torque becomes zero.
> Ø Torque is proportional to slip.
> q At low speed
> Ø Torque is nearly independent of slip.
>
>
>
>
> 60

### 페이지 61

> Equivalent Circuit Analysis
>
> q Rotor Equivalent Circuit
> 𝑠𝑉#Ub
> 𝐼` =
> 𝑅` + 𝑗𝑠𝜔𝐿`
>
>
>
>
> 𝑉!"# = 𝐸$
>
>
>
>
> 61

### 페이지 62

> Equivalent Circuit Analysis
>
> q Complete Equivalent Circuit
>
>
>
>
> 62

### 페이지 63

> Selection of Induction Motors
>
> q Most Important Considerations in selecting and induction motor
> 1. Efficiency
> 2. Starting Torque
> 3. Pull-out Torque
> 4. Power Factor
> 5. Starting Current
>
>
>
> Ø Rotor resistance ↑
> à starting torque ↑, but efficiency ↓
> Ø Leakage Inductance (Xs) ↑
> à starting current ↓, but power factor ↓
>
>
>
>
> 63

### 페이지 64

> Synchronous Motor
>
> q Rotor winding carries DC current.
> Ø For small motor, permanent magnet is used instead.
> q Synchronous Angular Velocity for P-pole system is
> 𝜔
> 𝜔X =
> 𝑃/2
> q Synchronous Motor
>
>
>
>
> 64

### 페이지 65

> Torque-Speed Characteristic
> 120𝑓
> 𝑛! : Revolutions per minute 𝑛0 = (P: number of magnetic poles)
> 𝑃
>
>
>
>
> 65

### 페이지 66

> Alternator
>
> q A Synchronous Motor as a Generator
>
>
>
>
> 66

### 페이지 67

> Video Clip on Motors
>
> q AC Motor
> Ø 3-phase Induction Motor
> § https://www.youtube.com/watch?v=LtJoJBUSe28
>
>
> Ø Single-phase Induction Motor
> § https://www.youtube.com/watch?v=awrUxv7B-a8
>
>
> Ø Synchronous Motor
> § https://www.youtube.com/watch?v=Vk2jDXxZIhs
>
>
>
>
> 67

### 페이지 68

> Summary of DC and AC Motors
>
> q General DC Motor
>
> q Brushless DC Motor (BLDC)
>
> q Asynchronous Induction Motor
>
> q Synchronous Motor
>
>
>
>
> 68
