---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 9차 객체와 클래스"
date: 2020-11-19 12:00:00 +0900
description: "음악프로그래밍 9차. ChucK의 객체지향 프로그래밍을 정리했습니다. 클래스로 UGen과 함수를 묶어 나만의 악기를 만들고, 오버로딩으로 음높이를 여러 방식으로 지정하며, public 클래스와 static 변수로 곡 전체의 템포를 맞추는 BPM 지휘자를 만들고, 상속과 다형성으로 MandoPlayer를 만드는 과정까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 11월 19일

8차에서 파일을 나눠 곡을 구성했더니 악기 파일마다 비슷한 코드가 반복되고, 템포 같은 값을 여러 파일이 함께 써야 하는 문제가 생겼습니다. 9차에서는 이 문제를 **객체와 클래스**로 풉니다.

## 1. 객체와 클래스

사실 ChucK에서는 처음부터 객체를 쓰고 있었습니다. `[0, 0, 1, 1] @=> int nums[]`의 배열도 객체이고, `SinOsc`도 객체입니다. `SinOsc` 객체 안에는 `gain`, `freq`, `sync` 같은 **데이터**와 사인파를 계산하는 **코드**가 함께 들어 있고, 바깥에서는 `.gain()`, `.freq()` 같은 메서드로만 접근합니다.

**클래스**는 객체를 만드는 틀입니다. `SinOsc s1; SinOsc s2; SinOsc s3;`처럼 같은 클래스로 만든 객체(인스턴스)는 같은 구조를 갖지만, 각자 자기 값을 따로 갖습니다.

## 2. 나만의 클래스 만들기

`class` 키워드로 직접 클래스를 만들 수 있습니다. 멤버 변수는 `.`으로 읽고 쓸 수 있고, 함수는 메서드가 됩니다.

```chuck
public class testData
{
    1 => int myInt;
    0.0 => float myFrac;
    fun float sum() { return myInt + myFrac; }
}

testData d;
<<< d.myInt, d.myFrac, d.sum() >>>;   // 1 0.000000 1.000000
3 => d.myInt;
0.141592 => d.myFrac;
<<< d.myInt, d.myFrac, d.sum() >>>;   // 3 0.141592 3.141592
```

클래스 안에 UGen 연결을 넣으면 **악기 클래스**가 됩니다. 아래 `Simple`은 `Impulse`와 `ResonZ`를 감싸고, 바깥에는 다른 악기처럼 `freq`, `noteOn` 같은 메서드만 보여 줍니다.

```chuck
public class Simple
{
    Impulse imp => ResonZ filt => dac;
    100.0 => filt.Q => filt.gain;
    1000.0 => filt.freq;

    fun void freq(float f)     { f => filt.freq; }
    fun void setQ(float Q)     { Q => filt.Q; }
    fun void setGain(float g)  { filt.Q() * g => imp.gain; }
    fun void noteOn(float vol) { vol => imp.next; }
}

Simple s;
while (true)
{
    Math.random2f(1100.0, 1200.0) => s.freq;
    1 => s.noteOn;
    0.1::second => now;
}
```

## 3. 오버로딩

**오버로딩(overloading)**은 이름이 같은 함수를 인자 타입만 다르게 여러 개 만드는 것입니다. `Simple`에 음높이를 정하는 `pitch()`를 세 가지로 추가했습니다.

| 호출             | 인자     | 동작                             |
| ---------------- | -------- | -------------------------------- |
| `s.pitch(440.0)` | `float`  | 주파수(Hz)로 지정                |
| `s.pitch(60)`    | `int`    | MIDI 음 번호로 지정 (`Std.mtof`) |
| `s.pitch("G#5")` | `string` | 음 이름으로 지정                 |

문자열 버전은 첫 글자(A~G)의 ASCII 코드에서 65를 빼 배열 인덱스를 구하고, 두 번째 글자가 `#`이나 `s`면 반음 올리고 `b`나 `f`면 반음 내립니다. 마지막 글자로 옥타브를 계산해 MIDI 번호를 만든 뒤 `this.pitch(int)`를 호출합니다. 잘못된 이름이 들어오면 경고를 찍고 0을 반환합니다.

```chuck
fun float pitch(float freq) { return freq => filt.freq; }
fun float pitch(int noteNum) { return Std.mtof(noteNum) => filt.freq; }
fun float pitch(string noteName)
{
    [21, 23, 12, 14, 16, 17, 19] @=> int notes[];   // A~G의 MIDI 번호
    noteName.charAt(0) - 65 => int base;
    if (base < 0 || base > 6) { <<< "Illegal Note Name!!" >>>; return 0.0; }
    notes[base] => int note;
    noteName.charAt(1) => int acc;
    if (acc == '#' || acc == 's') note++;
    if (acc == 'b' || acc == 'f') note--;
    noteName.charAt(noteName.length() - 1) - 48 => int oct;
    if (oct < 0 || oct > 9) { <<< "Illegal Octave!!" >>>; return 0.0; }
    return this.pitch(note + 12 * oct);
}
```

MIDI 음 번호는 가운데 도(C4)가 60이고, 반음마다 1씩, 옥타브마다 12씩 늘어납니다. 라(A4)는 69, 즉 440Hz입니다.

ChucK의 연산자도 오버로딩되어 있습니다. `=>`는 UGen 연결(`SinOsc s => dac`), 값 대입(`0.1 => float x`), 시간 진행(`0.1::second => now`)을 모두 하고, `+`는 정수 덧셈, 실수 덧셈, 문자열 이어 붙이기를 모두 합니다.

## 4. public 클래스와 static 변수

| 선언                  | 보이는 범위               | 쓰는 때                    |
| --------------------- | ------------------------- | -------------------------- |
| `public class Simple` | 다른 파일에서도 사용 가능 | 완성해서 여러 파일이 쓸 때 |
| `class Simple`        | 같은 파일 안에서만        | 개발하는 동안              |

public 클래스의 쓸모를 보여 주는 예가 **BPM 클래스**입니다. BPM(분당 박자 수)을 받아 4분음표, 8분음표, 16분음표, 32분음표 길이를 계산해 둡니다.

```chuck
public class BPM
{
    static dur quarterNote, eighthNote, sixteenthNote, thirtysecondNote;

    fun void tempo(float beat)
    {
        60.0 / beat => float SPB;          // 박자당 초
        SPB::second => quarterNote;
        quarterNote * 0.5 => eighthNote;
        eighthNote * 0.5 => sixteenthNote;
        sixteenthNote * 0.5 => thirtysecondNote;
    }
}
```

핵심은 `static`입니다. **static 변수는 모든 인스턴스가 하나의 값을 공유합니다.** 그래서 한 파일에서 `BPM t; t.tempo(300);`으로 템포를 정하면, 다른 파일에서 새로 만든 `BPM t2`의 `t2.quarterNote`도 같은 값이 됩니다. 곡 전체의 템포를 한 곳에서 지휘할 수 있게 되는 것입니다.

## 5. 코드를 정리하는 구조

public 클래스를 쓰려면 그 클래스를 **먼저** VM에 올려야 합니다. 그래서 다음 순서가 정석입니다.

1. `initialize.ck`: 처음이자 유일하게 직접 실행하는 파일
2. `initialize.ck`가 public 클래스(`BPM.ck`)를 먼저 `Machine.add`
3. 그다음 `score.ck`를 `Machine.add`
4. `score.ck`가 악기 파일들을 시간에 맞춰 추가하고 뺌

```chuck
// initialize.ck
Machine.add(me.dir() + "/BPM.ck");     // 클래스 먼저
Machine.add(me.dir() + "/score.ck");   // 그다음 악보
```

이 구조로 BPM에 맞춰 연주하는 드럼 세트를 만들었습니다. 악기 파일마다 `BPM tempo;`를 만들고, **마디가 시작될 때마다** `tempo.quarterNote`를 다시 읽어서 템포가 바뀌면 다음 마디부터 따라갑니다.

| 파일         | 패턴                                           |
| ------------ | ---------------------------------------------- |
| `kick.ck`    | 4분음표마다                                    |
| `snare.ck`   | 2박과 4박, 그리고 4박 직후 16분음표에 한 번 더 |
| `hihat.ck`   | 8분음표마다, 마지막 8분음표만 빼고             |
| `cowbell.ck` | 마지막 8분음표에만                             |
| `clap.ck`    | 16분음표마다 3/8 확률로                        |

```chuck
// cowbell.ck
SndBuf cow => dac;
me.dir(-1) + "/audio/cowbell_01.wav" => cow.read;
BPM tempo;
while (true)
{
    tempo.eighthNote => dur eighth;    // 마디마다 템포 갱신
    for (0 => int beat; beat < 8; beat++)
    {
        if (beat == 7) 0 => cow.pos;
        eighth => now;
    }
}
```

`score.ck`는 120BPM으로 시작해 8박마다 킥, 스네어, 하이햇과 카우벨, 클랩을 차례로 넣습니다. 그다음 80BPM, 160BPM으로 템포를 바꿨다가 20씩 줄여 60BPM까지 늦추고, 악기를 하나씩 뺍니다. 템포를 바꾸는 코드는 `score.ck`에만 있는데 모든 악기가 함께 따라옵니다.

## 6. 상속

**상속(inheritance)**은 기존 클래스를 바탕으로 새 클래스를 만드는 것입니다. `extends`로 부모 클래스를 지정하면 부모의 함수와 변수를 모두 물려받고, 필요한 기능만 더하면 됩니다.

내장 `Clarinet`의 `noteOn`은 세기만 받습니다. 이를 상속해서 MIDI 음 번호와 세기를 함께 받는 `noteOn`을 추가했습니다. 원래의 `noteOn(float)`도 그대로 쓸 수 있습니다.

```chuck
public class MyClarinet extends Clarinet
{
    fun float noteOn(int noteNum, float volume)
    {
        Std.mtof(noteNum) => this.freq;   // 물려받은 freq
        volume => this.noteOn;            // 물려받은 noteOn
    }
}

MyClarinet myclar => dac;
myclar.noteOn(60, 1.0);   1::second => now;
1 => myclar.noteOff;      1::second => now;
myclar.noteOn(1.0);       1::second => now;   // 원래 함수도 동작
```

## 7. 다형성

**다형성(polymorphism)**은 부모 타입 하나로 여러 자식 객체를 똑같이 다루는 것입니다. `Sitar`, `Mandolin`, `Clarinet`, `BlowBotl`은 모두 `StkInstrument`의 자식이므로, `StkInstrument` 배열에 담아 같은 코드로 연주할 수 있습니다.

```chuck
StkInstrument inst[4];
Sitar inst0 @=> inst[0] => dac;
Mandolin inst1 @=> inst[1] => dac;
Clarinet inst2 @=> inst[2] => dac;
BlowBotl inst3 @=> inst[3] => dac;

for (0 => int i; i < 4; i++)
{
    500.0 - i * 100.0 => inst[i].freq;
    1 => inst[i].noteOn;
    1::second => now;
    1 => inst[i].noteOff;
}
```

앞에서 배운 `swell(UGen osc, ...)` 함수가 어떤 UGen이든 받을 수 있었던 것도 같은 원리입니다.

## 8. 종합 예제: MandoPlayer

마지막으로 만돌린 연주자 클래스 `MandoPlayer`를 만들었습니다. 안에 `Mandolin` 네 대(G, D, A, E현)를 두고, 연주 동작을 메서드로 감쌌습니다.

| 메서드                 | 동작                                                        |
| ---------------------- | ----------------------------------------------------------- |
| `freqs()`, `notes()`   | 네 줄의 주파수나 MIDI 번호를 한 번에 설정                   |
| `chord("G")`           | 이름으로 코드 잡기 (G, C, D)                                |
| `roll(chord, rate)`    | 낮은 줄부터 차례로 튕기는 아르페지오                        |
| `strum(note, howlong)` | 음에 맞는 줄을 골라 정해진 시간 동안 트레몰로               |
| `damp(amount)`         | 줄을 손으로 눌러 소리 줄이기 (0.0이면 많이, 1.0이면 그대로) |

악보 파일 `MandoScore.ck`는 이 메서드를 부르기만 하면 됩니다. G-C-G-D 코드를 롤로 연주하고, 몇 음을 트레몰로로 긁은 뒤, 마지막에 G 코드를 길게 울리고 줄을 눌러 끝냅니다.

```chuck
MandoPlayer m;
["G", "C", "G", "D", "D", "D", "D", "G"] @=> string chords[];
[0.4, 0.4, 0.4, 0.1, 0.1, 0.1, 0.1, 0.01] @=> float durs[];
for (0 => int i; i < chords.cap(); i++) m.roll(chords[i], durs[i]::second);

[79, 81, 83] @=> int strums[];
for (0 => int i; i < strums.cap(); i++) m.strum(strums[i], 1::second);

m.damp(1.0);
m.roll("G", 0.02::second);   2::second => now;
m.damp(0.01);                1::second => now;
```

## 정리

- 클래스는 데이터와 동작(함수)을 하나로 묶습니다. `public`이면 다른 파일에서도, 아니면 그 파일 안에서만 보입니다.
- 객체는 클래스의 인스턴스이고, 변수처럼 선언합니다.
- 오버로딩으로 같은 이름의 함수가 인자에 따라 다른 일을 하게 할 수 있습니다.
- static 변수는 모든 인스턴스가 공유하므로 전역 값처럼 쓸 수 있습니다.
- 상속으로 부모 클래스를 바탕으로 새 클래스를 만들고, 다형성으로 여러 자식을 부모 타입 하나로 다룹니다.
