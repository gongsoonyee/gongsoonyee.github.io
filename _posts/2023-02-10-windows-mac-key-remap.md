---
layout: post
title: "[팁·노트] 윈도우 키를 맥북처럼 설정하는 방법"
date: 2023-02-10 12:00:00 +0900
description: "윈도우 레지스트리의 Scancode Map 값으로 Caps Lock을 한/영 키로 바꾸고 왼쪽 Ctrl과 Alt를 맞바꿔, 맥북과 같은 손 위치로 쓰는 방법을 정리했습니다."
categories: [ Development ]
tags: [ 개발 생산성, 개발 도구 ]
image: assets/images/2023-02-10-windows-mac-key-remap/apple-modifier-keys.jpg
---

2023년 2월 10일 · @gongsoonyee

## 1. 맥북과 윈도우의 키 차이

| 기능 | 맥북 | 윈도우 기본 설정 |
|---|---|---|
| 한영 전환 | Caps Lock 자리의 키 | 스페이스 바 오른쪽의 한/영 키 |
| 복사, 붙여넣기 | 스페이스 바 왼쪽의 Command + C, V | 왼쪽 아래 끝의 Ctrl + C, V |

![맥북 키보드 왼쪽 아래의 fn, ctrl, alt(option), cmd(command) 키. QWERTZ 배열 맥북 에어 사진입니다]({{ '/assets/images/2023-02-10-windows-mac-key-remap/apple-modifier-keys.jpg' | relative_url }})

*출처: darkweasel94, Wikimedia Commons, CC0*

윈도우 키보드에서 스페이스 바 바로 왼쪽에 있는 키는 Alt입니다. 그래서 윈도우에서 다음 두 가지를 바꿉니다.

1. Caps Lock을 누르면 한/영 키가 입력되게 합니다.
2. 왼쪽 Ctrl과 왼쪽 Alt를 맞바꿉니다. 맞바꾸고 나면 스페이스 바 왼쪽 키가 Ctrl로 동작해서, 맥북에서 Command + C를 누르던 손 모양 그대로 복사할 수 있습니다.

## 2. Scancode Map 값의 구조

키보드는 키마다 정해진 번호(스캔 코드)를 컴퓨터로 보냅니다. Windows는 레지스트리의 `Scancode Map` 값에 적힌 대로 스캔 코드를 다른 스캔 코드로 바꿔서 읽습니다. Microsoft 문서에 따르면 Scancode Map은 Windows 2000부터 들어간 기능이고, 값은 4바이트씩 다음 순서로 적습니다.

| 순서 | 크기 | 내용 |
|---|---|---|
| 1 | 4바이트 | 헤더(버전). 모두 0으로 채웁니다. |
| 2 | 4바이트 | 헤더(플래그). 모두 0으로 채웁니다. |
| 3 | 4바이트 | 매핑 개수. 맨 끝의 끝 표시 1개까지 포함해서 셉니다. |
| 4부터 | 4바이트씩 | 키 매핑. 바꿀 키마다 한 줄씩 적습니다. |
| 마지막 | 4바이트 | 끝 표시. 모두 0으로 채웁니다. |

키 매핑 한 줄은 앞의 2바이트에 Windows가 받을 키의 스캔 코드를, 뒤의 2바이트에 손으로 누르는 키의 스캔 코드를 적습니다. `1D 00 38 00`은 왼쪽 Alt(38)를 누르면 왼쪽 Ctrl(1D)이 입력된다는 뜻입니다.

자주 바꾸는 키의 스캔 코드는 아래와 같습니다. 2바이트 값은 낮은 자리 바이트를 먼저 적기 때문에 오른쪽 Ctrl(E0 1D)은 `1D E0`으로 적습니다.

| 키 | 스캔 코드 | Scancode Map에 적는 값 |
|---|---|---|
| 왼쪽 Ctrl | 1D | `1D 00` |
| 왼쪽 Alt | 38 | `38 00` |
| Caps Lock | 3A | `3A 00` |
| 한/영 | 72 | `72 00` |
| 한자 | 71 | `71 00` |
| 오른쪽 Ctrl | E0 1D | `1D E0` |
| 오른쪽 Alt | E0 38 | `38 E0` |

키 매핑 세 줄에 끝 표시 한 줄을 더하면 매핑 개수는 4입니다. 완성한 값은 28바이트입니다.

```
00 00 00 00 00 00 00 00
04 00 00 00 1D 00 38 00
38 00 1D 00 72 00 3A 00
00 00 00 00
```

4바이트씩 끊어서 읽으면 다음과 같습니다.

| 값 | 뜻 |
|---|---|
| `00 00 00 00` | 헤더(버전) |
| `00 00 00 00` | 헤더(플래그) |
| `04 00 00 00` | 매핑 개수 4. 키 매핑 3개와 끝 표시 1개입니다. |
| `1D 00 38 00` | 왼쪽 Alt(38)를 누르면 왼쪽 Ctrl(1D)이 입력됩니다. |
| `38 00 1D 00` | 왼쪽 Ctrl(1D)을 누르면 왼쪽 Alt(38)가 입력됩니다. |
| `72 00 3A 00` | Caps Lock(3A)을 누르면 한/영(72)이 입력됩니다. |
| `00 00 00 00` | 끝 표시 |

참고한 티스토리 글의 값에는 마지막 `00 00 00 00` 줄이 없습니다. Microsoft 문서의 형식과 예시에는 끝 표시가 들어 있어서 이 글에서는 끝 표시를 넣었습니다.

## 3. 레지스트리 편집기에서 설정하기

`HKEY_LOCAL_MACHINE` 아래의 값을 고치므로 관리자 권한이 있는 계정으로 작업합니다. 값을 추가할 위치는 아래 경로입니다.

```
HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\Keyboard Layout
```

바로 아래에 이름이 비슷한 `Keyboard Layouts` 키가 있습니다. Microsoft 문서는 `Keyboard Layouts` 키를 수정하지 말라고 안내하므로, 끝에 s가 없는 `Keyboard Layout`을 선택했는지 확인합니다.

1. `Win + R`을 누르고 `regedit`을 입력해 레지스트리 편집기를 엽니다.
2. 주소 표시줄에 위 경로를 붙여 넣고 Enter를 누릅니다. 나중에 다시 고칠 일이 있으면 `즐겨찾기 → 즐겨찾기에 추가`로 이 경로를 등록해 둡니다.
3. 오른쪽 빈 곳을 마우스 오른쪽 단추로 누르고 `새로 만들기 → 이진값`을 고릅니다. 이름은 `Scancode Map`으로 적습니다.
4. `Scancode Map`을 두 번 눌러 이진값 편집 창을 열고, 2절의 28바이트를 순서대로 입력합니다. 이 창에는 글로 복사한 16진수를 붙여 넣을 수 없어서 키보드로 직접 입력해야 합니다. 띄어쓰기와 줄바꿈은 편집 창이 넣어 주므로 `0000000000000000040000001D003800...`처럼 숫자와 글자만 이어서 누릅니다.
5. `확인`을 눌러 저장하고 PC를 다시 시작합니다. Scancode Map은 재부팅한 뒤부터 적용됩니다.

재부팅한 뒤 메모장을 열어 Caps Lock으로 한영이 바뀌는지, 스페이스 바 왼쪽 키와 C, V로 복사와 붙여넣기가 되는지 확인합니다.

## 4. reg 파일로 한 번에 넣기

28바이트를 직접 입력하다가 한 글자라도 틀리면 다른 키가 바뀝니다. 메모장에 아래 내용을 붙여 넣고 `mac-keys.reg`라는 이름으로 저장한 뒤 파일을 두 번 눌러 실행하면, 3절의 2번부터 4번까지를 건너뛸 수 있습니다. 실행한 뒤에는 똑같이 PC를 다시 시작합니다.

```
Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\Keyboard Layout]
"Scancode Map"=hex:00,00,00,00,00,00,00,00,04,00,00,00,1d,00,38,00,38,00,1d,00,72,00,3a,00,00,00,00,00
```

Caps Lock만 한/영 키로 바꾸고 Ctrl과 Alt는 그대로 두려면 매핑 개수를 2로 줄이고 키 매핑을 한 줄만 남깁니다.

```
"Scancode Map"=hex:00,00,00,00,00,00,00,00,02,00,00,00,72,00,3a,00,00,00,00,00
```

## 5. 원래대로 되돌리기

레지스트리 편집기에서 `Scancode Map` 값을 삭제하고 PC를 다시 시작하면 원래 키 배치로 돌아옵니다. reg 파일로 지우려면 아래 내용을 `restore-keys.reg`로 저장해서 실행합니다.

```
Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\Keyboard Layout]
"Scancode Map"=-
```

## 참고

- [윈도우 Alt/Ctrl, 한영키/Capslock 으로 변경하는 방법 (codingsmu.tistory.com, 2022.08.12)](https://codingsmu.tistory.com/155)
- [Keyboard and mouse class drivers: Scan code mapper for keyboards (Microsoft Learn)](https://learn.microsoft.com/en-us/windows-hardware/drivers/hid/keyboard-and-mouse-class-drivers#scan-code-mapper-for-keyboards)
