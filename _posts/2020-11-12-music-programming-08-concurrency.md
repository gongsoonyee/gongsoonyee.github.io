---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 8차 동시성과 shred"
date: 2020-11-12 12:00:00 +0900
description: "음악프로그래밍 8차. ChucK의 동시성(concurrency)을 정리했습니다. spork로 함수를 shred로 띄우는 방법, 동시에 도는 드럼 머신, 소리와 제어를 다른 shred로 나누는 패턴, Machine.add·remove·replace로 파일 단위 shred를 관리하고 initialize.ck와 score.ck로 재즈 4중주를 구성하는 방법까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 11월 12일

음악은 여러 악기가 동시에 연주됩니다. 지금까지는 코드 한 줄기로 악기 하나를 연주했다면, 8차에서는 **여러 코드를 동시에 돌리는 방법**을 배웠습니다.

**동시성(concurrency)**은 여러 일이 동시에 일어나는 것이고, 동시성 프로그램은 독립적인 코드 여러 개가 동시에 돌면서 필요할 때 서로 맞춰 움직이는 프로그램입니다. ChucK의 동시성은 시간(`now`)과 밀접하게 붙어 있다는 점이 특징입니다.

## 1. shred와 spork

ChucK에서 동시에 도는 코드 한 줄기를 **shred**라고 부릅니다. 다른 언어의 스레드(thread)에 해당하고, 함수 앞에 `spork ~`를 붙여 만듭니다. shred들의 실행 순서는 **shreduler**가 관리합니다.

| ChucK     | 다른 언어 |
| --------- | --------- |
| shred     | thread    |
| spork     | fork      |
| shreduler | scheduler |

일반적인 스레드와 다른 점은 shred가 **결정적(deterministic)**이라는 것입니다. 각 shred는 `=> now`로 시간을 흘려보낼 때만 다른 shred에게 차례를 넘기기 때문에, 몇 번을 실행해도 같은 순서로 돌아갑니다.

아래 예제에서 `foo`는 0.25초마다 왼쪽에서 800Hz로, `bar`는 1초마다 오른쪽에서 700Hz로 '똑' 소리를 냅니다.

```chuck
fun void foo()
{
    Impulse imp => ResonZ rez => dac.left;
    800.0 => rez.freq;  50 => rez.Q;
    while (true)
    {
        <<< "foo!", "" >>>;
        100 => imp.next;
        250::ms => now;
    }
}

fun void bar()
{
    Impulse imp => ResonZ rez => dac.right;
    700.0 => rez.freq;  50 => rez.Q;
    while (true)
    {
        <<< "BAAAAAAAR!!!", "" >>>;
        100 => imp.next;
        1::second => now;
    }
}

spork ~ foo();
spork ~ bar();
while (true) 1::second => now;   // 부모 shred를 살려 둔다
```

콘솔에는 `foo!`가 네 번 찍힐 때마다 `BAAAAAAAR!!!`이 한 번씩 찍힙니다. VM 모니터를 보면 원래 파일 하나와 `spork~exp` 두 개, 총 3개의 shred가 돌고 있습니다.

마지막 줄이 중요합니다. `spork`한 프로그램이 부모 shred이고 `foo`, `bar`가 자식 shred인데, **부모가 끝나면 자식도 같이 사라집니다**. 그래서 부모는 무한 루프로 시간을 계속 흘려보내야 합니다.

## 2. 동시에 도는 드럼 머신

shred를 쓰면 악기마다 자기 박자만 신경 쓰면 됩니다. 킥은 온음표마다, 스네어는 2분음표마다, 하이햇은 4분음표마다 치는 함수를 각각 만들고 시간 차를 두어 `spork`합니다.

```chuck
1::second => dur whole;
whole / 2 => dur half;
whole / 4 => dur quarter;

fun void kick()
{
    SndBuf kick => dac;
    me.dir() + "/audio/kick_01.wav" => kick.read;
    while (true) { 0 => kick.pos; whole => now; }
}
// snare(), hihat()도 같은 모양으로 half, quarter마다 재생

spork ~ kick();    2 * whole => now;   // 킥으로 두 마디
spork ~ hihat();   2 * whole => now;   // 하이햇 추가
quarter => now;                         // 한 박 늦춰서
spork ~ snare();   4 * whole => now;   // 엇박에 스네어 추가
```

`SndBuf`는 wav 파일을 재생하는 UGen이고, `.pos`를 0으로 돌리면 처음부터 다시 재생합니다. `me.dir()`은 지금 실행 중인 파일이 있는 폴더입니다.

## 3. 소리와 제어를 다른 shred로

shred 여러 개가 **같은 UGen을 함께 다룰 수도 있습니다**. 메인 shred는 `ModalBar`를 박자에 맞춰 치기만 하고, `spork`한 `detune()`은 5ms마다 사인 곡선을 따라 주파수를 조금씩 바꿉니다. 리듬과 음정 흔들림을 따로 짤 수 있어서 코드가 훨씬 단순해집니다.

```chuck
ModalBar modal => NRev reverb => dac;
0.1 => reverb.mix;
7 => modal.preset;

fun void detune()
{
    while (true)
    {
        84 + Math.sin(now / second * 0.25 * Math.PI) * 2 => Std.mtof => modal.freq;
        5::ms => now;          // 갱신 주기
    }
}

spork ~ detune();              // 무한 루프에 들어가기 전에 spork해야 한다
while (true)
{
    1 => modal.strike;    250::ms => now;
    0.7 => modal.strike;  250::ms => now;
    0.9 => modal.strike;  250::ms => now;
    repeat (4) { 0.5 => modal.strike; 62.5::ms => now; }
}
```

여기까지 기억할 점을 정리하면 다음과 같습니다.

- shred는 순서대로 실행되는 ChucK 코드 한 줄기입니다.
- 함수에 `spork ~`를 붙이면 새 shred가 생깁니다.
- shred끼리 서로를 몰라도 되고, 각자 자기 시간만 신경 쓰면 됩니다.
- shred 개수에는 제한이 없습니다.
- 자식 shred가 계속 돌려면 부모 shred가 살아 있어야 합니다.

## 4. Machine 함수: 파일을 shred로

함수뿐 아니라 **ChucK 파일 하나를 통째로 shred로** 띄울 수도 있습니다.

| 함수                                   | 역할                                                        |
| -------------------------------------- | ----------------------------------------------------------- |
| `Machine.add(string path)`             | 파일을 새 shred로 실행하고 고유 ID를 반환합니다. 실패하면 0 |
| `Machine.remove(int id)`               | 그 ID의 shred를 멈춥니다                                    |
| `Machine.replace(int id, string path)` | 그 ID의 shred를 멈추고 다른 파일로 바꿔 실행합니다          |

```chuck
Machine.add(me.dir() + "/foobar.ck") => int foobar;
2::second => now;
Machine.add(me.dir() + "/drums.ck") => int drums;
6::second => now;
Machine.replace(foobar, me.dir() + "/modalbend.ck") => int modalbend;
4::second => now;
Machine.remove(modalbend);
```

## 5. 재즈 4중주 만들기

파일 단위 shred를 이용해 악기마다 파일을 나눈 재즈 밴드를 만들었습니다.

| 파일            | 역할                                                                                                  |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| `piano.ck`      | `Rhodey` 네 대로 4음 코드 두 개를 번갈아 연주. 왼쪽, 가운데, 오른쪽으로 나눠 출력                     |
| `bass.ck`       | `Mandolin`의 몸통을 키우고 한 옥타브 내려 베이스로 사용. 재즈 음계에서 한 칸씩 오르내리는 워킹 베이스 |
| `drums.ck`      | 하이햇 샘플을 세기와 속도를 무작위로 바꿔 0.2초 또는 0.4초 간격으로 재생                              |
| `flute.ck`      | `Flute`에 리버브와 딜레이를 건 즉흥 솔로. 절반 확률로 새 음을 고르고 아니면 쉼                        |
| `score.ck`      | 위 파일들을 시간 순서대로 `Machine.add`/`remove`                                                      |
| `initialize.ck` | `score.ck`를 실행하는 시작점                                                                          |

`score.ck`는 악보처럼 동작합니다. 피아노로 시작해서 4.8초마다 드럼, 베이스, 플루트를 차례로 더하고, 잠깐 드럼을 뺐다가 다시 넣습니다.

```chuck
// score.ck
Machine.add(me.dir() + "/piano.ck") => int pianoID;
4.8::second => now;
me.dir() + "/drums.ck" => string drumsPath;
Machine.add(drumsPath) => int drumsID;
4.8::second => now;
Machine.add(me.dir() + "/bass.ck") => int bassID;
4.8::second => now;
Machine.add(me.dir() + "/flute.ck") => int fluteID;
4.8::second => now;
Machine.remove(drumsID);              // 드럼 잠깐 빼기
4.8::second => now;
Machine.add(drumsPath) => drumsID;    // 다시 넣기
```

`drums.ck`에서는 `me.dir(-1)`로 한 단계 위 폴더의 `audio/`를 찾습니다. 이 `initialize.ck` → `score.ck` → 악기 파일 구조는 학기 말 작품발표회 곡을 만들 때도 그대로 썼습니다.

## 정리

- 함수에 `spork ~`를 붙이면 코드 안에서 새 shred를 만들 수 있습니다.
- `Machine.add()`로 ChucK 파일을 새 shred로 띄웁니다.
- `Machine.remove()`와 `Machine.replace()`로 shred를 관리합니다.
- `score.ck`, `initialize.ck`처럼 파일을 나눠 구성하면 곡을 체계적으로 만들 수 있습니다.
