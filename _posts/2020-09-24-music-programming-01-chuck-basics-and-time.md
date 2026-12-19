---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 1차 ChucK 기초와 시간"
date: 2020-09-24 12:00:00 +0900
description: "음악프로그래밍 1차. 수업 소개와 함께 ChucK의 기본 문법을 정리했습니다. 오실레이터를 dac에 연결하는 사운드 체인, => now로 시간을 흘려보내는 방식, int·float·dur 변수, 조건문과 반복문, 난수, 여러 오실레이터를 함께 쓰는 방법과 세 성부로 짠 첫 과제까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 9월 24일

이번 학기에 **음악프로그래밍(CSE2020)** 수업을 듣습니다. 코드로 소리를 만들고 곡을 연주하는 수업이고, 언어는 **ChucK**, 교재는 『Programming for Musicians and Digital Artists』입니다. 교재 1장부터 차례로 나가면서 매주 배운 내용을 정리해 두려고 합니다.

## 0. ChucK과 miniAudicle

ChucK은 Ge Wang이 프린스턴에서 만들기 시작해 지금은 스탠퍼드 CCRMA에서 개발하고 있는 오디오 프로그래밍 언어입니다. 다른 언어와 가장 다른 점은 **시간을 코드로 직접 다룬다**는 것입니다. 소리를 만드는 부품을 연결해 두고, "지금부터 1초 동안 흘려보내라"라고 적으면 그 1초 동안 소리가 납니다.

코드는 **miniAudicle**이라는 전용 편집기에서 씁니다. 코드를 쓰고 **Start Virtual Machine**으로 가상 머신을 켠 뒤 **Add Shred** 버튼을 누르면 실행됩니다. 실행 중인 코드는 **Remove Shred**나 **Clear VM**으로 멈출 수 있고, `<<< >>>`로 찍은 값은 Console Monitor 창에 나옵니다.

## 1. 첫 소리: 사운드 체인과 시간

ChucK 프로그램은 거의 항상 아래 네 줄 모양으로 시작합니다.

```chuck
SinOsc s => dac;     // 사인파 오실레이터를 스피커(dac)에 연결
0.6 => s.gain;       // 음량
220 => s.freq;       // 주파수 (Hz)
second => now;       // 1초 동안 시간을 흘려보낸다
```

- `SinOsc`는 사인파를 만드는 오실레이터이고, `dac`은 스피커로 나가는 출구입니다. 이렇게 소리 부품을 이어 붙인 것을 **사운드 체인(patch)**이라고 부릅니다.
- `=>`는 **ChucK 연산자**입니다. 왼쪽 값을 오른쪽으로 보낸다는 뜻이라, 다른 언어의 `s.gain = 0.6`을 거꾸로 `0.6 => s.gain`이라고 씁니다. 처음에는 어색하지만 "값이 흘러가는 방향"으로 읽으면 자연스럽습니다.
- `now`는 ChucK의 현재 시간입니다. `second => now`라고 쓰면 프로그램이 1초 동안 멈춰 있고, 그동안 연결된 UGen이 소리를 계산합니다. **시간을 흘려보내지 않으면 소리도 나지 않습니다.**

음을 끊어서 여러 번 내려면 gain을 켰다 껐다 하면서 시간을 흘려보냅니다.

```chuck
SinOsc s => dac;
220 => s.freq;
1.0 => s.gain;  0.3::second => now;   // 소리
0.0 => s.gain;  0.3::second => now;   // 쉼
```

주석은 `//`(한 줄)와 `/* */`(여러 줄)로 씁니다. 잠깐 빼고 들어 보고 싶은 부분을 `/* */`로 감싸 두면 지우지 않고도 실행에서 제외할 수 있어 편했습니다.

## 2. 변수: int, float, dur

ChucK은 변수 선언도 `=>`로 합니다.

```chuck
220 => int myPitch;          // 선언과 동시에 값 넣기
2 *=> myPitch;               // myPitch = myPitch * 2  ("times ChucK")
110 -=> myPitch;             // myPitch = myPitch - 110
<<< myPitch >>>;             // 330
```

`*=>`, `-=>`, `+=>` 같은 줄임 연산자도 있습니다.

정수 `int`만으로는 음정을 정확히 표현할 수 없어서 실수 `float`를 씁니다. 「작은 별」의 첫 음을 220Hz로 두면, 두 번째 'twinkle'은 완전5도 위라 1.5배, 'little'은 장6도 위라 약 1.6818배입니다. 음 사이의 관계를 곱셈으로 표현할 수 있다는 점이 재미있었습니다.

```chuck
220.0 => float twinkle;
1.5 * twinkle => float twinkle2;   // 330 Hz
1.6818 * twinkle => float little;  // 약 370 Hz
2 * twinkle => float octave;       // 한 옥타브 위
```

시간 길이는 **`dur`** 타입으로 담습니다. `::`로 숫자와 단위를 붙이고, 단위는 `samp`, `ms`, `second`, `minute`, `hour` 등이 있습니다. 음 길이를 변수로 빼 두면 템포를 바꿀 때 한 곳만 고치면 됩니다.

```chuck
0.55::second => dur onDur;    // 소리 나는 시간
0.05::second => dur offDur;   // 음과 음 사이 간격
onDur => now;
```

## 3. 오실레이터 종류

ChucK의 기본 오실레이터는 네 가지이고, 파형에 따라 음색이 다릅니다.

| UGen     | 파형   | 느낌                                    |
| -------- | ------ | --------------------------------------- |
| `SinOsc` | 사인파 | 배음이 없는 맑은 소리                   |
| `TriOsc` | 삼각파 | 사인파보다 조금 거칠고 부드러운 소리    |
| `SqrOsc` | 사각파 | 홀수 배음이 많은 '삐-' 하는 게임기 소리 |
| `SawOsc` | 톱니파 | 배음이 가장 많은 날카로운 소리          |

오실레이터 여러 개를 동시에 `dac`에 연결하면 소리가 더해집니다. 이때 gain의 합이 1을 넘으면 소리가 깨질 수 있어서 각각의 gain을 줄여 줍니다.

```chuck
SinOsc s => dac;
SinOsc s2 => dac;
220 => s.freq;   1030 => s2.freq;
0.5 => s.gain => s2.gain;   // 두 개 합쳐 1.0
second => now;
```

## 4. 조건문, 반복문, 난수

`if`/`else`, `&&`, `||`, `==` 같은 문법은 C와 같습니다. 반복문도 `for`와 `while`을 그대로 씁니다. 다만 `for (0 => int i; i < 4; i++)`처럼 초기화 부분에도 ChucK 연산자를 씁니다.

반복문으로 주파수를 조금씩 바꾸면 소리가 미끄러지듯 올라가는 **스윕(sweep)**이 됩니다.

```chuck
SinOsc s => dac;
for (20 => int i; i < 400; i++)
{
    i => s.freq;      // 20Hz에서 399Hz까지
    10::ms => now;    // 10ms마다 1Hz씩
}
```

`while`로 같은 일을 할 때는 `i++`를 빼먹으면 영원히 끝나지 않으니 주의해야 합니다. 반대로 `while (true)`는 일부러 끝나지 않게 만든 무한 루프이고, 이런 코드는 miniAudicle에서 직접 shred를 지워야 멈춥니다.

**난수**는 `Math.random2(min, max)`(정수)와 `Math.random2f(min, max)`(실수)로 만듭니다. 주파수와 길이를 둘 다 무작위로 고르면 몇 줄만으로 '컴퓨터 음악' 같은 소리가 납니다.

```chuck
TriOsc t => dac;
while (true)
{
    Math.random2(30, 1000) => t.freq;          // 30~1000Hz
    Math.random2f(30, 1000)::ms => now;        // 30~1000ms
}
```

## 5. 첫 과제: 세 성부로 연주하기

첫 과제(hw1)로 「Frère Jacques」 멜로디를 F장조로 옮겨, 오실레이터 세 개로 연주하는 코드를 짰습니다.

| 오실레이터  | 역할                                      |
| ----------- | ----------------------------------------- |
| `SinOsc s`  | 맨 위 멜로디                              |
| `SinOsc sO` | 마지막 두 마디에서만 들어오는 가운데 화음 |
| `TriOsc t`  | F3와 C4를 오가는 베이스                   |

음 이름별로 주파수를 `float` 변수로 정해 두고, 옥타브 관계인 음은 곱셈과 나눗셈으로 만들었습니다.

```chuck
261.6 => float C4;  C4 * 2 => float C5;
349.2 => float F4;  F4 / 2 => float F3;  F4 * 2 => float F5;
392.0 => float G4;
440.0 => float A4;
466.2 => float Bb4;

0.3::second => dur beat;
0.3 => float volume;
0 => sO.gain;          // 가운데 성부는 처음에 꺼 둔다
```

곡은 두 마디씩 같은 프레이즈가 반복되는 구조라, 두 마디를 안쪽 `for`(2회)로 묶고 곡 전체를 바깥 `for`(2회)로 한 번 더 감쌌습니다. 한 음은 `beat` 동안 울리고 `beat` 동안 쉬어서 또박또박 끊어지게 했습니다.

```chuck
// 1~2마디: F G A F
for (0 => int i; i < 2; i++)
{
    F3 => t.freq; volume => t.gain;
    F4 => s.freq; volume => s.gain;
    beat => now;
    0 => t.gain; 0 => s.gain;
    beat => now;

    C4 => t.freq; volume => t.gain;
    G4 => s.freq; volume => s.gain;
    beat => now;
    0 => t.gain; 0 => s.gain;
    beat => now;
    // A4, F4도 같은 방식
}
```

5~6마디의 빠른 음(C D C B♭)은 `beat/2`로 반으로 쪼갰고, 마지막 7~8마디에서는 `sO`를 켜서 멜로디 아래에 F4를 겹쳐 세 음이 동시에 울리게 했습니다. 오실레이터마다 gain을 따로 켜고 끄기 때문에, 성부를 하나 늘릴 때마다 켜고 끄는 줄이 같이 늘어나는 점이 번거로웠습니다. 음 높이와 길이를 매번 직접 쓰지 않고 한꺼번에 관리하는 방법은 3차의 배열에서 배웁니다.

## 정리

- `UGen => dac`으로 사운드 체인을 만들고, `=> now`로 시간을 흘려보내야 소리가 납니다.
- `=>`는 값을 오른쪽으로 보내는 ChucK 연산자이고, 변수 선언과 대입도 이 연산자로 합니다.
- 음정은 `float`, 시간 길이는 `dur`로 담습니다. 길이를 변수로 빼 두면 템포를 한 곳에서 바꿀 수 있습니다.
- `for`, `while`, `if`와 `Math.random2`·`random2f`로 반복과 무작위를 만들 수 있습니다.
