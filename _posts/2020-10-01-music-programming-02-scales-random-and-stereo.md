---
cover: "[음악프로그래밍] ChucK"
layout: post
title: "[음악프로그래밍] 2차 음계, 난수, 스테레오"
date: 2020-10-01 12:00:00 +0900
description: "음악프로그래밍 2차. MIDI 음 번호와 Std.mtof()로 음계를 다루는 방법, Math 라이브러리의 난수로 음악을 만드는 방법, dac.left·dac.right·dac.chan()과 Pan2를 이용한 스테레오·다채널 출력을 정리했습니다. 반음계를 오르내리는 과제와 랜덤 워크 2성부 음악까지 다룹니다."
categories: [Study]
tags: [대학교, ChucK]
---

2020년 10월 1일

1차에서는 주파수를 Hz로 직접 적어서 음을 냈습니다. 그런데 `261.6`, `466.2` 같은 숫자를 매번 외워서 쓰기는 불편합니다. 2차에서는 **MIDI 음 번호**로 음을 다루는 방법, **난수**로 연주에 변화를 주는 방법, 그리고 소리를 **왼쪽·오른쪽**으로 보내는 방법을 배웠습니다.

## 1. MIDI 음 번호와 Std.mtof()

MIDI는 건반 하나하나에 0~127 사이의 정수를 붙입니다. 가운데 도(C4)가 60이고, 반음 올라갈 때마다 1씩 커집니다. 라(A4, 440Hz)는 69입니다.

| 음        | C4  | C♯4 | D4  | E4  | G4  | A4  | C5  |
| --------- | --- | --- | --- | --- | --- | --- | --- |
| MIDI 번호 | 60  | 61  | 62  | 64  | 67  | 69  | 72  |

주파수는 반음마다 2의 12제곱근배(약 1.0595배)씩 커지므로, MIDI 번호 m의 주파수는 `440 × 2^((m − 69) / 12)`입니다. 이 계산을 `Std.mtof()`(MIDI to frequency)가 해 줍니다. 덕분에 음정을 정수 덧셈으로 생각할 수 있습니다. 한 옥타브 위는 `+12`, 완전5도 위는 `+7`입니다.

```chuck
TriOsc t => dac;
0.4 => t.gain;
for (0 => int i; i < 127; i++)
{
    Std.mtof(i) => float Hz;
    <<< i, Hz >>>;          // 번호와 주파수를 같이 찍어 보기
    Hz => t.freq;
    200::ms => now;
}
```

반대 방향인 `Std.ftom()`도 있습니다.

## 2. 과제: 반음계 오르내리기

`Std.mtof()`를 써서 C3(48)에서 C4(60)까지 반음계를 올라갔다가 다시 내려오는 코드를 과제로 짰습니다. 음이 이어 붙어 뭉개지지 않도록, 한 박을 소리 5/6과 쉼 1/6으로 나눴습니다. 맨 위 C4와 맨 아래 C3는 2분음표로 길게 끌어서 방향이 바뀌는 지점과 끝나는 지점이 들리도록 했습니다.

```chuck
SqrOsc scale => dac;

0.3::second => dur beat;
beat * (5.0/6) => dur qn;        // 4분음표 중 소리 나는 부분
beat / 6       => dur qn_rest;   // 4분음표 중 쉬는 부분
qn * 2         => dur hn;        // 2분음표
qn_rest * 2    => dur hn_rest;

for (48 => int i; i <= 60; i++)
{
    Std.mtof(i) => scale.freq;
    0.5 => scale.gain;
    if (i == 60) hn => now;      // 꼭대기는 길게
    else qn => now;
    0.0 => scale.gain;
    if (i == 60) hn_rest => now;
    else qn_rest => now;
}
// 내려올 때는 60 => i; i >= 48; i-- 로 같은 일을 반복
```

`5.0/6`처럼 소수점을 붙인 이유는 `5/6`이라고 쓰면 정수 나눗셈이 되어 0이 되기 때문입니다. `dur`에 곱할 비율은 꼭 실수로 써야 합니다.

## 3. Math 라이브러리와 난수

1차에서 잠깐 쓴 `Math.random2()`와 `Math.random2f()`를 MIDI 번호와 함께 쓰면, 무작위라도 항상 건반 위의 음만 나옵니다.

| 함수                                              | 반환                 |
| ------------------------------------------------- | -------------------- |
| `Math.random2(min, max)`                          | min~max 사이 정수    |
| `Math.random2f(min, max)`                         | min~max 사이 실수    |
| `Math.random()`                                   | 0 이상의 무작위 정수 |
| `Math.sin(x)`, `Math.pow(x, y)`, `Math.abs(x)` 등 | 일반 수학 함수       |

```chuck
SqrOsc s => dac;
for (0 => int i; i < 16; i++)
{
    Math.random2(48, 72) => int myNote;        // C3~C5 사이
    Math.random2f(0.05, 0.9) => float myGain;  // 음마다 다른 세기
    Std.mtof(myNote) => s.freq;
    myGain => s.gain;
    0.2::second => now;
}
```

## 4. 스테레오와 다채널 출력

`dac`에 그냥 연결하면 왼쪽과 오른쪽에서 똑같이 나옵니다. 채널을 고르려면 `dac.left`, `dac.right`를 씁니다.

```chuck
SinOsc s => dac.left;    // 왼쪽 220Hz
SinOsc t => dac.right;   // 오른쪽 361Hz
220 => s.freq;
361 => t.freq;
second => now;
```

스피커가 더 많은 오디오 장치라면 `dac.chan(0)`, `dac.chan(1)`, `dac.chan(2)`처럼 번호로 채널을 고를 수 있습니다. 장치가 지원하지 않는 채널 번호를 쓰면 에러가 납니다.

### Pan2로 좌우 위치 정하기

왼쪽과 오른쪽 사이의 어느 위치에 소리를 둘지는 **`Pan2`**로 정합니다. `.pan`이 -1.0이면 완전히 왼쪽, 0이면 가운데, 1.0이면 완전히 오른쪽입니다.

```chuck
SinOsc s => Pan2 p => dac;
-1.0 => float panPosition;
while (panPosition < 1.0)
{
    panPosition => p.pan;
    0.01 +=> panPosition;     // 왼쪽에서 오른쪽으로 2초 동안 이동
    10::ms => now;
}
```

`Math.sin()`에 현재 시간을 넣으면 자동으로 좌우를 오가는 패닝이 됩니다. `now / second`는 프로그램이 시작한 뒤 흐른 시간을 초 단위 실수로 바꾼 값입니다. 사인 함수는 -1~1 사이를 오가므로 `.pan`에 바로 넣을 수 있습니다. 소리로는 지직거리는 `Noise`를 쓰면 움직임이 잘 들립니다.

```chuck
Noise n => Pan2 p => dac;
0.2 => n.gain;                     // 노이즈는 꽤 시끄럽다
while (true)
{
    Math.sin(now / second) => p.pan;
    ms => now;                     // 1ms마다 갱신해서 부드럽게
}
```

## 5. 랜덤 워크로 만드는 2성부 음악

지금까지 배운 것을 합쳐 두 성부가 함께 연주하는 곡을 만들었습니다. 핵심은 **랜덤 워크(random walk)**입니다. 음을 매번 완전히 새로 고르면 너무 정신없이 뛰어다니는데, 지금 음에서 -3~+3만큼만 움직이게 하면 멜로디처럼 들립니다.

- 멜로디(`SinOsc` → `Pan2`)는 랜덤 워크로 움직이고, 음마다 좌우 위치도 무작위로 바뀝니다.
- 음이 범위를 벗어나지 않도록 60~84 사이로 제한합니다.
- 화음(`TriOsc`, 가운데 고정)은 주사위를 굴려 1이 나올 때만 멜로디의 한 옥타브 아래로 옮겨 갑니다.
- 음 길이는 0.2·0.4·0.6초 중 하나를 고르고, 그중 80%만 소리를 내고 20%는 쉽니다.

```chuck
72 => int melodyNote;
while (true)
{
    Math.random2(-3, 3) +=> melodyNote;            // 조금씩만 움직이기
    if (melodyNote < 60) 60 => melodyNote;         // 아래 한계
    if (melodyNote > 84) 84 => melodyNote;         // 위 한계
    Std.mtof(melodyNote) => s.freq;
    Math.random2f(-1.0, 1.0) => mpan.pan;

    if (Math.random2(1, 6) == 1)                   // 6분의 1 확률
        Std.mtof(melodyNote - 12) => t.freq;

    Math.random2(1, 3) * 0.2 => float myDur;
    0.5 => s.gain;  (myDur * 0.8)::second => now;
    0.0 => s.gain;  (myDur * 0.2)::second => now;
}
```

규칙 몇 줄만으로 매번 다르게 연주되는 곡이 나온다는 점이 재미있었습니다.

## 정리

- `Std.mtof()`로 MIDI 음 번호를 주파수로 바꿉니다. 60이 가운데 도, +12가 한 옥타브입니다.
- `Math.random2()`·`random2f()`로 음, 세기, 길이에 무작위 변화를 줄 수 있습니다.
- `dac.left`, `dac.right`, `dac.chan(n)`으로 출력 채널을 고르고, `Pan2`의 `.pan`(-1~1)으로 좌우 위치를 정합니다.
- 랜덤 워크처럼 무작위에 규칙을 더하면 음악처럼 들리는 결과를 만들 수 있습니다.
