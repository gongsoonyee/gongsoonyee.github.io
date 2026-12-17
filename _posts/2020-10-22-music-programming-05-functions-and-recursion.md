---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 5차_함수와 재귀"
date: 2020-10-22 12:00:00 +0900
description: "음악프로그래밍 5차. ChucK의 함수를 정리했습니다. fun으로 함수를 정의하고 인자와 반환값을 쓰는 방법, 지역·전역 변수의 범위, UGen과 배열을 함수에 넘기는 방법, 패턴 배열로 드럼 구간을 연주하는 함수, 재귀로 만드는 음계·팩토리얼·드럼 롤, 장·단 화음을 연주하는 함수까지 다룹니다."
categories: [ Study ]
tags: [ 대학교, ChucK ]
---

2020년 10월 22일 · @gongsoonyee

4차의 드럼 머신처럼 코드가 길어지면 비슷한 부분이 여러 번 반복됩니다. 5차에서는 반복되는 동작에 이름을 붙여 묶어 두는 **함수(function)**를 배웠습니다. 함수를 쓰면 코드가 짧아질 뿐 아니라, `playChord(60, "major", ...)`처럼 코드가 하는 일이 이름으로 읽힙니다.

## 1. 함수 정의하기

ChucK의 함수는 `fun` 키워드로 시작합니다. 반환 타입, 이름, 인자 목록 순서로 적고, 결과는 `return`으로 돌려줍니다.

```chuck
fun int addOctave(int note)
{
    return note + 12;          // MIDI 번호에 12를 더하면 한 옥타브 위
}

addOctave(60) => int answer;   // 72
```

ChucK다운 점은 함수도 `=>`로 이어 쓸 수 있다는 것입니다. 인자가 하나인 함수는 값을 흘려보내듯 연결할 수 있어서, 아래 한 줄은 "60을 한 옥타브 올리고, 주파수로 바꾸고, 오실레이터에 넣는다"로 읽힙니다.

```chuck
60 => int myNote;
myNote => addOctave => Std.mtof => s.freq;
```

인자가 둘 이상이면 평소처럼 괄호 안에 씁니다. 두 MIDI 번호의 음정 차이를 구하는 `interval(60, 72)`는 12, `interval(67, 60)`은 -7을 돌려줍니다. 반환값이 없는 함수는 반환 타입을 `void`로 씁니다.

## 2. 지역 변수와 전역 변수

함수 **안에서** 선언한 변수는 그 함수 안에서만 쓸 수 있는 **지역 변수**입니다. 함수 밖, 파일 맨 위에서 선언한 변수는 어디서든 쓸 수 있는 **전역 변수**입니다. 함수 안의 `result`를 함수 밖에서 출력하려고 하면 "정의되지 않은 변수"라는 에러가 납니다.

전역 변수를 쓰면 함수끼리 값을 공유할 수 있습니다. 전역 `note`를 하나 두고 `noteUp()`, `noteDown()`이 1씩 올리고 내린 뒤 `play()`를 부르게 하면, 메인 루프는 `noteUp(); noteDown(); noteUp(); noteUp(); noteDown();`처럼 동작 이름만 늘어놓아도 조금씩 올라가는 멜로디가 됩니다. 여기서 처음으로 STK 악기인 `Mandolin`을 써 봤는데, `noteOn`만 보내면 줄을 뜯는 소리가 나서 오실레이터보다 훨씬 악기 같았습니다.

## 3. UGen과 사운드 파일을 함수에 넘기기

함수의 인자로 UGen을 받을 수도 있습니다. 인자 타입을 `UGen`으로 두면 `SinOsc`, `TriOsc`, `SndBuf` 등 어떤 UGen이든 넘길 수 있습니다. 아래 `swell()`은 음량을 천천히 올렸다가 다시 내리는 함수입니다.

```chuck
fun void swell(UGen osc, float begin, float end, float step)
{
    float val;
    for (begin => val; val < end; step +=> val)   // 커지기
    {
        val => osc.gain;
        0.01::second => now;
    }
    while (val > begin)                            // 작아지기
    {
        val => osc.gain;
        step -=> val;
        0.01::second => now;
    }
}
```

함수 안에서도 `=> now`로 시간을 흘려보낼 수 있다는 점이 중요합니다. 함수 하나가 "소리를 내는 동작 전체"를 담을 수 있어서, 멜로디 배열을 돌면서 `swell(tri, 0.2, 1.0, 0.01)`만 부르면 음마다 부풀었다 가라앉는 표현이 붙습니다.

사운드 파일도 마찬가지입니다. `SndBuf`를 받아 파일을 잘게 나눈 뒤 무작위 위치의 조각(grain)만 재생하는 함수를 만들면, 효과음 하나가 지글거리는 전혀 다른 소리로 바뀝니다.

오실레이터 세 개를 왼쪽·가운데·오른쪽에 두고, 기준 주파수를 올려 가면서 `octave(freq)`(2배)와 `fifth(freq)`(1.5배)를 다른 두 개에 넣는 예제도 해 봤습니다. 세 음이 화음을 유지한 채 함께 미끄러져 올라갑니다.

## 4. 배열을 함수에 넘기기

배열을 함수에 넘기면 복사본이 아니라 **원래 배열이 그대로 넘어갑니다**. 그래서 함수 안에서 배열 값을 바꾸면 함수 밖의 배열도 바뀝니다.

```chuck
[60,62,63,65,67,69,70,72] @=> int scale[];

fun void arrayAdder(int temp[], int index)
{
    1 +=> temp[index];
}

arrayAdder(scale, 2);   // 63 → 64 (E♭ → E)
arrayAdder(scale, 6);   // 70 → 71 (B♭ → B)
// scale은 이제 C 장조 음계
```

이걸 이용하면 "음계를 연주하는 함수"와 "음계를 바꾸는 함수"를 따로 둘 수 있습니다. `playScale(scale)`로 한 번 연주하고, 3번째와 7번째 음을 반음 올린 뒤 다시 연주하면 같은 코드로 다른 분위기의 음계가 들립니다.

### 드럼 패턴을 함수로

4차의 드럼 머신도 함수로 정리할 수 있습니다. 킥과 스네어 패턴을 0/1 배열로 몇 개 만들어 두고, 패턴 두 개와 박 길이를 받아 한 구간을 연주하는 `playSection()`을 만듭니다.

```chuck
[1,0,0,0,1,0,0,0] @=> int kickPattern1[];
[0,0,1,0,0,0,1,0] @=> int kickPattern2[];
[1,0,1,0,1,0,1,0] @=> int snarePattern1[];
[1,1,1,1,0,1,1,1] @=> int snarePattern2[];

fun void playSection(int kickA[], int snareA[], float beattime)
{
    for (0 => int i; i < kickA.cap(); i++)
    {
        if (kickA[i])  0 => kick.pos;
        if (snareA[i]) 0 => snare.pos;
        beattime::second => now;
    }
}

while (true)
{
    playSection(kickPattern1, snarePattern2, 0.2);
    playSection(kickPattern2, snarePattern2, 0.2);
    playSection(kickPattern1, snarePattern2, 0.2);
    playSection(kickPattern2, snarePattern1, 0.2);
}
```

메인 루프가 곡의 구성표처럼 읽히고, 구간 순서를 바꾸려면 줄 순서만 바꾸면 됩니다. 시작할 때 `kick.samples() => kick.pos`로 재생 위치를 파일 끝에 두는 것도 배웠습니다. `SndBuf`는 파일을 읽자마자 한 번 재생되기 때문에, 이렇게 해 두면 처음에 소리가 튀어나오지 않습니다.

## 5. 재귀

**재귀(recursion)**는 함수가 자기 자신을 다시 부르는 것입니다. 끝나는 조건을 꼭 넣어야 무한히 불리지 않습니다.

음계를 재귀로 연주하면, 한 음을 낸 뒤 반음 아래 음과 0.9배로 줄인 길이로 자기 자신을 다시 부릅니다. 음이 40 아래로 내려가면 멈춥니다. 내려갈수록 점점 빨라지는 반음계가 됩니다.

```chuck
fun void recurScale(int note, dur rate)
{
    Std.mtof(note) => mand.freq;
    1 => mand.noteOn;
    rate => now;
    if (note > 40) recurScale(note - 1, 0.9 * rate);
}
recurScale(60, 0.5::second);
```

재귀의 대표 예제인 팩토리얼(`4! = 4 × 3!`)도 만들었습니다. 함수가 불릴 때마다 `x`를 음높이로 바꿔 소리를 내게 하면, 재귀가 한 단계씩 깊어지는 과정이 귀로 들립니다.

```chuck
fun int factorial(int x)
{
    if (x <= 1) return 1;
    else return x * factorial(x - 1);
}
<<< factorial(4) >>>;   // 24
```

`Impulse` 하나로 만드는 **드럼 롤**도 재귀입니다. `impRoll(20)`은 '똑' 소리를 내고 20ms를 기다린 뒤 `impRoll(19)`를 부르고, 그다음은 19ms를 기다리는 식이라 간격이 점점 좁아지며 빨라집니다.

## 6. 화음을 연주하는 함수

마지막으로 `SinOsc` 세 개를 배열로 만들고, 근음과 화음 종류를 받아 3화음을 연주하는 함수를 만들었습니다. 근음에서 +7(완전5도)은 항상 같고, 가운데 음이 +4면 장3화음, +3이면 단3화음입니다.

```chuck
SinOsc chord[3];
for (0 => int i; i < chord.cap(); i++)
{
    chord[i] => dac;
    1.0 / chord.cap() => chord[i].gain;    // 세 개 합쳐 1.0
}

fun void playChord(int root, string quality, dur howLong)
{
    Std.mtof(root)     => chord[0].freq;
    Std.mtof(root + 7) => chord[2].freq;
    if (quality == "major")      Std.mtof(root + 4) => chord[1].freq;
    else if (quality == "minor") Std.mtof(root + 3) => chord[1].freq;
    else <<< "You must specify major or minor!!" >>>;
    howLong => now;
}

playChord(60, "minor", second / 2);   // C 단3화음
playChord(67, "major", second / 2);   // G 장3화음
```

## 정리

- `fun 반환타입 이름(인자)`로 함수를 만들고, 인자가 하나인 함수는 `=>`로 이어 쓸 수 있습니다.
- 함수 안의 변수는 지역 변수, 파일 맨 위의 변수는 전역 변수입니다.
- UGen, `SndBuf`, 배열을 인자로 넘길 수 있고, 배열은 원본이 넘어가므로 함수 안에서 바꾸면 밖에서도 바뀝니다.
- 함수 안에서도 `=> now`로 시간을 흘려보낼 수 있어서, "한 구간을 연주하는 함수"를 만들어 곡을 구성할 수 있습니다.
- 재귀로 점점 빨라지는 음계나 드럼 롤처럼 스스로 반복되는 구조를 만들 수 있습니다.

다음 6차부터는 소리를 만드는 부품인 유닛 제너레이터를 본격적으로 다룹니다.
