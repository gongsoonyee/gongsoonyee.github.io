---
cover: "[팁·노트] Python 가상환경 도구2: Poetry"
layout: post
title: "[팁·노트] Python 가상환경 도구2: Poetry"
date: 2025-12-28 16:00:00 +0900
description: "파이썬 의존성 관리 도구 Poetry의 특징을 정리하고 Venv, Conda와 비교했습니다."
categories: [Study]
tags: [개발 기초, Python]
image:
math: true
---

2025년 12월 28일

예전에 파이썬 가상환경 도구인 Venv와 Conda를 비교하는 [글]({{ '/virtual-environments/' | relative_url }})을 쓴 적이 있습니다.

최근 **Poetry**라는 가상환경 및 의존성 관리 도구를 알게 되어, 특징과 기존 도구들과의 차이를 함께 정리해 봅니다.

---

## Poetry

**Poetry**는 요즘 파이썬 개발 방식에 맞춘 의존성 관리 및 패키징 도구입니다.

- **주요 기능**: Venv와 pip가 하던 일을 하나로 묶어, 가상환경 생성과 패키지 의존성 관리를 함께 제공합니다. 프로젝트 정보는 `pyproject.toml` 파일 하나로 관리합니다.
- **장점**
  - **재현 가능한 의존성 관리**: `poetry.lock` 파일에 모든 의존성 패키지의 정확한 버전이 고정되어, 다른 컴퓨터에서도 같은 환경을 그대로 만들 수 있습니다.
  - **편리한 명령어**: `poetry add`, `poetry install`처럼 직관적인 명령어로 의존성을 관리할 수 있습니다.
  - **패키징과 배포**: 만든 프로젝트를 PyPI에 쉽게 배포할 수 있습니다.
- **단점**
  - Poetry 자체를 따로 설치해야 합니다.
  - Conda와 달리 파이썬 외의 언어나 바이너리 패키지는 관리하지 않습니다.


---

## Poetry 프로젝트 설정 예시

Poetry로 새 프로젝트를 설정하는 과정입니다. 여기서는 프로젝트 이름을 `my_project`로 정했습니다. 먼저 새 프로젝트를 만들고 폴더로 이동합니다.

```bash
poetry new my_project
cd my_project
```

생성된 `pyproject.toml`의 의존성 목록에 필요한 패키지를 적습니다.

```toml
[tool.poetry.dependencies]
python = "^3.11"
requests = "^2.32"
pandas = "^2.2"
python-dotenv = "^1.0"
```

마지막으로 사용할 파이썬 버전을 지정하면 가상환경이 만들어지고, `poetry install`로 의존성 패키지가 설치됩니다.

```bash
poetry env use python3.11
poetry install
```

Conda였다면 가상환경을 만들고 활성화한 뒤 `pip install -r requirements.txt`로 설치했을 과정을, Poetry에서는 `pyproject.toml` 하나로 관리할 수 있습니다.

---

## 비교 요약

| 구분                  | Venv               | Conda             | Poetry                          |
| :-------------------- | :----------------- | :---------------- | :------------------------------ |
| **별도 설치**         | 불필요 (기본 내장) | 필요              | 필요                            |
| **설정 파일**         | `requirements.txt` | `environment.yml` | `pyproject.toml`, `poetry.lock` |
| **패키지 관리**       | `pip` 별도 사용    | 자체 패키지 관리  | 통합 제공                       |
| **비파이썬/바이너리** | 미지원             | 지원              | 미지원                          |

어떤 도구가 맞는지는 프로젝트 성격에 따라 다릅니다.

- **데이터 과학 프로젝트**에는 **Conda**
- **순수 파이썬 애플리케이션 개발**에는 **Poetry**
- **아주 간단한 스크립트**에는 **Venv**

상황에 맞는 도구를 고르면 파이썬 환경을 훨씬 편하게 관리할 수 있습니다.
