---
layout: post
title: "[MO507] 29. MAC 프로토콜"
date: 2023-06-12 12:00:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_29_page_474.png
---


- 원본 페이지: 473–523



## 먼저 보는 핵심

여러 사용자가 하나의 통신 매체를 공유할 때 접근을 조정하는 MAC 프로토콜을 공부했다. 충돌과 대기, 자원 배분 문제를 줄이면서 매체를 효율적으로 쓰는 설계가 핵심이라고 정리했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 474페이지](/assets/images/course-mo507/MO507_chapter_29_page_474.png)

### 페이지 473
> MAC Protocols
>
>
>
>
> 1

### 페이지 474
> Multiple Access or Medium Access Control (MAC)
> protocols
> • Single shared broadcast channel; collision
>
>
>
>
>  Multiple access protocol
>  Distributed algorithm that determines how nodes share channel, i.e., determine
> when a node can transmit
>  Two broad classes:
>  Channel partitioning and Random access
>
>
> 2

### 페이지 475
> Channel Partitioning MAC protocols
>
> TDMA: time division multiple access
> Example:
> Frequency 4 users
>
>
> time
> FDMA: frequency division multiple access
>
>
> Frequency
>
> time
> CDMA: code division multiple access
>  Same frequency and time but different codes.
>
> 3

### 페이지 476
> Random Access Protocols
> Listen before transmit
> • When node has packet to send
> – Sense the channel.
> – If it is busy, wait for random amount of time and then
> retry.
> – no a priority coordination among nodes.
> – All nodes use the same time, frequency and code.
>
>
> • Two or more transmitting nodes ➜ “collision”
> – Random access MAC protocol specifies how to recover
> from collisions -> Exponential backoff.
>
>
> • Examples of random access MAC protocols:
> – CSMA, CSMA/CA, CSMA/CD
> 4

### 페이지 477
> Hidden and Exposed Terminals
> • Hidden terminals
> – A sends to B, C cannot receive A
> – C wants to send to B, C senses a “free” medium (CS fails)
> – collision at B, A cannot receive the collision (CD fails)
> – A is “hidden” for C
>
>
>
>
> A B C
> • Exposed terminals
> – B sends to A, C wants to send to another terminal (not A
> or B)
> – C senses carrier, finds medium in use and has to wait
> – A is outside the radio range of C, therefore waiting is not
> necessary
> – C is “exposed” to B
>
> 5

### 페이지 478
> 802.11 DCF Operation
> Use special signaling packets
>
> RTS B CTS
> Data
> RTS
> RTS
> CTS CTS
> A S R C
> Data Data
> ACK
>
> • Receive RTS: Defer until CTS should have been sent
> • Receive CTS: Defer until Data should have been sent
> • If you don’t receive CTS or ACK, back off and try it all over again
>
>
>
> 6

### 페이지 479
> Comparison
> Channel partitioning MAC protocols:
> – share channel efficiently and fairly at high load
> – inefficient at low load: delay in channel access, 1/N
> bandwidth allocated even if only 1 active node
>
> Random access MAC protocols
> – efficient at low load: single node can fully utilize
> channel
> – high load: collision overhead
>
> Both these types of protocols have been used in sensor
> networks depending on the application needs.
>
> 7

### 페이지 480
> MAC Requirements in Sensor Networks
>
> • Important requirements of MAC prot
> ocols
> – Energy efficiency Primary
> – Collision avoidance
> – Scalability & Adaptivity
> – Latency Secondary
> – Fairness
> – Throughput
> – Bandwidth utilization
>
>
> 8

### 페이지 481
> Energy Efficient Operation
> End user
> Event
>
>
>
> Typical sense response application
> • But…….
> – Event rate is very low
> – Radio idle mode energy ≈ Radio Tx/Rx mode energy
>
> Something important happened. Need to receive a
> Listening packet. Keep the radio on for long duration
> Radio
> Duty-Cycling
>
> Radio off
> 9

### 페이지 482
> Time Uncertainty Problem
> • Scenario: A and B need to communicate
> Packet ready
> @ Tx
> Rx ready
>
>
> B
>
> A
> • Possible packet losses, if sleep-listen schedule of nodes do not
> intersect!
>
>  Three broad approaches
>  Synchronous: SMAC, TMAC
>  Asynchronous: BMAC, STEM, Wakeup
>  Hybrid: UBMAC
>
>
> 10

### 페이지 483
> S-MAC Design Overview
> • Tradeoffs
> Latency
> Energy
> Fairness
>
> Major components in S-MAC
> • Periodic listen and sleep
> • Collision avoidance
> • Overhearing avoidance
> • Massage passing
>
> 11

### 페이지 484
> Coordinated Sleeping
> • Nodes coordinate on sleep schedules
> – Nodes periodically broadcast schedules
> – New node tries to follow an existing schedule
>
> Schedule 1 Schedule 2
> 1
> 2
>
>  Nodes on border of two schedules follow both
>
>  Time synchronized duty-cycling
>  Not network-wide, just within the neighborhood!
> 12

### 페이지 485
> Collision / Overhearing Avoidance
>
> • Adopt IEEE 802.11
>
> • Use the RTS/CTS exchange
> – Broadcast packets (SYNC) are sent without RTS/
> CTS
> – Unicast packets (DATA) are sent with RTS/CTS
>
> • Overhearing avoidance
> – Sleep, while some node in neighborhood is tran
> smitting
> – Use the information in the network allocation v
> ector (NAV) to decide the duration of sleep.
>
> 13

### 페이지 486
> Example
>
>
>
>
> 14

### 페이지 487
> Message Passing
> • How to efficiently transmit a long message?
> • Single packet vs. fragmentations
> – Single packet: high cost of retransmission if o
> nly a few bits have been corrupted
> – Fragmentations: large control overhead (RTS
> & CTS for each fragment), longer delay
> • Solution: Don’t interleave different messag
> es
> – Long message is fragmented & sent in burst
> – RTS/CTS reserve medium for entire message
>
> Fairness Energy
>
> 15

### 페이지 488
> Evaluation
> Wins:
> • Periodically sleep reduced energy consumption in idle
> listening
> • Sleep during transmissions of other nodes
> • Message passing reduces control packet overhead
>
> Losses:
> • Huge overhead of keeping the nodes in sync
> continuously.
> – 1 sync packet every 15 seconds.
> – Sleep periods cannot be large, as nodes will drift apart and
> will be out of sync, completely messing the protocol.
>
> Neutral:
> • Fairness, as long packets hog the channel.
> • Message latency.
>
> 16

### 페이지 489
> B-MAC Design Overview
> • Develop a very simple MAC protocol that can
> be configured by the applications at runtime.
> – Emphasis is on keeping the code size small and
> provide complete flexibility.
>
>
> Major components in B-MAC
> • CSMA via CCA (Clear Channel Assessment) &
> Backoff
> • Low power listening vis Preamble
> • Link layer acks.
>
>
> 17

### 페이지 490
> Clear Channel Assessment
> • Find out whether the channel is idle
> – If too pessimistic: waste bandwidth
> – If too optimistic: more collisions
>
> • Key observation
> – Ambient noise may change significantly depending on the
> environment
> – Packet reception has fairly constant channel energy
>
> • Software approach to estimating the noise floor
> – Take moving average of the median signal strength
> • Median works as a low pass filter
> • A_t = a * S_t + (1 - a) * S_t-1
> – Contrasts to common threshold-based methods in which only
> a single sample is taken
> 18

### 페이지 491
> Low Power Listening: Preamble Sampling
> Packet ready
> @ Tx Rx ready
>
>
> B
> Preamble
> Payload
> A
>
> • Choose a preamble such that receiver is guaranteed to
> wake up during the preamble transmission time.
> – Size of preamble > Two * wakeup_time + Sleep_time
> – Wakeup_time > Minimum preamble required to judge a valid pkt
> transmission
> • Some representative numbers for the TinyOS implementation
> for Mica2 motes.
> – 11.5% duty cycle ⇒ 250 bytes of preamble, 2.2% duty cycle ⇒
> 1212 bytes of preamble.
>
> 19

### 페이지 492
> Evaluation
> Wins:
> • No control packets overhead.
> – No RTS/CTS, sync packets etc.
> • Can have arbitrarily long sleep periods.
>
> Losses:
> • Worst case preamble size has to be used for every packet.
> • Huge overhead because of overhearing.
> – Receiver nodes have to keep themselves on for receiving a long
> preamble even though they might not be the intended destination.
>
> Neutral:
> • Fairness, as long preambles hog the channel.
> • Message latency.
>
>
>
>
> 20

### 페이지 493
> Wakeup Frames: STEM Packet ready
> @ Tx Rx ready
>
>
> B
> Duplicate
> packets
> A
>
> C
>
> • Instead of sending a long preamble, send multiple wakeup
> frames, containing destination information.
> – Need not be complete packets, but can be small frames.
> – Need not be done on the same channel -> Wakeup frames can
> be sent on a separate control channel (Multiple radio systems).
> – Need not be done continuously -> Send wakeup frame, wait for
> ack from recv and retransmit only if a valid ack is not rcvd.
>
> 21

### 페이지 494
> Hybrid MAC: Predictive Duty-cycle
> Framework Packet ready
> @ Tx
>
>
> B
> A
>
>
>
>
> {
> Clock offset between A and B
> • Predict the clock offset, while transmitting the packet at
> runtime, to use the right amount of preamble size or
> number of wakeup frames, instead of the worst case.
>
> • Maintain just the right amount of time sync.
> – Control overhead of using preamble/wakeup frames + sync
> packets is minimized.
>
> 22

### 페이지 495
> Uncertainty-driven Duty Cycling
> RATS + MAC
> BMAC → UBMAC
> Rate Adaptive Time Synchronization
> (achieves desired user-level precision while optimizing energy)
>
> UBMAC UBMAC
> (fixed-mode) (variable-mode)
> BMAC Irrespective of Duty Cycle
> ⇓ Irrespective of Duty Cycle
> Higher Duty Cycle
> Use a preamble size of x bytes ⇓
> ⇓
> ⇓ Use RATS to predict the
> Higher Time
> Uncertainty Imposes the maximum allowed time uncertainty
> time uncertainty to be (x-4) * ⇓
> ⇓ byte time
> Longer Preamble Use preamble size of time
> ⇓ uncertainty / byte time
> Use RATS to bound the time
> uncertainty between the two
> nodes within the limits derived
> above
> 23

### 페이지 496
> Experiment in TinyOS
> • Set-up
> – Multiple motes, 1 parent and rest are designated as child nodes.
> – Each mote is doing 11.5% duty-cycle.
> – Duration: 24 hrs, 1 packet every 30 s.
>
> • Energy consumption
> – BMAC
> • 2880 data packets, each with 250 bytes of preamble.
> • No extra control packet.
> – SMAC
> • 2880 data packets, each with minimum 4 bytes of preamble. (Disabled RTS/CTS)
> • 1440 time synchronization packets, at the rate of 1 per minute.
> – UBMAC
> • 2880 data packets, each with 6 bytes of preamble.
> • 28 time synchronization packets.
>
>
>
> 24

### 페이지 497
> Evaluation
> Wins:
> • Flexibility is the key!
> – Can achieve best of both the worlds.
> • Can achieve best of both the worlds.
> – Reduces to TDMA-ish protocol for high data rate.
> – And to asynchronous MAC for low data rate.
> • Spends just the right amount of control overhead everytime and
> hence, optimizes overhearing overhead as well.
>
> Losses:
> • Flexibility can be the curse.
> – Applications have to choose fixed/variable mode and specify the
> precision.
> – Can this be done in an automated manner?
>
> Neutral:
> • Message latency.
>
> 25

### 페이지 498
> IEEE 802.15.4
> Wireless MAC and PHY layer specifications for Low-rate Wireless
> Personal Area Networks (LR-WPANs)
>
>
> monitors TV
> sensors VCR
> automation DVD/CD
> control INDUSTRIAL & CONSUMER remote
> COMMERCIAL ELECTRONICS
>
>
> ZigBee mouse
> monitors LOW DATA-RATE
> diagnostics keyboard
> RADIO DEVICES joystick
> sensors PERSONAL PC &
> HEALTH CARE PERIPHERALS
>
>
> security
> PETs
> HVAC
> gameboys
> lighting
> educational TOYS & HOME
> GAMES AUTOMATION
> closures
>
> 26

### 페이지 499
> 802.15.4 MAC
>  Desired features
>  Extremely low power consumption
>  Ease of implementation
>  Reliable data transfer
>
>  Traffic types
>  Periodic data transfer such as temperature monitoring.
>  Intermittent such as intruder detection.
>
>  Traffic pattern
>  Pan coordinator to slaves -> Use slotted/unslotted CSMA/CA
>  Slaves to pan coordinator -> Use slotted/unslotted CSMA/CA
>  Peer-to-peer -> Full freedom (No specs)
>
>
>
>
> 27

### 페이지 500
> Combined topologies
>
>
>
>
> 28

### 페이지 501
> IEEE 802.15.4 superframe structure
>
>
>
>
> 29

### 페이지 502
> Conclusion
> • One-fit-all solution for MAC protocols does not exist.
>
> • Different MAC protocols try to tradeoff different performance
> metrics such as throughput, latency, energy consumption etc.
>
> • Broadly two classes of protocols.
> – Channel allotment and random access.
>
> • Time uncertainty becomes a critical bottleneck in the design of
> MAC protocols for duty-cycled sensor networking systems.
> – Asynchronous approaches work best for low data rate applications,
> whereas synchronous approaches work best for high data rate
> applications.
> – Hybrid approaches promises to achieve the best of both the worlds,
> but are in the need for thorough empirical evaluation.
> – IEEE 802.15.4 has adopted very similar protocol as IEEE 802.11 for
> beacon mode, but has left full freedom with the developers for non-
> beacon mode.
>
> 30

### 페이지 503
> Medium Access Control for
> Transportation Systems
>
> 2015. 5.

> Some slides are adopted.

### 페이지 504
> Wireless LAN for Railroad

### 페이지 505
> Wireless LAN for Railroad
>
>
>
>
> S1 SN
> S2 S3

### 페이지 506
> Flat Architecture vs. Hierarchical
> Architecture
>
> level-1 cluster
>
>
>
>
> level-2 cluster
>
>
>
>
> level-3 cluster
>
>
>
>
> sink
>
> cluster head
>
> sensors

### 페이지 507
> Safe Train Operation and Sensors
>
>
>
>
> Tilting actuation or slowing down based on precise position
> detection of curved rail segment could help avoid derailing accident
> (courtesy of Google.com).

### 페이지 508
> Medium Access Control
> • Shared media basis for broadcast networks
> – Inexpensive: radio over air; copper or coaxial cable
> – M users communicate by broadcasting into medium
> • Key issue: How to share the medium?
>
> 3
> 2
> 4
> 1
>
>
> Shared multiple
> access medium
>
> M 5
> …

### 페이지 509
> Types of Medium sharing
>
> Medium sharing techniques
>
>
> Static Dynamic medium
> channelization access control
>
>
>
> Scheduling Random access

### 페이지 510
> Static Channelization
>
> Satellite Channel
>
>
>
> uplink fin downlink fout

### 페이지 511
> Channelization Scheme
> • Channelization
> – Semi-static bandwidth allocation of portion
> of shared medium to a given user
> • Highly efficient for constant-bit rate
> traffic
> • FDMA/TDMA/CDMA
> • Preferred approach in
> – Cellular telephone networks
> – Terrestrial & satellite broadcast radio & TV

### 페이지 512
> Why Non-Channelization?
> • Inflexible in allocation of bandwidth to users with
> different requirements
> • Inefficient for bursty traffic
> • Does not scale well to large numbers of users
> – Average transfer delay increases with number of users M
> • Dynamic MAC much better at handling bursty
> traffic
>
> 30 M=16
> 25
> 20
> E[T]/X
>
>
>
>
> 15 M=8
> 10 M=4
> 5 M=2
> 0 M=1
> 0
>
>
> 0 .1
>
>
> 0 .2
>
>
> 0 .3
>
>
> 0 .4
>
>
> 0 .5
>
>
> 0 .6
>
>
> 0 .7
>
> ρ

### 페이지 513
> Scheduling
>
>
> Inbound line
> Data from
> Data1 from 2
>
> Poll 1 Poll 2 Data to M
> Outbound line
> Host
> 1 2 M
> computer 3
>
>
>
>
> Stations

### 페이지 514
> Scheduling : Reservation
> • Centralized systems: A central controller accepts requests
> from stations and issues grants to transmit
> – Frequency Division Duplex (FDD): Separate frequency bands for
> uplink & downlink
> – Time-Division Duplex (TDD): Uplink & downlink time-share the
> same channel
> • Distributed systems: Stations implement a decentralized
> algorithm to determine transmission order
>
>
> Central
> Controller

### 페이지 515
> Example : Reservation
>  Initially stations 3 & 5 have reservations to transmit frames
>
> (a)
> r 3 5 r 3 5 r 3 5 8 r 3 5 8 r 3
> t
>
>  Station 8 becomes active and makes reservation
>  Cycle now also includes frame transmissions from station 8
>
> (b) 8
>
>
> r 3 5 r 3 5 r 3 5 8 r 3 5 8 r 3
> t

### 페이지 516
> Scheduling : Polling
> • Centralized polling systems: A central controller
> transmits polling messages to stations according to a
> certain order
> • Distributed polling systems: A permit for frame
> transmission is passed from station to station
> according to a certain order
> • A signaling procedure exists for setting up order
>
> Central
> Controller

### 페이지 517
> Polling System Options
> • Service Limits: How much is a station
> allowed to transmit per poll?
> – Exhaustive: until station’s data buffer is
> empty (including new frame arrivals)
> – Gated: all data in buffer when poll arrives
> – Frame-Limited: one frame per poll
> – Time-Limited: up to some maximum time
> • Priority mechanisms
> – More bandwidth & lower delay for stations
> that appear multiple times in the polling list
> – Issue polls for stations with message of
> priority k or higher

### 페이지 518
> Random Access
> Multitapped Bus
>
>
> Crash!!
>
>
>
>
> Transmit when ready
>
> Transmissions can occur; need retransmission strategy

### 페이지 519
> Wireless LAN
> AdHoc: station-to-station
> Infrastructure: stations to base station
> Random access & polling

### 페이지 520
> What is a LAN?
> Local area means:
> • Private ownership
> – freedom from regulatory constraints of WANs
> • Short distance (~1km) between computers
> – low cost
> – very high-speed, relatively error-free communication
> – complex error control unnecessary
> • Machines are constantly moved
> – Keeping track of location of computers a chore
> – Simply give each machine a unique address
> – Broadcast all messages to all machines in the LAN
> • Need a medium access control protocol

### 페이지 521
> Typical LAN Structure
>  Transmission
> Medium
>  Network Interface
> Card (NIC)
>  Unique MAC
> “physical” address
>
> Ethernet
> RAM
> Processor
>
>
> ROM
> RAM

### 페이지 522
> Medium Access Control Sublayer
>
> • In IEEE 802.1, Data Link Layer divided
> into:
> 1. Medium Access Control Sublayer
> – Coordinate access to medium
> – Machines identified by MAC/physical
> address
> – Broadcast frames with MAC addresses
> 2. Logical Link Control Sublayer
> – Between Network layer & MAC sublayer

### 페이지 523
> MAC Sub-layer
> IEEE 802 OSI
>
>
> Network layer Network layer
>
>
> LLC 802.2 Logical link control
>
> Data link
> layer
>
> 802.3 802.5 802.11 Other
> MAC
> CSMA-CD Token Ring Wireless LANs
> LAN
>
>
> Physical
> Physical Various physical layers
> layer
> layer
