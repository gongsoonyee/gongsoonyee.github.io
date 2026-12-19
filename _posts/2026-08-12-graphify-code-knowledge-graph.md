---
layout: post
title: "[AI·도구] graphify로 코드베이스를 지식 그래프로 만들기"
date: 2026-08-12 12:10:00 +0900
description: "임베딩과 벡터 DB 없이 tree-sitter AST로 코드의 호출·임포트 관계를 그래프로 만들고, graphify의 질의·MCP 기능과 한계를 정리했습니다."
categories: [AI, Development]
tags: [AI 에이전트, 지식 그래프, 오픈소스, LLM]
image: assets/images/2026-08-12-graphify-code-knowledge-graph/graph-hero.png
---

2026년 8월 12일

![Graphify로 만든 FastAPI 코드 지식 그래프]({{ '/assets/images/2026-08-12-graphify-code-knowledge-graph/graph-hero.png' | relative_url }})

{% raw %}

## 들어가며

코딩 에이전트에 규모가 큰 저장소를 맡기면 에이전트는 먼저 파일을 검색하고, 관련된 코드를 읽고, 호출 관계를 따라갑니다. `grep`은 문자열을 찾는 데는 빠르지만 함수가 어디서 호출되고 어떤 모듈을 거쳐 데이터베이스까지 이어지는지는 보여 주지 않습니다. 코드 임베딩과 벡터 검색을 붙여도 비슷한 코드를 찾을 뿐, 왜 그 파일이 결과에 포함됐는지 설명하기 어렵습니다.

Graphify는 코드베이스를 지식 그래프로 만들어 이 문제를 다루는 오픈소스 도구입니다. 코드를 tree-sitter AST로 파싱해 함수, 클래스, 파일을 노드로 만들고 호출, 임포트, 상속, 참조 관계를 엣지로 저장합니다. LLM에게 코드를 읽고 관계를 추측하게 하지 않고, 코드에 적힌 구조를 먼저 그래프로 옮깁니다.

## 1. 임베딩 없이 만드는 코드 지식 그래프

Graphify는 먼저 코드 지식 그래프를 만드는 도구로 보입니다. AI 코딩 도구가 코드를 찾는 방법을 비교하면 Graphify가 어디에 놓이는지 보입니다.

| 방식        | 원리                                          | 약점                                                           |
| ----------- | --------------------------------------------- | -------------------------------------------------------------- |
| `grep` 검색 | 문자열 일치                                   | 코드 구조를 모르고, 결과를 얻은 뒤 파일을 다시 읽어야 함       |
| 벡터 임베딩 | 코드를 벡터로 바꿔 의미가 비슷한 코드 검색    | 선택 이유를 설명하기 어렵고 임베딩 모델과 벡터 저장소가 필요함 |
| graphify    | 코드를 AST로 파싱해 실제 관계를 그래프로 저장 | 그래프가 커지면 조회 방식과 관리 전략이 필요함                 |

Graphify는 임베딩 모델과 벡터 스토어 없이 코드 그래프를 만듭니다. tree-sitter AST에서 함수, 클래스, 파일을 노드로 추출하고 다음과 같은 관계를 엣지로 저장합니다.

- `calls`: 함수가 다른 함수나 메서드를 호출합니다.
- `imports`: 파일이나 모듈을 불러옵니다.
- `inherits`: 클래스가 다른 클래스를 상속합니다.
- `mixes_in`: 믹스인 관계를 나타냅니다.
- `references`: 코드가 다른 심볼을 참조합니다.

이 방식은 “비슷해 보이는 코드”를 찾는 검색과 다릅니다. `FastAPI`에서 `ModelField`까지 실제로 어떤 심볼을 거치는지, `APIRouter`를 어디에서 가져오고 어떤 코드가 사용하는지 그래프의 선을 따라 확인합니다.

코드 그래프를 만드는 과정에는 LLM을 호출하지 않으므로 AST에서 추출하는 구조와 관계는 결정적입니다. 다만 커뮤니티 이름을 모델로 붙이는 설정을 사용하면 이름은 별도로 달라질 수 있습니다. 코드가 외부 API로 전송되지 않는다는 점은 로컬 분석이 필요한 저장소에서 장점입니다.

## 2. 지식 그래프와 GraphRAG

지식 그래프는 정보를 개체와 관계로 표현하는 데이터 구조입니다. “A는 B를 호출한다”, “이 논문은 저 논문을 인용한다”처럼 주어, 관계, 목적어 단위로 사실을 저장합니다. 검색 결과의 정보 패널과 위키데이터가 익숙한 예입니다.

Graphify는 코드에서 출발하지만, 이 구조는 문서와 다른 자료를 연결하는 지식 그래프에도 이어집니다. 코드의 함수와 호출 관계를 저장하듯 문서의 개념과 인용 관계, ADR과 코드, SQL 스키마와 데이터 접근 경로를 같은 그래프에 올릴 수 있습니다.

LLM 애플리케이션에서 지식 그래프가 다시 주목받은 배경에는 벡터 RAG의 한계가 있습니다. 벡터 RAG는 질문과 의미가 비슷한 텍스트 조각을 찾는 데 강하지만, 답이 여러 관계를 건너야 나오는 질문에는 약합니다.

| 구분         | 벡터 RAG                  | 그래프 기반 RAG               |
| ------------ | ------------------------- | ----------------------------- |
| 저장 단위    | 텍스트 조각의 임베딩      | 개체와 관계                   |
| 검색 방식    | 의미가 비슷한 조각 찾기   | 관계를 따라 이동              |
| 잘 맞는 질문 | “X에 대한 설명을 찾아 줘” | “X와 Y는 어떻게 연결돼 있어?” |
| 어려운 질문  | 여러 단계를 건너는 추론   | 표현이 애매한 의미 검색       |
| 근거         | 유사도 점수               | 명시적인 경로                 |

예를 들어 “인증 모듈이 데이터베이스까지 어떤 경로로 이어지나?”라는 질문의 답이 한 문단에 모두 들어 있지 않다고 해 보겠습니다. 인증 함수가 호출하는 서비스, 서비스가 사용하는 저장소, 저장소가 연결하는 데이터베이스를 차례로 따라가야 합니다. 지식 그래프는 이 경로를 엣지로 저장하기 때문에 multi-hop 질의에 맞습니다.

일반적인 GraphRAG는 텍스트에서 개체와 관계를 추출할 때 LLM을 사용하는 경우가 많습니다. 그래서 그래프를 만드는 비용이 들고 실행할 때마다 추출 결과가 달라질 수 있습니다. Neo4j 같은 별도 그래프 서버를 운영해야 하는 경우도 있습니다.

Graphify는 코드 관계를 AST 파싱과 정적 분석으로 만들고, 문서·PDF·이미지·영상 같은 자료는 필요할 때 별도 의미 추출 단계를 거쳐 같은 그래프에 연결합니다. 코드 그래프와 문서 그래프를 하나의 구조에서 다룰 수 있지만, 두 경로에서 사용하는 기술과 비용은 다릅니다.

## 3. 추출된 관계와 추론된 관계 구분

Graphify는 엣지에 관계의 근거를 표시합니다.

| 태그        | 의미                                            |
| ----------- | ----------------------------------------------- |
| `EXTRACTED` | AST나 원문에서 직접 확인한 관계                 |
| `INFERRED`  | 여러 정적 정보나 이름 해석을 조합해 연결한 관계 |
| `AMBIGUOUS` | 하나의 관계로 확정하기 어려운 상태              |

예를 들어 파일에 `from auth import AuthService`가 그대로 적혀 있으면 임포트 관계는 `EXTRACTED`로 표시할 수 있습니다. 여러 파일의 심볼을 해석해 호출 대상을 연결했다면 `INFERRED`가 붙을 수 있습니다.

이 구분은 검색 결과를 검토할 때 필요합니다. 모든 엣지를 같은 확실성으로 읽으면, 소스에 직접 적힌 사실과 도구가 해석한 연결을 구별하기 어렵습니다. Graphify는 관계의 출처를 그래프 데이터에 함께 남겨서 이 차이를 확인할 수 있게 합니다.

## 4. 코드가 그래프로 바뀌는 과정

Graphify의 기본 흐름은 다음과 같습니다.

```text
코드
  ↓
tree-sitter AST 파싱
  ↓
노드: 함수 클래스 파일
엣지: 호출 임포트 상속 참조
  ↓
커뮤니티 탐지와 관계 정리
  ↓
graphify-out/
```

기본 출력은 세 파일입니다.

```text
graphify-out/
├── graph.json       전체 그래프 원본
├── graph.html       브라우저에서 여는 대화형 시각화
└── GRAPH_REPORT.md  주요 노드와 연결, 추천 질문 요약
```

`graph.json`은 파일을 다시 읽지 않고 그래프를 조회할 때 사용합니다. `graph.html`에서는 노드를 클릭하거나 검색하고, 연결이 밀집한 커뮤니티를 색으로 구분할 수 있습니다. `GRAPH_REPORT.md`에는 연결 수가 많은 노드와 예상하지 못한 연결, 그래프에 물어볼 만한 질문이 정리됩니다.

코드가 바뀌면 전체 그래프를 다시 만들지 않고 `graphify update ./src`로 변경된 부분을 갱신할 수 있습니다. `graphify watch ./src`로 감시 모드를 사용할 수도 있습니다.

## 5. 그래프에 질문하기

그래프가 만들어진 뒤에는 원본 파일을 먼저 훑는 대신 질의를 보낼 수 있습니다.

```bash
graphify query "show the auth flow"
graphify query "what connects DigestAuth to Response?"
graphify path "FastAPI" "ModelField"
graphify explain "APIRouter"
```

`path`는 두 노드 사이의 최단 경로를 홉 단위로 보여 줍니다.

```text
FastAPI --uses--> DefaultPlaceholder
        <--references-- get_request_handler()
        --references--> ModelField
```

`explain`은 노드의 소스 위치, 소속 커뮤니티, 연결 수와 연결 목록을 보여 줍니다. `query`는 자연어 질문과 관련된 범위의 서브그래프를 반환합니다.

그래프를 MCP 서버로 노출하면 에이전트가 구조화된 도구로 그래프를 조회할 수 있습니다.

```bash
python -m graphify.serve graphify-out/graph.json
```

팀이 하나의 서버를 공유해야 한다면 HTTP transport를 사용할 수 있습니다.

```bash
python -m graphify.serve graphify-out/graph.json \
  --transport http --port 8080
```

공유 서버를 외부에 열 때는 기본 바인드 주소와 API 키 설정을 확인해야 합니다. 로컬 개발에서는 stdio 방식으로 각 개발자의 환경에서 실행하는 편이 안전합니다.

## 6. 설치와 첫 실행

Graphify CLI의 PyPI 패키지 이름은 `graphifyy`로 y가 두 개입니다. CLI 명령은 `graphify`입니다.

```bash
uv tool install graphifyy
graphify install
```

`graphify install`은 기본적으로 Claude Code에 스킬을 등록합니다. 다른 코딩 에이전트를 사용한다면 플랫폼을 명시할 수 있습니다.

```bash
graphify cursor install
graphify install --platform codex
```

이제 코드 저장소에서 에이전트를 열고 다음 명령을 실행합니다.

```text
/graphify .
```

Graphify는 tree-sitter로 코드를 파싱하고, 노드와 엣지를 만든 뒤 `graphify-out/`에 결과를 씁니다. 저장소 규모에 따라 시간이 달라지지만, 별도의 벡터 DB나 그래프 서버를 먼저 띄울 필요는 없습니다.

## 7. 코드에서 더 넓은 지식 그래프로

Graphify는 코드만 노드로 만들고 끝내지 않습니다. 코드에 남긴 설계 의도와 문서 연결도 그래프에 올릴 수 있습니다.

- `# NOTE:`와 `# WHY:` 주석을 코드와 연결합니다.
- ADR과 RFC 인용을 해당 코드의 근거로 연결합니다.
- SQL 스키마, Terraform, MCP 설정, 패키지 의존성을 함께 다룹니다.
- 문서, PDF, 이미지, 영상과 오디오도 같은 그래프에 넣을 수 있습니다.

여기서 코드와 문서의 처리 방식은 다릅니다. 코드는 tree-sitter로 로컬에서 파싱하지만, 문서나 이미지 같은 비정형 자료의 의미를 추출하려면 에이전트나 설정한 모델 백엔드가 필요할 수 있습니다. 따라서 “Graphify는 항상 LLM을 사용하지 않는다”라고 쓰기보다, 코드 그래프 생성은 LLM 없이 가능하고 비정형 자료의 의미 추출은 별도 모델을 사용할 수 있다고 이해하는 편이 정확합니다.

코드 위에 설계 문서와 스키마를 연결하면 “이 함수가 무엇을 호출하나?”에서 질문이 끝나지 않습니다. “이 코드는 어떤 결정 문서와 테이블에 연결되나?”까지 같은 그래프에서 따라갈 수 있습니다.

## 8. 왜 주목받나

Graphify는 별도의 벡터 DB나 Neo4j 서버를 먼저 준비하지 않고 `graph.json`을 만들 수 있습니다. `graphify-out/`을 저장소에 커밋하면 팀이 같은 코드 지도를 공유하고, MCP 서버를 붙이면 각자의 코딩 에이전트에서 같은 그래프를 조회할 수 있습니다.

2026년 8월 저장소 README는 Claude Code, Cursor, Codex, Gemini CLI, GitHub Copilot 등을 포함한 20개 이상의 코딩 어시스턴트를 지원한다고 안내하고, YC S26 배지를 표시하고 있습니다. 특정 에디터에 묶이지 않은 코드 그래프라는 점이 Graphify의 사용 범위를 넓힙니다.

## 9. 벤치마크와 한계

Graphify 저장소의 `BENCHMARKS.md`는 2026년 7월 5일 기준 측정 결과를 공개하고 있습니다. 같은 모델과 예산을 사용한 자체 하네스에서 다음 수치를 보고합니다.

- LOCOMO recall@10: `0.497`
- LOCOMO QA accuracy: `45.3%`
- LongMemEval-S QA accuracy: `76%`
- ERPNext 코드 질의 key-fact coverage: grep/read 기준 `70.8%`, Graphify 사용 시 `82.0%`
- 그래프 생성 LLM credits: `0`

이 수치는 Graphify 저장소가 공개한 자체 측정 결과입니다. 벤치마크의 데이터셋, 모델, 평가자와 비용 계산 방식이 함께 제시되어 있다는 점은 확인할 수 있지만, 제3자 재현 결과와는 구분해서 읽어야 합니다. README의 표현을 그대로 성능 보증처럼 받아들이기보다, 내 저장소에서 같은 질문을 던졌을 때 어떤 근거가 나오는지 확인하는 편이 좋습니다.

사용할 때는 다음 한계도 고려해야 합니다.

- 그래프가 커질수록 `graph.html`에서 전체 구조를 한 번에 보는 방식은 어려워집니다. 큰 저장소에서는 `query`, `path`, `explain`으로 범위를 줄이는 편이 실용적입니다.
- 기본 `graph.json` 용량 상한은 512MiB이며 `GRAPHIFY_MAX_GRAPH_BYTES`로 조정할 수 있습니다.
- 코드 외 자료를 그래프에 넣을 때는 모델 백엔드와 API 키가 필요할 수 있습니다.
- 코드가 바뀐 뒤에는 `graphify update ./src`를 실행해 그래프를 최신 상태로 유지해야 합니다.
- `INFERRED` 엣지는 소스에 문자열 그대로 적힌 관계와 다르므로, 중요한 변경 전에 원문과 줄 번호를 다시 확인해야 합니다.

## 정리

Graphify는 코드 검색을 임베딩의 유사도 문제로만 풀지 않고, 코드에 실제로 적힌 호출과 임포트 관계를 그래프로 저장합니다. 그래서 “비슷한 코드를 찾아 줘”보다 “이 엔드포인트에서 저장소까지 어떤 경로를 거쳐 가나” 같은 질문에 맞습니다.

코드 그래프를 만드는 과정은 로컬 AST 파싱으로 처리하고, 결과는 `graph.json` 하나로 공유할 수 있습니다. 작은 프로젝트에서는 `graph.html`로 구조를 둘러보고, 규모가 커지면 `path`, `explain`, MCP 질의로 필요한 부분만 확인하면 됩니다.

Graphify를 코드베이스에 적용한다면 먼저 전체 문서화를 시도하기보다, 변경이 잦고 호출 관계를 자주 확인하는 저장소 하나에 `/graphify .`를 실행해 보는 것이 좋습니다. 그래프가 실제 질문에 어떤 근거를 돌려주는지 확인한 뒤, ADR과 스키마를 연결하는 범위를 넓히면 됩니다.

## 추가: CodeGraph와 비교해 보기

Graphify와 비슷하게 코드베이스를 그래프로 다루는 도구로 [CodeGraph](https://github.com/colbymchenry/codegraph)도 있습니다. CodeGraph는 tree-sitter 기반 AST parsing으로 소스 코드를 읽고, symbol·call graph·import 관계를 그래프로 저장합니다.

- SQLite 기반 local-first 구조로 동작합니다.
- MCP server를 제공해 Claude Code, Cursor, Codex, Gemini CLI 등과 연결할 수 있습니다.
- impact analysis와 caller/callee tracing을 지원합니다.

README 벤치마크 기준으로는 tool calls가 약 70%, token usage가 약 57% 감소했다고 소개합니다. 저장소와 질문, 모델에 따라 수치는 달라질 수 있지만, 파일을 하나씩 읽으며 구조를 다시 만드는 대신 그래프에서 필요한 관계를 바로 조회한다는 점은 Graphify와 닮았습니다.

## 참고

- [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify)
- [Graphify Quickstart](https://docs.graphify.com/open-source/quickstart)
- [Graphify CLI reference](https://docs.graphify.com/reference/overview)
- [How Graphify builds a code knowledge graph](https://docs.graphify.com/concepts/architecture)
- [Graphify Benchmarks](https://github.com/Graphify-Labs/graphify/blob/v8/BENCHMARKS.md)
- [CodeGraph](https://github.com/colbymchenry/codegraph)

{% endraw %}
