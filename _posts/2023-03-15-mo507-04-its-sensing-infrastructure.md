---
layout: post
title: "[MO507] 04. ITS 센싱 인프라"
date: 2023-03-15 12:10:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_04_page_143.png
---


- 원본 페이지: 131–172



## 먼저 보는 핵심

ITS를 위한 센서와 감지 인프라를 살펴봤다. 어떤 데이터를 어디서 수집하고 통신망을 통해 어떻게 전달하는지가 이후 교통 정보와 제어의 품질을 좌우한다는 점을 공부했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 143페이지](/assets/images/course-mo507/MO507_chapter_04_page_143.png)

### 페이지 131
> Intelligent Transportation
> Systems –Sensing Infrastructure
>
>
>
>
> CEE 320
> Steve Muench

### 페이지 132
> Outline
>
> 1. What are traffic detectors?
> 2. Traffic detector
> importance
> 3. Detector types
> 4. Use Example

### 페이지 133
> What Are Traffic Detectors?

### 페이지 134
> Traffic Detection Systems Structure
>
>
> Detector Processor/Controller Storage

### 페이지 135
> Why Is Traffic Detection Important?

### 페이지 136
> Why Is Traffic Detection Important?
>
>
>
>
> Freeway Monitoring

### 페이지 137
> Why Is Traffic Detection Important?
>
>
>
>
> Actuated Signal Control

### 페이지 138
> Why Is Traffic Detection Important?
>
>
>
>
> Ramp Meter Control

### 페이지 139
> Why Is Traffic Detection Important?
>
>
>
>
> Road Discipline Enforcement

### 페이지 140
> Why Is Traffic Detection Important?
>
>
>
>
> Dynamic Traffic Assignment

### 페이지 141
> Why Is Traffic Detection Important?
>
> ! !
> ATIS
>
>
>
>
> E-Message Sign
>
>
>
>
> Control Center
>
> Quality Data

### 페이지 142
> Traffic Detector Types
> • Inductive loops
> • Video
> • Microwave
> • Infrared
> • Acoustic
> • Radar
> • Magnetic
> • Radio frequency
> • Global positioning system (GPS)

### 페이지 143
> Share of Detector Types at new ATMS Sites
>
>
>
> Microwave,
> Magnetic,
> 7.13%
> 0.11%
> Infrared,
> 11.35% Loops, 37.75%
>
>
> CCTV, 17.03%
>
>
>
> Acoustic,
> 8.17%
> AVI, 3.92% VIP, 14.55%

### 페이지 144
> Popular Traffic Detector Types
>
>
>
>
> Inductive loops Video Image Processors (VIPs)

### 페이지 145
> Popular Traffic Detector Types
>
>
>
>
> Remote Traffic
> Microwave Sensor (RTMS)
>
>
>
>
> Photos and picture from Electronic Integrated Systems, Inc.

### 페이지 146
> Popular Traffic Detector Types
>
>
>
>
> Infrared Sensors Magnetic Sensors

### 페이지 147
> Popular Traffic Detector Types
>
>
>
>
> Radio Frequency Tag

### 페이지 148
> Popular Traffic Detector Types
> ASIM TT 298: Doppler RADAR, ultrasonic, passive infrared.
>
>
>
>
> Volume, classification, speed, occupancy, queue detection, wrong-way

### 페이지 149
> Popular Traffic Detector Types
> ASIM TT 298: Doppler RADAR, ultrasonic, passive infrared.

### 페이지 150
> Popular Traffic Detector Types
>
>
>
>
> Intersection Control Traffic Data Acquisition
>
>
> = infrared (counting)
>
> = ultrasonic (vehicle height)
>
> = microwave doppler radar (speed)

### 페이지 151
> Popular Traffic Detector Types
>
>
>
>
> GPS-Based Tracking Systems

### 페이지 152
> Inductance Loop Detectors
>
> • Most popular
>
>
> Photos from Never
> Fail Loop Systems, Inc.

### 페이지 153
> Inductance Loop Detectors

### 페이지 154
> Inductance Loop Detectors
> • A Schematic Diagram
>
>
>
>
> • The inductance seen at the loop terminals is modified by the
> capacitance and results in an inductance which increases with
> increased operating frequency.

### 페이지 155
> Loop Detector Signatures

### 페이지 156
> Inductance Loop Detectors
>
> Field Component
>
> Traffic Control
> Cabinet
>
>
> Pull
> Box
> Lead-In
> Loop Cable
> wires DEUs

### 페이지 157
> Inductance Loop Detectors

### 페이지 158
> Inductance Loop Detectors
> Loop inductance decreases when a car is on top of it.
> Inductance
> T = ton
> 0
> ton
>
>
>
>
> T = toff
> toff
> Time

### 페이지 159
> Inductance Loop Detectors
>
> Inductance
>
> High
>
> low
> Tn Single
> tn1 loop measurements?
> tn2 tn3 Tn+1 Time
>
> • Single loops can measure:
> – Occupancy (O): % of time loop is occupied
> per interval
> – Volume (N): vehicles per interval

### 페이지 160
> Dual Loop Detector
>
> • Formed by two consecutive single loop
> detectors placed a short distance apart
>
>
>
>
> lloop ldist

### 페이지 161
> Dual Loop Detectors
>
>
> lloop ldist
>
> T = t2 T = t1
>
> • Dual loop measurements
> Speed =
> l dist Speed (ot + ot )
> Lvehicle = 2 1
> t 2 − t1 2
> oti = on-time for loop detector i
> Measured vehicle lengths are used to classify vehicles into
> different categories, such as long and short.

### 페이지 162
> Inductance Loop Detectors
> Only 20 sec aggregated data are available from TSMC
>
>
>
>
> TSMC queried
> measured data 20 sec data
> per 20 sec. (e.g. 0:00:00 3, 0.98
> 0:00:20 2, 0.65)
>
> real time
> Loop measurements
> s Station User
> cabinet

### 페이지 163
> Can We Get Speed from a Single Loop?
>
> • Perhaps…
>
> EVL
> s=
> to
> s = speed (ft/sec)
> EVL = effective vehicle length (ft)
> to = occupancy time (s)
>
>
>
> EVL ~ vehicle length + detector length

### 페이지 164
> Can We Get Speed from a Single Loop?
>
> • Using typical traffic data
> N sec
> s= × 3600
> T ×O× g hr
> s = speed (miles/hr)
> N = number of vehicles in the observation interval
> T = observation interval (s)
> O = percentage of time the loop is occupied by vehicles
> during the observation interval (occupancy)
> g = speed estimation parameter
> 5280 ft mile
> g=
> EVL × 100 100 converts percent to decimal

### 페이지 165
> Inductance Loop Detectors

### 페이지 166
> Video Image Processors

### 페이지 167
> Video Image Processors

### 페이지 168
> A Use Example: Ramp
> Metering

### 페이지 169
> Ramp Meter Schematic
>
>
>
>
> Diagram from
> ITS Decision website

### 페이지 170
> Example: SR 520

### 페이지 171
> What is the Difference?

### 페이지 172
> Primary References
> • Cosgrove, C. and Cutchin, C. (2003). ITS Decision. Website hosted by the
> California Center for Innovative Transportation at the University of
> California and Berkeley and Caltrans. http://www.calccit.org/itsdecision
>
> • Wang, Y. (2004). CEE 599F, Advanced Traffic Detection Systems Course
> Pak. Civil and Environmental Engineering, University of Washington.
