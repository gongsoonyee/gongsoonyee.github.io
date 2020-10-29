---
layout: post
title: "[음악프로그래밍] 1차_유닛 제너레이터"
date: 2020-10-29 12:00:00 +0900
description: "음악프로그래밍 1차. ChucK의 유닛 제너레이터(UGen)로 소리를 만들고 다듬는 방법을 정리했습니다. adc·dac·blackhole, PulseOsc, Envelope와 ADSR, 비브라토와 FM 합성, Karplus-Strong 뜯는 현 모델, 필터와 리버브·코러스·피치 시프트까지 다룹니다."
categories: [ Study ]
tags: [ 대학교, ChucK ]
---

2020년 10월 29일 · @gongsoonyee

음악프로그래밍(CSE2020) 수업에서 ChucK의 **유닛 제너레이터(Unit Generator, UGen)**를 배운 내용을 정리합니다. UGen은 소리를 만들거나 가공하는 부품으로, `=>`로 이어 붙이면 하나의 악기가 됩니다.

UGen이라는 생각은 아날로그 신시사이저 시절로 거슬러 올라갑니다. 오실레이터와 노이즈 소스를 필터와 믹서에 케이블로 연결해 앰프와 스피커로 보내던 방식입니다. 1967년 벨 연구소의 Max Mathews가 이 연결을 디지털로 옮겨, UGen을 이어 악기를 만들고 별도의 악보 프로그램으로 연주하게 했습니다. ChucK을 포함한 대부분의 컴퓨터 음악 언어가 지금도 이 구조를 따릅니다.

## 1. 입출력 UGen: adc, dac, blackhole

| UGen | 역할 |
|---|---|
| `dac` | 오디오 출력 장치. `.left`, `.right`, `.chan(n)`으로 채널을 고를 수 있습니다 |
| `adc` | 오디오 입력 장치(마이크). 마찬가지로 채널을 고를 수 있습니다 |
| `blackhole` | 샘플을 계산은 하지만 소리로 내보내지 않는 출구 |

마이크 입력을 그대로 스피커로 보내려면 `adc => dac`이면 됩니다. 다만 스피커 소리가 다시 마이크로 들어가 **하울링**이 생길 수 있으니 이어폰을 끼거나 볼륨을 줄이고 실행해야 합니다. `adc`와 `dac`은 한번 연결하면 `=<`로 직접 끊기 전까지 계속 연결되어 있는 유일한 UGen이기도 합니다.

```chuck
// 마이크 입력을 Gain을 거쳐 출력으로
adc => Gain g => dac;
10::second => now;
```

`blackhole`은 소리를 듣지 않고 값만 보고 싶을 때 씁니다. 아래는 입력이 일정 크기를 넘으면 메시지를 찍는 피크 감지기입니다.

```chuck
adc => Gain g => blackhole;
while (true)
{
    if (g.last() > 0.9) <<< "LOUD!!!", g.last() >>>;
    1::samp => now;   // 샘플마다 검사
}
```

모든 UGen에는 공통 메서드가 있습니다. `.gain()`으로 크기를 정하고, `.last()`로 마지막 출력 샘플을 읽고, `.chan(n)`으로 n번째 채널을 가져옵니다. `.op()`로는 여러 입력을 어떻게 합칠지 바꿀 수 있습니다(1: 더하기(기본), 2: 빼기, 3: 곱하기, 4: 나누기, 0: 출력 정지).

## 2. 오실레이터와 PulseOsc

ChucK의 기본 오실레이터는 `SinOsc`, `SqrOsc`, `TriOsc`, `SawOsc`, `PulseOsc`입니다. 이 중 `PulseOsc`는 `.width`로 **듀티 사이클**(한 주기 중 켜져 있는 비율, 0.0~1.0)을 바꿀 수 있습니다. 50%면 `SqrOsc`와 같고, 10%처럼 좁히면 더 날카로운 소리가 납니다. 전자 댄스 음악의 베이스에 자주 쓰이는 소리입니다.

```chuck
// 무작위 펄스 폭으로 만드는 테크노 베이스
PulseOsc p => dac;
while (true)
{
    Math.random2f(0.01, 0.5) => p.width;
    if (Math.random2(0, 1)) 84.0 => p.freq;
    else 100.0 => p.freq;
    1 => p.gain;   0.06::second => now;
    0 => p.gain;   0.04::second => now;
}
```

## 3. Envelope와 ADSR

오실레이터를 그냥 켜고 끄면 소리가 '툭' 하고 시작해서 '툭' 하고 끝납니다. **엔벨로프(Envelope)**는 크기를 천천히 올리고 내려서 실제 악기처럼 들리게 해 줍니다.

`Envelope`는 `keyOn`이 오면 1.0으로, `keyOff`가 오면 0.0으로 서서히 움직입니다. `.target`으로 임의의 값까지, `.time`이나 `.duration`으로 걸리는 시간도 정할 수 있습니다. 클라리넷 파형은 사각파와 비슷해서, `SqrOsc`에 엔벨로프만 씌워도 클라리넷 비슷한 소리가 납니다.

```chuck
SqrOsc clar => Envelope env => dac;
55.0 => clar.freq;              // 라(A)
while (clar.freq() < 441.0)     // 배음열을 따라 올라가기
{
    1 => env.keyOn;   0.2::second => now;
    1 => env.keyOff;  0.2::second => now;
    clar.freq() + 55.0 => clar.freq;
}
```

**ADSR**은 Envelope를 확장해서 소리의 모양을 네 단계로 나눕니다.

| 단계 | 의미 |
|---|---|
| Attack | 0에서 최대까지 올라가는 시간 |
| Decay | 최대에서 유지 레벨까지 내려오는 시간 |
| Sustain | 건반을 누르고 있는 동안 유지되는 크기 |
| Release | 건반을 뗀 뒤 0까지 내려가는 시간 |

네 값은 `.set()`으로 한 번에 정할 수 있습니다. `.state()`로 지금 어느 단계인지(0: Attack ~ 4: Done)도 읽을 수 있습니다.

```chuck
SawOsc viol => ADSR env => dac;
env.set(0.1::second, 0.1::second, 0.5, 0.1::second);
```

## 4. 비브라토와 FM 합성

UGen의 출력을 다른 오실레이터의 **주파수 입력**으로 넣을 수도 있습니다. `.sync`를 2로 두면 오실레이터가 입력을 주파수 변조로 해석합니다. 느린 `SinOsc`(6Hz)로 `SawOsc`를 흔들면 바이올린 같은 비브라토가 생깁니다.

```chuck
SinOsc vibrato => SawOsc viol => ADSR env => dac;
2 => viol.sync;                 // 입력을 주파수 변조로 사용
6.0 => vibrato.freq;            // 초당 6번 흔들기
env.set(0.1::second, 0.1::second, 0.5, 0.1::second);

[62, 64, 66, 67, 69, 71, 73, 74] @=> int scale[];   // D 장조 (MIDI 번호)
for (0 => int i; i < scale.cap(); i++)
{
    Std.mtof(scale[i]) => viol.freq;   // MIDI 번호 → 주파수
    1 => env.keyOn;   0.3::second => now;
    1 => env.keyOff;  0.1::second => now;
}
```

변조하는 쪽(modulator)의 주파수를 가청 대역까지 올리면 비브라토가 아니라 완전히 새로운 음색이 됩니다. 이것이 1967년 John Chowning이 발견한 **FM(주파수 변조) 합성**입니다. 사인파 두 개만으로 종소리, 금관, 사람 목소리 같은 소리를 만들 수 있습니다. 캐리어와 모듈레이터의 주파수가 1:2, 2:3처럼 정수비일 때 배음이 고르게 나와 음정 있는 소리가 됩니다.

```chuck
SinOsc mod => SinOsc car => ADSR env => dac;
2 => car.sync;
660.0 => car.freq;
5.0 => mod.freq;
100.0 => mod.gain;   // 2, 10, 100으로 바꿔 가며 들어 보기
```

ChucK에는 FM으로 만든 악기도 내장되어 있습니다. `Rhodey`·`Wurley`(전자 피아노), `BeeThree`(오르간), `FMVoices`(목소리), `TubeBell`(차임), `PercFlut`(플루트), `HevyMetl`(디스토션 기타) 등이 있고, `noteOn`/`noteOff`만 보내면 됩니다.

## 5. 물리 모델링: Karplus-Strong 뜯는 현

**물리 모델링**은 악기가 소리를 내는 물리 현상을 계산으로 흉내 내는 방법입니다. 대표적인 예가 1982년의 **Karplus-Strong 알고리즘**으로, 줄을 튕긴 진동이 줄을 따라 왕복하는 모습을 **딜레이 라인**에 피드백을 걸어 표현합니다.

단계별로 다듬어 가면 원리가 잘 보입니다.

1. `Impulse` 하나를 `Delay`에 넣고 출력을 다시 입력으로 연결(`d => d`)합니다. 딜레이 길이가 음높이가 됩니다.
2. 피드백 gain을 0.98로 낮춰 소리가 점점 줄어들게 합니다.
3. 임펄스 대신 짧은 **노이즈**로 튕기면 더 줄 같은 소리가 납니다. 노이즈 앞에 ADSR을 두어 아주 짧게만 열어 줍니다.
4. `Delay`는 샘플 단위로만 길이를 정할 수 있어서 음정이 맞지 않습니다. 44,100Hz에서 995Hz를 내려면 44.3216샘플이 필요합니다. 소수 샘플 지연이 가능한 `DelayA`(올패스 보간)나 `DelayL`(선형 보간)을 씁니다.
5. 실제 줄은 높은 주파수가 먼저 사라집니다. 피드백 경로에 저역 통과 필터 `OneZero`를 넣어 이를 흉내 냅니다.

```chuck
Noise nois => ADSR pluck => DelayA str => dac;
str => OneZero lowPass => str;                 // 필터를 거친 피드백
pluck.set(0.002::second, 0.002::second, 0.0, 0.01::second);

while (true)
{
    Math.random2f(110.0, 440.0)::samp => str.delay;
    1 => pluck.keyOn;      // 노이즈를 잠깐 열어 줄을 튕긴다
    0.3::second => now;
}
```

## 6. 필터

필터는 주파수에 따라 gain을 다르게 주는 UGen입니다. 모두 `.freq`(차단/중심 주파수)와 `.Q`(공진 정도)로 조절합니다.

| 필터 | 동작 |
|---|---|
| `LPF` | 낮은 주파수만 통과 (저역 통과) |
| `HPF` | 높은 주파수만 통과 (고역 통과) |
| `BPF` | 특정 대역만 통과 |
| `BRF` | 특정 대역만 제거 |
| `ResonZ` | 한 주파수에서만 크게 공진 |

`ResonZ`에 `Impulse`를 넣고 Q를 높이면 짧게 '똑' 하는 음정 있는 소리가 납니다. 주파수를 무작위로 바꾸면 그야말로 '컴퓨터 음악' 같은 소리가 됩니다.

```chuck
Impulse imp => ResonZ filt => dac;
100.0 => filt.Q;
while (true)
{
    Math.random2f(500.0, 2500.0) => filt.freq;
    100.0 => imp.next;     // 다음 한 샘플만 100을 출력
    0.1::second => now;
}
```

## 7. 리버브와 이펙트

소리는 벽, 천장, 바닥에 부딪혀 반사된 뒤 귀에 들어옵니다. 1피트를 가는 데 약 1ms가 걸리므로, 늦게 돌아오는 반사는 메아리로, 짧은 반사가 많이 겹치면 **잔향(reverberation)**으로 들립니다. 피드백 딜레이 세 개를 병렬로 두면 간단한 방 울림을 만들 수 있습니다. 이때 딜레이 길이는 공약수가 없는 값(0.061, 0.083, 0.097초 등)으로 고르는 것이 좋습니다.

```chuck
adc => Gain input => dac;
input => Delay d1 => dac;
input => Delay d2 => dac;
input => Delay d3 => dac;
d1 => d1;  d2 => d2;  d3 => d3;                // 각자 피드백
0.6 => d1.gain => d2.gain => d3.gain;
0.06::second => d1.max => d1.delay;
0.08::second => d2.max => d2.delay;
0.10::second => d3.max => d3.delay;
while (true) 1::second => now;
```

직접 만들지 않아도 ChucK에는 리버브와 이펙트가 내장되어 있습니다.

| UGen | 설명 |
|---|---|
| `PRCRev`, `JCRev`, `NRev` | 내장 리버브. `.mix`로 원음과 잔향의 비율을 정합니다 |
| `Chorus` | 딜레이 길이를 천천히 흔들어 음정이 살짝 변하는 코러스 효과 |
| `PitShift` | 음높이 변경. `.shift`가 0.5면 한 옥타브 아래, 2.0이면 한 옥타브 위 |
| `Dyno` | 리미터, 컴프레서, 노이즈 게이트, 더킹. `dac` 바로 앞에 두면 귀와 스피커를 보호할 수 있습니다 |

## 정리

- `Envelope`와 `ADSR`은 천천히 변하는 값을 만들어 음량 같은 것을 조절합니다.
- FM 합성은 사인파 두 개로 직접 만들 수도 있고, 내장 FM 악기를 써도 됩니다.
- 뜯는 현 같은 물리 모델은 `Delay`로 만들고 필터, 노이즈, ADSR로 다듬습니다.
- 딜레이 라인 하나로 메아리, 잔향, 코러스, 피치 시프트까지 만들 수 있습니다.
