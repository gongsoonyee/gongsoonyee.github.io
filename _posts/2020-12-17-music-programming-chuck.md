---
layout: post
title: "ChucK으로 음악 만들기: 음악프로그래밍 작품발표회"
date: 2020-12-17 12:00:00 +0900
description: "한양대학교 ERICA 음악프로그래밍 수업에서 ChucK 언어로 'Dragostea Din Tei'를 편곡한 작품 '보리수 아래 사랑'을 발표했습니다. 박자를 변수로 정의하고 악기와 악보를 코드로 나눠 짠 과정을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 대회·행사, 후기, ChucK ]
image: assets/images/2020-12-17-music-programming-chuck/chuck-code.png
---

2020년 12월 17일 · @gongsoonyee

한양대학교 ERICA 소프트웨어학부 **음악프로그래밍(CSE2020 Music Programming)** 수업의 작품발표회에서 「보리수 아래 사랑」을 발표했습니다.

## ChucK은 어떤 언어인가

음악 프로그래밍 수업에서는 소리를 만들고 연주하기 위한 프로그래밍 언어인 [ChucK](https://chuck.stanford.edu/)으로 직접 곡을 만드는 방법을 배웠습니다.

ChucK은 Stanford에서 만든 오디오 프로그래밍 언어로,
소리를 만드는 장치(unit generator)를 연결하고, 시간을 직접 흘려보내면서 음을 연주하는 방식으로 코드를 씁니다. 

Chuck 사용 예제 : [moog.ck](https://chuck.stanford.edu/doc/examples/stk/moog.html) 

## 보리수 아래 사랑

선택한 곡은 댄스 그룹 O-Zone이 2003년 8월 1일 루마니아에서 발표한 유로댄스 히트곡 「Dragostea Din Tei」입니다. 제목을 우리말로 옮기면 '보리수 아래 사랑'입니다.

코드는 역할별로 파일을 나눴습니다.

| 파일 | 역할 |
|---|---|
| `initialize.ck` | `Machine.add()`로 나머지 파일을 순서대로 불러와 실행 |
| `player.ck` | 음 배열과 길이 배열을 받아 악기나 드럼 샘플을 연주하는 `Player` 클래스 |
| `scorefuncs.ck` | 박자, 악기, 음표 데이터, 구간별 연주 함수 |
| `score.ck` | 구간 함수를 순서대로 불러 곡 전체를 연주 |
| `askii.ck` | 시작할 때 콘솔에 ASCII 아트 제목 출력 |
| `audio/` | 킥, 하이햇 등 드럼 샘플(wav) |

## 코드를 쓰며 느낀 점

### 1. 변수 지정이 오른쪽으로 흐른다

가장 먼저 낯설었던 건 변수에 값을 넣는 방향이었습니다. 다른 언어에서는 `beat = 2초`처럼 왼쪽에 변수를 쓰지만, ChucK에서는 **ChucK 연산자 `=>`**로 값을 오른쪽 변수로 보냅니다.

```chuck
2::second => dur beat;
0.4 => r.gain;
```

처음에는 거꾸로 쓰는 것 같아 헷갈렸지만, 익숙해지니 "값이 어디로 흘러가는지" 그대로 읽히는 문법이었습니다.

### 2. 박자를 변수 하나로 정의한다

ChucK에는 시간 길이를 담는 `dur` 타입이 있습니다. 기준 박자 `beat`를 2초로 정해 두고, 나머지 음표 길이는 나눗셈으로 만들었습니다.

```chuck
2::second => dur beat;
beat/2  => dur hn;   // 2분음표
beat/4  => dur qn;   // 4분음표
beat/8  => dur en;   // 8분음표
beat/16 => dur sn;   // 16분음표
```

이렇게 해 두면 곡 전체의 템포를 바꿀 때 `beat` 한 줄만 고치면 됩니다. 음표마다 초를 직접 적었다면 수백 군데를 고쳐야 했을 것입니다. 변수 하나를 잘 정의하는 게 악보 전체를 다루기 쉽게 만든다는 걸 느꼈습니다.

악보도 이 변수들로 적었습니다. 음 높이는 MIDI 번호 배열로, 음 길이는 `dur` 배열로 나눠 저장하고, 쉼표는 `-1`로 표시했습니다. 붙임줄처럼 길게 끄는 음은 `en+hn`처럼 길이를 더해서 표현할 수 있었습니다.

```chuck
[en,en,en,en+hn, en,en,en,en+hn, ...] @=> dur a[];     // 음 길이
[62,61,62,71,    62,61,62,69,    ...] @=> int main[];  // 음 높이 (MIDI 번호)
```

### 3. 악기 연결도 같은 연산자로 한다

악기와 효과, 스피커(`dac`)를 연결할 때도 `=>`를 씁니다. 만돌린(`Mandolin`) 네 대를 배열로 만들고, 각각 다른 효과와 출력 방향에 연결했습니다.

```chuck
Mandolin s[4]; Mandolin t => dac;
s[0] => Envelope env  => dac;        // 엔벨로프로 서서히 커지는 소리
s[1] => JCRev r       => dac;        // 리버브(잔향)
s[2] => Envelope env2 => dac.left;   // 왼쪽 스피커
s[3] => Envelope env3 => dac.right;  // 오른쪽 스피커
```

실제 악기에 케이블을 꽂는 것처럼 `악기 => 효과 => 스피커` 순서로 이어 붙이면 신호가 그 순서대로 흐릅니다. 같은 만돌린이라도 연결을 바꾸는 것만으로 잔향이나 좌우 위치가 달라져서, 여러 악기가 함께 연주하는 느낌을 낼 수 있었습니다.

### 4. 악보를 함수로 나눈다

곡은 마디 단위로 함수를 나눠 `scorefuncs` 클래스에 넣고, `score.ck`에서는 그 함수를 순서대로 부르기만 했습니다.

```chuck
Askii_ askii_;
scorefuncs sfunc;

askii_.askiititle();   // 콘솔에 제목 출력
sfunc.playNote1_4();   // 1~4마디
sfunc.playNote5_8();
sfunc.playNote9_16();
sfunc.playNote17_30();
sfunc.playNote31_48();
0.5::second => now;    // 잠깐 쉬기
sfunc.playNote49_57();
sfunc.playNote65_73();
```

`score.ck`만 보면 곡의 흐름이 악보 목차처럼 읽히고, 특정 구간을 고치거나 빼고 들어 볼 때도 함수 한 줄만 바꾸면 됩니다. 쉬는 구간도 `0.5::second => now;`처럼 시간을 직접 흘려보내는 한 줄로 표현됩니다.

구간을 함수로 나눠 둔 덕분에 구간마다 옵션을 다르게 줄 수도 있었습니다. 예를 들어 어떤 구간은 엔벨로프 길이를 바꿔 소리가 들어오는 느낌을 다르게 하고, 마지막 구간은 베이스와 킥 음량을 낮춰 같은 멜로디도 다르게 들리도록 했습니다.

```chuck
1.0::second => env.duration;   // 구간 시작 시 엔벨로프를 짧게
0.3 => t.gain; 0.2 => kick.gain;  // 마지막 구간: 베이스·킥 음량 낮추기
```

### 5. 멜로디와 반주를 동시에 연주하기

ChucK 코드는 위에서 아래로 차례대로 실행되고, `=> now`로 시간을 보내는 동안에는 다음 줄로 넘어가지 않습니다. 그래서 멜로디와 반주를 한 흐름에 같이 쓰면 둘이 번갈아 나올 뿐 동시에 울리지 않습니다.

곡 앞부분(1~16마디)은 한 반복문 안에서 멜로디, 화음, 베이스를 모두 처리했습니다. 몇 번째 음인지 인덱스로 따져서(`i%4==3`, `i%8>=4` 같은 조건) 화음을 언제 같이 울릴지 정하는 방식이라, 조건이 늘어날수록 코드가 복잡해졌습니다.

그래서 뒷부분부터는 멜로디와 반주를 분리하는 방식으로, 성부마다 음 배열과 길이 배열을 따로 만들고, `Player` 클래스의 `play()` 함수에 넘겨 `spork ~`로 함수를 별도의 실행 단위(shred)로 띄워 동시에 실행했습니다.

```chuck
fun void playNote31_48(){
    spork ~ player.playDrum(kick,  kickHits,  drum31_48);       // 킥
    spork ~ player.playDrum(hihat, hihatHits, drum31_48);       // 하이햇
    spork ~ player.play(s[1], mainint31_48, maindur31_48);      // 멜로디
    spork ~ player.play(t,    tint31_48,    tdur31_48);         // 베이스
    spork ~ player.play(s[2], s2int31_48,   s3dur31_48);        // 화음
    spork ~ player.play(s[3], s3int31_48,   s3dur31_48);        // 화음
    8*beat => now;   // 이 구간이 끝날 때까지 기다리기
}
```

다만 분리하고 나니 관리할 게 늘었습니다. 따로 도는 성부들이 같은 박자에 맞춰 시작하고 끝나야 해서, 성부마다 길이 배열의 합을 맞추고 구간 함수가 기다릴 시간(`8*beat => now`)도 정확히 계산해야 했습니다. 그래도 박자를 `beat` 변수 하나로 정의해 둔 덕분에 길이 계산을 같은 기준으로 맞출 수 있었습니다.

## 마치며

코드로 곡을 만드는 건 처음이었지만, 박자를 변수로 정의하고 악기 연결과 악보를 코드로 나누다 보니 "소리가 흘러가는 순서대로 코드를 쓴다"는 감각을 얻을 수 있었습니다. 작품은 [발표회 영상 01:14:42](https://youtu.be/pdsg2kpQr-o?t=4482)에서 들을 수 있습니다.
