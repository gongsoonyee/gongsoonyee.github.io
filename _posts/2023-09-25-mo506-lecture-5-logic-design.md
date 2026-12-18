---
layout: post
title: "[MO506] Lecture 5 — Logic Design"
date: 2023-09-25 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo506/MO506_lecture_05_logic_design_p004.png
---

강의일: 2023-09-25

- 원본: [Lecture_5_Logic_Design (2).pdf](<../../original/MO506/Lecture_5_Logic_Design (2).pdf>)
- 페이지 수: 70
- PDF 텍스트 레이어에서 추출한 본문입니다. 이미지에만 포함된 문구는 추출되지 않을 수 있습니다.

## 먼저 보는 핵심

논리 게이트와 불리언 연산으로 디지털 회로를 설계하는 기초를 공부했다. 논리식과 진리표를 회로 동작으로 옮기고, 조합 논리의 구성 원리를 메모했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 4페이지](/assets/images/course-mo506/MO506_lecture_05_logic_design_p004.png)

### 페이지 1

> MO506 (PD551)
>
> Fundamentals of Vehicular Electric Systems
>
> Logic Design
>
>
> 2023. 09. 25.
>
> Seungyoung Ahn
>
> KAIST

### 페이지 2

> Questions
>
> q What is ‘analog’ and what is ‘digital’?
>
> q What is the Karnaugh map?
>
> q How can we implement the logic into hardwares?
>
> q What is the flipflop?
>
> q What are the synchronous system and asynchronous system?
>
> q What is the state machine?
>
> q Why do we use NAND/NOR instead of AND/OR in semiconductor?
>
> q Why do we study the ‘Logic Design’?
> 2

### 페이지 3

> Contents
>
> q Boolean Algebra
>
> q Logic Gates
>
> q Karnaugh Maps
>
> q Design of Traffic Signal
>
> q Physical Realization
>
>
>
>
> George Boole: 1815-1864
>
> 3

### 페이지 4

> Simple Traffic Signal
>
> q Fixed-time traffic signal
> Ø Timing:
> § Green: 5 sec., Yellow: 1 sec., Red: 6 sec
> Ø Symmetry
> § ① and ③ in SN are the same.
> § ② and ④ in EW are the same.
>
> SN
>
> ② R Y G ①
> G
> Y
> R EW
> R
> Y EW: East West
> EW G SN: South North
> ③ G Y R ④
> R: Red
> Y: Yellow
> G: Green
> SN
>
>
> 4

### 페이지 5

> Propositional Logic
>
> q Ancient Greek philosophers
>
> q A proposition is a statement that can be TRUE or FALSE
>
> q Propositions can be compounded by means of the operators AND,
> OR and NOT
>
>
>
> q By the way… why do we study logic design?
>
>
>
>
> 5

### 페이지 6

> Example
>
> q Propositions may be TRUE or FALSE
> Ø it is raining
> Ø the weather forecast is bad
> q A combined proposition example is:
> Ø it is raining OR the weather forecast is bad
>
> q We can assign values to propositions, for example:
> Ø I will take an umbrella if it is raining OR the weather forecast is bad
>
>
> q Means that the proposition “I will take an umbrella” is the result of
> the Boolean combination (OR) between raining and weather forecast
> being bad.
>
> q In fact we could write:
> Ø I will take an umbrella = it is raining OR the weather forecast is bad
>
>
> 6

### 페이지 7

> Diagrammatic Representation and Truth Table
>
>
>
>
> Rain
>
> Bad Weather OR Take Umbrella
> Forecast
>
>
>
>
> Raining Bad Forecast Umbrella
> False False False
> False True True
> True False True
> True True True
>
>
>
> 7

### 페이지 8

> More complex propositions
>
> q (Take Umbrella)
> = (NOT (Take Car) ) AND ( (Bad Forecast ) OR (Raining ) )
>
>
> Rain
>
> Bad Weather OR
> Forecast
>
> AND Take Umbrella
>
>
>
> Car NOT
>
>
>
> 8

### 페이지 9

> Fundamentals of Boolean Algebra
>
> q The truth values are replaced by 1 and 0.
> Ø 1 = TRUE
> Ø 0 = FALSE
>
>
> q Propositions are replaced by variables:
> Ø R = it is raining
> Ø W = The weather forecast is bad
>
>
> q Operators are replaced by symbols
> Ø ' = NOT
> Ø + = OR
> Ø • = AND
>
>
>
>
> 9

### 페이지 10

> Simplification and Precedence
>
> q (Take Umbrella)
> = (NOT (Take Car) ) AND ( (Bad Forecast ) OR (Raining ) )
>
> q U = (C’)•(W+R)
>
> q The highest precedence operator is evaluated first.
>
> OPERATOR SYMBOL PRECEDENCE
> NOT ' Highest
> AND • Middle
> OR + Lowest
>
> q Truth Table
>
>
>
>
> 10

### 페이지 11

> Truth Table for “Umbrella” Propositions
>
> q U = (C’)•(W+R)
>
>
> W R C X1=R+W X2=C' U=X1•X2
> 0 0 0 0 1 0
> 0 0 1 0 0 0
> 0 1 0 1 1 1
> 0 1 1 1 0 0
> 1 0 0 1 1 1
> 1 0 1 1 0 0
> 1 1 0 1 1 1
> 1 1 1 1 0 0
> Inputs Partial Results Outputs
>
>
>
>
> 11

### 페이지 12

> Algebraic Manipulation
>
> q (A')' = A, A • A' = 0, A + A' = 1
>
> q Associative
> Ø (A•B)•C = A•(B•C)
> Ø (A+B)+C = A+(B+C)
> q Commutative
> Ø A•B = B•A
> Ø A+B = B+A
> q Distributive
> Ø A•(B+C) = A•B + A•C
> Ø A+(B•C) = (A+B)•(A+C) (strange but true!)
>
>
> q A•A = A, A+A = A
> q A•0 = 0, A•1 = A, A+0 = A, A+1 = 1
>
>
> 12

### 페이지 13

> More General Simplification Rules
>
> q There are many possible simplification rules involving more than one
> variable. We will look at just one:
>
> Ø A + A•( B ) = A
>
>
> q It is possible to prove this by construction a truth table, or by direct
> proof as follows:
>
> Ø A + A•B = A•(1+B) (Distributive law)
>
> Ø A•(1+B) = A•1 (Simplification rule with 1 and 0)
>
> Ø A•1 = A (Simplification rule with 1 and 0)
>
>
>
>
> 13

### 페이지 14

> De Morgan’s Theorem
>
> q Two of the most used simplification rules come from de Morgan’s
> theorem:
> Ø (A+B)' = A' • B'
> Ø (A•B)' = A' + B'
> Ø Note that (as before) A and B can be any Boolean expression.
>
>
> q The theorem holds for any number of terms, so:
> Ø (A+B+C)' = ( (A+B)+C)'
> Ø ((A+B)+C)' = ( (A+B)' ) • C'
> Ø ((A+B)' ) • C' = A' • B' • C'
> Ø (A•B•C....•X)' = A' + B' + C' + ......+ X
>
>
>
>
> 14

### 페이지 15

> More Rules
>
> q The principle of Duality
> Ø (A+B)' = A' • B'
> Ø (A•B)' = A' + B'
>
>
> q Complement expressions
> Ø U = C' •(W+R)
> has the complement equation
> Ø U' = (C' •(W+R))'
>
>
>
>
> 15

### 페이지 16

> Schematic Representation of Boolean Functions
>
>
>
>
> 16

### 페이지 17

> NAND/NOR Gates
>
> q NAND/NOR are commonly used building blocks for most circuits.
>
> q NAND/NOR can easily be constructed from transistors.
>
> q NAND is complete.
> Ø A set of Boolean functions f1,f2,… is “complete” if and only if any
> Boolean function can be generated by a combination these functions.
>
>
> NOT
>
> OR
> AND
>
>
> q Is NOR complete?
>
> 17

### 페이지 18

> 3-input NAND gate
>
>
>
>
> 18

### 페이지 19

> XOR/XNOR Gates
>
>
>
>
> 19

### 페이지 20

> Building an XOR gate from NAND gates
>
> q We can start with the Boolean equation
> Ø A XOR B = A'.B + A.B‘
>
>
> q using de Morgan's theorem,
> Ø A XOR B = ((A'.B)' . (A . B')')‘
>
> Ø Is it best?
>
>
>
>
> 20

### 페이지 21

> Best Circuit
>
>
>
>
> q How do we prove that this circuit implements the correct boolean
> function?
>
>
>
>
> 21

### 페이지 22

> The Logician's Solution
>
>
>
>
> 22

### 페이지 23

> The Hardware Engineer's Solution
>
> q Work round the circuit to construct the input/output truth table, and
> verify that it is the same as the XOR gate.
>
>
>
>
> 23

### 페이지 24

> How Many Possible Gates Are There?
>
> q So far we have seen ONE one-input gate and SIX two-input gates.
> Ø One-input: Not
> Ø Tow-input: AND, OR, NAND, NOR, XOR, XNOR
>
>
> q But in theory there are 4 possible one-input gates and 16 possible
> two-input gates.
>
>
>
>
> 24

### 페이지 25

> All One-Input Gates
>
>
>
>
> NOT
>
>
>
>
> 25

### 페이지 26

> All Two-Input Gates
>
>
>
>
> 26

### 페이지 27

> Designing Circuits with Certain Gates Only
>
> q Of all the useful gates, NAND and NOR are simpler and smaller to
> build and faster in operation.
>
> q When designing a circuit to calculate a Boolean function, it then
> makes sense to try and engineer it by using these gates only.
>
> q To do that it is helpful to be able to manipulate the schematic circuit
> diagram.
>
>
>
>
> 27

### 페이지 28

> Graphical Application of de Morgan
>
> q de Morgan's theorem can be applied graphically,
> Ø Ex.) A+B = (A'.B')' has the circuit equivalent:
>
>
>
>
> Ø or, just using circles for inversion:
>
>
>
>
> 28

### 페이지 29

> Symbolic Circuit Manipulation Example
>
>
>
>
> 29

### 페이지 30

> Control and Data Variables
>
> q A controlled function circuit.
> Ø when C=0 the output is 0, and when C=1 the output is A
>
>
>
>
> q Functionally we interpret it to have:
> Ø 1 data input
> Ø 1 control input
> Ø and 1 output.
>
>
> 30

### 페이지 31

> Multiplexer
>
> q Now consider a circuit with two data inputs A and B and one
> control input C and one output defined as follows:
> Ø if C=0 the output R=A
> Ø if C=1 the output R=B
>
>
> q This is in essence a digital switch and is called a multiplexer.
> Ø We use the AND function to gate the A and B inputs:
>
>
>
>
> Ø And combine the two outputs with an OR since A+0=A and B+0=B
>
>
>
>
> 31

### 페이지 32

> Canonical Form
>
> q A common canonical form is a sum of minterms.
>
> q A minterm is simply a product term (i.e. a conjunction) containing
> each input (RHS) variable or its negation:
> Ø R = A•B•C + A•B'•C' + A'•B•C (O) canonical Form
> Ø R = B•C + B' + A'•B•C (x) not canonical Form
>
> Not minterm
>
>
>
> q Consider
> Ø X = B•C + A'•B•C
> As (A+A‘)=1,
> Ø X = (A+A')•B•C + A'•B•C
> Ø X = A•B•C + A'•B•C + A'•B•C
>
>
>
> 32

### 페이지 33

> Canonical Form from Truth Table
>
>
>
>
> Ø X = A'•B•C + A•B'•C + A•B•C' + A•B•C
>
>
>
>
> 33

### 페이지 34

> Canonical Form derived from a circuit
>
> q Consider
>
>
>
>
> Ø X = A'•(B'+C•(A+B))
> By multiplying out,
> Ø X = A'•B‘ + A'•C•A + A'•C•B
> As A'•C•A=0,
> Ø X = A'•B' + A'•C•B
> Ø X = A'•B'•(C+C') + A'•C•B
> Ø X = A'•B'•C + A'•B'•C' +A'•B•C
>
>
>
>
> 34

### 페이지 35

> Why use the canonical form?
>
> q Clearly the canonical form is not the smallest circuit representation.
>
> q However, it can be obtained automatically from a truth table, and
> easily from Boolean equations and circuits.
>
> q The canonical form is used in automated design and analysis of
> circuits.
>
>
>
>
> 35

### 페이지 36

> Minimization
>
> q Clearly, the cheapest (and typically most reliable) circuit
> implementing a Boolean equation is the smallest or fastest circuit.
>
> q Thus, having obtained an equation in canonical form we seek to
> simplify it.
>
> q However, this is no easy task.
>
>
>
>
> 36

### 페이지 37

> Minimization
>
> q Consider
> Ø X = A'•B•C + A•B'•C + A•B•C' + A•B•C
>
>
> q One possible factorization is
> Ø X = A'•B•C + A•B'•C + A•B•(C' + C)
> Ø X = A'•B•C + A•B'•C + A•B
>
>
> q Further minimization
> Ø X = A'•B•C + A•B'•C + A•B•C' + A•B•C
> Ø X = A'•B•C+A•B'•C+A•B•C'+A•B•C+A•B•C+A•B•C
> Ø X = (A'+A)•B•C + (B'+B)•A•C + (C'+C)•A•B
>
>
> q The simplest form
> Ø X = B•C + A•C + A•B
>
>
>
> 37

### 페이지 38

> Karnaugh Map
>
> q Since we are not all brilliant mathematicians it is unlikely that we will
> find simplifications of the kind used in the last slide.
>
> q However, there is a simple graphical aid to factorization known as
> the Karnaugh map.
>
> q The Karnaugh map is a truth table written out in a particular form.
>
>
>
>
> 38

### 페이지 39

> Karnaugh Map
>
> q Notice that it is laid out so that only one of the variables changes in
> adjacent columns.
>
>
>
>
> Ø X = A'•B•C + A•B'•C + A•B•C' + A•B•C
> è X = B•C + A•C + A•B
>
>
> 39

### 페이지 40

> Example of Karnaugh Map
>
>
>
>
> 40

### 페이지 41

> Karnaugh Map
>
>
>
>
> q Consider the two 1s circled above.
> q They represent the condition in which both B and C are 1 regardless
> of A.
> q This can be represented by the equation B•C = 1
>
>
>
> Ø X = A'•B•C + A•B'•C + A•B•C' + A•B•C
> è X = B•C + A•C + A•B
>
>
> 41

### 페이지 42

> Karnaugh Map
>
> q Each circle on a Karnaugh map represents a term.
>
>
>
>
> 42

### 페이지 43

> Karnaugh Map
>
> q Drawing circles on Karnaugh Maps
> Ø A factorization is represented by a set of circles covering all the 1s and
> none of the 0s.
> Ø Circles on Karnaugh maps can have dimensions of 1, 2 or 4 in either
> direction, but never 3!
> Ø The larger the circle, the smaller the term it represents.
>
>
>
>
> 43

### 페이지 44

> Karnaugh Map
>
> q We always ordered the Karnaugh map.
> Ø 00 01 11 10
> q We must keep this order, but we can cycle it, for example to
> Ø 01 11 10 00
>
>
>
>
> q We need not redraw the map if we note that the top and bottom
> rows are adjacent as are the left and right columns:
>
>
>
>
> 44

### 페이지 45

> Karnaugh Map
>
> q Suppose that we are designing a circuit, and we know that certain
> inputs will never occur.
> q We call these values "don't cares" because we don't care what the
> circuit output is for that input.
> q On a Karnaugh map we write a don't care as X.
>
> q If we know that inputs 0000 and 0100 will never occur.
> q The Karnaugh map becomes:
>
>
>
>
> 45

### 페이지 46

> Karnaugh Map
>
> q We can choose to make the don't cares either 1 or 0 in order to
> make our circles as big as possible.
>
>
>
>
> 46

### 페이지 47

> State Machine: Analysis of a Circuit
>
>
>
>
> 47

### 페이지 48

> State Machine: Analysis of a More Useful Circuit
>
> q Consider
>
>
>
>
> q The Boolean Equations for this circuit are:
> Ø S = (A•R)’ R = (S•B)’
> q We have four variables so there will be sixteen states.
>
>
>
>
> 48

### 페이지 49

> State Machine: Transition Table
>
>
>
>
> 49

### 페이지 50

> State Machine: The Transition Diagram
>
> q From the Transition Table we can construct the Transition Diagram
>
>
>
>
> 50

### 페이지 51

> The R-S flip flop
>
>
>
>
> 51

### 페이지 52

> The Flip Flop and Memory
>
> q The R-S flip flop can be looked upon as a very simple memory.
>
> q It has two states which can be thought of as Q=1 and Q=0, or to
> put it another way it is a one bit memory.
>
> q The inputs are labeled S for set and R for reset.
>
> q Notice that we can only describe the behavior of the R-S if we know
> the time sequence of the inputs. For this reason it is referred to as a
> sequential circuit.
>
> q In all practical cases we shall avoid using S=R=0, and thus it will
> always be the case that P=Q’.
>
> q The input S=R=1 ensures that the output cannot change
>
> 52

### 페이지 53

> D-Type Latch
>
>
>
>
> 53

### 페이지 54

> D-Type Flip Flop and Its Finite State Machine
>
>
>
>
> 54

### 페이지 55

> Problem
>
>
>
>
> 55

### 페이지 56

> Latch and Flip-Flop
>
> q Latch: Level sensitive
> Ø Output changes whenever clock/Enable is high (or low)
> q Flip-Flop: Edge sensitive
> Ø Output only changes on rising (or falling) edge of clock.
>
>
> q Latch-based designs are susceptible to timing problems.
> q A common implementation of a flip-flop is a pair of latches.
> q Latches are sometimes called “transparent latches”, because they are
> transparent (input directly connected to output) when the clock is
> high.
> q The clock to a latch is primarily called the “enable”.
>
>
>
>
> D Latch D Flip-Flop
> 56

### 페이지 57

> Physical Realization
>
>
>
>
> 57

### 페이지 58

> Physical Realization
>
>
>
>
> 58

### 페이지 59

> Traffic Signal
>
> q Problem Definition
>
>
>
>
> 59

### 페이지 60

> Traffic Signal
>
> q There are six lights controlled by 6 outputs:
> Ø R1, A1, G1 for the North/South direction
> Ø R2, A2, G2 for the East/West direction.
>
>
>
>
> q When the digital outputs are in the Logic-1 state they turn their
> respective lights on.
> q There is one input which is set to Logic-1 for a quiet junction and
> Logic-0 for a busy junction
>
> 60

### 페이지 61

> Traffic Signal
>
>
>
>
> 61

### 페이지 62

> Traffic Signal
>
>
>
>
> 62

### 페이지 63

> Simple Traffic Signal
>
> q Fixed-time traffic signal
> Ø Timing:
> § Green: 5 sec., Yellow: 1 sec., Red: 6 sec
> Ø Symmetry
> § ① and ③ in EW are the same.
> § ② and ④ in SN are the same.
>
> SN
>
> ② R Y G ①
> G
> Y
> R EW
> R
> Y EW: East West
> EW G SN: South North
> ③ G Y R ④
> R: Red
> Y: Yellow
> G: Green
> SN
>
>
> 63

### 페이지 64

> Overall Design
>
> q System Block Diagram
> Ø Timing Circuit: Clock generation for 1-sec and 5-sec interval
> Ø Sequential Logic: Generation of 4 states in traffic signal
> Ø State Decoder: Generation of signal for traffic light
>
>
> ! Sequential Logic State Decoder
> Traffic Light
> Output Logic
> Unit
> Trigger Logic
> 2-bit
> Gray Code
>
>
> Timing Trigger
>
>
>
> Long Short Clock
> Timer Timer
> Timing Circuit
>
>
>
>
> 64

### 페이지 65

> Circuit Design for Traffic Signal
>
> q Sequential Logic Circuit
> Ø TL=1: Turn on 5-sec timer
> Ø TL=0: Turn off 5-sec timer
> Ø TS=1: Turn on 1-sec timer
> Ø TS=0: Turn off 1-sec timer TL=1
>
>
> 00
> 00
> EW : や궫
> EW: G
> TS=0 SN : 꾆궫 TL=0
> SN: R
>
>
>
> 10
> 10 01
> 01
> TS=1 EW : 꾆궫 EW : ゃ㎧궫 TS=1
> EW: R EW: Y
> SN : ゃ㎧궫 SN : 꾆궫
> SN: Y SN: R
>
>
>
> TL=0 11
> 11 TS=0
> EW : 꾆궫
> EW: R
> SN : や궫
> SN: G
>
> TL=1
>
>
> 65

### 페이지 66

> State Transition
>
>
> Input Current Next input of FF Q1Q0
> TL TS Q1 Q0 Q1 Q0 D1 D0 T LT S 00 01 11 10
> 0 0 0 0 0 1 0 1 00 1 1
> 0 0 0 1 1 1 1 1 01 1 1
> 0 0 1 0 0 0 0 0 11 1 1
> 0 0 1 1 1 0 1 0 10 1 1
> 0 1 0 0 0 1 0 1
> 0 1 0 1 0 1 0 1 D1 = TS Q1 + T S Q0
> 0 1 1 0 1 0 1 0
> 0 1 1 1 1 0 1 0 Q1Q0
> T LT S 00 01 11 10
> 1 0 0 0 0 0 0 0 00 1 1
> 1 0 0 1 1 1 1 1
> 01 1 1
> 1 0 1 0 0 0 0 0
> 11 1 1
> 1 0 1 1 1 1 1 1
> 1 1 0 0 0 0 0 0 10 1 1
> 1 1 0 1 0 1 0 1 D0 = T L Q1 + TLQ0
> 1 1 1 0 1 0 1 0
> 1 1 1 1 1 1 1 1
> 66

### 페이지 67

> Realization
>
>
> Timing
> 넙꽗곏
> ! 눳갋Circuit Traffic꼺ヒ녭
> 긶눞ㆉ Light
> State
> 긶눞ㆉ +5V
> +5V
> TS Sequential Logic
> 긋귀ゅ걉눳갋 Decoder
> 괆눪눳갋 330x4
> 15K R
> EWR
> 11
> Rext
> 74121(IC1)
>
> + 1
> 100µF C +5V 7432 3 EWY
> 10 6 TS 1 2 (IC7)
> Cext Q 7408 3
> 2 1
> 3 (IC4) 1 CLR 5 4
> A1 7432 3 2 Q1 7432 6 EWG
> 2 2 (IC5) D1 5 (IC7)
> 4 1 4 3 6
> A2 7408 6 CLK Q1
> B
>
>
>
>
> 7474(IC6)
> 5 (IC4) 4 SNR
> 5 PR
> 7404(IC3)
> +5V 3 4 9 10 9
> 8 SNY
> TL 7408 8
> PR
> 9 10
> 7432
> (IC7)
> 10 11 Q0
> 33K R (IC4) 4 CLK
> 11 7432 6 12 12
> Rext 5 (IC5) D0 7432 11 SNG
> 6 12
> 74121(IC2)
>
>
>
>
> + Q 11 13 8 13 (IC7)
> 220µF C 7408 CLR Q0
> 10 TL 13 (IC4)
> Cext
> 3
> A1
> 4
> A2 B
> 5 1
> TS 3 7486
> 2
> +5V TL 6 5
> (IC8) 7404 : GND(7), Vcc(14)
> 7408 : GND(7), Vcc(14)
> 7404(IC3)
> 1K RA
> 4 8
> Reset VDD
> 7432 : GND(7), Vcc(14)
> 7
> Dis.
> 녭걉↙ 긶눞
> Trigger 곘궲눳갋
> Generation 7474 : GND(7), Vcc(14)
> 3
> 555(IC9)
>
>
>
>
> 3K RB 6
> Thr.
> Out
> 7486 : GND(7), Vcc(14)
> 2
> Trg. +5V 74121 : GND(7), Vcc(14)
> 0.01µF C
> GND Ctrl C1 0.1µF
> 1 5
>
> 0.01µF
>
>
>
> 67

### 페이지 68

> Simulation
>
>
>
>
> 68

### 페이지 69

> Component Placement and Wiring
>
>
>
>
> 51
> 52
> 53
> 54
> 55
> 10
> 11
> 12
> 13
> 14
> 15
> 16
> 17
> 18
> 19
> 20
> 21
> 22
> 23
> 24
> 25
> 26
> 27
> 28
> 29
> 30
> 31
> 32
> 33
> 34
> 35
> 36
> 37
> 38
> 39
> 40
> 41
> 42
> 43
> 44
> 45
> 46
> 47
> 48
> 49
> 50
> 1
> 2
> 3
> 4
> 5
> 6
> 7
> 8
> 9
> A A
> B B
> C C
> D 330 D
> E E
> F F
> 15K
> 74121(IC1)
>
>
>
>
> G + + + G
>
> 7432(IC5)
>
>
>
>
> 7432(IC7)
> H H
> I I
> +
>
>
>
>
> J J
> SNR SNY SNG
> K 100uF K
>
>
>
>
> 330
> L L
> M EWG M
> N N
> O + + O
> P EWY P
> Q Q
> 7408(IC4)
>
>
>
>
> 7474(IC6)
> R + + R
> S EWR S
> T T
> U + + U
> V V
> W W
> X X
>
>
>
>
> 330
> Y Y
> Z Z
> 33K
> 74121(IC2)
>
>
>
>
> a a
> 7404(IC3)
>
>
>
>
> 7486(IC8)
>
>
>
>
> b + + + b
> c 330 c
> +
>
>
>
>
> d d
> e 220uF e
> f f
> g g
> h h
> 1K
>
>
>
> i 0.01uF Power i
> j 555 Jack j
> k (IC9) 3K k
> l Toggle 0.1uF l
> m 0.01uF Switch m
> n n
>
>
>
>
> 51
> 52
> 53
> 54
> 55
> 10
> 11
> 12
> 13
> 14
> 15
> 16
> 17
> 18
> 19
> 20
> 21
> 22
> 23
> 24
> 25
> 26
> 27
> 28
> 29
> 30
> 31
> 32
> 33
> 34
> 35
> 36
> 37
> 38
> 39
> 40
> 41
> 42
> 43
> 44
> 45
> 46
> 47
> 48
> 49
> 50
> 1
> 2
> 3
> 4
> 5
> 6
> 7
> 8
> 9
>
>
>
>
> 69

### 페이지 70

> Implementation
>
>
>
>
> 70
