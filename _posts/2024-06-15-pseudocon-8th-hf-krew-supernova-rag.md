---
layout: post
title: "[스터디] 8th PseudoCon 핸즈온 세션 'Hugging Face를 활용한 Supernova RAG' 정리"
date: 2024-06-15 12:00:00 +0900
description: "8번째 가짜연구소 컨퍼런스(8th PseudoCon)의 시간표와 Hugging Face KREW 핸즈온 세션을 정리했습니다. Inference Endpoints로 모델을 배포하는 방법, 한국어 Transformers 문서로 만드는 Naive RAG, Multi-Query와 문맥 압축, 재정렬, Reranker, BM25 결합 검색을 노트북 순서대로 적었습니다."
categories: [ AI ]
tags: [ Hugging Face, LLM, 자연어 처리, 대회·행사 ]
image: assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/pseudocon-8th-poster.jpg
---

2024년 6월 15일 · @gongsoonyee

## 들어가며

개인적으로 재밌게 참여했던 Hugging Face Inference Endpoints RAG 핸즈온 세션 내용 관련해서 정리해보고자 합니다.

2024년 6월 15일 Microsoft 광화문에서 8번째 가짜연구소 컨퍼런스(8th PseudoCon)가 열렸습니다. 주제는 "AI 파도속에서 나만의 북극성 찾기"였습니다. Hugging Face KREW 김하림 님이 맡은 핸즈온 세션은 "Hugging Face를 활용한 Su-Su-Su-Supernova RAG"였고, Inference Endpoints로 모델을 배포한 뒤 LangChain으로 Naive RAG와 Advanced Retriever를 만드는 순서였습니다. 노트북에 실행 결과가 저장되어 있어서, 코드와 저장된 출력을 나란히 놓고 단계마다 검색 결과가 어떻게 달라지는지 봤습니다.

| 항목 | 내용 |
|---|---|
| 행사 | 8th PseudoCon (8번째 가짜연구소 컨퍼런스) |
| 주제 | AI 파도속에서 나만의 북극성 찾기 |
| 일시 | 2024년 6월 15일 13시 (등록은 12시부터) |
| 장소 | Microsoft 광화문 |
| 정리한 세션 | 핸즈온, 김하림(Hugging Face KREW), 15:00~16:00 |

## 1. 8th PseudoCon 시간표

![8th PseudoCon 시간표. 13시 키노트와 초청 발표 5편, 15시부터 제주에서 핸즈온과 Demo Booth, 동해와 독도에서 Contributed Talk 4편, 캔틴에서 네트워킹 세션이 열렸습니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/pseudocon-8th-timetable.jpg' | relative_url }})

13시 키노트부터 15시까지는 발표가 20분씩 이어졌습니다.

| 시간 | 구분 | 발표자 | 제목 |
|---|---|---|---|
| 13:00~13:20 | Keynote | 김찬란(SK텔레콤) | 우연한 혁명가들 |
| 13:20~13:40 | Invited Talk | 서승원(Google Cloud) | GenAI의 생존 방안 - '플랫폼 업고 튀어' |
| 13:40~14:00 | Invited Talk | 김병준(AWS) | 쇄빙선의 선장처럼 - 클라우드/AI 교육의 개척자 되기 |
| 14:00~14:20 | Invited Talk | 김동욱(SHIFTUP) | 게임 회사에서 느끼는 Stable diffusion의 한계 |
| 14:20~14:40 | Invited Talk | 이재훈(스캐터랩) | 우당탕탕 멀티모달 기술로 AI 채팅 서비스 만들기 |
| 14:40~15:00 | Invited Talk | 장동욱(카카오) | 오픈소스와 함께 성장하기 |

15시부터는 공간마다 다른 프로그램이 열렸습니다.

| 공간 | 15시 이후 일정 |
|---|---|
| 제주 | 핸즈온(15:00~16:00), Demo Booth(16:20~18:00) |
| 동해, 독도 | Contributed Talk 4편(15:20~16:40). 17시부터 동해에서는 마법학교, 독도에서는 A.M.A.(전문가와 함께하는 Q&A 세션) |
| 캔틴 | 딴짓하기(13:00~15:00), 네트워킹 세션(15:00~18:00) |

Contributed Talk 4편의 발표자와 제목입니다.

- 고동근(에임퓨처), [CVPRw'24] DiffInject: Revisiting Debias via Synthetic Data Generation using Diffusion-based Style Injection
- 김진수(프린스턴), [AI in Nuclear Fusion] Bridging the Gap between Science and Engineering
- 박진호(현대자동차), (내맘대로 생각해 본) 자율주행 최신 뉴스
- 박상호(삼성서울병원), 가짜연구소 프로젝트: 임상과 관찰에서 풀어낸 인과의 법칙

## 2. 핸즈온 세션 구성

노트북 첫머리에 적힌 세션 목표입니다.

1. Hugging Face Inference Endpoints로 Hub에 있는 모델을 호스팅하는 방법을 배웁니다.
2. 오픈 모델로 End-to-End RAG 파이프라인을 직접 구현합니다.
3. 기초적인 Naive RAG부터 논문 기반의 Advanced RAG까지 단계별로 학습합니다.

진행 시간은 약 40분이 목표였고, 준비물은 노트북과 구글 계정이었습니다. 실습 환경은 Colab의 Python 3.10.12이며, 첫 셀에서 패키지를 설치합니다. 설치하는 데 2~3분 걸립니다.

```python
!pip install -q langchain langchain-community langchain-core unstructured sentence_transformers faiss-cpu openai selenium pypdf pacmap plotly_express nbformat rank_bm25 kiwipiepy
```

설치 명령에 버전이 고정되어 있지 않습니다. 노트북의 저장 출력에도 `HuggingFaceEmbeddings` 사용 중단 경고가 남아 있어서, 다시 실행할 때는 Python과 패키지 버전, 모델 이름을 함께 기록해 두어야 결과를 비교할 수 있습니다.

실습은 세 구간으로 나뉩니다.

| 구간 | 사용하는 자료 | 확인하는 결과 |
|---|---|---|
| 모델 직접 호출 | 배포한 엔드포인트 주소와 토큰 | 응답의 `generated_text` |
| Naive RAG | 한국어 Transformers 문서 18편, KR-SBERT 임베딩 | 검색된 문단과 답변 대조 |
| Advanced Retriever | 새 세션, LLM Agents 웹 문서 1편 | 같은 질문에서 후보 문서와 순위 비교 |

## 3. Inference Endpoints 모델 배포

Inference Endpoints는 Hugging Face가 관리하는 모델 배포 서비스입니다. Hub에 있는 거의 모든 모델을 배포할 수 있고, 커스텀 컨테이너 이미지를 쓸 수 있으며, GPU를 포함한 인스턴스를 고를 수 있습니다.

### 3.1 Mantis 사례의 배포 단계, 지연 시간, 비용

세션에서는 Mantis의 Matthew Upson이 쓴 "Why we're switching to Hugging Face Inference Endpoints, and maybe you should too"를 인용했습니다. 2023년 2월 15일에 Medium에 처음 올라왔고 Hugging Face 블로그에 게스트 글로 실린 사용 사례입니다. 서비스를 제공하는 회사의 블로그에 실린 글이고 수치도 2023년 2월 기준이라서, 지금의 견적이나 응답 속도로 받아들이면 안 됩니다.

![ECS에 배포할 때의 6단계와 Inference Endpoints를 쓸 때의 3단계 비교. API 작성, 컨테이너 포장, ECR 업로드, ECS 배포가 Inference Endpoints 배포 한 단계로 줄어듭니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/inference-endpoints-deploy-steps.jpg' | relative_url }})

Mantis는 원래 FastAPI로 API를 만들고 Docker 컨테이너로 감싸 AWS ECS에 올렸습니다. Inference Endpoints로 옮긴 뒤에는 모델을 Hub에 올리고 배포하는 단계만 남았습니다.

지연 시간은 RoBERTa를 미세 조정한 텍스트 분류 모델에 레플리카 1개, 동시 연결 1개로 요청 1,000건을 보내 측정했습니다. 괄호 안은 테스트를 끝내는 데 걸린 시간(초)입니다.

| size | vCPU | Memory (GB) | ECS (ms) | Inference Endpoints (ms) |
|---|---|---|---|---|
| small | 1 | 2 | - | 약 296 |
| medium | 2 | 4 | - | 156 ± 51 (158초) |
| large | 4 | 8 | 약 200 | 80 ± 30 (80초) |
| xlarge | 8 | 16 | - | 43 ± 31 (43초) |

ECS 수치는 large 행에만 있어서 직접 비교할 수 있는 크기는 large뿐입니다. large 엔드포인트의 가장 느린 응답은 108ms였습니다.

비용 표에는 차액 열이 없어서 직접 계산해 넣었습니다.

| size | ECS | Inference Endpoints | 차액 | 원문의 % diff |
|---|---|---|---|---|
| small | $33.18 | $43.80 | $10.62 | 0.24 |
| medium | $60.38 | $87.61 | $27.23 | 0.31 |
| large | $114.78 | $175.22 | $60.44 | 0.34 |
| xlarge | $223.59 | $350.44 | $126.85 | 0.5 |

원문은 비용이 24%에서 50% 늘어난다고 적었습니다. 직접 계산해 보면 small, medium, large 행의 % diff는 차액을 Inference Endpoints 금액으로 나눈 값입니다. xlarge 행은 같은 방식으로 계산하면 0.36이 나와서 표의 0.5와 맞지 않습니다. ECS 금액을 분모로 잡은 증가율은 small부터 순서대로 32%, 45%, 53%, 57%입니다. 그래서 비율보다 금액으로 읽는 편이 안전합니다. large 인스턴스의 월 차액은 60.44달러입니다.

원문 저자는 MLOps 전담 팀이 없는 상황이라 API와 컨테이너를 관리하는 시간을 줄이는 값으로 이 차액을 받아들였습니다. ML 마이크로서비스를 수백 개 배포한다면 다시 따져 봐야 한다는 말과, ECS 금액에는 데이터 전송 비용과 ECR 비용이 빠져 있다는 단서도 원문에 있습니다.

### 3.2 엔드포인트 생성 절차

1. Hub 저장소 ID와 엔드포인트 이름을 입력합니다.
2. 클라우드, 리전, 인스턴스를 고릅니다.
3. 요청이 없을 때 레플리카를 0으로 줄일지(Automatic Scale-to-Zero) 정합니다.
4. 보안 수준을 Protected, Public, Private 중에서 고릅니다.
5. Advanced configuration에서 레플리카 자동 스케일링, 태스크, 리비전, 프레임워크, 컨테이너 유형을 설정합니다.
6. Create Endpoint를 누르고 엔드포인트가 실행될 때까지 기다립니다. 초기화에는 모델 크기에 따라 보통 1~5분 걸립니다.
7. Overview의 Playground에서 짧은 입력을 보내 응답을 확인합니다.

![Dedicated Endpoint 생성 화면. yanolja/EEVE-Korean-Instruct-10.8B-v1.0 모델, AWS us-east-1 리전, Nvidia A100 1x GPU 80GB 인스턴스, 15분 동안 요청이 없으면 Scale-to-Zero, 보안 수준 Public이 선택되어 있고 예상 비용은 시간당 4달러입니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/inference-endpoint-create.jpg' | relative_url }})

세션 자료의 예시 화면에서는 `yanolja/EEVE-Korean-Instruct-10.8B-v1.0` 모델을 AWS us-east-1 리전의 Nvidia A100(1x GPU, 80GB) 인스턴스에 올립니다. 예상 비용은 실행 중일 때 시간당 4달러입니다. 15분 동안 요청이 없으면 레플리카가 0으로 줄고, 그동안은 과금되지 않습니다. 다음 요청이 들어오면 다시 올라오는 데 시간이 걸립니다. 보안 수준을 Public으로 두면 인증 없이 인터넷에서 호출할 수 있습니다.

### 3.3 엔드포인트 요청 코드

저장소 ID는 모델을 가리키고, 엔드포인트 URL은 요청을 받는 배포 인스턴스를 가리킵니다. 노트북 원본에는 토큰과 엔드포인트 주소가 코드에 직접 적혀 있습니다. 아래 코드는 그 두 값을 환경변수 `HF_TOKEN`과 `HF_ENDPOINT_URL`에서 읽습니다.

```python
import os
import requests

API_URL = os.environ["HF_ENDPOINT_URL"]
HF_TOKEN = os.environ["HF_TOKEN"]

headers = {
    "Accept": "application/json",
    "Authorization": f"Bearer {HF_TOKEN}",
    "Content-Type": "application/json",
}

def query(payload):
    response = requests.post(API_URL, headers=headers, json=payload)
    return response.json()

output = query({
    "inputs": "Hugging Face에 대해 알려주세요.",
    "parameters": {
        "top_k": 1,
        "top_p": 0.9,
        "temperature": 0.3,
        "max_new_tokens": 256,
    },
})

print(output[0]["generated_text"])
```

저장된 출력은 입력 문장 "Hugging Face에 대해 알려주세요."로 시작하고, `max_new_tokens`를 256으로 두어서 마지막 문장이 중간에 끊겨 있습니다. `output[0]["generated_text"]`는 응답이 JSON 배열일 때만 동작하므로, 오류 응답까지 다루려면 상태 코드와 응답 구조부터 확인해야 합니다.

## 4. RAG 원리

RAG(Retrieval-Augmented Generation, 검색 증강 생성)는 프롬프트 일부에 지식을 넣어 주는 방법입니다. 이렇게 넣은 지식을 컨텍스트라고 부릅니다. 특정 작업에 맞추려고 LLM을 다시 학습시키지 않아도 되고, 계속 바뀌는 정보를 다룰 때 지식의 격차와 환각(hallucination)을 줄일 수 있습니다.

### 4.1 컨텍스트 유무에 따른 답변 차이

같은 엔드포인트에 "신사임당의 남편이 누구인가요?"를 두 번 물었습니다. 두 번째 호출에는 우리역사넷의 문장을 컨텍스트로 붙였습니다.

```python
output = query({
    "inputs": "신사임당의 남편이 누구인가요?",
    "parameters": {"temperature": 0.7},
})

output = query({
    "inputs": """context: [우리역사넷 출처] 신사임당은 중종 17년(1522) 이원수(李元秀)와 결혼하였고, 이선(李璿), 이번(李璠), 이이(李珥), 이우(李瑀)의 네 아들을 두었고, 조대남(趙大男), 윤섭(尹涉), 홍천우(洪天祐)에게 출가한 세 딸을 두었다.
              question: 신사임당의 남편이 누구인가요?""",
    "parameters": {},
})
```

| 호출 | 저장된 답변 |
|---|---|
| 컨텍스트 없음 | "정여립입니다."라고 답한 뒤 바로 다음 줄에서 "신사임당의 남편은 율곡 이이입니다."라고 답함 |
| 컨텍스트 있음 | "신사임당의 남편은 이원수(李元秀)입니다." |

컨텍스트가 없는 호출에서는 모델이 한 답변 안에서 두 사람을 번갈아 댔고, 컨텍스트에 따르면 이이는 신사임당의 아들입니다. 컨텍스트를 붙인 호출에서는 "이원수와 결혼하였고"라는 문장에서 답을 가져왔습니다. 두 호출은 `temperature` 설정도 달라서, 컨텍스트의 효과만 잰 통제 실험으로 볼 수는 없습니다.

여기까지는 사람이 근거 문장을 직접 골라 붙였습니다. 뒤의 실습에서는 근거를 고르는 일을 검색기에 맡깁니다.

### 4.2 RAG 구성 요소

![RAG 처리 과정 그림. 사용자의 질문이 들어오면 인덱싱된 문서에서 관련 청크를 검색하고, 검색된 청크와 질문을 합친 프롬프트로 LLM이 답을 생성합니다. RAG가 없을 때와 있을 때의 답변을 함께 보여 줍니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/rag-process.jpg' | relative_url }})

위 그림은 "Retrieval-Augmented Generation for Large Language Models: A Survey" 논문에 실린 RAG 처리 과정 예시입니다. 질문은 OpenAI CEO 샘 알트먼의 해임과 복귀를 어떻게 평가하느냐는 내용입니다.

| 단계 | 하는 일 | 그림의 예시 |
|---|---|---|
| 인덱싱 | 문서를 청크로 나누고 임베딩으로 바꿔 벡터 데이터베이스에 저장 | 뉴스 문서를 청크와 벡터로 변환 |
| 검색 | 질문과 의미가 가까운 상위 k개 청크를 찾음 | 알트먼의 복귀를 다룬 청크 3개 |
| 생성 | 검색된 청크와 원래 질문을 하나의 프롬프트로 합쳐 모델에 입력 | 내부 의견 불일치와 지배 구조 문제를 언급한 답변 |

RAG 없이 물으면 모델은 해임과 재임용에 대한 정보가 없다고 답합니다. 검색된 청크는 뉴스 제목 수준이라서, 복귀했다는 사실과 권력관계에 대한 해석은 구분해서 읽어야 합니다.

### 4.3 RAG 파이프라인과 종류

![RAG 파이프라인 전체 그림. 사전 준비 단계에서 문서를 임베딩 모델로 변환해 벡터 데이터베이스에 넣고, 실제 운영 단계에서 Retriever가 사용자 질문과 유사한 상위 k개 문서를 찾으면 Reader가 문서와 질문으로 프롬프트를 만들어 LLM 답변을 생성합니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/rag-pipeline-overview.jpg' | relative_url }})

Hugging Face Cookbook의 Advanced RAG 그림을 발표자가 번역한 자료입니다. 단계마다 정할 일이 파란 손글씨로 적혀 있습니다. 청킹 방법, 임베딩 모델 선택, 사용자 질문 재구성, 검색할 때 메타데이터를 쓸지 여부, 프롬프트 압축과 순위 재정렬, 프롬프트 선택, 생성된 답변 검증입니다. 발표자는 RAG가 파인 튜닝보다 만들기 쉽다고 알려져 있지만 잘하려면 고려할 일이 많다고 설명했습니다.

![Naive RAG, Advanced RAG, Modular RAG 구조 비교. Naive RAG는 인덱싱, 검색, 생성 순서이고, Advanced RAG는 검색 앞뒤에 Pre-Retrieval과 Post-Retrieval 처리가 추가되며, Modular RAG는 Search, Routing, Memory 같은 모듈을 조합합니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/rag-paradigms.jpg' | relative_url }})

| 종류 | 구조 | 다룬 장 |
|---|---|---|
| Naive RAG | 인덱싱, 검색, 생성을 순서대로 한 번 실행 | 5장 |
| Advanced RAG | 검색 전 처리(질문 확장 등)와 검색 후 처리(재정렬, 요약 등) 추가 | 6장 |
| Modular RAG | Search, Routing, Memory 같은 모듈을 조합하고 반복 | 실습에 없음 |

## 5. Naive RAG 실습

LangChain과 Hugging Face 모델로 아래 순서대로 만듭니다.

1. 문서 불러오기
2. 문서 나누기
3. 벡터 데이터베이스에 임베딩 저장하기
4. 검색기 만들기
5. 프롬프트 준비하기
6. 체인 구성하기
7. 질문하고 답변받기

### 5.1 문서 불러오기

지식 문서로는 Hugging Face KREW가 번역한 한국어 Transformers 문서(v4.41.3) 18편을 씁니다.

```python
from langchain_community.document_loaders import UnstructuredURLLoader
import nltk

nltk.download('punkt')

urls = [
    "https://huggingface.co/docs/transformers/v4.41.3/ko/pipeline_tutorial",
    "https://huggingface.co/docs/transformers/v4.41.3/ko/autoclass_tutorial",
    "https://huggingface.co/docs/transformers/v4.41.3/ko/preprocessing",
    # ... 튜토리얼과 tasks 문서를 합쳐 모두 18개
    "https://huggingface.co/docs/transformers/v4.41.3/ko/tasks/summarization",
]
loader = UnstructuredURLLoader(urls=urls)
docs = loader.load()
```

불러온 문서는 본문인 `page_content`와 출처 URL을 담은 `metadata`를 함께 가집니다. 저장 출력을 보면 `page_content` 첫머리에 사이트 메뉴 문구가 섞여 있어서, 다음 단계에서 본문만 잘라 냅니다.

PDF는 `PyPDFLoader(file_path).load_and_split()`으로 읽는 선택 예제가 있고, 이때 `metadata`에 쪽 번호가 들어갑니다. 발표자는 PDF 라이브러리마다 문서를 읽어 오는 방식이 다르니 여러 개를 시험해 보고 고르라고 권했습니다.

URL이 있어도 본문이 비거나 메뉴만 들어올 수 있습니다. 아래 코드로 빠진 주소와 본문 길이를 확인한 다음 분할 규칙을 정합니다.

```python
loaded = {d.metadata.get("source") for d in docs}
print("누락 경로", set(urls) - loaded)
for d in docs:
    print(d.metadata.get("source"), len(d.page_content.strip()), d.page_content[:80])
```

### 5.2 목차 기준 문서 분할

청크가 너무 작으면 컨텍스트가 부족하고, 너무 크면 필요한 내용을 찾기 어렵습니다. 발표자는 Transformers 문서가 문단 단위로 나누기 좋다고 보고 각 문서의 목차(ToC, Table of Contents)를 기준으로 나눴습니다.

```python
contents = [doc.page_content for doc in docs]
all_toc = [c.split("→")[-1].split('\n\n')[1:] for c in contents]
all_toc[0]
# ['추론을 위한 Pipeline', 'Pipeline 사용하기', '매개변수', '기기(device)', '배치 사이즈',
#  '특정 태스크용 매개변수', '데이터세트에서 Pipeline 사용하기', '웹서버에서 Pipeline 사용하기',
#  '비전 Pipeline', '텍스트 Pipeline', '멀티모달 Pipeline']
```

```python
from langchain_core.documents import Document

chunked_docs = []

for doc, toc_list in zip(docs, all_toc):
    cleaned_text = doc.page_content.split("to get started\n\n")[-1].split("< > Update on GitHub\n\n")[0]
    for idx, toc in enumerate(reversed(toc_list)):
        split_str = "\n\n" + toc + "\n\n"
        if idx == len(toc_list) - 1:
            split_str = toc + "\n\n"
        splited_text = cleaned_text.split(split_str)
        chunked_docs.append(Document(page_content=toc + ": " + splited_text[-1], metadata=doc.metadata))
        new_text = split_str.join(splited_text[:-1])
        if new_text != '':
            cleaned_text = new_text

len(chunked_docs)  # 134
```

코드는 목차를 뒤집어서 마지막 제목부터 처리합니다. 마지막 제목 뒤의 내용을 청크 하나로 떼어 내고, 남은 본문에서 같은 일을 반복합니다.

| 남은 본문 | 저장되는 청크 |
|---|---|
| A 본문, B 본문, C 본문 | C 제목과 본문 |
| A 본문, B 본문 | B 제목과 본문 |
| A 본문 | A 제목과 본문 |

뒤에서부터 자르면 제목마다 다음 제목의 위치를 따로 계산할 필요가 없습니다. 대신 청크가 원문과 반대 순서로 저장되어서, 첫 문서의 첫 청크는 "멀티모달 Pipeline"입니다. 청크 본문 앞에는 제목을 붙이고 `metadata`에는 원래 출처를 그대로 넣습니다. 18편에서 청크 134개가 나왔습니다.

본문에 제목 문자열이 없으면 `split` 결과가 원소 하나라서, 남은 본문 전체가 청크로 들어가고 중복이 생깁니다. `split` 바로 앞에 아래 검사를 넣으면 문제가 있는 제목을 찾을 수 있습니다.

```python
if split_str not in cleaned_text:
    raise ValueError((doc.metadata.get("source"), toc))
```

### 5.3 임베딩과 벡터 저장

임베딩 모델은 `snunlp/KR-SBERT-V40K-klueNLI-augSTS`이고, 벡터는 FAISS에 저장합니다.

```python
from langchain.embeddings.huggingface import HuggingFaceEmbeddings
from langchain.vectorstores import FAISS
from langchain_community.vectorstores.utils import DistanceStrategy

embedding_model_name = "snunlp/KR-SBERT-V40K-klueNLI-augSTS"
embedding_model = HuggingFaceEmbeddings(
    model_name=embedding_model_name,
    encode_kwargs={'normalize_embeddings': True},
)
vectorstore = FAISS.from_documents(
    documents=chunked_docs,
    embedding=embedding_model,
    distance_strategy=DistanceStrategy.EUCLIDEAN_DISTANCE,
)

print(f"저장된 벡터의 개수: {vectorstore.index.ntotal}")  # 134
```

저장된 벡터는 134개이고 질문 벡터는 768차원입니다. 임베딩을 정규화했기 때문에 두 벡터의 유클리드 거리 제곱은 2에서 내적의 2배를 뺀 값이고, 거리가 가까운 순서와 코사인 유사도가 높은 순서가 같습니다.

노트북은 PaCMAP으로 문단 134개와 질문 1개를 2차원으로 줄여 Plotly 산점도로 그립니다. 문단은 출처 문서별로 색을 나누고 질문은 검은색 별로 표시합니다.

| 단계 | 배열 형태 | 내용 |
|---|---|---|
| 인덱스에서 벡터 복원 | 134 × 768 | 문단 순서 유지 |
| 질문 벡터 추가 | 135 × 768 | 마지막 행이 질문 |
| PaCMAP 적용 | 135 × 2 | 산점도의 x, y 좌표 |

2차원으로 줄인 그림에서 가까워 보이는 문단과 768차원에서 실제로 검색되는 문단은 다를 수 있습니다. 산점도는 다음 절의 실제 검색 결과와 대조해서 봐야 합니다.

### 5.4 검색기 3종 비교

질문 "pipeline이 무엇인지 알려줘."를 검색기 세 개에 넣었습니다.

```python
user_query = "pipeline이 무엇인지 알려줘."

retriever = vectorstore.as_retriever(search_kwargs={"k": 2})
mmr_retriever = vectorstore.as_retriever(search_type="mmr")
score_retriever = vectorstore.as_retriever(
    search_type="similarity_score_threshold", search_kwargs={"score_threshold": 0.3}
)
```

| 검색기 | 설정 | 반환 수 | 반환된 청크의 제목 |
|---|---|---|---|
| 기본 | k=2 | 2 | 매개변수, Pipeline 사용하기 |
| MMR | k 미지정 | 4 | 매개변수, 추론을 위한 Pipeline, 전처리(번역 문서), 평가하기(시퀀스 분류 문서) |
| 점수 임계값 | score_threshold 0.3 | 1 | 매개변수 |

기본 검색기가 돌려준 두 청크는 같은 Pipeline 튜토리얼에 있습니다. MMR(Maximal Marginal Relevance)은 관련성과 함께 결과끼리의 중복을 줄이도록 고르기 때문에 번역 문서와 분류 문서의 청크까지 가져왔습니다. 정의를 묻는 질문에는 필요 없는 청크입니다. 점수 임계값 검색기에서는 "Pipeline 사용하기" 청크도 빠졌습니다.

세 결과는 k가 서로 달라서 그대로 비교하기 어렵습니다. 기본 검색기와 MMR의 k를 2로 맞춘 다음, 필요한 정의가 들어 있는지와 중복이 있는지를 따로 적어야 공정한 비교가 됩니다. 뒤에 나오는 체인은 `retriever`라는 이름의 기본 검색기를 쓰므로, 다른 두 검색기를 만든 것만으로는 답변이 바뀌지 않습니다.

### 5.5 프롬프트와 체인

프롬프트 형식은 모델마다 다릅니다. 노트북은 Llama 3 형식과 OpenAI 형식을 예시로 보여 준 뒤 Mistral 형식으로 실습합니다.

```python
from langchain import PromptTemplate

# mistral prompt template
template = """
    <s>[INST] 당신은 QA(Question-Answering)을 수행하는 Assistant입니다. 다음의 Context를 이용하여 Question에 답변하세요.
    최소 3문장 최대 5문장으로 답변하세요.
    주어진 Context가 없다면 "정보가 부족하여 답변할 수 없습니다."를 출력하세요.
    Context: {context}
    Question: {question} [/INST]
    Answer:
    """

prompt = PromptTemplate(
    input_variables=["context", "question"],
    template=template
)
```

Mistral 형식 프롬프트는 컨텍스트가 없을 때만 답변을 보류하게 합니다. OpenAI 형식 예시에는 컨텍스트를 다 확인해도 정보가 없을 때의 지시까지 들어 있습니다.

```python
from langchain.schema.runnable import RunnablePassthrough
from langchain.schema.output_parser import StrOutputParser
from langchain_community.llms import HuggingFaceEndpoint

def format_docs(docs):
    print(docs)
    return "\n\n".join(doc.page_content for doc in docs)

llm = HuggingFaceEndpoint(
    endpoint_url=API_URL,
    max_new_tokens=512,
    top_k=10,
    top_p=0.95,
    typical_p=0.95,
    temperature=0.3,
    repetition_penalty=1.03,
    huggingfacehub_api_token=HF_TOKEN
)

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)
```

`rag_chain.invoke(question)`을 호출하면 질문이 두 경로로 들어갑니다.

1. `context` 경로에서는 기본 검색기가 청크 2개를 고르고, `format_docs`가 본문 사이에 빈 줄을 넣어 문자열 하나로 합칩니다.
2. `question` 경로에서는 `RunnablePassthrough`가 질문을 그대로 넘깁니다.
3. `prompt`가 두 값을 템플릿에 채우고 `llm`이 답변을 생성합니다.
4. `StrOutputParser`가 답변을 문자열로 돌려줍니다.

`format_docs`는 `page_content`만 합치기 때문에 출처 URL은 프롬프트에 들어가지 않습니다. 답변에 출처를 표시하려면 `format_docs`에서 문서 번호와 `source`를 본문 앞에 붙여야 합니다.

### 5.6 생성된 답변 검토

```python
question = "Hugging Face Transformers에서 pipeline은 어떤 매개변수를 사용해? 코드도 알려줘."

result = rag_chain.invoke(question)
ans = result.replace('.', '.\n')
print(f"Question: {question}")
print(ans)
```

저장된 답변은 검색된 "매개변수" 청크의 내용대로 pipeline이 특정 태스크용 매개변수와 범용 매개변수를 지원한다고 설명하고 코드 두 개를 붙였습니다. 두 번째 코드에는 틀린 부분이 있습니다.

```python
classifier = pipeline("text-classification", model="facebook/bart-large-mnli")

# This model is a `zero-shot-classification` model.
```

태스크는 `text-classification`으로 지정했는데 주석은 zero-shot-classification 모델이라고 설명하고, 호출할 때는 `candidate_labels`를 넘깁니다. 답변에 근거 문단이 있는지와 답변 속 코드가 실행되는지는 따로 확인해야 합니다. 출력할 때 쓴 `replace('.', '.\n')`은 화면에서 읽기 좋게 줄을 바꾸는 용도이고, 코드와 소수점의 마침표까지 바꿉니다.

## 6. Advanced Retriever 실습

여기서부터는 세션을 다시 시작합니다. 앞 장의 청크 134개는 쓰지 않고, 발표자 블로그의 "LLM Agents" 글 한 편(Prompt Engineering Guide 한글화)을 새로 불러와 인덱스를 만듭니다.

```python
loader = WebBaseLoader("https://harheem.github.io/llm/2024/02/28/llm-agents.html")
documents = loader.load()
text_splitter = CharacterTextSplitter(chunk_size=1000, chunk_overlap=0)
texts = text_splitter.split_documents(documents)
vectorstore = FAISS.from_documents(texts, embedding_model)
```

`chunk_size`를 1000으로 지정했지만 저장된 로그에는 1,226자와 1,075자 청크가 만들어졌다는 경고가 있습니다. 설정값을 최대 길이로 믿으면 안 됩니다.

다섯 기법이 하는 일과 노트북에 저장된 결과입니다.

| 기법 | 하는 일 | 추가 모델 호출 | 저장된 결과 |
|---|---|---|---|
| Multi-Query Retriever | LLM이 질문을 여러 관점의 질문으로 늘리고 결과를 합침 | 질문 생성 LLM | 질문 3개 생성, 문서 4개 반환 |
| Contextual Compression | 검색된 문서에서 질문과 관련된 부분만 남김 | 추출 LLM | 문서 6개의 본문이 3,007자에서 1,472자로 줄어듦 |
| LongContextReorder | 순위가 높은 문서를 목록의 앞과 뒤에 배치 | 없음 | 6번 문서가 세 번째로 이동 |
| Reranker | 질문과 문서 쌍마다 관련성 점수를 다시 계산 | ko-reranker | 6번 문서가 첫 번째로 이동 |
| Ensemble Retriever | BM25와 FAISS의 순위를 RRF로 합침 | 없음 | 문서 3개 반환 |

### 6.1 Multi-Query Retriever

```python
multi_query_llm = HuggingFaceEndpoint(
    endpoint_url=API_URL,
    max_new_tokens=256,
    top_k=5,
    top_p=0.95,
    typical_p=0.95,
    temperature=0.03,
    repetition_penalty=1.03,
    huggingfacehub_api_token=HF_TOKEN
)

multi_query_retriever = MultiQueryRetriever.from_llm(
    retriever=vectorstore.as_retriever(
        search_type="mmr",
        search_kwargs={'k': 2}
    ),
    llm=multi_query_llm
)

question = "LLM 에이전트?"
for doc in multi_query_retriever.invoke(question):
    print(doc.metadata, doc)
```

"LLM 에이전트?"라는 짧은 질문이 세 질문으로 늘어났습니다.

1. Large Language Model (LLM) 에이전트란 무엇이며, 어떻게 작동하나요?
2. LLM 에이전트의 주요 기능과 이점은 무엇인가요?
3. LLM 에이전트를 구현하는 데 있어 고려해야 할 도전 과제는 무엇인가요?

질문마다 MMR 검색기가 문서를 2개씩 돌려주므로 합치기 전에는 최대 6개이고, 중복을 뺀 최종 결과는 4개입니다. ChemCrow 사례, 참고 자료 목록, 도전과 한계를 소개하는 문장, 에이전트 활용 사례 문단이 들어 있습니다. 참고 자료 목록처럼 질문에 직접 답하지 못하는 문단도 검색됐으므로, 후보 수만 세지 말고 문단 내용을 읽어 봐야 합니다. 질문별 검색 결과는 로그에 남지 않아서 어느 질문이 어떤 문서를 가져왔는지는 알 수 없습니다.

### 6.2 문맥 압축

문서를 벡터 데이터베이스에 넣을 때는 어떤 질문이 들어올지 모릅니다. 그래서 질문과 관련된 문장이 다른 내용에 묻힌 채 검색될 수 있습니다. 문맥 압축은 검색된 문서를 그대로 넘기지 않고 질문과 관련된 부분만 남깁니다.

```python
from langchain.retrievers import ContextualCompressionRetriever
from langchain.retrievers.document_compressors import LLMChainExtractor

retriever = vectorstore.as_retriever(search_kwargs={'k': 6})

compressor = LLMChainExtractor.from_llm(compressor_llm)
compression_retriever = ContextualCompressionRetriever(
    base_compressor=compressor, base_retriever=retriever
)

compressed_docs = compression_retriever.invoke(
    "LLM 에이전트는 무엇으로 이루어져 있나요?"
)
```

`compressor_llm`은 같은 엔드포인트를 `temperature=0.01`로 호출하는 `HuggingFaceEndpoint`입니다. 저장된 출력에서 문서별 본문 길이를 세면 다음과 같습니다.

| 문서 순번 | 압축 전(자) | 압축 후(자) | 줄어든 길이(자) |
|---|---|---|---|
| 1 | 49 | 49 | 0 |
| 2 | 170 | 126 | 44 |
| 3 | 1,075 | 515 | 560 |
| 4 | 184 | 61 | 123 |
| 5 | 693 | 531 | 162 |
| 6 | 836 | 190 | 646 |
| 합계 | 3,007 | 1,472 | 1,535 |

문서 수는 6개 그대로이고 본문 길이는 약 51% 줄었습니다. 문자 수 기준이라서 토큰 수나 비용이 줄어든 비율과는 다르고, 문서를 추출하느라 모델을 따로 호출합니다.

질문의 답인 구성 요소 목록(사용자 요청, 에이전트/두뇌, 계획, 메모리)은 6번 문서에 남아 있습니다. 1번 문서는 "LLM 에이전트는 아직 초기 단계이며"로 시작하는 한계 관련 문장이 그대로입니다. 압축을 해도 문서 순서는 바뀌지 않아서 질문과 거리가 먼 문서가 여전히 맨 앞에 있습니다.

### 6.3 긴 문맥 재정렬

![정답 문서의 위치에 따른 정확도 그래프. 검색된 문서 20개 가운데 정답 문서가 첫 번째일 때 정확도가 가장 높고, 열 번째 부근에서 가장 낮으며, 스무 번째에서 다시 올라갑니다.]({{ '/assets/images/2024-06-15-pseudocon-8th-hf-krew-supernova-rag/lost-in-the-middle.jpg' | relative_url }})

"Lost in the Middle" 논문의 그래프입니다. gpt-3.5-turbo-0613에 문서 20개(약 4천 토큰)를 주면, 정답 문서가 중간에 있을 때의 정확도가 문서를 주지 않은 closed-book 기준선(붉은 점선) 아래로 내려갑니다. 그림은 한 모델의 결과이므로 모든 모델에 같은 문서 수 제한을 적용할 근거로 쓸 수는 없습니다.

`LongContextReorder`는 순위가 높은 문서를 목록의 양 끝에 두고 낮은 문서를 가운데에 둡니다.

```python
def _litm_reordering(documents: List[Document]) -> List[Document]:
    documents.reverse()
    reordered_result = []
    for i, value in enumerate(documents):
        if i % 2 == 1:
            reordered_result.append(value)
        else:
            reordered_result.insert(0, value)
    return reordered_result
```

1~6번 문서를 넣으면 목록을 뒤집은 뒤 6번부터 읽으면서 앞과 뒤에 번갈아 넣습니다.

| 읽은 번호 | 동작 | 결과 |
|---|---|---|
| 6 | 앞에 삽입 | 6 |
| 5 | 뒤에 추가 | 6, 5 |
| 4 | 앞에 삽입 | 4, 6, 5 |
| 3 | 뒤에 추가 | 4, 6, 5, 3 |
| 2 | 앞에 삽입 | 2, 4, 6, 5, 3 |
| 1 | 뒤에 추가 | 2, 4, 6, 5, 3, 1 |

```python
from langchain_community.document_transformers import LongContextReorder

reordering = LongContextReorder()
reordered_docs = reordering.transform_documents(compressed_docs)
```

저장된 출력에서도 구성 요소 목록이 담긴 6번 문서가 세 번째로 왔고, 입력에서 1번이던 한계 관련 문장은 맨 뒤로 갔습니다. `LongContextReorder`는 질문과 문서를 다시 비교하지 않고 입력 순서만 재배치합니다. 입력 순위가 잘못되어 있으면 정답 문서가 가운데에 놓입니다. `_litm_reordering`의 `reverse()`는 넘겨받은 리스트를 직접 바꾸므로, 원래 순서와 비교하려면 복사본을 넘겨야 합니다.

### 6.4 Reranker

검색기는 많은 문서에서 후보를 빨리 찾는 데 맞춰져 있어서 순위가 정확하지 않을 수 있습니다. Reranker는 질문과 문서를 한 쌍으로 모델에 넣어 관련성 점수를 다시 계산합니다. 실습에서는 한국어 모델 `Dongjin-kr/ko-reranker`를 썼습니다.

```python
from transformers import AutoModelForSequenceClassification, AutoTokenizer
import torch
import numpy as np

rerank_model_name = "Dongjin-kr/ko-reranker"
rerank_tokenizer = AutoTokenizer.from_pretrained(rerank_model_name)
rerank_model = AutoModelForSequenceClassification.from_pretrained(rerank_model_name)
rerank_model.eval()

def exp_normalize(scores):
    b = scores.max()
    y = np.exp(scores - b)
    return y / y.sum()

def rerank_docs(query, docs):
    pairs = [[query, doc.page_content] for doc in docs]
    with torch.no_grad():
        inputs = rerank_tokenizer(
            pairs, padding=True, truncation=True, return_tensors="pt", max_length=512
        )
        logits = rerank_model(**inputs, return_dict=True).logits.view(-1).float()
        scores = exp_normalize(logits.numpy())

    return sorted(zip(docs, scores), key=lambda x: x[1], reverse=True)

rerank_docs(query="LLM 에이전트는 무엇으로 이루어져 있나요?", docs=compressed_docs)
```

입력은 6.2절의 `compressed_docs`입니다. 6.3절에서 재정렬한 `reordered_docs`를 넘기지 않으므로, 재정렬과 Reranker는 같은 압축 결과에 따로 적용한 실험입니다.

| 재평가 후 순위 | 문서 내용 | 압축 결과에서의 순번 |
|---|---|---|
| 1 | LLM 에이전트의 구성 요소 목록 | 6 |
| 2 | 에이전트 모듈과 계획 모듈 설명 | 5 |
| 3 | 도전 과제 목록 | 3 |
| 4 | ChemCrow 사례 | 2 |
| 5 | "아직 초기 단계"라는 한계 문장 | 1 |
| 6 | AgentBench 벤치마크 | 4 |

구성 요소 문단의 점수는 0.9997402입니다. `exp_normalize`가 후보 6개의 점수를 합이 1이 되게 정규화한 값이라서, 답이 맞을 확률로 읽으면 안 되고 후보가 바뀌면 점수도 달라집니다. 토크나이저가 512토큰에서 입력을 자르므로 긴 문단은 뒤쪽 근거가 잘릴 수 있습니다. `rerank_docs`는 후보 6개를 모두 돌려주고, 그중 몇 개를 생성 모델에 보낼지는 정하지 않습니다.

### 6.5 BM25와 FAISS 결합 검색

키워드로 찾는 희소 검색기(BM25)와 의미로 찾는 밀집 검색기(FAISS)의 결과를 `EnsembleRetriever`로 합칩니다. 순위는 RRF(Reciprocal Rank Fusion)로 합칩니다. 검색기마다 `가중치 / (c + 순위)`를 계산해 문서별로 더하는 방식이고, c는 순위 차이의 영향을 조절하는 상수입니다.

```python
from langchain.retrievers import EnsembleRetriever
from langchain_community.retrievers import BM25Retriever
from langchain_community.vectorstores import FAISS
from kiwipiepy import Kiwi

kiwi = Kiwi()
text_docs = [doc.page_content for doc in texts]

def preprocessing_with_kiwi(text):
    return [t.form for t in kiwi.tokenize(text)]

bm25_retriever = BM25Retriever.from_texts(
    text_docs,
    metadatas=[{"source": 'bm25'}] * len(text_docs),
    preprocess_func=preprocessing_with_kiwi
)
bm25_retriever.k = 2

faiss_vectorstore = FAISS.from_texts(
    text_docs, embedding_model, metadatas=[{"source": 'faiss'}] * len(text_docs)
)
faiss_retriever = faiss_vectorstore.as_retriever(search_kwargs={"k": 2})

ensemble_retriever = EnsembleRetriever(
    retrievers=[bm25_retriever, faiss_retriever], weights=[0.5, 0.5]
)

docs = ensemble_retriever.invoke("LLM 에이전트의 성능 평가 방법?")
```

BM25의 기본 전처리는 공백으로 나누는 `text.split()`입니다. 한국어에서는 조사가 붙은 채로 토큰이 되기 때문에 Kiwi 형태소 분석기로 바꿨습니다.

| 전처리 | "어텐션 메커니즘의 종류에 대해서 알려주세요."의 토큰 |
|---|---|
| `split()` | 어텐션, 메커니즘의, 종류에, 대해서, 알려주세요. |
| Kiwi | 어텐션, 메커니즘, 의, 종류, 에, 대하, 어서, 알리, 어, 주, 세요, . |

Kiwi를 쓰면 "메커니즘의"가 "메커니즘"과 "의"로 나뉘어서, 문서에 "메커니즘"만 있어도 매칭됩니다. `preprocessing_with_kiwi`는 품사를 거르지 않고 모든 토큰의 형태(form)를 쓰므로 조사와 어미도 BM25 입력에 들어갑니다.

"LLM 에이전트의 성능 평가 방법?"에는 문서 3개가 반환됐습니다.

| 순서 | 가져온 검색기 | 문서 내용 |
|---|---|---|
| 1 | BM25 | 인간 주석, 튜링 테스트 같은 평가 방법 설명 |
| 2 | FAISS | ChemCrow 에이전트 사례 |
| 3 | BM25 | AgentBench 벤치마크 소개 |

두 번째 문서는 활용 사례라서 평가 방법을 직접 설명하지 않습니다. 이 코드는 `metadata`의 `source`를 `bm25`와 `faiss`로 덮어써서 원래 웹 주소가 사라집니다. 출처를 추적하려면 원래 URL은 그대로 두고 검색기 이름을 다른 필드에 적어야 합니다.

## 참고

- [Why we're switching to Hugging Face Inference Endpoints, and maybe you should too (Hugging Face 블로그, Mantis 게스트 글)](https://huggingface.co/blog/mantis-case-study)
- [Inference Endpoints 문서: Create an Endpoint](https://huggingface.co/docs/inference-endpoints/guides/create_endpoint)
- [Inference Endpoints 문서: Send Requests to Endpoints](https://huggingface.co/docs/inference-endpoints/guides/test_endpoint)
- [Retrieval-Augmented Generation for Large Language Models: A Survey](https://arxiv.org/abs/2312.10997)
- [Hugging Face Cookbook: Advanced RAG](https://huggingface.co/learn/cookbook/advanced_rag)
- [5 Levels Of Text Splitting](https://github.com/FullStackRetrieval-com/RetrievalTutorials/blob/main/tutorials/LevelsOfTextSplitting/5_Levels_Of_Text_Splitting.ipynb)
- [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172)
- [LangChain: MultiQueryRetriever](https://python.langchain.com/v0.2/docs/how_to/MultiQueryRetriever/)
- [LangChain: Contextual compression](https://python.langchain.com/v0.2/docs/how_to/contextual_compression/)
- [LangChain: Long context reorder](https://python.langchain.com/v0.2/docs/how_to/long_context_reorder/)
- [LangChain: Ensemble retriever](https://python.langchain.com/v0.2/docs/how_to/ensemble_retriever/)
- [Azure AI Search: RRF를 사용한 하이브리드 검색 점수 매기기](https://learn.microsoft.com/ko-kr/azure/search/hybrid-search-ranking)
- [LLM Agents (Prompt Engineering Guide 한글화, 김하림)](https://harheem.github.io/llm/2024/02/28/llm-agents.html)
