---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 11차 MIDI·OSC·시리얼로 외부와 연결하기"
date: 2020-12-03 12:00:00 +0900
description: "음악프로그래밍 11차. ChucK을 바깥 세상과 연결하는 방법을 정리했습니다. MIDI 메시지 구조와 MidiOut으로 신시사이저 연주하기, MidiIn으로 MIDI 키보드와 드럼 패드 받기, 가상 MIDI 포트, OSC로 네트워크 너머 다른 컴퓨터와 합주하기, SerialIO로 아두이노 값 읽기까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 12월 3일

마지막 11차는 라이브 공연을 위한 도구입니다. 지금까지는 ChucK 안에서만 소리를 만들었다면, 이번에는 **MIDI, OSC, 시리얼 통신**으로 ChucK을 다른 장치, 다른 프로그램, 다른 컴퓨터와 연결합니다.

## 1. MIDI 메시지

**MIDI**(Musical Instrument Digital Interface)는 전자 악기끼리 연주 정보를 주고받는 표준입니다. 소리 자체가 아니라 '어떤 음을 얼마나 세게 눌렀다' 같은 정보를 보냅니다.

MIDI 메시지는 정수 3바이트로 이루어집니다. ChucK에서는 `MidiMsg`의 `data1`, `data2`, `data3`로 다룹니다.

| 바이트           | 범위    | 의미                |
| ---------------- | ------- | ------------------- |
| `data1` (status) | 128~255 | 메시지 종류와 채널  |
| `data2` (data)   | 0~127   | 보통 음 번호        |
| `data3` (data)   | 0~127   | 보통 세기(velocity) |

status 바이트는 맨 앞 비트가 1이고, data 바이트는 0이라서 둘을 구분할 수 있습니다. 채널 1 기준으로 자주 쓰는 값은 다음과 같습니다.

| 메시지         | status 값 (채널 1~16) |
| -------------- | --------------------- |
| NoteOff        | 128 (128~143)         |
| NoteOn         | 144 (144~159)         |
| Control Change | 176 (176~191)         |
| AfterTouch     | 208 (208~223)         |
| PitchBend      | 224 (224~239)         |

## 2. MIDI 출력: ChucK으로 신시사이저 연주하기

ChucK에서 MIDI를 내보내려면 받아 줄 신시사이저가 필요합니다. 하드웨어 신시사이저를 MIDI 인터페이스로 연결해도 되고, 소프트웨어 신시사이저를 써도 됩니다. Windows에는 기본 General MIDI 신시사이저가 있고, macOS는 SimpleSynth, Linux는 LMMS 같은 프로그램이 있습니다. miniAudicle의 **Window → Device Browser → MIDI**에서 포트 번호를 확인할 수 있습니다.

```chuck
MidiOut mout;
0 => int port;                       // Device Browser에서 확인한 출력 포트
if (!mout.open(port))
{
    <<< "Error: MIDI port did not open on port: ", port >>>;
    me.exit();
}

MidiMsg msg;
fun void MIDInote(int onoff, int note, int velocity)
{
    if (onoff == 0) 128 => msg.data1;   // NoteOff
    else 144 => msg.data1;              // NoteOn
    note => msg.data2;
    velocity => msg.data3;
    mout.send(msg);
}
```

MIDI는 음 번호를 그대로 보내면 신시사이저가 알아서 소리를 내므로 `Std.mtof()`가 필요 없습니다. 실습으로 「반짝반짝 작은 별」을 MIDI로 연주했습니다.

```chuck
[57, 57, 64, 64, 66, 66, 64, 62, 62, 61, 61, 59, 59, 57] @=> int myNotes[];
0.3::second => dur q;
0.8::second => dur h;
[q, q, q, q, q, q, h, q, q, q, q, q, q, h] @=> dur myDurs[];

for (0 => int i; i < myNotes.cap(); i++)
{
    MIDInote(1, myNotes[i], 100);
    myDurs[i] => now;
    MIDInote(0, myNotes[i], 100);
    0.2::second => now;
}
```

## 3. MIDI 입력: 키보드와 드럼 패드로 ChucK 연주하기

반대로 MIDI 키보드나 컨트롤러로 ChucK을 연주할 수도 있습니다. 실제 장치가 없으면 VMPK(Virtual MIDI Piano Keyboard) 같은 가상 키보드를 쓰면 됩니다.

`MidiIn`도 10차에서 배운 이벤트처럼 동작합니다. `min => now`로 MIDI 메시지가 올 때까지 기다리고, 받은 값을 전역 변수에 넣은 뒤, 연주를 맡은 shred에 이벤트로 알립니다.

```chuck
MidiIn min;
MidiMsg msg;
0 => int port;
if (!min.open(port))
{
    <<< "Error: MIDI port did not open on port: ", port >>>;
    me.exit();
}

Rhodey piano => dac;
int pianoNote, pianoVelocity;
Event pianoPress;

fun void playPiano()
{
    while (true)
    {
        pianoPress => now;
        Std.mtof(pianoNote) => piano.freq;
        pianoVelocity / 127.0 => piano.noteOn;
    }
}
spork ~ playPiano();

while (true)
{
    min => now;                          // MIDI 입력을 기다린다
    while (min.recv(msg))
    {
        if (msg.data1 == 144)            // NoteOn
        {
            msg.data2 => pianoNote;
            msg.data3 => pianoVelocity;
        }
        else if (msg.data1 == 128) 0 => pianoVelocity;   // NoteOff
        pianoPress.signal();
    }
}
```

같은 구조로 **드럼 패드**도 만들었습니다. 패드(음 번호 44)를 치면 세기에 맞춰 스네어 샘플을 재생하고, 컨트롤러의 노브(Control Change, 176)를 돌리면 `knob[]` 배열에 값을 저장합니다. 따로 `spork`한 shred가 20ms마다 첫 번째 노브 값을 읽어 샘플 재생 속도(`.rate`)를 바꿉니다.

```chuck
if (msg.data1 == 144 && msg.data2 == 44)
{
    msg.data3 => buttonVelocity;
    buttonPress.broadcast();
}
else if (msg.data1 == 176) msg.data3 => knob[msg.data2 - 1];
```

## 4. 가상 MIDI 포트와 MIDI 로봇

**가상 MIDI 포트**를 만들면 ChucK 프로그램끼리, 또는 ChucK과 다른 음악 프로그램이 MIDI로 대화할 수 있습니다. macOS는 'Audio MIDI 설정'의 IAC Driver, Windows는 loopMIDI 같은 프로그램으로 만듭니다. 만든 포트는 miniAudicle의 Device Browser에 나타납니다.

MIDI는 소리만 내는 게 아닙니다. 야마하 디스클라비어처럼 MIDI로 건반을 직접 움직이는 자동 피아노나 음악 로봇도 ChucK으로 제어할 수 있습니다.

## 5. OSC: 네트워크로 합주하기

**OSC**(Open Sound Control)는 1997년에 나온, 디지털 미디어 소프트웨어를 네트워크로 연결하는 프로토콜입니다. 지휘자 역할의 송신자가 메시지를 보내면 연주자 역할의 수신자가 받아서 연주합니다. 랩톱 오케스트라, 모바일 오케스트라, 인터랙티브 설치 미술 등에 쓰입니다.

OSC 메시지는 `/myChucK/OSCNote`처럼 주소로 시작하고, 정수, 실수, 문자열 값을 담을 수 있습니다.

**송신자**는 0.2초마다 무작위 음 번호, 세기, 문자열을 보냅니다.

```chuck
OscOut xmit;
6449 => int port;
xmit.dest("localhost", port);          // 다른 컴퓨터라면 IP 주소

while (true)
{
    xmit.start("/myChucK/OSCNote");
    Math.random2(48, 80) => xmit.add;          // int 음 번호
    Math.random2f(0.1, 1.0) => xmit.add;       // float 세기
    "Hi out there!!" => xmit.add;              // string
    xmit.send();
    0.2::second => now;
}
```

**수신자**는 같은 포트와 주소를 듣고 있다가, 메시지가 오면 값을 꺼내 `Rhodey`로 연주합니다. OSC 메시지도 이벤트라서 `oin => now`로 기다립니다.

```chuck
OscIn oin;
6449 => oin.port;
OscMsg msg;
oin.addAddress("/myChucK/OSCNote");

Rhodey piano => dac;
while (true)
{
    oin => now;
    while (oin.recv(msg) != 0)
    {
        msg.getInt(0) => int note;
        msg.getFloat(1) => float velocity;
        msg.getString(2) => string howdy;
        Std.mtof(note) => piano.freq;
        velocity => piano.gain;
        velocity => piano.noteOn;
        <<< howdy, note, velocity >>>;
    }
}
```

`localhost`를 다른 컴퓨터의 이름이나 IP 주소로 바꾸면 **나만의 LOrk(Laptop Orchestra)**를 만들 수 있습니다. 두 컴퓨터에서 송신자와 수신자를 하나씩 돌리면 같은 와이파이 안에서 ChucK 이중주를 할 수 있습니다.

## 6. 시리얼 통신: 아두이노와 연결하기

**시리얼 통신**은 메시지의 비트를 선 하나로 한 비트씩 차례로 보내는 방식입니다. MIDI도 시리얼 통신의 한 종류로, NoteOn 144는 `10010000`으로 전송됩니다.

`SerialIO`를 쓰면 아두이노 같은 마이크로컨트롤러가 보내는 센서 값을 ChucK에서 읽을 수 있습니다. 아래 코드는 시리얼 포트 0을 9600bps, ASCII 모드로 열고, 한 줄이 들어올 때마다 출력합니다.

```chuck
SerialIO cereal;
cereal.open(0, SerialIO.B9600, SerialIO.ASCII);
while (true)
{
    cereal.onLine() => now;           // 한 줄이 들어올 때까지 대기
    cereal.getLine() => string line;
    chout <= "line: " <= line <= IO.newline();
}
```

## 정리

- MIDI 메시지는 status 1바이트와 data 2바이트로 이루어집니다. NoteOn은 144, NoteOff는 128, Control Change는 176입니다.
- `MidiOut`으로 신시사이저나 로봇을 연주하고, `MidiIn`으로 키보드나 컨트롤러 입력을 받습니다.
- OSC로 네트워크 너머의 다른 프로그램, 다른 컴퓨터와 메시지를 주고받을 수 있습니다.
- `SerialIO`로 아두이노 같은 장치와 연결할 수 있습니다.

이번 학기 이론 수업은 여기까지입니다. 8차의 파일 구조와 9차의 클래스를 활용해서 작품발표회 곡 「[보리수 아래 사랑]({{ '/music-programming-chuck/' | relative_url }})」을 만들었습니다.
