---
layout: post
title: "[개발 도구] VS Code 확장 프로그램 추천"
date: 2019-05-17 12:00:00 +0900
description: "2019년 VS Code에서 언어 지원, 코드 검사, 서식 정리와 Git 작업에 사용할 확장 프로그램을 용도별로 정리했습니다."
categories: [ Development ]
tags: [ VS Code, 개발 도구, 개발 기초 ]
image: assets/images/2019-05-15-vscode-install-setup/vscode-logo.jpg
---

2019년 5월 17일 · @gongsoonyee

## 들어가며

VS Code는 기본 상태에서도 텍스트 편집, 검색, Git 변경 확인과 터미널을 제공합니다. 언어별 자동 완성, 디버깅과 코드 검사는 확장 프로그램으로 추가합니다. 필요한 확장만 설치해야 시작 시간이 길어지거나 같은 기능이 충돌하는 일을 줄일 수 있습니다.

이 글은 2019년 5월에 사용할 수 있던 확장을 기준으로 정리했습니다. 확장 이름과 설정은 이후 버전에서 바뀔 수 있습니다.

## 1. 확장 프로그램 설치 방법

왼쪽 Activity Bar에서 Extensions를 선택하거나 다음 단축키를 사용합니다.

- Windows와 Linux: `Ctrl + Shift + X`
- macOS: `Command + Shift + X`

검색 결과에서 게시자와 확장 식별자를 확인하고 Install을 누릅니다. 같은 이름을 쓴 비공식 확장이 있을 수 있으므로 게시자를 함께 봅니다.

터미널에서는 확장 식별자로 설치할 수 있습니다.

```bash
code --install-extension ms-python.python
code --list-extensions
```

확장을 잠시 쓰지 않을 때는 Uninstall 대신 Disable을 선택할 수 있습니다. 한 프로젝트에서만 끄려면 Disable (Workspace)을 사용합니다.

## 2. 언어별 확장

### Python

- 이름: Python
- 게시자: Microsoft
- 식별자: `ms-python.python`

Python 인터프리터 선택, 자동 완성, 린트, 디버깅과 테스트 실행을 연결합니다. Python 실행 파일은 별도로 설치해야 합니다. 명령 팔레트에서 `Python: Select Interpreter`를 실행해 프로젝트가 사용할 인터프리터를 고릅니다.

### C와 C++

- 이름: C/C++
- 게시자: Microsoft
- 식별자: `ms-vscode.cpptools`

코드 완성, 정의로 이동, 디버거 연결을 제공합니다. GCC, Clang, MinGW 같은 컴파일러는 확장에 포함되지 않습니다. 컴파일 명령이 터미널에서 먼저 실행되는지 확인한 뒤 빌드 작업을 연결합니다.

### Java

- 이름: Java Extension Pack
- 게시자: Microsoft
- 식별자: `vscjava.vscode-java-pack`

Java 언어 지원, 디버거와 Maven 관련 확장을 묶어 설치합니다. Java 코드를 실행하려면 JDK가 필요합니다. 터미널에서 `java -version`과 `javac -version`을 확인합니다.

## 3. JavaScript 코드 검사와 서식 정리

### ESLint

- 게시자: Microsoft
- 식별자: `dbaeumer.vscode-eslint`

프로젝트에 설치된 ESLint를 VS Code와 연결합니다. 규칙 위반을 편집기에서 확인하고, 저장할 때 수정 가능한 항목을 정리할 수 있습니다.

ESLint 패키지와 설정 파일은 프로젝트에서 관리합니다.

```bash
npm install --save-dev eslint
```

### Prettier

- 게시자: Prettier
- 식별자: `esbenp.prettier-vscode`

JavaScript, JSON, CSS와 Markdown 등의 서식을 일정하게 맞춥니다. ESLint가 코드 규칙을 검사하고 Prettier가 서식을 정리하도록 역할을 나누면 설정을 이해하기 쉽습니다.

저장할 때 자동으로 문서를 정리하려면 설정에서 Format On Save를 켭니다. 여러 포매터가 설치되어 있다면 문서의 기본 포매터를 하나로 정합니다.

## 4. 웹 개발 보조 도구

### Live Server

- 게시자: Ritwick Dey
- 식별자: `ritwickdey.LiveServer`

HTML 파일을 로컬 서버로 열고 파일 변경 후 브라우저를 새로 고칩니다. 정적인 HTML, CSS, JavaScript 연습에 적합합니다. 서버 프레임워크를 사용하는 프로젝트에서는 프로젝트가 제공하는 개발 서버를 사용합니다.

### Path Intellisense

- 게시자: Christian Kohler
- 식별자: `christian-kohler.path-intellisense`

HTML, JavaScript와 설정 파일에서 상대 경로를 입력할 때 파일과 폴더 이름을 제안합니다. 파일 이동이 잦은 프로젝트에서는 제안된 경로가 실제 구조와 맞는지 확인합니다.

## 5. Git 작업 보조 도구

### GitLens

- 게시자: Eric Amodio
- 식별자: `eamodio.gitlens`

현재 줄을 마지막으로 바꾼 커밋과 작성 시점을 확인하고 파일 이력을 탐색합니다. 팀 저장소에서는 코드의 배경을 찾을 때 도움이 됩니다. 커밋의 내용을 판단할 때는 줄 작성자만 보지 않고 해당 커밋의 전체 변경과 메시지를 함께 읽습니다.

VS Code 자체에도 Source Control 화면이 있으므로 커밋과 푸시만 필요하다면 GitLens를 설치하지 않아도 됩니다.

## 6. 화면과 언어 설정

### Korean Language Pack

- 게시자: Microsoft
- 식별자: `MS-CEINTL.vscode-language-pack-ko`

VS Code 메뉴와 알림을 한국어로 표시합니다. 설치한 뒤 표시 언어 선택 명령을 실행하고 VS Code를 다시 시작합니다. 오류 메시지를 검색할 때 영문 문구가 더 잘 검색되는 경우가 있으므로 필요하면 표시 언어를 다시 바꿉니다.

### 아이콘 테마

파일 아이콘 테마는 파일 형식을 구분하기 쉽게 보여 줍니다. 화면 장식이 작업 속도를 바꾸는 것은 아니므로, 언어 지원과 코드 검사 확장을 먼저 설치한 뒤 선택합니다.

## 7. 확장 선택 기준

확장을 설치하기 전에 다음 항목을 확인합니다.

1. 게시자와 확장 식별자가 공식 문서에서 안내한 값과 같은지 봅니다.
2. 최근 업데이트와 변경 기록을 읽습니다.
3. 프로젝트에서 이미 같은 기능을 제공하는 확장이 있는지 확인합니다.
4. 언어 런타임, 컴파일러와 패키지는 별도 설치가 필요한지 봅니다.
5. 쓰지 않는 확장은 작업 영역에서 끄고 문제가 사라지는지 비교합니다.

자동 저장, 자동 서식과 자동 수정 기능은 파일을 바꿉니다. 팀 프로젝트에서는 저장 전후의 Git diff를 확인하고 저장소의 규칙과 맞는지 봅니다.

## 정리

언어 지원 확장을 먼저 설치하고, ESLint와 Prettier처럼 역할이 다른 도구를 구분했습니다. 웹 미리보기와 Git 이력 도구는 프로젝트에 필요할 때 추가합니다. 설치한 확장이 많아졌다면 작업 영역별로 끄면서 꼭 필요한 목록을 남깁니다.

## 참고

- [Visual Studio Code 확장 프로그램 문서](https://code.visualstudio.com/docs/editor/extension-marketplace)
- [Visual Studio Code 1.34 릴리스 노트](https://code.visualstudio.com/updates/v1_34)
- [Python 확장](https://marketplace.visualstudio.com/items?itemName=ms-python.python)
- [C/C++ 확장](https://marketplace.visualstudio.com/items?itemName=ms-vscode.cpptools)
- [Java Extension Pack](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack)
- [ESLint 확장](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier 확장](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [GitLens 확장](https://marketplace.visualstudio.com/items?itemName=eamodio.gitlens)
