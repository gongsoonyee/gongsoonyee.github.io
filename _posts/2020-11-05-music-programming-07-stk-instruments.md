---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 7차 STK 악기"
date: 2020-11-05 12:00:00 +0900
description: "음악프로그래밍 7차. ChucK에 내장된 Synthesis ToolKit(STK) 물리 모델링 악기를 정리했습니다. 클라리넷·금관·플루트 같은 관악기, StifKarp·Sitar·Mandolin·Bowed 현악기, ModalBar와 BandedWG 타악기, Shakers 입자 모델, Moog와 FM 악기, 포먼트 필터로 만든 목소리와 VoicForm까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 11월 5일

6차에서는 오실레이터와 딜레이로 악기를 직접 조립했다면, 7차는 이미 잘 만들어진 악기를 가져다 쓰는 시간입니다. ChucK에는 **Synthesis ToolKit(STK)**의 물리 모델링 악기가 UGen으로 들어 있습니다.

STK는 Perry R. Cook이 1995년 스탠퍼드 CCRMA에서 만들기 시작한 C++ 라이브러리입니다. 여러 언어로 흩어져 있던 자신의 악기 모델을 하나의 오픈소스 코드로 모아 누구나 쓸 수 있게 했고, 그 대부분이 ChucK에 포함되어 있습니다.

## 1. 모든 STK 악기의 공통점

STK 악기는 모두 `StkInstrument`를 상속하므로 사용법이 같습니다.

| 메서드                       | 역할                                                   |
| ---------------------------- | ------------------------------------------------------ |
| `.noteOn(float)`             | 음을 시작합니다. 값은 세기(velocity)                   |
| `.noteOff(float)`            | 음을 끝냅니다                                          |
| `.freq(float)`               | 주파수(Hz)를 정합니다                                  |
| `.controlChange(int, float)` | 악기마다 다른 파라미터를 번호로 조절합니다 (0.0~128.0) |

그래서 악기 이름만 바꿔 끼워도 같은 코드로 연주할 수 있습니다. `Std.mtof()`로 MIDI 음 번호를 주파수로 바꿔 쓰는 패턴이 계속 나옵니다.

## 2. 관악기: Clarinet, Brass, Flute

**Clarinet**은 숨의 압력(ADSR + 노이즈), 관을 나타내는 딜레이 라인, 루프 안의 필터, 리드의 비선형 반응으로 이루어진 모델입니다. `noteOn` 대신 `startBlowing`/`stopBlowing`으로 '불기'를 직접 제어할 수도 있습니다. 숨 세기를 조금씩 올리면 소리가 어떻게 변하는지 들을 수 있습니다.

```chuck
Clarinet clar => dac;
0.2 => float blow;
while ((0.05 +=> blow) < 1.0)
{
    blow => clar.startBlowing;   0.2::second => now;
    1 => clar.stopBlowing;       0.2::second => now;
}
```

`.reed`(리드 강도), `.noiseGain`(숨소리 양), `.vibratoFreq`/`.vibratoGain`(비브라토), `.pressure`(압력) 같은 파라미터도 있습니다.

**Brass**는 입술 장력(`.lip`)과 슬라이드 길이(`.slide`)를 조절할 수 있는 금관 모델입니다. 리버브(`NRev`)를 걸면 넓은 공간에서 부는 트럼펫 같은 소리가 납니다.

```chuck
Brass trump => NRev rev => dac;
0.1 => rev.mix;
[82, 84, 86, 84, 82, 84, 86, 84, 82, 77, 86, 86, 89] @=> int notes[];
for (0 => int i; i < notes.cap(); i++)
{
    0.8 => trump.startBlowing;
    Std.mtof(notes[i]) => trump.freq;
    0.1::second => now;
    1 => trump.stopBlowing;
    0.05::second => now;
}
```

**Flute**는 입김이 취구에 닿는 시간을 `.jetDelay`로 조절합니다. 음을 내는 도중에 이 값을 흔들면 플루트 특유의 불안정한 소리를 들을 수 있습니다.

이 밖에도 톤홀과 레지스터 홀이 있는 클라리넷 `BlowHole`, 병 입구를 부는 소리 `BlowBotl`, 색소폰을 포함한 리드 악기 `Saxofony`가 있습니다.

## 3. 현악기: StifKarp, Sitar, Mandolin, Bowed

6차에서 만든 Karplus-Strong 모델을 발전시킨 악기들입니다.

| 악기       | 특징                                      | 주요 파라미터                                   |
| ---------- | ----------------------------------------- | ----------------------------------------------- |
| `StifKarp` | 뻣뻣한 줄. 올패스 필터로 줄의 강성을 표현 | `.stretch`(강성), `.pickupPosition`, `.sustain` |
| `Sitar`    | 시타르의 비선형 브리지와 음 휘어짐        | `noteOn`, `freq`만 사용                         |
| `Mandolin` | 몸통 울림과 두 줄 한 쌍의 미세한 음 차이  | `.bodySize`, `.pluckPos`, `.stringDetune`       |
| `Bowed`    | 활로 켜는 현                              | `.bowPressure`, `.bowPosition`, `.vibratoGain`  |

`Sitar`로 인도 음계 **라가(raga)**를 연주하면 이국적인 소리가 납니다.

```chuck
Sitar sit => dac;
[50, 51, 54, 55, 57, 58, 61, 62] @=> int rag[];
for (0 => int i; i < rag.cap(); i++)
{
    Std.mtof(rag[i]) => sit.freq;
    1 => sit.noteOn;
    0.5::second => now;
}
```

`Mandolin`은 한 음을 여러 번 빠르게 튕기는 트레몰로 주법을 흉내 낼 수 있습니다. 튕기는 위치(`pluckPos`)와 두 줄 사이 음 차이(`stringDetune`)를 매번 조금씩 바꾸면 더 사람이 연주하는 것처럼 들립니다.

`Bowed`는 활의 압력과 위치를 1~5단계로 바꿔 가며 들어 보는 실습을 했습니다. 압력과 위치에 따라 소리가 거칠어지거나 부드러워지는 차이가 꽤 큽니다.

```chuck
Bowed viol => dac;
for (1 => int i; i <= 5; i++)
    for (1 => int j; j <= 5; j++)
    {
        i * 0.2 => viol.bowPressure;
        j * 0.2 => viol.bowPosition;
        <<< "pres=", i * 0.2, "pos=", j * 0.2 >>>;
        1 => viol.noteOn;   0.3::second => now;
        1 => viol.noteOff;  0.1::second => now;
    }
```

## 4. 단단한 물체: ModalBar, BandedWG

**ModalBar**는 막대를 때렸을 때의 공진 모드를 모델링합니다. `.preset`으로 마림바(0), 비브라폰(1), 아고고(2), 나무(3, 5) 등 9가지 소리를 고를 수 있습니다.

```chuck
ModalBar bar => dac;
while (true)
{
    Math.random2(0, 8) => bar.preset;
    Math.random2f(200.0, 1000.0) => bar.freq;
    1 => bar.noteOn;
    0.4::second => now;
}
```

모드를 직접 설정하면 다른 물체도 만들 수 있습니다. 물잔을 쳤을 때의 스펙트럼을 보면 1206, 2240, 3919, 5965Hz에 뚜렷한 봉우리 네 개가 있습니다. 이 주파수 비율, 세기, 감쇠(radius)를 `ModalBar`의 모드 네 개에 넣으면 유리잔 소리가 납니다. 이렇게 실제 소리의 스펙트럼을 분석해서 다시 합성하는 방법을 **스펙트럴 모델링**이라고 합니다.

```chuck
ModalBar glass => dac;
[1206.0, 2240.0, 3919.0, 5965.0] @=> float modeFreqs[];
[100.0, 93.0, 97.0, 92.0] @=> float modeGainsdB[];
[0.9999, 0.9997, 0.9998, 0.9996] @=> float modeRadii[];
for (0 => int i; i < 4; i++)
{
    i => glass.mode;
    modeFreqs[i] / modeFreqs[0] => glass.modeRatio;   // 첫 모드 대비 비율
    Std.dbtorms(modeGainsdB[i]) => glass.modeGain;    // dB → 크기
    modeRadii[i] => glass.modeRadius;                 // 감쇠 시간
}
1206 => glass.freq;
1 => glass.noteOn;
3::second => now;
```

**BandedWG**(밴디드 웨이브가이드)는 막대나 그릇을 활로 문지르는 소리를 냅니다. 프리셋으로 균일한 막대(0), 조율된 막대(1), 글라스 하모니카(2), 티베트 싱잉볼(3)을 고를 수 있습니다. 싱잉볼 프리셋에서 활 압력을 서서히 올렸다 내리면 소리가 점점 커졌다가 잦아듭니다.

## 5. 입자 모델: Shakers

**Shakers**는 작은 물체 여러 개가 부딪히는 소리를 통계적으로 흉내 내는 모델입니다(PhISEM, PhOLIES). 프리셋이 23개나 있어서 마라카스, 탬버린, 썰매 방울, 물방울, 대나무 풍경은 물론 부러지는 나뭇가지, 눈 밟는 소리, 사포, 머그잔 속 동전 소리까지 낼 수 있습니다.

```chuck
Shakers shak => dac;
17 => shak.preset;            // 머그잔 속 25센트 동전
while (true)
{
    Math.random2f(0.0, 128.0) => shak.objects;   // 동전 개수
    Math.random2f(0.0, 1.0) => shak.decay;       // 울림이 사라지는 정도
    1.0 => shak.energy;
    1::second => now;
}
```

## 6. 신시사이저: Moog와 FM 악기

**Moog**는 Bob Moog의 아날로그 신시사이저 Minimoog에 대한 오마주입니다. 파형 두 개와 ADSR에 스윕 가능한 포먼트 필터 두 개를 더한 구조로, `.filterQ`와 `.filterSweepRate`를 바꾸면 특유의 '뿌웅' 하는 소리가 납니다.

6차에서 본 FM 악기도 STK 악기입니다. `PercFlut`(타악기 같은 플루트), `BeeThree`(해먼드 B3 오르간), `HevyMetl`(디스토션 기타)는 야마하 TX81Z 신시사이저의 알고리즘을 구현한 것입니다. `HevyMetl`에 리버브와 긴 딜레이를 걸고 마지막 음의 주파수를 계속 0.98배씩 낮추면 기타 연주 끝의 화려한 글리산도처럼 들립니다.

```chuck
HevyMetl jimi => PRCRev r => dac;
jimi => Delay d => d => r;            // 야외 공연 같은 메아리
0.3 => d.gain;
1.2::second => d.max => d.delay;

Std.mtof(82) => jimi.freq;
1 => jimi.noteOn;
2::second => now;
while (jimi.freq() > 100.0)           // 음을 쭉 끌어내리기
{
    0.98 * jimi.freq() => jimi.freq;
    0.01::second => now;
}
```

## 7. 목소리 합성

'이(eee)' 소리의 스펙트럼을 보면 배음 위에 몇 군데 볼록한 부분이 있습니다. 이것이 성도(vocal tract)의 공진, 즉 **포먼트(formant)**입니다. 모음은 포먼트 주파수로 구분됩니다.

그래서 성대 대신 `SawOsc`를 쓰고 `ResonZ` 세 개를 포먼트로 두면 간단한 목소리 모델이 됩니다. 포먼트 주파수를 무작위로 바꾸면 모음이, 톱니파 주파수를 바꾸면 음높이가 바뀝니다.

```chuck
SawOsc folds => ResonZ f1 => dac;    // 성대 → 포먼트 필터
folds => ResonZ f2 => dac;
folds => ResonZ f3 => dac;
SinOsc vibrato => folds;             // 목소리 비브라토
6.0 => vibrato.freq;  1.5 => vibrato.gain;  2 => folds.sync;
20 => f1.Q => f2.Q => f3.Q;

while (true)
{
    Math.random2f(200, 750) => f1.freq;     // 무작위 모음
    Math.random2f(900, 2300) => f2.freq;
    Math.random2f(2400, 3600) => f3.freq;
    if (Math.random2(0, 3) == 0) Math.random2f(60.0, 200.0) => folds.freq;
    Math.random2f(0.2, 0.5)::second => now;
}
```

내장 UGen **VoicForm**은 포먼트 필터 네 개와 실제 측정한 음소 데이터를 갖고 있습니다. `.phoneme`에 `"lll"`, `"ahh"` 같은 음소 이름을 넣으면 그 발음으로 노래합니다. 두 음소를 차례로 바꾸면 이중모음도 만들 수 있습니다.

```chuck
VoicForm singer => dac;
fun void dipth(string a, string b, int note)
{
    a => singer.phoneme;  0.1::second => now;
    b => singer.phoneme;
    Std.mtof(note) => singer.freq;
    0.4::second => now;
}
1 => singer.noteOn;
dipth("lll", "ahh", 40);
```

## 8. 종합 예제: Ragajam

수업 마지막에는 지금까지의 악기를 합쳐 인도 음악풍의 곡을 만드는 예제를 봤습니다.

- `VoicForm` 네 개가 낮은 음으로 계속 깔리는 드론을 맡습니다. 리버브를 따로 걸어 줍니다.
- `Sitar`가 라가 음계에서 무작위로 음을 골라 멜로디를 연주합니다. 딜레이로 메아리를 더합니다.
- `Shakers`가 박자마다, 가끔은 엇박에도 타악기 소리를 냅니다.
- 마디마다 템포 배율을 무작위로 바꿔 즉흥 연주 같은 느낌을 냅니다.

## 정리

- 모든 STK 악기는 `noteOn`, `noteOff`, `freq`로 똑같이 연주할 수 있습니다.
- 관악기(Clarinet, Brass, Flute), 현악기(StifKarp, Sitar, Mandolin, Bowed), 단단한 물체(ModalBar, BandedWG), 입자(Shakers)를 물리 모델로 낼 수 있습니다.
- 목소리는 포먼트 필터로 직접 만들 수도 있고 `VoicForm`을 써도 됩니다.
- Moog와 FM 악기로 전자 악기 소리도 낼 수 있습니다.
