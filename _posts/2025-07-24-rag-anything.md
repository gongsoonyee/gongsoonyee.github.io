---
layout: post
title: "[논문리뷰] RAG-Anything: 표와 그림까지 검색하는 멀티모달 RAG"
date: 2025-07-24 12:00:00 +0900
description: "LightRAG 기반의 오픈소스 멀티모달 RAG 프레임워크 RAG-Anything이 문서를 파싱하고 표·그림·수식을 지식 그래프에 연결하는 방식을 정리하고, LightRAG 논문을 넣어 실행한 사례와 벤치마크 결과를 살펴봤습니다."
categories: [ AI, Research ]
tags: [ LLM, 자연어 처리, 논문, 연구, 오픈소스 ]
image: assets/images/2025-07-24-rag-anything/screen.png
---

2025년 7월 24일 · @gongsoonyee

![RAG-Anything GitHub 저장소의 소개 배너]({{ '/assets/images/2025-07-24-rag-anything/screen.png' | relative_url }})

기술교류회에서 RAG-Anything을 주제로 발표한 내용을 정리했습니다. 발표 자료는 [PDF]({{ '/assets/files/2025-07-24-rag-anything/rag-anything-tech-exchange-250724.pdf' | relative_url }})로 볼 수 있습니다.

## 들어가며

논문을 읽다 보면 결론은 본문에 있고, 그 결론을 뒷받침하는 숫자는 몇 페이지 앞의 표에 있습니다. “제안한 방법이 기존 방법보다 얼마나 나았나?”라는 질문에 답하려면 해당 실험을 찾고, 표에서 데이터셋과 평가 지표가 일치하는 칸까지 읽어야 합니다. PDF에서 뽑은 본문만 인덱싱했다면 검색은 실험 설명을 찾는 데서 멈출 수 있습니다.

RAG(Retrieval-Augmented Generation, 검색 증강 생성)는 질문과 관련된 외부 자료를 먼저 찾고, 언어 모델이 그 자료를 바탕으로 답하게 하는 방식입니다. 홍콩대 HKUDS가 공개한 RAG-Anything은 LightRAG를 기반으로 이 검색 범위를 텍스트에서 이미지, 표, 수식까지 넓힌 오픈소스 프레임워크입니다. 표와 그림을 검색할 수 있도록 설명을 만들고, 문서 본문에 등장하는 개념과도 연결합니다. 이 연결이 어떻게 만들어지고 실제 답변에서 어디까지 도움이 되는지 살펴봤습니다. ([GitHub](https://github.com/HKUDS/RAG-Anything), [기술 보고서](https://arxiv.org/abs/2510.12323))

## PDF에서 본문만 검색하면 무엇이 빠지나

일반적인 벡터 검색 기반 RAG는 문서를 청크로 나누고 각 청크의 임베딩을 저장합니다. 질문이 들어오면 질문 임베딩과 가까운 청크를 찾아 모델에 전달합니다. 그림이나 표를 검색할 때도 이 흐름을 활용할 수 있습니다. 멀티모달 임베딩 모델로 텍스트와 이미지를 같은 벡터 공간에 넣거나, 이미지를 요약한 뒤 그 설명을 본문과 함께 텍스트 임베딩하는 방식입니다.

멀티모달 임베딩은 텍스트 질의로 이미지 후보를 찾을 수 있게 해 줍니다. 이미지 요약을 쓰는 방식은 기존 텍스트 검색 파이프라인을 그대로 활용하기 쉽습니다. 다만 유사도 점수만으로는 그림이 어느 실험의 결과인지 알기 어렵고, 요약 과정에서는 범례나 축의 단위 같은 세부 정보가 빠질 수 있습니다. 학습률을 정의한 수식, 실험 조건을 설명한 본문, 결과를 담은 표가 서로 다른 페이지에 있다면 세 요소를 한 질문의 근거로 묶어야 합니다. RAG-Anything은 이 문제를 문서 파싱, 모달별 분석, 지식 그래프 구축, 하이브리드 검색으로 나눠 다룹니다. ([기술 보고서 §1–2](https://arxiv.org/pdf/2510.12323#page=2), [PyTorchKR](https://discuss.pytorch.kr/t/rag-anything-rag-feat-hkuds/9976))

## 문서를 요소 단위로 파싱한다

첫 단계는 페이지에서 제목과 본문, 이미지, 표, 수식이 차지하는 영역을 구분하는 일입니다. 보고서의 실험과 아래 실행 사례에서는 MinerU를 썼습니다. 파서가 반환한 `content_list`에는 각 항목의 유형과 페이지 위치가 들어갑니다. 프레임워크는 이 목록에서 본문 텍스트를 LightRAG에 넘기고, 나머지 요소는 종류에 맞는 프로세서에 전달합니다. 코드를 따라가려면 `raganything/parser.py`에서 파일 입력과 파싱 결과를 보면 됩니다. ([기술 보고서 §2.1](https://arxiv.org/pdf/2510.12323#page=3), [GitHub 파서 코드](https://github.com/HKUDS/RAG-Anything/blob/main/raganything/parser.py))

| 문서 요소 | 파싱 단계에서 확보하는 정보 | 이후 활용 |
| --- | --- | --- |
| 텍스트 | 본문 문자열, 제목 수준, 페이지 위치 | 청크를 만들고 본문에서 개념과 관계를 추출한다 |
| 이미지 | 이미지 경로, 캡션, 주석 | 그림을 설명하고 검색 결과에서 원본을 다시 불러온다 |
| 표 | 행과 열을 담은 표 본문, 캡션, 각주 | 값과 지표, 비교 조건을 함께 해석한다 |
| 수식 | 수식 문자열과 LaTeX 표현 | 기호와 계산식이 문서에서 하는 역할을 설명한다 |

입력 형식은 PDF 외에 Office 문서, 이미지, TXT·Markdown 등으로 넓힐 수 있습니다. 사용하는 파서와 설치한 의존성에 따라 지원 범위가 달라집니다. 예를 들어 MinerU로 Office 문서를 처리하는 흐름에서는 LibreOffice로 PDF를 만들어 파싱합니다. 다른 파서로 만든 결과가 이미 있다면 `insert_content_list()`에 항목 목록을 직접 넘길 수도 있습니다. ([GitHub의 문서 형식과 직접 삽입 안내](https://github.com/HKUDS/RAG-Anything))

## 표와 그림에 주변 문맥을 붙인다

“두 방법을 비교한 성능 표”라는 설명만으로는 검색 결과를 고르기 어렵습니다. 어떤 데이터셋에서 비교했는지, 수치가 승률인지 정확도인지, 집계에서 빠진 항목이 있는지에 따라 표의 의미가 달라집니다. 이런 정보는 표 자체뿐 아니라 캡션, 각주, 앞뒤 본문에도 들어 있습니다.

`modalprocessors.py`의 `ContextExtractor`는 현재 요소의 페이지 번호나 콘텐츠 목록 안의 위치를 이용해 주변 문맥을 가져옵니다. `ContextConfig`로 몇 페이지나 몇 항목까지 볼지, 문맥에 쓸 최대 토큰 수와 제목·캡션 포함 여부를 조절합니다. 인접 페이지를 함께 읽으면 떨어져 있는 실험 조건을 가져올 수 있고, 청크 단위로 범위를 좁히면 같은 페이지에 있는 관련 없는 표나 문단이 끼어드는 일을 줄일 수 있습니다. ([문맥 처리 설정](https://github.com/HKUDS/RAG-Anything/blob/main/docs/context_aware_processing.md))

| 프로세서 | 모델에 전달하는 내용 |
| --- | --- |
| `ImageModalProcessor` | 이미지 파일을 Base64로 인코딩해 비전 모델에 보내고, 캡션과 주변 문맥을 함께 준다 |
| `TableModalProcessor` | 표 본문과 캡션, 각주, 주변 문맥을 프롬프트에 담는다 |
| `EquationModalProcessor` | 수식 문자열과 LaTeX 같은 형식 정보, 주변 문맥을 함께 사용한다 |

세 프로세서는 `BaseModalProcessor`를 기반으로 합니다. 기술 보고서에서는 모달별 분석 결과를 두 형태로 만듭니다. 하나는 검색과 답변에 사용할 **상세 설명**이고, 다른 하나는 그래프 노드로 사용할 **엔티티 요약**입니다. 표를 예로 들면 상세 설명에는 비교한 방법과 평가 지표가 들어가고, 엔티티 요약은 그 표를 나타내는 노드의 이름과 설명으로 쓰입니다. ([기술 보고서 §2.2](https://arxiv.org/pdf/2510.12323#page=4), [GitHub 모달 처리 코드](https://github.com/HKUDS/RAG-Anything/blob/main/raganything/modalprocessors.py))

## 두 종류의 지식 그래프를 합친다

LightRAG는 본문 청크에서 엔티티와 관계를 추출합니다. 논문이라면 방법 이름, 데이터셋, 평가 지표 등이 노드가 될 수 있습니다. RAG-Anything은 이미지, 표, 수식도 엔티티로 만들고, 그 요소의 설명에서 추출한 개념을 연결합니다. 구현 예시에서 `belongs_to` 관계는 설명에서 추출한 엔티티가 어떤 표나 그림에 속하는지 나타냅니다. 예를 들어 ‘포괄성’ 지표에서 ‘RAG 시스템 성능 비교표’로 이어지는 경로가 생깁니다.

기술 보고서에서는 이 두 그래프를 엔티티 이름을 기준으로 정렬하고 통합합니다. 통합 그래프에는 본문에서 나온 관계와 표·그림·수식에서 나온 관계가 함께 들어 있습니다. 여기에 엔티티, 관계, 청크의 임베딩을 저장해 벡터 검색도 할 수 있게 합니다. 결과적으로 한 표를 표의 설명과 질문의 의미가 비슷해서 찾을 수도 있고, 표와 연결된 실험이나 평가 지표를 따라가다 찾을 수도 있습니다. ([기술 보고서 §2.2](https://arxiv.org/pdf/2510.12323#page=4), [LightRAG 논문](https://arxiv.org/abs/2410.05779))

## 질문이 들어오면 그래프와 벡터를 어떻게 쓰나

LightRAG의 검색 흐름을 보면 질문에서 세부 엔티티에 가까운 저수준 키워드와 상위 주제에 가까운 고수준 키워드를 뽑습니다. “Legal 데이터셋에서 포괄성 평가 결과를 알려줘”라는 질문에서 ‘Legal’과 ‘포괄성’은 구체적인 검색 단서이고, ‘RAG 방법 간 성능 비교’는 그 질문이 속한 주제에 가깝습니다. 원래 질문을 임베딩해 텍스트 청크를 직접 찾는 경로도 있습니다. ([LightRAG 논문](https://arxiv.org/abs/2410.05779), [LightRAG 검색 모드](https://github.com/HKUDS/LightRAG))

| 검색 경로 | 검색에 쓰는 단서 | 찾는 대상 |
| --- | --- | --- |
| 엔티티 검색 | 저수준 키워드 `ll_keywords` | 관련 엔티티와 그 주변 관계 |
| 관계 검색 | 고수준 키워드 `hl_keywords` | 주제와 관련된 관계와 연결된 엔티티 |
| 청크 벡터 검색 | 원래 질문의 임베딩 | 질문과 의미가 가까운 청크 |

LightRAG의 `local`은 엔티티 중심, `global`은 관계 중심 검색 모드입니다. `hybrid`는 이 두 경로를 합치고, `mix`는 여기에 청크 벡터 검색도 더합니다. RAG-Anything 기술 보고서에서 말하는 **크로스모달 하이브리드 검색**은 더 넓은 설계 개념입니다. 그래프 이웃을 따라 얻은 후보와 임베딩으로 찾은 후보를 합친 뒤, 그래프 구조와 유사도, 질문에 등장한 ‘표’나 ‘그림’ 같은 단서까지 반영해 순위를 매깁니다. ([LightRAG 검색 모드](https://github.com/HKUDS/LightRAG), [기술 보고서 §2.3](https://arxiv.org/pdf/2510.12323#page=5))

검색이 끝나면 청크와 엔티티, 관계 설명이 답변의 근거로 들어갑니다. 비전 언어 모델(VLM)을 연결한 상태에서 검색 결과에 이미지 경로가 있으면, RAG-Anything은 원본 이미지를 읽어 텍스트 근거와 함께 모델에 전달할 수 있습니다. 텍스트 설명은 후보를 찾는 데 쓰이고, 원본 그림은 답변 시점에 축 눈금이나 범례를 확인하는 데 쓰입니다. 질문 자체에 표나 수식이 포함돼 있다면 `aquery_with_multimodal()`로 해당 데이터를 함께 넘기는 방법도 있습니다. ([기술 보고서 §2.4](https://arxiv.org/pdf/2510.12323#page=6), [GitHub 질의 예제](https://github.com/HKUDS/RAG-Anything#5-query-options))

## LightRAG 논문을 넣어보면

예제 입력은 16쪽짜리 LightRAG 논문입니다. MinerU로 문서를 분석하고, 본문을 처리할 언어 모델과 이미지를 읽을 비전 모델, 검색에 사용할 임베딩 모델을 연결합니다. GitHub 예제의 `process_document_complete()`가 파싱과 인덱싱을 수행하고, 이후 `aquery()`로 문서에 질문합니다. 저장소의 예제 스크립트로도 같은 흐름을 실행할 수 있습니다. 아래 명령은 `uv`와 API 키를 준비하고, 논문 PDF를 저장소 디렉터리에 `lightrag.pdf`로 내려받은 경우의 예입니다. 예제 스크립트는 `LLM_BINDING_API_KEY`에서 키를 읽습니다. ([LightRAG 논문 PDF](https://arxiv.org/pdf/2410.05779), [GitHub 예제 코드](https://github.com/HKUDS/RAG-Anything/blob/main/examples/raganything_example.py))

```bash
git clone https://github.com/HKUDS/RAG-Anything.git
cd RAG-Anything
uv sync --python 3.13
# lightrag.pdf를 이 디렉터리에 두고 LLM_BINDING_API_KEY를 설정한다.
uv run python examples/raganything_example.py lightrag.pdf --parser mineru
```

실행 사례에서는 MinerU가 121개 블록을 추출했습니다. `output/`에는 추출 이미지와 콘텐츠 목록 JSON, 레이아웃을 확인할 수 있는 PDF 등이 생겼습니다. `rag_storage/`에는 GraphML 파일과 청크·엔티티·관계의 벡터 저장 파일이 생겼습니다. 파싱 결과를 보면 표나 그림이 빠졌는지 알 수 있고, 그래프를 보면 추출된 요소가 문서의 어떤 개념과 연결됐는지 확인할 수 있습니다.

| 추출 요소 | 개수 | 지식 그래프에서 확인한 예 |
| --- | ---: | --- |
| 텍스트 | 107 | 엔티티·관계 추출, 이중 수준 검색 |
| 이미지 | 6 | 그래프 기반 텍스트 인덱싱 도식 |
| 표 | 6 | RAG 시스템 성능 비교표 |
| 수식 | 2 | 그래프 구조를 생성하는 수식 |
| **합계** | **121** | |

실행 사례에서는 LightRAG 서버로 인덱스를 열었습니다. 웹 UI를 사용하려면 `lightrag-hku[api]`를 설치하고, 서버의 작업 경로와 임베딩 설정을 인덱스를 만들 때 사용한 값에 맞춥니다. `lightrag-server`로 실행하면 `Knowledge Graph` 탭에서 노드와 연결 관계를 보고, `Retrieval` 탭에서 질문을 보낼 수 있습니다. ([LightRAG 웹 UI](https://github.com/HKUDS/LightRAG))

“LightRAG의 핵심 구성 요소를 설명해 달라”는 질문에 데모는 이중 수준 검색, 그래프 기반 인덱싱, 검색 결과를 활용한 답변 생성, 증분 업데이트를 정리했습니다. 다만 논문에서 질의응답 사례로 다룬 영화 추천을 LightRAG 자체의 개발 목적인 것처럼 소개하기도 했습니다. 문서 안에서 어떤 역할을 하는 정보인지까지 구분해야 하는 이유입니다. ([LightRAG 논문 사례 연구](https://arxiv.org/pdf/2410.05779#page=9))

표의 점수를 중심으로 성능을 비교해 달라는 질문에서도 비슷한 문제가 드러났습니다. 데모 답변은 Legal 데이터셋의 포괄성 지표에서 LightRAG 83.6%, NaiveRAG 16.4%, GraphRAG 51.6%를 제시했습니다. 원본 표는 방법을 두 개씩 비교하고, 각 묶음에 LightRAG의 승률을 따로 기록합니다. ([LightRAG 논문 표 1](https://arxiv.org/pdf/2410.05779#page=7))

| 비교 대상 | 비교 대상 승률 | 같은 비교에서의 LightRAG 승률 |
| --- | ---: | ---: |
| NaiveRAG | 16.4% | 83.6% |
| GraphRAG | 48.4% | 51.6% |

51.6%는 GraphRAG와 비교했을 때 **LightRAG가 기록한 승률**입니다. GraphRAG의 승률은 48.4%입니다. 답변에 나온 숫자는 모두 원본 표에 있지만, 51.6%가 어느 열에 속하는지 잘못 짚었습니다. 표를 검색하는 것과 행·열을 맞춰 정확히 읽는 것이 서로 다른 문제임을 보여주는 사례입니다.

## 숫자로 보는 성능 차이

기술 보고서의 평가는 두 가지 문서 질의응답 벤치마크에서 진행됐습니다. DocBench는 학술, 금융, 정부, 법률, 뉴스 분야 문서 229개와 질문 1,102개로 구성됩니다. MMLongBench는 긴 문서의 이해에 초점을 맞추며 7개 유형의 문서 135개와 질문 1,082개를 포함합니다. 실험은 MinerU로 문서를 파싱하고, 비교 방법에 GPT-4o-mini를 사용했습니다. 검색 파이프라인에는 `text-embedding-3-large` 임베딩과 `bge-reranker-v2-m3` 리랭커를 사용했습니다. ([기술 보고서 §3.1](https://arxiv.org/pdf/2510.12323#page=7), [PyTorchKR 실험 정리](https://discuss.pytorch.kr/t/rag-anything-rag-feat-hkuds/9976))

| 방법 | DocBench 전체 | DocBench 텍스트 질문 | DocBench 멀티모달 질문 | DocBench 답변 불가 질문 | MMLongBench 전체 |
| --- | ---: | ---: | ---: | ---: | ---: |
| GPT-4o-mini | 51.2% | 61.0% | 43.8% | 49.6% | 33.5% |
| LightRAG | 58.4% | 85.0% | 59.7% | 46.8% | 38.9% |
| MMGraphRAG | 61.0% | 67.6% | 66.0% | **60.5%** | 37.7% |
| **RAG-Anything** | **63.4%** | **85.0%** | **76.3%** | 46.0% | **42.8%** |

DocBench의 텍스트 질문에서 LightRAG와 RAG-Anything은 모두 85.0%였습니다. 멀티모달 질문에서는 59.7%에서 76.3%로 16.6%p 차이가 났습니다. 반면 문서만으로 답할 수 없는 질문에서는 RAG-Anything이 46.0%였고, 비교 방법 중 MMGraphRAG가 60.5%로 가장 높았습니다. 멀티모달 근거를 찾는 능력과 근거가 부족할 때 답변을 보류하는 능력을 따로 평가할 필요가 있습니다. ([기술 보고서 표 2·3](https://arxiv.org/pdf/2510.12323#page=8))

문서 길이별 결과에서도 차이가 드러났습니다. DocBench의 101~200쪽 구간에서 RAG-Anything은 68.2%, MMGraphRAG는 54.6%였고, 보고서의 200쪽 이상 구간에서는 각각 68.8%와 55.0%였습니다. MMLongBench에서도 MMGraphRAG 대비 격차는 51~100쪽 구간에서 9.3%p, 101~200쪽 구간에서 7.9%p였습니다. 근거가 여러 페이지에 흩어진 긴 문서에서 이 설계가 어디에 도움이 되는지 보여줍니다. ([기술 보고서 그림 2](https://arxiv.org/pdf/2510.12323#page=9))

| DocBench 구성 변경 실험 | 전체 정확도 | 멀티모달 질문 |
| --- | ---: | ---: |
| 그래프를 구성하지 않고 청크만 검색 | 60.0% | 66.2% |
| 그래프 검색을 유지하고 리랭커 제거 | 62.4% | 74.7% |
| 전체 구성 | 63.4% | 76.3% |

청크만 검색하는 구성과 전체 구성의 차이는 전체 질문에서 3.4%p, 멀티모달 질문에서 10.1%p였습니다. 리랭커를 뺀 구성과 전체 구성의 차이는 각각 1.0%p, 1.6%p였습니다. 이 실험에서는 청크 검색만 남겼을 때 정확도가 가장 크게 떨어졌습니다. ([기술 보고서 표 4](https://arxiv.org/pdf/2510.12323#page=9))

## 맺으며

RAG-Anything은 문서에서 근거를 찾는 경로를 넓힙니다. 표와 그림을 본문의 개념과 연결해 두면 사용자가 정확한 표 제목이나 번호를 몰라도 관련 자료에 도달할 수 있습니다.

실제 문서에 적용한다면 근거가 있는 페이지를 찾았는지, 표의 행과 열을 맞췄는지, 문서로 답할 수 없는 질문을 구분했는지를 각각 볼 만합니다. 검색 결과에 올바른 표가 들어왔는데도 답변이 틀렸다면 표의 구조를 어떻게 전달하고 읽게 할지부터 살펴볼 수 있습니다.

## 참고자료

- [기술교류회 발표 자료 (PDF)]({{ '/assets/files/2025-07-24-rag-anything/rag-anything-tech-exchange-250724.pdf' | relative_url }})
- [HKUDS/RAG-Anything GitHub 저장소](https://github.com/HKUDS/RAG-Anything)
- [RAG-Anything: All-in-One RAG Framework 기술 보고서](https://arxiv.org/abs/2510.12323)
- [LightRAG: Simple and Fast Retrieval-Augmented Generation](https://arxiv.org/abs/2410.05779)
- [PyTorchKR의 RAG-Anything 소개](https://discuss.pytorch.kr/t/rag-anything-rag-feat-hkuds/9976)
