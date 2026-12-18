---
layout: post
title: "[MO506] Lecture 2 — Fundamentals"
date: 2023-08-30 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo506/MO506_lecture_02_fundamentals_p004.png
---

강의일: 2023-08-30

- 원본: [Lecture_2_Fundamentals.pdf](<../../original/MO506/Lecture_2_Fundamentals.pdf>)
- 페이지 수: 39
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

차량 전기 시스템의 기본 구성과 전기적 기초를 공부했다. 차량에서 전원·부하·배선이 어떻게 연결되는지 큰 흐름을 먼저 잡고, 뒤의 반도체·모터 주제를 이해할 바탕으로 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 4페이지](/assets/images/course-mo506/MO506_lecture_02_fundamentals_p004.png)

### 페이지 1

> MO506 (PD551)
>
> Fundamentals of Vehicular Electric Systems
>
> Fundamentals of Electronics
>
>
> 2023. 08. 30.
>
> Seungyoung Ahn
>
> KAIST

### 페이지 2

> Questions
>
> q What are current and voltage?
>
> q What are KVL and KCL?
>
> q What is impedance? What kind of impedances can you explain?
>
> q What are capacitor and inductor?
>
> q What is the equivalent circuit model?
>
>
>
>
> 2

### 페이지 3

> Contents
>
> q Fundamentals of Electronics
> Ø Voltage and Current
> Ø Basic Principles
>
>
> q Lumped Components
> Ø Resistor
> Ø Capacitor
> Ø Inductor
>
>
>
>
> 3

### 페이지 4

> Bohr Atom
>
> q The Bohr model of the atom is that electrons can circle the nucleus
> only in specific orbits, which correspond to discrete energy levels
> called shells.
>
> Energy
>
>
>
> Electron
> The atomic number is the Proton
> number of protons in the nucleus. Neutron
>
>
>
>
> Nucleus Shell 1
> The outermost occupied shell is Shell 2
> called the valence shell and
> electrons that occupy this shell
> are called valence electrons.
> Ref.) Floyd, “Electronic Devices,” PEARSON
>
> 4

### 페이지 5

> The Four Fundamental Forces in Universe (Particle Physics)
>
> q In particle physics, fundamental forces are the ways that elementary
> particles interact with one another.
>
>
>
>
> Ref.) http://wikipedia.com
>
> 5

### 페이지 6

> The Four Fundamental Forces in Universe (Particle Physics)
>
> q Four known fundamental interactions
> Ø Electromagnetism
> § Describes a number of macroscopic phenomena of everyday experience.
> – Friction, rainbows, lightning, and all human-made devices using electric current, such
> as television, lasers, and computers
> § Electromagnetism fundamentally determines all macroscopic, and many atomic
> level, properties of the chemical elements, including all chemical bonding.
> Ø Strong interaction
> Ø Weak interaction
> Ø Gravitation
>
>
>
> Binds protons and neutrons,
>
>
>
>
> Disintegration of a cell nucleus,
>
>
>
>
> 6 Ref.) http://wikipedia.org

### 페이지 7

> Periodic Table
>
>
>
>
> 7

### 페이지 8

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
> band, which can easily escape to the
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
> 8

### 페이지 9

> Current
>
> q Current is the time rate of charge flow through a cross section of a
> conductor or circuit element.
>
>
> 𝑑𝑞 𝑡
> 𝑖 𝑡 =
> 𝑑𝑡
>
>
>
>
> 9

### 페이지 10

> Voltage
>
> q Voltage: Energy transferred per unit of charge that flows through the
> element
> Ø Unit of Voltage: volt = joules/coulomb
>
>
>
>
> 10

### 페이지 11

> Resistor
>
>
>
>
> 11

### 페이지 12

> Equivalent Circuit
>
> q Equivalent circuit is a theoretical circuit that retains all of the electrical
> characteristics of a given circuit.
> q Simplified
> q Valid for specific frequency range.
>
>
>
>
> ?
>
>
>
>
> 12

### 페이지 13

> Kirchhoff’s Current Law
>
> q The net current entering a node is zero.
>
>
>
>
> Node a: 𝑖! + 𝑖" = 𝑖#
> Node b: 𝑖# = 𝑖$
> Node c: 𝑖% + 𝑖& + 𝑖' = 0
>
> Node a: −𝑖! − 𝑖" + 𝑖# = 0
> Node b: −𝑖# + 𝑖$ = 0
> Node c: −𝑖% − 𝑖& − 𝑖' = 0
> 13

### 페이지 14

> Kirchhoff’s Voltage Law
>
> q The algebraic sum of the voltages equals zero for any closed path
> (loop) in an electrical circuit.
>
>
>
>
> 14

### 페이지 15

> Example of KVL
>
>
>
>
> 15

### 페이지 16

> Series Resistance
>
>
>
>
> 16

### 페이지 17

> Parallel Resistance
>
>
>
>
> 17

### 페이지 18

> Example of Series and Parallel Resistances
>
>
>
>
> 18

### 페이지 19

> Voltage Division
>
>
>
>
> 𝑅!
> 𝑣! = 𝑅! 𝑖 = 𝑣()(*+
> 𝑅! + 𝑅" + 𝑅#
>
> 𝑅"
> 𝑣" = 𝑅! 𝑖 = 𝑣
> 𝑅! + 𝑅" + 𝑅# ()(*+
>
> 𝑅#
> 𝑣# = 𝑅! 𝑖 = 𝑣()(*+
> 𝑅! + 𝑅" + 𝑅#
>
>
>
>
> 19

### 페이지 20

> Current Division
>
>
>
>
> 𝑣 𝑅" 𝐺!
> 𝑖! = = 𝑖()(*+ = 𝑖()(*+
> 𝑅! 𝑅! + 𝑅" 𝐺! + 𝐺"
>
> 𝑣 𝑅! 𝐺"
> 𝑖" = = 𝑖 = 𝑖
> 𝑅" 𝑅! + 𝑅" ()(*+ 𝐺! + 𝐺" ()(*+
>
> 1 1
> 𝑅! = , 𝑅" =
> 𝐺! 𝐺"
>
>
>
>
> 20

### 페이지 21

> Example
>
> Q) Find 𝑉, , 𝑣- , 𝑖- , 𝑖.
>
>
>
>
> 21

### 페이지 22

> Direct Current and Alternating Current
>
>
>
>
> 22

### 페이지 23

> Impedance
>
> q Electrical Impedance
> 𝑉
> 𝑍=
> 𝐼
> q Wave Impedance
> Ø Affected by material, structure, etc.
> 𝐸"#
> 𝑍! = #
> 𝐻"
> q Intrinsic Impedance
> Ø For plane wave,
> 𝐸"# 𝜇 𝜇" 𝜇$
> 𝜂= #= =
> 𝐻" 𝜖 𝜖" 𝜖$
>
> q Characteristic Impedance
> 𝑉# 𝑉% 𝑅 + 𝑗𝜔𝐿
> 𝑍" = # = % =
> 𝐼 𝐼 𝐺 + 𝑗𝜔𝐶
>
>
>
> 23

### 페이지 24

> Impedance
>
>
> 𝑍 = 𝑅 + 𝑗𝑋
>
> Resistance
> (R)
> Impedance (Z) Inductive Reactance
> Unit: Ohm (Ω) (jωL)
> Reactance Inductance
> (X)
> Capacitive Reactance
> (1/jωC)
> Conductance Capacitance
> (G)
> Admittance (Y=1/Z) Inductive Susceptance
> Unit: Siemens (S) (1/jωL)
> Susceptance
> (B)
> Capacitive Susceptance
> (jωC)
>
>
> 24

### 페이지 25

> Capacitor
>
> q A capacitor is a passive two-terminal electrical component used to
> store energy in an electric field.
> q Capacitance is the ratio of the change in an electric charge in a system
> to the corresponding change in its electric potential.
>
>
>
>
> 𝑑𝑣
> 𝑖 𝑡 =𝐶
> 𝑑𝑡
>
>
> 25

### 페이지 26

> Operation of Capacitor
>
>
>
>
> 26

### 페이지 27

> Displacement Current
>
> q The electric displacement field is defined as:
>
> 𝐷 = 𝜖5𝐸 + 𝑃
> where:
> 𝜖5 is the permittivity of free space, E is the electric field intensity, and P is
> the polarization of the medium.
>
> q Differentiating this equation with respect to time defines the
> displacement current, which therefore has two components in a
> dielectric.
> 𝜕𝐸 𝜕𝑃
> 𝐽6 = 𝜖5 +
> 𝜕𝑡 𝜕𝑡
>
>
>
> 27

### 페이지 28

> Displacement Current in a Capacitor
>
>
>
>
> 28

### 페이지 29

> Capacitance of a Capacitor
>
>
>
> 𝜖𝐴
> 𝐶=
> 𝑑
> 𝜖 = 𝜖/ 𝜖0
> 𝜖0 = 8.85 ×101!" 𝐹/𝑚
>
>
>
>
> 29

### 페이지 30

> Capacitances in Series and Parallel
>
>
>
>
> 30

### 페이지 31

> Equivalent Circuit of a Capacitor
>
> q High frequency effect
>
>
>
>
> 31

### 페이지 32

> Example of Circuit with a Capacitor (1)
>
>
>
>
> 32

### 페이지 33

> Example of Circuit with a Capacitor (2)
>
>
>
>
> 33

### 페이지 34

> Inductor
>
> q An inductor is a passive electrical component that stores energy in a
> magnetic field when electric current flows through it.
> q Inductance is a property of an electrical conductor which opposes a
> change in current, by storing and releasing energy from a magnetic
> field surrounding the conductor when current flows.
>
>
> 𝑑Ф 𝜇𝑁𝐴
> 𝑣=𝑁 Ф= 𝑖
> 𝑑𝑡 𝑙
> 𝜇𝑁𝐴
> 𝑑 𝑖
> =𝑁 𝑙
> 𝑑𝑡
> "
> 𝜇𝑁 𝐴 𝑑𝑖 𝑑𝑖
> = =𝐿
> 𝑙 𝑑𝑡 𝑑𝑡
> =L
>
> 𝜇𝑁 " 𝐴
> 𝑑𝑖 ∴𝐿=
> 𝑣 𝑡 =𝐿 𝑙
> 𝑑𝑡
> 34

### 페이지 35

> Inductances in Series and Parallel
>
>
>
>
> 35

### 페이지 36

> Equivalent Circuit of a Inductor
>
>
>
>
> 36

### 페이지 37

> Current, Voltage, Power, and Energy in an Inductor
>
>
>
>
> 37

### 페이지 38

> Example of Circuit with a Inductor
>
>
>
>
> 38

### 페이지 39

> Questions
>
> q What are current and voltage?
>
> q What are KVL and KCL?
>
> q What is impedance? What kind of impedances can you explain?
>
> q What are capacitor and inductor?
>
> q What is the equivalent circuit model?
>
>
>
>
> 39
