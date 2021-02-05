---
layout: post
title: "[개발 도구] Jupyter Notebook 설치와 사용법"
date: 2021-02-05 12:00:00 +0900
description: "Python 가상 환경에 Jupyter Notebook을 설치하고 셀 실행, 커널 관리, HTML 변환과 로컬 서버 보안을 확인하는 방법을 정리했습니다."
categories: [ Development ]
tags: [ Python, Jupyter Notebook, 개발 도구 ]
image: assets/images/2021-02-05-jupyter-notebook-install-guide/jupyter-logo.jpg
---

2021년 2월 5일 · @gongsoonyee

## 들어가며

Python 파일은 위에서 아래로 실행되지만 데이터 분석에서는 중간 결과를 표와 그래프로 확인하며 코드를 바꾸는 일이 많습니다. Jupyter Notebook은 코드, Markdown 설명과 실행 결과를 셀 단위로 한 문서에 저장합니다.

이 글은 2021년의 Python 3와 Jupyter Notebook 6 환경을 기준으로 설치와 기본 사용법을 정리합니다. 2024년에 공개된 `uv`는 이 시점의 설치 방법에 포함하지 않고 `venv`와 `pip`를 사용합니다.

## 1. 작업 폴더와 가상 환경 만들기

터미널에서 프로젝트 폴더를 만들고 이동합니다.

```bash
mkdir jupyter-practice
cd jupyter-practice
```

Python 3의 `venv`로 가상 환경을 만듭니다.

```bash
python3 -m venv .venv
```

Windows에서는 다음 명령으로 만들 수 있습니다.

```powershell
py -m venv .venv
```

가상 환경을 활성화합니다.

macOS와 Linux:

```bash
source .venv/bin/activate
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Windows 명령 프롬프트:

```bat
.venv\Scripts\activate.bat
```

명령줄 앞에 `(.venv)`가 표시되면 현재 터미널이 가상 환경의 Python과 패키지를 사용합니다.

## 2. Jupyter Notebook 설치하기

가상 환경이 활성화된 상태에서 pip를 갱신하고 Notebook을 설치합니다.

```bash
python -m pip install --upgrade pip
python -m pip install notebook
```

설치된 버전을 확인합니다.

```bash
jupyter notebook --version
```

`jupyter` 명령을 찾지 못하면 가상 환경이 활성화됐는지 확인합니다. 다음 방식으로도 실행할 수 있습니다.

```bash
python -m notebook
```

## 3. Notebook 서버 실행하기

프로젝트 폴더에서 다음 명령을 실행합니다.

```bash
jupyter notebook
```

터미널에 로컬 주소와 토큰이 표시되고 브라우저가 열립니다. 일반적으로 `http://localhost:8888/tree` 형식의 주소를 사용합니다. 서버를 끝낼 때는 터미널에서 `Ctrl + C`를 누르고 종료 질문에 답합니다.

Jupyter가 다른 폴더를 보여 준다면 서버를 실행한 터미널의 현재 위치를 확인합니다.

```bash
pwd
```

Windows에서는 다음 명령을 사용할 수 있습니다.

```powershell
cd
```

## 4. 새 Notebook 만들기

브라우저 오른쪽 위의 New 메뉴에서 Python 3 커널을 선택합니다. 새 문서의 이름을 `practice.ipynb`로 바꿉니다.

첫 코드 셀에 다음 내용을 입력하고 `Shift + Enter`를 누릅니다.

```python
numbers = [1, 2, 3, 4, 5]
mean = sum(numbers) / len(numbers)
mean
```

셀 아래에 `3.0`이 표시됩니다. 마지막 줄의 값은 `print()`를 쓰지 않아도 출력됩니다.

새 Markdown 셀을 만들고 다음 설명을 넣을 수 있습니다.

```markdown
## 평균 계산

1부터 5까지의 산술평균을 계산합니다.
```

셀 종류를 Code에서 Markdown으로 바꾸고 실행하면 제목과 문장으로 표시됩니다.

## 5. 명령 모드와 편집 모드

Notebook에는 셀을 선택하는 명령 모드와 셀 내용을 입력하는 편집 모드가 있습니다.

- `Enter`: 선택한 셀의 편집 모드로 들어갑니다.
- `Esc`: 명령 모드로 나옵니다.
- `Shift + Enter`: 셀을 실행하고 다음 셀로 이동합니다.
- `Ctrl + Enter`: 셀을 실행하고 현재 셀에 머뭅니다.
- 명령 모드에서 `A`: 위에 셀을 추가합니다.
- 명령 모드에서 `B`: 아래에 셀을 추가합니다.
- 명령 모드에서 `M`: Markdown 셀로 바꿉니다.
- 명령 모드에서 `Y`: Code 셀로 바꿉니다.

단축키가 글자로 입력된다면 편집 모드에 있는 상태입니다. `Esc`를 누른 뒤 다시 실행합니다.

## 6. 실행 순서와 커널 관리

셀 왼쪽의 `In [숫자]`는 실행 순서를 나타냅니다. 화면에서 위에 있는 셀보다 아래 셀을 먼저 실행할 수도 있으므로, 문서의 순서와 메모리 상태가 달라질 수 있습니다.

배포하거나 공유하기 전에는 다음 순서로 확인합니다.

1. Kernel 메뉴에서 Restart & Clear Output을 실행합니다.
2. 처음 셀부터 Run All로 다시 실행합니다.
3. 중간에 정의되지 않은 변수나 누락된 파일이 없는지 봅니다.
4. 결과에 개인정보와 큰 데이터가 포함되지 않았는지 확인합니다.

커널을 다시 시작하면 메모리에 있던 변수와 import가 지워집니다. 코드 셀을 문서 위에서 아래로 실행해도 같은 결과가 나와야 다른 환경에서 재현하기 쉽습니다.

## 7. 패키지 설치와 현재 Python 확인

Notebook 셀에서 다음 코드로 현재 커널의 Python 경로를 확인합니다.

```python
import sys
sys.executable
```

터미널에서 설치한 패키지가 Notebook에서 보이지 않는다면 터미널의 Python과 커널의 Python 경로를 비교합니다. 현재 커널에 패키지를 설치할 때는 다음처럼 같은 실행 파일을 사용합니다.

```python
import sys
!{sys.executable} -m pip install pandas
```

패키지 설치 명령은 재현할 수 있도록 `requirements.txt`에도 기록합니다.

```bash
python -m pip freeze > requirements.txt
```

## 8. HTML 파일로 내보내기

Notebook을 실행 결과가 포함된 HTML로 변환할 수 있습니다.

```bash
jupyter nbconvert --to html practice.ipynb
```

같은 폴더에 `practice.html`이 만들어집니다. HTML은 브라우저에서 읽을 수 있지만 코드 셀을 다시 실행하지는 못합니다.

## 9. 로컬 서버 보안

Jupyter Notebook 서버는 토큰으로 접속을 확인합니다. 터미널에 표시된 토큰이 포함된 주소를 공개 채팅이나 저장소에 올리지 않습니다.

- `localhost`로 실행한 서버는 현재 컴퓨터에서 사용하는 것을 기본으로 합니다.
- 외부 네트워크에 공개하려고 `--ip=0.0.0.0`을 쓰면 방화벽, 암호, TLS와 접근 범위를 따로 설정해야 합니다.
- Notebook의 출력 셀에 API 키, 경로, 데이터 샘플이 남았는지 확인합니다.
- 출처를 모르는 Notebook을 열면 코드 셀을 읽은 뒤 실행합니다.

Notebook 파일은 코드와 출력 결과를 함께 저장합니다. Git에 올리기 전 diff가 커질 수 있으므로 불필요한 출력은 지우고 커밋합니다.

## 10. VS Code에서 Notebook 열기

2021년에는 Microsoft의 Python과 Jupyter 확장을 설치해 VS Code에서 `.ipynb` 파일을 열 수 있습니다. 커널 선택 메뉴에서 `.venv`의 Python을 고르면 터미널과 Notebook이 같은 환경을 사용합니다.

브라우저 Notebook과 VS Code 중 하나만 고를 필요는 없습니다. 탐색과 설명은 Notebook에 두고, 여러 파일에서 재사용할 함수는 `.py` 파일로 옮기면 테스트와 버전 관리가 편합니다.

## 정리

가상 환경에 Notebook을 설치하고 로컬 서버를 실행했습니다. 셀 실행 순서와 커널의 Python 경로를 확인하고, 공유 전에는 커널을 다시 시작해 전체 셀을 실행합니다. 토큰과 출력 데이터는 저장소에 올리기 전에 지웁니다.

## 참고

- [Project Jupyter 공식 사이트](https://jupyter.org/)
- [Jupyter Notebook 문서](https://jupyter-notebook.readthedocs.io/)
- [Python venv 문서](https://docs.python.org/3/library/venv.html)
- [VS Code Jupyter 문서](https://code.visualstudio.com/docs/datascience/jupyter-notebooks)
- [Project Jupyter 로고 저장소](https://github.com/jupyter/design)
- [Python 개발자를 위한 Jupyter Notebook 설치 및 사용방법](https://goddaehee.tistory.com/435) (2025년에 발행된 추가 참고 자료)
