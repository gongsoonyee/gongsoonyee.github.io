---
layout: post
title: "[MO643] 04. 철도 신호 시스템"
date: 2023-09-27 12:10:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
---


- 원본: [MO643.pdf](<../../original/MO643.pdf>)

- 원본 페이지: 156–188



## 먼저 보는 핵심

철도 신호 시스템이 열차의 위치와 운행 권한을 관리하는 방식을 공부했다. 신호와 제어 체계가 열차 간 간격을 확보하고 안전한 운행을 지원한다는 점을 중심으로 정리했다.

---

## 강의자료 원문

### 페이지 156
> Railway Signalling System
>
>
>
>
> *Contents are adopted and modified version of sources in internet

### 페이지 157
> ERTMS
>
>
> The European Rail Traffic Management System (ERTMS) is the system of standards for management and
> interoperation of signalling for railways by the European Union (EU). It is conducted by the European
> Union Agency for Railways (ERA) and is the organisational umbrella for the separately managed parts of
>
> GSM–R (communication),
> European Train Control System (ETCS, signalling),
> European Train Management Layer (ETML, payload management)
>
> The main target of ERTMS is to promote the interoperability of trains in EU. It aims to greatly enhance
> safety, increase efficiency of train transports and enhance cross-border interoperability of rail
> transport in Europe. This is done by replacing former national signalling equipment and operational
> procedures with a single new Europe-wide standard for train control and command systems.
> The development process was started with the technical foundations for communication (GSM-R) and
> signalling (ETCS). Both are well established and in advanced public implementation worldwide. Now it
> begins to start attention for the 3rd part of ETML i.e. for fleet management or passenger information.

### 페이지 158
> ERTMS
> GSM-R (Global System for Mobile Communications - Railways) is the second ERTMS system, the European
> radio communications standard for railway operations. Based on GSM radio technology, GSM-R uses
> exclusive frequency bands to communicate the train with traffic control centres, devices beside the track,
> etc.
> The ETCS (European Train Control System), a train control standard, based on in-cab equipment able to supervise train
> movements and to stop it according to the permitted speed at each line section, along with calculation and supervision
> of the maximum train speed at all times. Information is received from the ETCS equipment beside the track (balises or
> radio) depending on the operation level. The driver’s response is continuously monitored, and if necessary the
> emergency brakes would be taken under control.
>
> ETMI is related to traffic management center handling time table, monitoring traffic, and so on.

### 페이지 159
> Why ETCS?
>
>
> • Improvement of Operation efficiency (Comparison of the based on the operation control method)

### 페이지 160
> ERTMS
>
>
>
>
> ETCS

### 페이지 161
> GSM-R Mobile Communication System

### 페이지 162
> GSM-R
> GSM-R, Global System for Mobile Communications – Railway or GSM-
> Railway is an international wireless communications standard
> for railway communication and applications. Separate frequency band for GSM-R
>
>
>
>
> GSM-R directional antennas pointing into
> the east end of the Freudenstein tunnel
> GSM-R mast and cabinet,
> GSM-R 'Shark's-Fin' Mobile Antenna

### 페이지 163
> ETCS
> • It is an automatic cab-based train protection system (ATP) to
> replace existing national ATP systems
>
>
> Why ETCS?
>
> • more than 20 different train control systems only in Eu
> rope
> • The deployment of ETCS will enable the creation
> of a seamless railway system and increase railway’s
> competitiveness

### 페이지 164
> ETCS
> • Level 1
>
> • Spot transmission, continuous supervision
>
>
> • Route control by interlocking (fixed block)
>
>
> • Optional : In-fill information via Euro-balise or Euro-loop
>
> • Level 2
>
>
> • Continuous transmission and supervision
>
>
> • Route control by interlocking (fixed block)
>
> • Level 3
>
>
> • Continuous transmission and supervision
>
>
> • Positioning of trains on-board, no track monitoring
>
> • Spacing of trains by automatic control (moving block)

### 페이지 165
> ETCS
>
>
> Level 1: ETCS is installed on lineside (possibly superimposed with legacy
> systems) and on board; spot transmission of data from track to train (and
> versa) via Eurobalises or Euroloops.
>
> Level 2: As level 1, but eurobalises are only used for the exact train position
> detection. The continuous data transmission via GSM-R with the Radio Block
> Center (RBC) give the required signalling Information to the drivers display.
> There is further lineside equipment needed, i.e. for train integrity detection.
>
> Level 3: As level 2, but train location and train integrity supervision no
> longer rely on trackside equipment such as track circuits or axle counters.

### 페이지 166
> ETCS – Level 1
>
>
>
>
> Euro-balise sends signaling ahead to on-board ETCS system

### 페이지 167
> ETCS – Level 1

### 페이지 168
> ETCS – Level 2
>
>
>
>
> GSM-R radio block senter sends signaling ahead to on-board ETCS system
> Track circuit giving train location information and point machine giving route
> information are used for interlocking system and forwarded to RBC and then
> to ETCS level 2 on-board system. Old railway compatible.

### 페이지 169
> ETCS – Level 2

### 페이지 170
> ETCS – Level 3
>
>
>
>
> GSM-R radio block senter sends signaling ahead to on-board ETCS system
> in moving block control unlike fixed block control with ETCS level 2.
> Fit fot High-speed trains.

### 페이지 171
> Centralized Traffic Control

### 페이지 172
> Centralized Traffic Control

### 페이지 173
> Centralized Traffic Control

### 페이지 174
> Interlocking
>
>
> 1. “Interlocking” is the interlocking plant where points and signals are interconnected in a way that
>
> each movement follows the other in a proper and safe sequence.
>
> 2. The principles to achieve a safe interconnection between points and signals are also generally called
> “interlocking”.

### 페이지 175
> Interlocking
> • mechanical interlocking plants, a locking bed is constructed, consisting of steel bars forming a grid.
> The levers that operate switches, derails, signals or other appliances are connected to the bars running in
> one direction.
> • Relay-based interlocking : Interlocking effected purely electrically consist of complex circuitry made
> up of relays in an arrangement of relay logic that ascertain the state or position of each signal appliance.
>
>
> • In
>
>
>
>
> Mechanical Interlocking System

### 페이지 176
> Interlocking
>
>
> • Uses microprocessor based instead of traditional relay based interlocking system.
> • By using vital input and output circuits, the system interfaces with signal devices, track circuits and
> point machines in the field.
>
> • Interlocks with signal devices in stations, switch points and track circuits.
> • Composes database software with interlocking conditions of track circuits, switch points and block systems
> to provide a microprocessor-based analysis and control.
>
> • Allows a local operator to use keyboard and VDU display to monitor and control the field equipment.
> • It is a field signal control system that easily interfaces with remote control devices including CTC.
> • Offer fail-safe and efficient operations.
> • H/W and S/W modules are state-of-the-art and can be flexibly configured to suit the most diverse
> customer requirements.

### 페이지 177
> ETCS for train operation

### 페이지 178
> Train Control
> • Train protection systems are used to control traffic
> movement by technical means. They are especially needed in cases of high
> speed transportation, dense traffic with short succession of trains and mixed
> type traffic at widely differing speeds. Train protection systems were in
> practical testing at least since the beginning of the 1930s in Europe. Stopping
> a running train is the main goal of any train protection system.[2]

### 페이지 179
> Why ETCS?
> • ETCS=European Train Control System, Core of ERTMS, system for
> signaling and train control
> • Singaling = issuing signal for stop and go w/ some velocity
> according to track(line) condition ahead
> • Point change = railway(track) change by moving section of track
> • ETCS continuously calculates a safe maximum speed for each
> train, with cab signalling for the driver and on-board systems that
> take control if the permissible speed is exceeded
> • ETCS for cross-border interoperability through Europe by creating
> a single standard for railway signalling
> • Any manufacturer(vendor) can make it as long as the system is
> complying with the standard
> • ETCS is a on-board equipment and the ETCS level is defined with
> infrastructure

### 페이지 180
> Why ETCS?
> • Safe travel is the first goal of train operation
> • How to secure safety?
> >Speed control taking into stopping
> distance account
> >Location of accident and location of
> trains ahead and location of grade(slope) are all
> important for safe operation ;
> -information provided
> by (Euro)Balise typically installed between rails
> -GSM-R radio delivering such information

### 페이지 181
> ETCS Level 1
>
>
>
>
> ETCS Level 1 can be easily superimposed on the existing national signalling
> system and provides cab signalling. Movement authorities can be granted
> through fixed and switchable Eurobalises. They also send route data to the
> on board unit. With the received data the maximum speed as well as the
> breaking curves are calculated at any time. Additionally to Eurobalises it is
> possible to implement EuroLoop (loop infill) or a radio based solution (radio
> infill) which continuously transmits data over a longer distance.

### 페이지 182
> ETCS Level 2
>
>
>
>
> ETCS Level 2 is a radio based system which displays signalling
> and movement authorities in the cab. The train is continuously
> sending data to the Radio Block Centre (RBC) to report its
> exact position and direction. Eurobalises are used as passive
> positioning beacons. Trains refine their position with additional
> sensors such as accelerometers, odometers or radar.
> Note that location information provided by Eurobalises is more accurate
> than others obtained by different methods

### 페이지 183
> ETCS Level 3
>
>
>
>
> ETCS Level 3 is a fully radio based system without any trackside
> equipment. The Radio Block Centre (RBC) receives positioning of each train
> continuously and calculates smallest possible train distances at any time.
> Therefor the track is no longer separated in fixed blocks but split into
> “moving blocks”. At the same time it is vital that trains guarantee their
> integrity as there is no trackside equipment available to provide this
> information. ETCS L3 is currently still under standardization. Balise might still
> report position of it and thus the train on it

### 페이지 184
> Moving Block vs Fixed Block
> In railway signalling, a moving block is a signalling block system where
> the blocks are defined in real time by computers as safe zones around
> each train. Moving block allows trains to run closer together, while
> maintaining required safety margins, thereby increasing the line's overall
> capacity.
>
>
>
> Fixed block signalling divides the track into small blocks which
> determines how far apart trains will be kept for safety and how
> frequently stations will be serviced. The challenge for signal engineers
> is to size these blocks for optimum headway and safety at the same
> time; adjust the block for safety and headway is affected, adjust the
> block for headway and safety is affected.

### 페이지 185
> Eurobalise
>
>
>
>
> ETCS—"Eurobalise" transceiver, installed Balise Transmission Module
> between rails, provides information to
> ETCS trains wirelessly

### 페이지 186
> Eurobalise
>
>
> Data transmission
> Mechanism
> =BTM provides
> Wireless power, called
> telepowering,
> and balise use it to
> Controlled balise
> transmit information
> =switchable balise
> To BTM
> =variable balise

### 페이지 187
> Eurobalise
> Balise
> Balise is an electronic beacon or transponder placed between the rails of a railway as part of an
> automatic train protection (ATP) system. Transmission device (passive transponder) that can send
> telegrams (or tele-powering) to an on-Board subsystem passing over it. The on-board system
> tracks the train’s location by counting wheel rotations, and correcting at fixed locations known as
> balises. Balises constitute an integral part of the European Train Control System, where they serve
> as “beacons” giving the exact location of a train. A balise which complies with the European Train
> Control System specification is called a Eurobalise.
>
> Eurobalise is the European system for the transmission of information relevant to safety between
> the train and the trackside equipment. It’s a function of ERTMS (European Rail Traffic Management
> System) and one of the sub-systems of ETCS (European Train Control System).
> It can be used at all ERTMS/ETCS application levels (Level 1, Level 2, Level 3).
> The Eurobalise system consists of:
>
> Balise: beacons, fixed or controlled type, situated along the railway track, which are energised and
> enabled to transmit only when the train antenna is above them;
> On-board transmission system: consisting of the antenna unit and BTM (Balise Module
> Transmission) function;
> Trackside signalling system: consisting of the LEU (Lineside Electronic Unit) and other external
> equipment involved in the signalling process.
>
> *ATP is replaced with ETCS system

### 페이지 188
> Euroloop
> The Euroloop Subsystem (ELS) provides signalling in-fill information
> in advance as regard to the
> next main signal in the train running direction as soon as they
> become available. This improves the
> availability of ETCS Level 1 train systems as it allows train operation
> without speed slow-down.
