---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 10차 이벤트"
date: 2020-11-26 12:00:00 +0900
description: "음악프로그래밍 10차. ChucK의 이벤트(Event)를 정리했습니다. 이벤트를 now로 보내 시간을 흘려보내는 방법, Hid로 컴퓨터 키보드를 오르간처럼 연주하는 방법, signal()과 broadcast()로 shred끼리 신호를 주고받는 방법, Event를 상속해 데이터를 실어 보내는 가믈란 예제까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 11월 26일

지금까지 시간은 `1::second => now`처럼 **정해진 길이만큼** 흘려보냈습니다. 하지만 키보드를 누르는 순간이나 다른 악기가 신호를 보내는 순간은 미리 알 수 없습니다. 10차에서는 **어떤 일이 일어날 때까지** 기다리는 방법인 **이벤트(Event)**를 배웠습니다.

## 1. 이벤트로 시간 흘려보내기

이벤트는 무언가 일어났다는 것을 shred에게 알려 주는 장치입니다.

- 하나 이상의 shred가 이벤트를 기다리는 동안 시간은 계속 흐릅니다.
- 이벤트가 발생하면 기다리던 shred가 깨어나 다음 코드를 실행합니다.
- 이벤트는 다른 shred가 발생시킬 수도 있고, MIDI, 마우스, 조이스틱처럼 ChucK 내부에서 발생할 수도 있습니다.

사용법은 기간 대신 이벤트를 `now`로 보내는 것입니다.

```chuck
Event myEvent;
myEvent => now;   // myEvent가 어딘가에서 발생할 때까지 무기한 대기
// ... 이벤트가 오면 여기서부터 다시 실행
```

`myEvent => now`를 실행하면 shreduler가 이 shred를 이벤트에 연결해 두고 재웁니다. 이벤트가 발생하면 shred가 깨어나 계속 실행됩니다.

## 2. 키보드로 연주하기: Hid

이벤트가 가장 빛나는 곳은 **언제 올지 모르는 실시간 입력**입니다. MIDI 장치, 키보드, 마우스, 조이스틱, Wii 리모컨, OSC 같은 입력 장치를 ChucK에서는 **Hid**(Human Interface Device)로 다룹니다.

컴퓨터 키보드를 여는 기본 코드는 이렇습니다. 열기에 실패하면 할 수 있는 일이 없으니 `me.exit()`로 끝냅니다.

```chuck
Hid myHid;
HidMsg msg;
0 => int device;
if (!myHid.openKeyboard(device))
{
    <<< "Can't open this device!!", "Sorry." >>>;
    me.exit();
}
<<< "keyboard '" + myHid.name() + "' ready", "" >>>;
```

여기에 `BeeThree` 오르간을 붙이면 **키보드 오르간**이 됩니다. 키를 누르면 그 키의 ASCII 값을 MIDI 번호로 보고 음을 내고, 떼면 음을 끕니다. 한 번에 여러 키가 눌릴 수 있으므로 `while (hi.recv(msg))`로 쌓인 메시지를 모두 처리합니다.

```chuck
BeeThree organ => JCRev r => dac;
while (true)
{
    myHid => now;                        // 키 입력을 기다린다
    while (myHid.recv(msg))
    {
        if (msg.isButtonDown())
        {
            Std.mtof(msg.ascii) => organ.freq;   // ASCII 값을 음 번호로
            1 => organ.noteOn;
        }
        else 0 => organ.noteOff;
    }
}
```

## 3. shred끼리 신호 보내기: signal()

이벤트는 프로그램 안에서 직접 만들어 발생시킬 수도 있습니다. 한 shred가 `signal()`을 부르면 그 이벤트를 기다리던 shred가 깨어납니다.

```chuck
Event evnt;

fun void foo(Event anEvent)
{
    Impulse imp => dac;
    while (true)
    {
        anEvent => now;                     // 신호를 기다린다
        <<< "Hey!!!", now / second >>>;
        5 => imp.next;
    }
}

spork ~ foo(evnt);
while (true)
{
    evnt.signal();                          // 1초마다 신호
    1::second => now;
}
```

같은 이벤트를 여러 shred가 기다리게 할 수도 있습니다. 각자 다른 문구와 음높이(500, 700, 900Hz)를 가진 `bar` shred 세 개를 띄우고 1초마다 `signal()`을 보내 봤습니다.

```chuck
fun void bar(Event anEvent, string msg, float freq)
{
    Impulse imp => ResonZ rez => dac;
    50 => rez.Q;
    while (true)
    {
        anEvent => now;
        <<< msg, freq, now / second >>>;
        freq => rez.freq;
        50 => imp.next;
    }
}

spork ~ bar(evnt, "Hi ", 500.0);
spork ~ bar(evnt, "There ", 700.0);
spork ~ bar(evnt, "Sport! ", 900.0);
```

결과가 재미있습니다. 세 개가 동시에 울리지 않고 **1초에 하나씩 돌아가며** 울립니다. `signal()`은 기다리는 shred 중 **가장 오래 기다린 하나만** 깨우기 때문입니다.

## 4. 한꺼번에 깨우기: broadcast()

세 shred를 동시에 깨우는 방법은 두 가지입니다.

- 시간 간격 없이 `signal()`을 세 번 연달아 부릅니다. `evnt.signal(); evnt.signal(); evnt.signal();`
- `broadcast()`를 부릅니다. 지금 기다리고 있는 **모든 shred**를 한 번에 깨웁니다.

| 메서드        | 깨우는 shred                                 |
| ------------- | -------------------------------------------- |
| `signal()`    | 기다리는 shred 중 하나 (가장 먼저 기다린 것) |
| `broadcast()` | 기다리는 shred 전부                          |

## 5. 나만의 이벤트: 가믈란 예제

9차에서 배운 상속을 이벤트에도 쓸 수 있습니다. `Event`를 상속해서 음 번호와 세기를 담는 `TheEvent`를 만들면, 신호와 함께 **연주할 내용까지** 실어 보낼 수 있습니다.

```chuck
class TheEvent extends Event
{
    int note;
    float velocity;
}

TheEvent evnt, evnt2;
NRev globalReverb => dac;
0.1 => globalReverb.mix;

// 어떤 STK 악기든 받아서 이벤트가 올 때마다 연주
fun void poly(StkInstrument instr, TheEvent e, string s)
{
    instr => globalReverb;
    while (true)
    {
        e => now;
        e.note => Std.mtof => instr.freq;
        e.velocity => instr.noteOn;
    }
}

spork ~ poly(new StifKarp, evnt, "StifKarp");
spork ~ poly(new Mandolin, evnt, "Mandolin");
spork ~ poly(new Wurley, evnt, "Wurley");
spork ~ poly(new Rhodey, evnt2, "Rhodey");
```

`poly` 함수는 `StkInstrument`를 받으므로 어떤 STK 악기든 넣을 수 있습니다(다형성). `evnt`에는 StifKarp, Mandolin, Wurley 세 악기가, `evnt2`에는 Rhodey가 귀를 기울입니다.

메인 루프는 주사위를 굴려 연주를 정합니다.

```chuck
[60, 62, 64, 67, 69, 72, 74, 76, 79] @=> int notes[];
while (true)
{
    Math.random2(1, 6) => int dice;
    if (dice != 1)      // 6번 중 5번: 악기 하나만 연주
    {
        notes[Math.random2(0, notes.cap() - 1)] => evnt.note;
        Math.random2f(0.2, 0.9) => evnt.velocity;
        evnt.signal();
        0.25::second => now;
    }
    else                // 6번 중 1번: 낮은 음으로 모두 함께
    {
        notes[Math.random2(0, notes.cap() - 1)] - 24 => evnt2.note;
        notes[0] - 12 => evnt.note;
        1.0 => evnt2.velocity;
        evnt.broadcast();
        evnt2.signal();
        1::second => now;
    }
}
```

대부분은 `signal()` 때문에 세 악기가 돌아가며 한 음씩 연주하고, 가끔 `broadcast()`로 모든 악기가 낮은 음을 함께 울립니다. 인도네시아 전통 합주인 가믈란처럼 들리는 곡이 됩니다.

## 정리

- 이벤트를 기다리는 동안 시간은 흐르고, 하나 이상의 shred가 같은 이벤트를 기다릴 수 있습니다.
- 이벤트가 발생하면 기다리던 shred에게 무언가 일어났다고 알려 줍니다.
- 키보드 같은 Hid 장치의 입력도 이벤트로 받습니다.
- `signal()`은 기다리는 shred 하나만, `broadcast()`는 모두를 깨웁니다.
- `Event`를 상속하면 데이터나 함수를 더한 나만의 이벤트를 만들 수 있습니다.
