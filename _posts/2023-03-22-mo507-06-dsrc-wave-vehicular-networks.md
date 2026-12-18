---
layout: post
title: "[MO507] 06. DSRC와 WAVE 차량 네트워크"
date: 2023-03-22 12:10:00 +0900
categories: [ Study ]
tags: [ 대학원 ]
image: assets/images/course-mo507/MO507_chapter_06_page_189.png
---


- 원본 페이지: 188–244



## 먼저 보는 핵심

차량 통신에 쓰이는 DSRC와 WAVE의 구조와 역할을 공부했다. 차량 간·차량과 인프라 간 통신이 안전 메시지와 교통 서비스로 이어지는 흐름을 메모했다.

---

## 강의자료 원문

### 대표 이미지
![대표 슬라이드 — 원본 PDF 189페이지](/assets/images/course-mo507/MO507_chapter_06_page_189.png)

### 페이지 188
> DSRC and WAVE for Vehicular Networks
>
>
>
>

>
> •Some pictures and remarks
> are adopted from external
> sources

### 페이지 189
> Applications of DSRC/WAVE
> Highway Rail Intersection Interface

### 페이지 190
> DSRC and WAVE
>
>
> Dedicated Short Range Communications(DSRC) and
> Wireless Access in Vehicular Environments(WAVE)
>
> - Wireless communication standards for vehicle-to-vehicle and vehicle-to-
> infrastructure
> - Key enabling technology for many intelligent transportation systems(ITS)
> - Subset of radio frequency identification(RFID) technology. WAVE for ITS
> applications works on the 5.9GHz band(United States) or the 5.8GHz
> band(in Japan and Europe)
> - Unique feature of low latency

### 페이지 191
> DSRC vs. WAVE
> DSRC :
>
> - Physical Layer : IEEE 802.11a for indoor low mobility WLAN applications
>
> - Data Link Layer(MAC Layer) : Designed for outdoor high-speed vehicle
> upto 200km/h
> - 70MHz band = 1 control channel for high priority safety message
> + 6 service channels to support non-safety applications
> = 7 * 10MHz/channel
>
> WAVE :
>
> - Physical Layer : IEEE 802.11p, a modified version of IEEE 802.11a
>
> - Data Link Layer + Network Layer : IEEE 1609
>
> - Expected to be merging DSRC

### 페이지 192
> Difference in PHY Layer between
> WAVE and IEEE 802.11a
>
> - OFDM scheme
> - Operating environment : Outdoor versus Indoor
> - Mobility requirement : DSRC requires OBU to OBU communication, each runs
> at speed up to 120 mph. IEEE 802.11a only requires stationary or walking
> speed
> - Maximum data rate : DSRC upto 27Mbits/s, IEEE802.11a upto 54 Mbits/s
> - Subcarrier frequency spacing: IEEE 802.11a doubles that of IEEE 802.11p
> , so could tolerate more carrier frequency offset
> - Guard interval: IEEE 802.11p doubles that of IEEE 802.11a, could tolerate
> more delay
> spread

### 페이지 193
> Media Access Control of WAVE
>
> Two Different Type Applications
>
> - Broadcast
> – Safety messages
> – Preempt use by other applications
>
> - Transactions
> – Tolling
> – Commercial Vehicle Operations
> – Typically Client-Server Architecture
> – Advertised by RSUs, consumed by OBUs
>
> -Carrier Sense Multiple Access with Collision Detection (CSMA/CD) :
> Carrier Sense -> Sense any carrier is transmitted
> Collision Detection -> If collided, collision is detected by change of
> signal level. Node detecting collision
> transmits Jam Signal so that other nodes
> wait over random time interval

### 페이지 194
> Protocol Stack of DSRC/WAVE
>
>
> OSI model
>
>
> Application
>
> Presentation
>
> Session
>
> Transport
>
> Network
> Logical Link
> Data Link Control
> Medium Access
> Control
> Physical

### 페이지 195
> Unique Capabilities of DSRC/WAVE
>
> Low-latency transmission characteristic of WAVE/ DSRC can satisfy the
> communication needs of vehicle-to-vehicle (V2V), vehicle-to-infrastructure (V2I),
> vehicle-to-any (V2X) and provide real-time alerts to notify drivers about the
> changes in the surrounding roadside environment

### 페이지 196
> Difference between DSRC/WAVE and other radio
> communications

### 페이지 197
> Difference between DSRC and other radio
> communications

### 페이지 198
> Comparison of WAVE and Wi-Fi OFDM Parameters(USA)

### 페이지 199
> Comparison with Existing DSRC@
> Unlicensed 902-928MHz(USA)

### 페이지 200
> OBUs and RSUs
>
> Equipment in the DSRC Service will be comprised of On-Board Units
> (OBUs) and RoadSide Units (RSUs)
>
> OBUs (On-Board Units)
> - An OBU is a transceiver that is normally mounted in or on
> a vehicle, or in some instances may be a portable unit.
>
> RSUs (Roadside Units)
> - An RSU is a transceiver that is mounted along a road or
> pedestrian passageway.
> - An RSU may also be mounted on a vehicle or hand
> carried, but it may only operate when the vehicle or handcarried
> unit is stationary.
> - An RSU broadcasts data to OBUs or exchanges data with
> OBUs in its communications zone.

### 페이지 201
> DSRC Performance Envelopes

### 페이지 202
> 5.9 GHz DSRC BAND PLAN
> with 10 MHz CHANNELS & POWER LIMITS
>
>
>
>
> Class Maximum Transmitter Power Maximum TransmissionRange
>
> Class 1 10 dBm EIRP Up to 15 meters
> Class 2 20 dBm EIRP Up to 100 meters
> Class 3 33 dBm EIRP Up to 400 meters
> Class 4 44.8 dBm EIRP Up to 1000 meters

### 페이지 203
> 5.9 GHz DSRC BAND PLAN
> with 10 MHz CHANNELS & POWER LIMITS

### 페이지 204
> WAVE Properties
>
> Bandwidth and Latency
> - 3 to 27 Mbps data rate
> - Channel switching scheme controlled by the service provider
> - Sub-microsecond service activation with immediate access channel
> switching scheme
> - Sub 50 milli-second service with synchronized channel switching
> scheme
>
> Reliability
> - All unicast packets are acknowledged at the MAC layer with
> automatic retries
> - Convolutional encoding at PHY layer, Frame Check Sequence (FCS) at MAC
> layer
>
> Limitations/drawbacks
> - IPv4 not supported Open Test Architecture (OTA)
> - High security overhead for 1609.2 ECC signing/authentication/encryption

### 페이지 205
> WAVE Properties
>
> Available channels/frequencies
> - 5.855 to 5.925 GHz (seven 10 MHz channels)
> - 1 dedicated control channel; 1 dedicated safety channel
> - Up to 5 data transfer channels available (service channels)
>
> Security and Privacy
> - Randomized MAC address for each transaction to prevent tracking
> - Security keys may be partitioned across applications and data to prevent
> undesired service providers from reading proprietary or sensitive data
> - All standard IP-based security mechanisms may be applied
> - Two security modes defined in standards for Wave Short Message Protocol
> (WSMP) based data exchange
> - 128-bit Advanced Encryption Standard (AES) for session oriented data
> exchange (e.g.1609.11 uses AES)
> - 224 and 256-bit ECC for broadcast data payload signing and
> authentication

### 페이지 206
> WAVE Service Advertisement and WAVE Short Message

### 페이지 207
> The 802.11 MAC Sub-layer Protocol

### 페이지 208
> Introduction to OFDM and the
> IEEE 802.11a Standard
>
>
>
>
> 1

### 페이지 209
> Motivation
>
> • High bit-rate wireless applications in a multipath radio
> environment.
>
>
> • OFDM can enable such applications without a high
> complexity receiver.
>
> • OFDM is part of WLAN, DVB, and BWA standards
> and is a strong candidate for some of the 4G wireless
> technologies.
> 2

### 페이지 210
> Multipath Transmission
>
> • Fading due to constructive and destructive addition of
> multipath signals.
>
> • Channel delay spread can cause ISI.
>
> • Flat fading occurs when the symbol period is large compared
> to the delay spread.
>
> • Frequency selective fading and ISI go together.
>
>
> 3

### 페이지 211
> Delay Spread
>
> • Power delay profile conveys the multipath delay spread
> effects of the channel.
>
> • RMS delay spread quantifies the severity of the ISI
> phenomenon.
>
> • The ratio of RMS delay spread to the data symbol period
> determines the severity of the ISI.
>
>
>
> 4

### 페이지 212
> A Solution for ISI channels
>
> • Conversion of a high-data rate stream into several low-rate
> streams.
>
> • Parallel streams are modulated onto orthogonal carriers.
>
> • Data symbols modulated on these carriers can be recovered
> without mutual interference.
>
> • Overlap of the modulated carriers in the frequency domain -
> different from FDM.
>
> 5

### 페이지 213
> OFDM
>
> • OFDM is a multicarrier block transmission system.
>
> • Block of ‘N’ symbols are grouped and sent parallely.
>
> • No interference among the data symbols
> sent in a block.
>
>
>
>
> 6

### 페이지 214
> OFDM terminology
>
> • Orthogonal carriers referred to as subcarriers {fi,i=0,....N-1}.
>
> • OFDM symbol period {Tos=N x Ts}.
>
> • Subcarrier spacing ∆f = 1/Tos.
>
>
>
>
> 7

### 페이지 215
> OFDM Transmitter
>
> BPSK/
> QPSK/
> Input Convolution 64QAM/
> Scrambler Interleaver
> Bits Encoder 16QAM
> Constellation
> Mapping
>
>
>
>
> IFFT OFDM
> DAC
> and Symbol
> Add CP Construction
>
>
> 8

### 페이지 216
> Scrambler
>
> - Physical layer encryption
> - Avoiding successive 0s or 1s to facilitate timing at the receiver
>
>
>
>
> 9

### 페이지 217
> Convolution Encoder : Error Correcting Coder
>
>
>
>
> Rate R=1/3 non-recursive convolutional encoder Rate 1/2 recursive convolutional encoder
> with constraint length 3
>
>
> 10

### 페이지 218
> Interleaver : Bit level or Block level
>
>
>
>
> 11

### 페이지 219
> Interference between OFDM Symbols
>
> • Transmitted Signal
>
>
> OS1 OS2 OS3
>
> • Due to delay spread ISI occurs
>
>
>
>
> Delay Spread
>
>
> IOSI
>
> • Solution could be guard interval between OFDM symbols
> 12

### 페이지 220
> Cyclic Prefix
>
> • Zeros used in the guard time can alleviate interference
> between OFDM symbols (IOSI problem).
>
> • Orthogonality of carriers is lost when multipath channels
> are involved.
>
> • Cyclic prefix can restore the orthogonality.
>
>
>
>
> 13

### 페이지 221
> Cyclic Prefix
>
> • Convert a linear convolution channel into a circular
> convolution channel.
>
> • This restores the orthogonality at the receiver.
>
> • Energy is wasted in the cyclic prefix samples.
>
>
>
>
> 14

### 페이지 222
> Cyclic Prefix Illustration
>
> Tg Tos
>
> OS 1 OS 2
>
>
>
> Cyclic Prefix
>
> OS1,OS2 - OFDM Symbols
>
> Tg - Guard Time Interval
>
> Ts - Data Symbol Period
>
> Tos - OFDM Symbol Period - N * Ts
> 15

### 페이지 223
> OFDM Transmitter :
> OFDM Symbol Construction
>
>
>
> X0 x0
> Parallel
> Serial
> Input to
> Add
> to IFFT Serial
> Symbols Parallel CP
> and
> add CP
> XN-1 xN-1
>
>
>
>
> RF Section DAC Windowing
>
>
> 16

### 페이지 224
> OFDM Mathematics
> N −1
> s (t ) = ∑ X k e j 2π f k t t ≡ [ 0,Τos]
> k =0
> Orthogonality Condition
> T
>
> ∫ g (t ).g (t )dt = 0
> *
> 1 2
> 0
> In our case
> T
> j 2π f p t − j 2π f q t
> ∫e
> 0
> .e dt = 0
>
>
> For p ≠ q Where fk=k/T
> 17

### 페이지 225
> Transmitted Spectrum
>
>
>
>
> 18

### 페이지 226
> OFDM and FFT
>
> • Samples of the multicarrier signal can be obtained using
> the IFFT of the data symbols - a key issue.
>
> • FFT can be used at the receiver to obtain the data symbols.
>
> • No need for ‘N’ oscillators,filters etc.
>
> • Popularity of OFDM is due to the use of IFFT/FFT which
> have efficient implementations.
>
>
> 19

### 페이지 227
> OFDM Signal
> ∞ N −1
> s (t ) ∑ (∑ X
> n = −∞ k = 0
> n,k g k (t − nTos ))
>
> e j 2π f k t t ≡ [ 0,Τos]
> g k (t ) = 
> 0 Otherwise
> k
> fk = K=0,..........N-1
> Tos
>
>
>
> 20

### 페이지 228
> By sampling the low pass equivalent signal at a rate N times
> higher than the OFDM symbol rate 1/Tos, OFDM frame
> can be expressed as:
> N −1
> m
> ∑
> Fn (m) =
> k =0
> X n,k g k (t − nTos ) t =
> (n + )Tos
> N
> m = 0....N-1
>
>
>  N −1
>  m
>
>  N .IDFT { X n,k }
> j 2π k
> Fn (m) =∑
>  k =0
> X n,k e N
>
> 
>
> 21

### 페이지 229
> Interpretation of IFFT&FFT
>
> • IFFT at the transmitter & FFT at the receiver
>
> • Data symbols modulate the spectrum and the time
> domain symbols are obtained using the IFFT.
>
> • Time domain symbols are then sent on the
> channel.
>
> • FFT at the receiver to obtain the data.
> 22

### 페이지 230
> OFDM Receiver
>
>
>
> x0 X0
> ADC Parallel
> and Serial to to Serial Output
> FFT
> Remove Parallel and Symbols
> CP Decoder
>
> xN-1 XN-1
>
>
>
>
> 23

### 페이지 231
> Synchronization
>
> • Timing and frequency offset can influence performance.
>
> • Frequency offset can influence orthogonality of subcarriers.
>
> • Loss of orthogonality leads to Inter Carrier Interference.
>
>
>
>
> 24

### 페이지 232
> Peak to Average Ratio
>
> • Multicarrier signals have high PAR as compared to single
> carrier systems.
>
> • PAR increases with the number of subcarriers.
>
> • Affects power amplifier design and usage.
>
>
>
>
> 25

### 페이지 233
> Peak to Average Power Ratio
>
>
>
>
> 26

### 페이지 234
> The IEEE 802.11a Standard
>
> • Belongs to the IEEE 802.11 system of specifications
> for wireless LANs.
> • 802.11 covers both MAC and PHY layers.
> • Five different PHY layers.
> • 802.11a belongs to the High Speed WLAN category
> with peak data rate of 54Mbps
> • PHY Layer very similar to ETSI’s HIPERLAN
> Type 2
>
>
> 27

### 페이지 235
> Key Physical Layer Things
>
> • Use of OFDM for transmission.
>
> • Multiple data rate modes supported using
> modulation and coding/puncturing.
>
>
>
>
> 28

### 페이지 236
> Multiple Data Rates/Modes
>
>
>
>
> 29

### 페이지 237
> OFDM Parameters
> • Useful Symbol Duration - 3.2µs
>
> • Guard Interval Duration - 0.8µs
>
> • FFT Size - 64
>
> • Number of Data Subcarriers - 48
>
> • Number of Pilot Subcarriers - 4
>
> • Subcarrier Spacing - 312.5 kHz
>
> 30

### 페이지 238
> Transmitter Features
>
> • 1/2 rate convolution encoder combined with puncturing
> to obtain different coding rates
>
> • Interleaving of bits within an OFDM symbol.
>
> • Variable number of bits within an OFDM symbol.
>
> • Sampling period-50ns-64 data samples,16 samples for the
> cyclic prefix.
>
> • Windowing operation for pulse shaping.
> 31

### 페이지 239
> Data Subcarriers
>
> • DC subcarrier (0th) not used since it can cause
> problems in the DAC
>
> • -32 to -27 and 28 to 32 not used.(Guard band on
> both extremes)
>
> • Null subcarriers help in reducing out of band
> power
>
> 32

### 페이지 240
> Receiver
> • Synchronization
> • Channel Estimation and Equalization
> • FFT (OFDM demodulation)
> • Demapping
> • De-Interleaver
> • Viterbi Decoder
> • De-Scrambling
> 33

### 페이지 241
> 802.11a Receiver
>
>
> Channel
> Received Synchro- Estimation
> FFT Demapping
> Samples nization And
> Equalization
>
>
>
> Viterbi
> Descrambler Deinterleaver
> Data Decoder
>
>
>
>
> 34

### 페이지 242
> Frequency offset estimation continued….
> • Implementing the self correlation scheme for short
> preamble sequence,
> M M
> −1 f est 4 −1
> 4
> M − j 2π
> = ∑ = + ∑
> * 2
> 4
> J yc ( n ) yc ( n ) e yc ( n )
> n 0= 4 n 0
>
>
> so that;
> f est 1 J*
> = arg ....................................................(1)
> 4 2π J
> M ⇒ Number of samples in the short preamble.
>
>
>
>
> 35

### 페이지 243
> [OCR 추출]
> Channe-A, Packet=54bytes
>
> 10
>
> bee doe
>
> a Pewee ene Pewee eneee deae
>
> Ramee ee ee eee
>
> Ramee eee eee
>
> --
>
> w-2eee
>
> --
>
> wel ew eee ewww bw wee ee eee dew ew eee eee dene
>
> ween e eee
>
> Lo-------e bose eeee s---4
>
> 6Mbps
>
> Ramee eee eee
>
> Ramee ee ee ee ee ee ee ee
>
> eee ee
>
> --
>
> wee ee ee ee ee ee ee ee ee ee ee ee ee eed
>
> --
>
> Ramee ee ee ee
>
> were eee eee wee cece
>
> beeen eee tone eee eee a4---4 on
>
> wee ee eee
>
> toot ere a--+--c-C r---------4
>
> 16Mbps
>
> Se
>
> weeeeeeee = leone
>
> -<2e
>
> -
>
> weeeee
>
> bewwwwweee deee eee eee Renee eee ee ed
>
> Rm a a a a a a a a a a a a a a i a ee ee ee ee ee ee ee ee ee eee ee eee ee
>
> 10
>
> Ramee ee ee ee
>
> Ss
>
> mee ee eee es! Ie eee ewww we
>
> www www wwe ele wee eee eee
>
> eee eeeee
>
> were eeee
>
> i.
>
> ee es dew www www we bw wwe we we od
>
> eoeeee . eee eee
>
> SS
>
> Serres
>
> weeeee
>
> See ree
>
> jeer enreeeeee
>
> be dee ewe eee dew ee
>
> -<2
>
> weeeeeweee Bee eee eee ed
>
> Ramee eee eee
>
> ee eee eee
>
> wee eee eee eee! ee eee eee ee ee ee
>
> wee mee meee ee ew eee eee eed
>
> Ramee eee eee
>
> wee eee eee ee eee
>
> Ramee eee eee
>
> meee wee ee ee! ee eee
>
> --
>
> Rew www wenn
>
> weer eeee
>
> ween eee eed
>
> ee eee ee
>
> 10
>
> bee ee ee ee ee
>
> bm eee eee ee
>
> meee we eee ee! eee
>
> See ek ee ee eee
>
> wee ee eee
>
> ween
>
> were eee
>
> wee eee eee
>
> weer e eee
>
> eee ee eed
>
> teeta Ne eee
>
> Ramee eee eee ee ee eee
>
> se
>
> +-
>
> meee
>
> meee ee wee bee ee eee ee
>
> Serer
>
> ee ee ee eee ee ee ee ee eee we ee ee ee ee ee ee ee eee eee
>
> wee ee wee ) ee 2 2)
>
> eee ee ee
>
> Ss
>
> wee eeeeee= Ae ee ee eee
>
> bm eee eee ee
>
> See ee ee
>
> eee
>
> were eee end
>
> ee ee eee
>
> 10
>
> 10
>
> 15
>
> 20
>
> 25
>
> 30
>
> 35
>
> Eb/NO in dB

### 페이지 244
> [OCR 추출]
> Synchronization, Mbps. Packet=54bytes
>
> 10
>
> Ses ee ee
>
> => >>> b------t------ {------f-------- ------F------
>
> ss a
>
> ee
>
> ee
>
> ee
>
> ee
>
> bam meee ee
>
> — AWGN
>
> Se Jenne ee lee
>
> deen eee In-n-
>
> + AWGN+Channel estimation(Channel ay}
>
> On
>
> eeeeeegeee
>
> 222s
>
> eee
>
> wee eee ge eee eee eee esses
>
> 10
>
> ss
>
> site
>
> ==
>
> ss
>
> ss
>
> sot
>
> =I:
>
> sssses
>
> sessseede
>
> -=
>
> ==
>
> ss
>
> =se2
>
> sss
>
> siccte
>
> -=
>
> ==
>
> ss
>
> =7-
>
> a:
>
> =r
>
> =>
>
> =4-
>
> r-
>
> --
>
> ==
>
> bem ew eee eee eee eee eee eee
>
> -T-
>
> 377
>
> ee
>
> rec
>
> -T-
>
> a a a
>
> -3-
>
> ee
>
> r-
>
> Serr oe
>
> --r
>
> were ee ee ee eee ere
>
> Beem eee eee ee ee ee ew ee ee ee ee eee
>
> Se ee
>
> zt
>
> =:
>
> =i
>
> Sseseeed eee ceeds eeeee
>
> sesestbesess
>
> 10
>
> PSiiiiiriiiiiigiisii:
>
> =c
>
> sessese
>
> ssssss
>
> sesce
>
> ssssss
>
> sesessae
>
> ==
>
> ==
>
> sss
>
> ==ss
>
> sss
>
> c=
>
> ==
>
> ==
>
> Sea
>
> a
>
> ae
>
> a:
>
> o-k
>
> =-¢
>
> —
>
> Se
>
> -<-d-
>
> -
>
> ce
>
> -=
>
> —
>
> SSS Pe
>
> wee ok
>
> es
>
> -<-- eee ok es
>
> weeeee FN ee ee es
>
> ee dew ewe ne
>
> weeee
>
> a
>
> Rew ew eee
>
> bewwene
>
> Ramee eee Oe eee
>
> bam ae ee ee Oe
>
> w2ocee reoeoceee toc--
>
> Se er woe eeee rocco
>
> Sestteretsszz:
>
> ss
>
> s]erott
>
> se:
>
> wi 10
>
> ===
>
> soz
>
> 2:
>
> a:
>
> =c
>
> sc
>
> Mpe--
>
> s--2
>
> ssss
>
> ssssae
>
> ce
>
> cs
>
> ==
>
> ==
>
> =
>
> -t-
>
> -r-
>
> a-
>
> rec
>
> -r
>
> a a-
>
> ==
>
> r-
>
> --
>
> —
>
> ee
>
> a7
>
> Ne ee ee te
>
> Se teeta hed
>
> ee eed
>
> SS
>
> r-
>
> Ramen ee ee tTrcccce sqccc-
>
> el al
>
> eoeeee  leiittels Relteteh eit Cid
>
> -<-
>
> Lo----e
>
> rccccc-
>
> rr denne ee Jee ----' foe eee ee [Se to------ deo---- Jenene eee foe
>
> wee we bw wwe ee
>
> ae
>
> =k
>
> wocee
>
> ae
>
> --
>
> =-<-
>
> -<---
>
> 10
>
> =r
>
> a:
>
> =c
>
> -¢=
>
> Ss
>
> +-
>
> =
>
> --
>
> =C
>
> =
>
> ce
>
> hae dew ew ene deen
>
> bem eee oer eee dqecee
>
> ee
>
> eed
>
> weeeee eee i ed
>
> ee ed ee ee eee
>
> ween
>
> weeee
>
> weeee
>
> Rew ew eee
>
> Pewee e
>
> bam eee ee De ee ee ee
>
> -<-
>
> 10
>
> Pesesseisesssss
>
> =I
>
> as
>
> a:
>
> =c
>
> =c
>
> ssssssassnes
>
> =a
>
> sss
>
> c=
>
> c=
>
> ==
>
> Ss
>
> Se
>
> ween
>
> -=
>
> seeeeeee
>
> ween
>
> -=
>
> -<-
>
> woes
>
> --
>
> --
>
> SS 1
>
> Det oe
>
> ---54-
>
> ---
>
> r-
>
> 10
>
> 10
>
> 12
>
> 14
>
> 16
>
> 168
>
> 20
>
> 22
>
> 24
>
> 26
>
> Eb/NO in dB
