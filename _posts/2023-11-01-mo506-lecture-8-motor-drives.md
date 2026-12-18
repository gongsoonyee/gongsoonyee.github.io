---
layout: post
title: "[MO506] Lecture 8 — Motor Drives"
date: 2023-11-01 12:10:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo506/MO506_lecture_08_motor_drives_p004.png
---

강의일: 2023-11-01

- 원본: [Lecture_8_Motor_Drives.pdf](<../../original/MO506/Lecture_8_Motor_Drives.pdf>)
- 페이지 수: 21
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

모터 드라이브가 전원과 모터 사이에서 전력을 변환하고 속도·토크를 제어하는 흐름을 공부했다. 모터만이 아니라 전력전자 회로와 제어가 함께 있어야 차량 구동이 원하는 대로 동작한다는 점을 메모했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 4페이지](/assets/images/course-mo506/MO506_lecture_08_motor_drives_p004.png)

### 페이지 1

> MO506 (PD551)
>
> Fundamentals of Vehicular Electric Systems
>
> Motor Drives
>
>
> 2023. 11. 01.
>
> Seungyoung Ahn
>
> KAIST

### 페이지 2

> Contents
>
> q DC Motor Drives
> Ø Protection
> Ø Rectifier
> Ø Converter
>
>
> q AC Motor Drives
> Ø Inverter
>
>
>
>
> 2

### 페이지 3

> Protection of Circuit
>
>
>
>
> 3

### 페이지 4

> Full-Wave Rectifier Circuits
>
> q Full-wave rectifier with 1 source and 4 diodes.
>
>
>
>
> 4

### 페이지 5

> DC Motor Drives
>
>
>
>
> AC or DC supply
>
> Motor Tachogenerator
> Speed
> reference
> Control Power
> circuits converter
>
> Speed feedback
>
>
>
>
> 5

### 페이지 6

> Voltage Regulator
>
> q Three different ways to reduce voltages.
> Ø For 6V at the load,
> (a) R=2 ohm, loss of PR=18 W
> (b) RCE is controllable, but still the same loss as (a), no linear resistance
> (c) Chopper, no power wasted at off time but some wasted at on time,
> need regulating circuit, AC noise generation, max. current limit, heat issue
> § Pulse Width Modulation (PWM)
> § Pulse Frequency Modulation (PFM)
>
>
>
>
> 6

### 페이지 7

> Voltage Regulator
>
> q Chopper control of inductive loads (motor) is the same as for resistive
> loads, however, we have to be careful to prevent the appearance of
> dangerously high voltages each time the inductive load is switched ‘off’.
>
> q The root of the problem lies with the energy stored in magnetic field of
> the inductor. When an inductance L carries a current I, the energy
> stored in the magnetic field (W) is given by
>
> 1 !
> 𝑊 = 𝐿𝐼
> 2
>
> q Removing the energy in the inductor (windings in motor) in a short time
> will cause very high voltage generating sparks.
>
> 𝑑𝑖
> 𝑉=𝐿
> 𝑑𝑡
>
> 7

### 페이지 8

> Voltage Regulator
>
> q Chopper-type Voltage Regulator
> Ø (a) When the transistor is on, current flows through the load.
> Ø (b) When the transistor is turned off, the stored energy in the inductance
> cannot suddenly disappear.
> § The current diverts into the only other route available, and flows upwards
> through the low-resistance path offered by the diode.
> § The current will continue to ‘freewheel’ until the energy originally stored in the
> inductance is dissipated as heat, mainly in the load resistance.
>
>
>
>
> 8

### 페이지 9

> Buck Converter (1/5)
>
> q The Buck Converter is used in switched mode power supply (SMPS)
> circuits where the DC output voltage needs to be lower than the DC
> input voltage.
> q The buck converter circuit consists of the switching transistor, together
> with the flywheel circuit (Dl, L1 and C1).
>
>
>
>
> 9

### 페이지 10

> Buck Converter (2/5)
>
> q Transistor Switch ‘on’ Period
> Ø When the switching transistor is on, it is supplying the load with current.
> Ø Initially current flow to the load is restricted as energy is stored in L1,
> therefore the current in the load and the charge on C1 builds up gradually
> during the ‘on’ period.
> Ø Notice that throughout the on period, there will be a large positive voltage
> on D1 cathode and so the diode will be reverse biased and therefore play
> no part in the action.
>
>
>
>
> 10

### 페이지 11

> Buck Converter (3/5)
>
> q Transistor Switch ‘off’ Period
> Ø When the transistor switches off as shown in the figure, the energy stored
> in the magnetic field around L1 is released back into the circuit.
> Ø The voltage across the inductor (the back e.m.f.) is now in reverse polarity
> to the voltage across L1 during the ‘on’ period, and sufficient stored energy
> is available in the collapsing magnetic field to keep current flowing for at
> least part of the time the transistor switch is open.
>
>
>
>
> 11

### 페이지 12

> Buck Converter (4/5)
>
> q Transistor Switch ‘off’ Period
> Ø The back e.m.f. from L1 now causes current to flow around the circuit via
> the load and D1, which is now forward biased.
> Ø Once the inductor has returned a large part of its stored energy to the
> circuit and the load voltage begins to fall, the charge stored in C1 becomes
> the main source of current, keeping current flowing through the load until
> the next ‘on’ period begins.
>
>
>
>
> 12

### 페이지 13

> Buck Converter (5/5)
>
> q Transistor Switch ‘off’ Period
> Ø The overall effect of this is that, instead of a large square wave appearing
> across the load, there remains only a ripple waveform, i.e. a small
> amplitude, high frequency triangular wave with a DC level of:
>
> $!"
> q 𝑉"#$ = 𝑉%& = 𝑉%& 𝐷, (𝐷: 𝑑𝑢𝑡𝑦 𝑐𝑦𝑐𝑙𝑒)
> $!" '$!##
>
>
>
>
> 13

### 페이지 14

> Boost Converter (1/5)
>
> q Switched mode supplies can be used for many purposes including DC
> to DC converters. Often, although a DC supply, such as a battery may
> be available, its available voltage is not suitable for the system being
> supplied.
> q For example, the motors used in driving electric automobiles require
> much higher voltages, in the region of 500V, than could be supplied by
> a battery alone. Even if banks of batteries were used, the extra weight
> and space taken up would be too great to be practical. The answer to
> this problem is to use fewer batteries and to boost the available DC
> voltage to the required level by using a boost converter.
> q Another problem with batteries, large or small, is that their output
> voltage varies as the available charge is used up, and at some point
> the battery voltage becomes too low to power the circuit being supplied.
> However, if this low output level can be boosted back up to a useful
> level again, by using a boost converter, the life of the battery can be
> extended.
>
>
> 14

### 페이지 15

> Boost Converter (2/5)
>
> q The boost converter is different to the Buck Converter in that it’s output
> voltage is equal to, or greater than its input voltage.
> q Source of a boost converter
> Ø The DC input to a boost converter can be from many sources as well as
> batteries, such as rectified AC from the mains supply, or DC from solar
> panels, fuel cells, dynamos and DC generators.
> q Power conservation
> Ø It is important to remember that, as power (P) = voltage (V) x current (I), if
> the output voltage is increased, the available output current must decrease.
>
>
>
>
> 15

### 페이지 16

> Boost Converter (3/5)
>
> q MOSFET On Period at Start Up
> Ø During this time MOSFET conducts, a current flows between the positive
> and negative supply terminals through L1, which stores energy in its
> magnetic field.
> Ø There is virtually no current flowing in the remainder of the circuit.
>
>
>
>
> 16

### 페이지 17

> Boost Converter (4/5)
>
> q MOSFET Off Period
> Ø As the MOSFET is rapidly turned off, the sudden drop in current causes L1
> to produce a back e.m.f. in the opposite polarity to the voltage across L1, to
> keep current flowing.
> Ø This higher voltage (VIN +VL) forward biases D1. The resulting current
> through D1 charges up C1 to VIN +VL minus the small forward voltage
> drop across D1, and also supplies the load.
>
>
>
>
> 17

### 페이지 18

> Boost Converter (5/5)
>
> q MOSFET On Period after the Initial Start Up
> Ø D1 is turned off due to the charge on C1. So the output of the circuit is
> isolated from the input, however the load continues to be supplied with VIN
> +VL from the charge on C1.
> Ø Although the charge C1 drains away through the load during this period,
> C1 is recharged each time the MOSFET switches off, so maintaining an
> almost steady output voltage across the load.
> ($" ($"
> q 𝑉"#$ = %!" = , (𝐷: 𝑑𝑢𝑡𝑦 𝑐𝑦𝑐𝑙𝑒)
> )*% )*+
> !" &%!##
>
>
>
>
> 18

### 페이지 19

> Driver Current Issues
>
> q The motor works almost as well as it would if fed with pure d.c.
> Ø The armature inductance of the motor causes the waveform of armature
> current to be much smoother than the waveform of armature voltage.
> è The torque ripple is much less than might have been feared.
> Ø Secondly, the inertia of the armature is sufficiently large for the speed to
> remain almost steady despite the torque ripple.
> Ø It is indeed fortunate that such a simple arrangement works so well,
> because any voltage regulating system would be very expensive.
>
>
> q When power electronic converters is shared with other electrical
> systems, any sudden change in the power supplied by the converter to
> the motor will cause two drawbacks.
> Ø A sudden increase in the current drawn from the supply will cause a
> momentary drop in the supply voltage, because of the effect of the supply
> impedance.
> Ø There may be an enforced delay before the supply can furnish extra power.
>
>
> 19

### 페이지 20

> Inverter
>
> q Generation of AC from DC
>
> Ø Freewheeling diode is required.
>
>
>
>
> 20

### 페이지 21

> Reference
>
> q Austin Hughes, Electric Motors and Drives – Fundamentals, Types and
> Applications, 3rd edition, Elsevier, 2006
> q http://www.learnabout-electronics.org
>
>
>
>
> 23
