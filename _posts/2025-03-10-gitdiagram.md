---
layout: post
title: "[GitHub] GitDiagram으로 GitHub 저장소 구조 시각화하기"
date: 2025-03-10 12:00:00 +0900
description: "GitHub 주소의 hub를 diagram으로 바꾸면 저장소 아키텍처 다이어그램을 그려 주는 GitDiagram의 사용법, 주요 기능, 동작 원리, 한계와 비슷한 도구를 FastAPI 예시와 함께 정리했습니다."
categories: [ Development ]
tags: [ GitHub, 오픈소스, 개발 생산성 ]
image: assets/images/2025-03-10-gitdiagram/fastapi-diagram.jpg
---

2025년 3월 10일 · @gongsoonyee

## 들어가며

처음 보는 오픈소스 저장소를 파악할 때 보통 README를 읽고, 폴더 구조를 훑고, `main.py`나 `app.py` 같은 진입점부터 하나씩 따라가 봅니다. 저장소가 크면 이 과정만 몇 시간이 걸리고, 다 보고 나서도 전체 그림이 머릿속에 잘 남지 않습니다.

그러다 **GitDiagram**이라는 도구를 알게 됐습니다. GitHub 저장소 주소만 넣으면 AI가 코드를 읽고 **아키텍처 다이어그램**을 그려 줍니다. 써 보니 "이 프로젝트가 어떤 덩어리로 나뉘고, 요청이 어디서 어디로 흐르는지"를 잡는 데 꽤 유용해서 정리해 둡니다.

## 1. GitDiagram이란

- 사이트: [gitdiagram.com](https://gitdiagram.com/)
- GitHub 저장소를 **인터랙티브 아키텍처 다이어그램**으로 바꿔 주는 무료 웹 도구입니다.
- 설치나 회원가입 없이 바로 쓸 수 있습니다.
- 도구 자체도 오픈소스(MIT 라이선스)라 [소스 코드](https://github.com/ahmedkhaleel2004/gitdiagram)를 볼 수 있고 직접 띄울 수도 있습니다.

## 2. 사용법: URL에서 `hub`를 `diagram`으로

사용법이 정말 간단합니다. 두 가지 방법이 있습니다.

**방법 1. 사이트에서 입력**

gitdiagram.com에 접속해서 저장소 주소를 넣고 Diagram 버튼을 누릅니다.

**방법 2. URL만 바꾸기 (추천)**

보고 있던 GitHub 주소에서 `hub`만 `diagram`으로 바꿉니다.

```
https://github.com/fastapi/fastapi
            ↓
https://gitdiagram.com/fastapi/fastapi
```

GitHub에서 저장소를 보다가 주소창 글자 몇 개만 고치면 바로 다이어그램으로 넘어갈 수 있어서 가장 편합니다.

## 3. 실제로 써 보기: FastAPI

FastAPI 저장소로 돌려 보면 아래처럼 나옵니다.

![GitDiagram으로 그린 fastapi/fastapi 아키텍처 다이어그램. HTTP client에서 FastAPI app, Middleware stack, Route dispatch로 이어지는 흐름과 영역별 컴포넌트가 보입니다]({{ '/assets/images/2025-03-10-gitdiagram/fastapi-diagram.jpg' | relative_url }})

다이어그램에서 읽을 수 있는 것들을 정리하면 이렇습니다.

- **그룹(영역)**: Request runtime / Types and security / API documentation / Protocols and extensions 4개 영역으로 나뉩니다.
- **메인 흐름**: `HTTP client → FastAPI app → Middleware stack → Route dispatch → Dependency solving → User endpoint → Response encoding`
- **각 박스는 실제 파일**: `Route dispatch [routing.py]`, `Dependency solving [utils.py]`처럼 컴포넌트마다 담당 파일이 적혀 있습니다.
- **화살표 라벨**: `resolves inputs`, `generates schema`처럼 컴포넌트 사이 관계가 동사로 표시됩니다.

FastAPI 코드를 한 줄도 읽지 않았는데도 "요청이 들어오면 라우터가 의존성을 풀고, 엔드포인트를 호출한 뒤, 응답을 인코딩한다"는 큰 흐름이 바로 보입니다. 이 상태에서 `routing.py`부터 읽기 시작하면 훨씬 덜 헤맵니다.

## 4. 주요 기능

| 기능 | 설명 |
| --- | --- |
| **클릭하면 코드로 이동** | 다이어그램의 박스를 누르면 해당 파일/폴더의 GitHub 페이지가 열립니다 |
| **아키텍처 설명** | 다이어그램과 함께 AI가 쓴 구조 요약(Overview)을 보여 줍니다 (Info 버튼) |
| **확대/이동** | Enable zoom으로 큰 다이어그램을 확대해서 볼 수 있습니다 |
| **내보내기** | PNG로 저장하거나 **Mermaid 코드**를 복사할 수 있습니다 |
| **Mermaid 편집** | Edit in Mermaid로 Mermaid Live Editor에서 바로 수정합니다 |
| **다시 생성** | Regenerate로 최신 코드 기준으로 새로 그립니다 |
| **Private 저장소** | 헤더의 Private Repos에 GitHub 토큰을 넣으면 비공개 저장소도 볼 수 있습니다 |

개인적으로 가장 유용한 기능은 **Mermaid 코드 내보내기**입니다. Mermaid는 GitHub README, Notion, 사내 위키 마크다운에서 그대로 렌더링되기 때문에, 내 프로젝트 README에 아키텍처 그림을 넣을 때 초안으로 쓰기 좋습니다.

````markdown
```mermaid
flowchart TD
  node_client(("HTTP client"))
  node_app["FastAPI app<br/>[applications.py]"]
  node_router["Route dispatch<br/>[routing.py]"]
  node_deps["Dependency solving<br/>[utils.py]"]

  node_client -->|"sends request"| node_app
  node_app -->|"dispatches"| node_router
  node_router -->|"resolves inputs"| node_deps

  click node_router "https://github.com/fastapi/fastapi/blob/master/fastapi/routing.py"
```
````

FastAPI 다이어그램에서 내보낸 Mermaid 코드 일부입니다. `click` 구문 덕분에 노드를 누르면 GitHub 파일로 이동합니다.

## 5. 동작 원리

GitDiagram이 저장소 전체 코드를 다 읽는 것은 아닙니다. 공식 설명을 보면 대략 아래 순서로 동작합니다.

```
1. GitHub API로 저장소 정보 수집
   - 기본 브랜치, 전체 파일 트리, README
        ↓
2. 주요 소스 파일 일부 샘플링 (최대 12개)
        ↓
3. AI 모델이 분석
   - 아키텍처 설명 작성
   - 컴포넌트(최대 34개), 그룹, 연결 관계를 그래프로 생성
        ↓
4. 검증
   - 그래프에 적힌 파일 경로가 실제 저장소에 있는지 확인
   - 잘못된 결과는 피드백을 주고 재시도
        ↓
5. Mermaid 플로우차트로 변환 후 브라우저에서 렌더링
```

인상적이었던 것은 4번입니다. LLM 출력을 그대로 믿지 않고, 모델이 적은 파일 경로를 **실제 파일 트리와 대조해서 검증**합니다. LLM이 없는 파일을 지어내는(hallucination) 문제를 코드 수준에서 막는 방식이라, LLM 애플리케이션을 만들 때 참고할 만한 패턴이라고 느꼈습니다.

## 6. 한계와 주의할 점

- **완전한 의존성 그래프가 아닙니다**: 파일 트리, README, 소스 파일 일부만 보고 그린 **요약 지도**입니다. 단순화되거나 빠진 부분이 있을 수 있습니다.
- **생성 시점 기준입니다**: 한번 만들어진 다이어그램은 저장되어 재사용됩니다. 저장소가 많이 바뀌었다면 Regenerate로 새로 그려야 합니다.
- **AI 결과라 검증이 필요합니다**: 큰 흐름을 파악하는 용도로 쓰고, 세부 내용은 실제 코드로 확인해야 합니다.
- **회사 코드는 주의해야 합니다**: Private 저장소 기능에 GitHub 토큰을 넣으면 코드가 외부 서비스와 AI 모델로 전달됩니다. 회사 코드라면 보안 정책부터 확인해야 합니다. 오픈소스라 사내 서버에 직접 띄우는 선택지도 있습니다.

## 7. 비슷한 도구와 비교

| 목적 | 도구 |
| --- | --- |
| 저장소 구조를 그림으로 빠르게 파악 | **GitDiagram** |
| 저장소를 문서(위키) 형태로 읽기 | DeepWiki |
| 저장소 전체를 LLM에 넣기 좋은 텍스트로 변환 | Gitingest |
| JS/TS 프로젝트의 정확한 import 그래프 | dependency-cruiser, Madge |
| 다이어그램을 직접 코드로 작성 | Mermaid, Structurizr |

GitDiagram은 "정확한 분석"보다는 **"처음 보는 저장소의 큰 그림을 5분 안에 잡는 것"** 에 특화된 도구라고 보면 됩니다.

## 정리

- `github.com`을 `gitdiagram.com`으로 바꾸기만 하면 저장소 아키텍처 다이어그램이 나옵니다.
- 박스를 클릭하면 실제 코드로 이동하고, Mermaid 코드로 내보내서 README에 쓸 수 있습니다.
- AI가 일부 파일만 보고 그린 요약이므로 큰 흐름 파악용으로 쓰고, 세부는 코드로 확인합니다.

앞으로 새 오픈소스를 볼 때는 README 다음에 GitDiagram부터 띄워 볼 것 같습니다.

## 참고

- [GitDiagram](https://gitdiagram.com/)
- [GitDiagram GitHub 저장소 (ahmedkhaleel2004/gitdiagram)](https://github.com/ahmedkhaleel2004/gitdiagram)
- [GitDiagram - How to visualize a codebase](https://gitdiagram.com/visualize-codebase)
