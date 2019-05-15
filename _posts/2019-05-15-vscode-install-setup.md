---
layout: post
title: "[개발 도구] VS Code 설치와 기본 사용법"
date: 2019-05-15 12:00:00 +0900
description: "Windows와 macOS에 Visual Studio Code를 설치하고 폴더, 터미널, 명령 팔레트와 설정 화면을 사용하는 방법을 정리했습니다."
categories: [ Development ]
tags: [ VS Code, 개발 도구, 개발 기초 ]
image: assets/images/2019-05-15-vscode-install-setup/vscode-logo.jpg
---

2019년 5월 15일 · @gongsoonyee

## 들어가며

프로그래밍 수업과 개인 프로젝트에서 여러 언어를 다루면 파일을 열고, 터미널을 실행하고, Git 변경 사항을 확인하는 도구가 필요합니다. Visual Studio Code는 Windows, macOS, Linux에서 사용할 수 있는 소스 코드 편집기입니다. 2019년 5월 기준 VS Code 1.34는 편집기, 통합 터미널, 디버깅, Git 기능과 확장 프로그램 구조를 제공했습니다.

이 글은 VS Code 1.34를 기준으로 설치 과정과 처음 확인할 화면을 정리합니다. 이후 버전에서는 메뉴 이름과 화면 배치가 달라질 수 있습니다.

## 1. VS Code와 Visual Studio 구분

Visual Studio와 Visual Studio Code는 이름이 비슷하지만 설치 용량과 사용 방식이 다릅니다.

| 항목 | Visual Studio Code | Visual Studio |
|---|---|---|
| 형태 | 코드 편집기 | 통합 개발 환경 |
| 운영체제 | Windows, macOS, Linux | Windows와 macOS 제품군 |
| 언어 지원 | 확장 프로그램으로 추가 | 설치 워크로드로 추가 |
| 적합한 작업 | 여러 언어의 가벼운 편집, 스크립트, 웹 개발 | .NET과 C++ 중심의 큰 프로젝트 |

VS Code에는 Java, Python, C/C++ 컴파일러가 포함되지 않습니다. 편집기는 코드를 작성하고 도구를 연결하며, 실제 실행에는 언어별 런타임이나 컴파일러가 필요합니다.

## 2. Windows에 설치하기

1. VS Code 공식 다운로드 페이지에서 Windows용 User Installer를 내려받습니다.
2. 설치 파일을 실행하고 사용권 계약을 확인합니다.
3. 시작 메뉴 폴더와 바탕 화면 바로 가기 여부를 선택합니다.
4. `PATH에 추가` 항목을 선택하면 새 명령 프롬프트에서 `code` 명령을 쓸 수 있습니다.
5. 설치를 마친 뒤 VS Code를 실행합니다.

설치 직후 열려 있던 명령 프롬프트에는 바뀐 PATH가 반영되지 않을 수 있습니다. 새 창을 열고 다음 명령으로 확인합니다.

```powershell
code --version
```

파일이나 폴더의 오른쪽 클릭 메뉴에 VS Code 열기를 추가하면 탐색기에서 프로젝트를 열기 편합니다. 이 항목을 선택하지 않았어도 VS Code의 `File > Open Folder` 메뉴로 폴더를 열 수 있습니다.

## 3. macOS에 설치하기

1. 공식 사이트에서 macOS용 압축 파일을 내려받습니다.
2. 압축을 풀고 `Visual Studio Code.app`을 Applications 폴더로 옮깁니다.
3. Applications에서 VS Code를 실행합니다.
4. 명령 팔레트를 열고 `Shell Command: Install 'code' command in PATH`를 실행합니다.

명령 팔레트는 `Command + Shift + P`로 엽니다. 터미널을 새로 연 뒤 다음 명령을 확인합니다.

```bash
code --version
```

macOS가 처음 실행한 앱을 확인하는 창을 띄우면, 내려받은 위치와 앱 이름을 확인한 뒤 실행합니다.

## 4. 프로젝트 폴더 열기

VS Code에서는 파일 하나보다 프로젝트 폴더를 여는 편이 좋습니다. 탐색기, 검색, Git, 디버깅 설정이 열린 폴더를 기준으로 동작하기 때문입니다.

메뉴에서 `File > Open Folder`를 선택하거나 터미널에서 다음 명령을 사용합니다.

```bash
mkdir hello-vscode
cd hello-vscode
code .
```

`.`은 현재 폴더를 뜻합니다. 왼쪽 탐색기에 폴더가 표시되면 새 파일을 만들고 저장할 수 있습니다.

## 5. 화면 구성 익히기

| 화면 | 하는 일 |
|---|---|
| Activity Bar | 탐색기, 검색, 소스 제어, 실행과 디버그, 확장 화면을 바꿉니다. |
| Side Bar | 선택한 기능의 파일과 목록을 보여 줍니다. |
| Editor | 파일을 열고 코드를 작성합니다. |
| Panel | 터미널, 문제, 출력, 디버그 콘솔을 표시합니다. |
| Status Bar | 현재 줄과 열, 인코딩, 줄바꿈, 언어 모드, Git 브랜치를 표시합니다. |

언어 모드가 잘못 잡히면 상태 표시줄 오른쪽의 언어 이름을 눌러 바꿀 수 있습니다. 확장자가 없는 파일에서도 구문 강조를 선택할 때 사용합니다.

## 6. 자주 쓰는 기능

### 명령 팔레트

명령 팔레트는 메뉴에 흩어진 명령을 이름으로 찾습니다.

- Windows와 Linux: `Ctrl + Shift + P`
- macOS: `Command + Shift + P`

`Preferences: Open Settings`, `Terminal: Create New Integrated Terminal`처럼 동작을 검색해서 실행합니다.

### 빠른 파일 열기

- Windows와 Linux: `Ctrl + P`
- macOS: `Command + P`

파일 이름 일부를 입력하면 열린 폴더에서 파일을 찾습니다.

### 통합 터미널

메뉴에서 `View > Terminal`을 선택합니다. 편집기 아래에서 Git, Python, Node.js와 빌드 명령을 실행할 수 있습니다. 터미널에 언어 도구가 없다는 오류가 나오면 VS Code 설정보다 해당 언어의 설치와 PATH를 먼저 확인합니다.

### 설정

설정 화면은 사용자 설정과 작업 영역 설정을 구분합니다.

- 사용자 설정은 모든 프로젝트에 적용됩니다.
- 작업 영역 설정은 현재 폴더에만 적용됩니다.

들여쓰기 크기처럼 프로젝트마다 달라질 값은 작업 영역 설정에 두면 다른 프로젝트의 설정을 바꾸지 않습니다.

## 7. 첫 파일 실행 전 확인 사항

VS Code를 설치해도 언어 실행 환경은 따로 준비해야 합니다.

| 언어 | 추가로 필요한 도구 예시 |
|---|---|
| C와 C++ | GCC, Clang, MinGW 같은 컴파일러 |
| Python | Python 인터프리터 |
| Java | JDK |
| JavaScript | 브라우저 또는 Node.js |

확장 프로그램도 컴파일러를 대신하지 않습니다. 예를 들어 C/C++ 확장은 코드 탐색과 디버깅 연결을 돕지만, 실제 빌드에는 컴파일러가 필요합니다.

## 정리

VS Code를 설치한 뒤 프로젝트 폴더를 열고 명령 팔레트, 빠른 파일 열기, 통합 터미널과 설정 범위를 확인했습니다. 다음 단계에서는 사용하는 언어에 필요한 실행 환경과 확장 프로그램만 골라 추가합니다.

## 참고

- [Visual Studio Code 공식 다운로드](https://code.visualstudio.com/Download)
- [Visual Studio Code 기본 사용법](https://code.visualstudio.com/docs/getstarted/userinterface)
- [Visual Studio Code 명령줄 사용법](https://code.visualstudio.com/docs/editor/command-line)
- [Visual Studio Code 1.34 릴리스 노트](https://code.visualstudio.com/updates/v1_34)
- [Visual Studio Code 브랜드 자료](https://code.visualstudio.com/brand)
