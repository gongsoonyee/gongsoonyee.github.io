---
layout: post
title: "[AWS] 8 AI/ML과 데이터 분석"
date: 2026-03-01 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 8편. AWS AI/ML 스택(AI 서비스, Amazon SageMaker AI), 생성형 AI 서비스 Amazon Bedrock과 Amazon Q, 수집부터 시각화까지의 데이터 파이프라인 서비스를 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증, 머신러닝]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 3월 1일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'                  | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                         | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'                  | relative_url }}) |
| 3   | [서버리스와 컨테이너]({{ '/aws-cpe-03-serverless-containers/'         | relative_url }}) |
| 4   | [글로벌 인프라]({{ '/aws-cpe-04-global-infrastructure/'               | relative_url }}) |
| 5   | [네트워킹]({{ '/aws-cpe-05-networking/'                               | relative_url }}) |
| 6   | [스토리지]({{ '/aws-cpe-06-storage/'                                  | relative_url }}) |
| 7   | [데이터베이스]({{ '/aws-cpe-07-database/'                             | relative_url }}) |
| 8   | AI/ML과 데이터 분석                                                   |
| 9   | [보안]({{ '/aws-cpe-09-security/'                                     | relative_url }}) |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

8편은 AI/ML과 데이터 분석입니다. 서비스 이름이 가장 많이 나오는 모듈이라, **누가 쓰는가(개발자/데이터 과학자/업무 사용자)**와 **파이프라인의 어느 단계인가**로 나눠 정리했습니다.

## 1. AWS의 AI/ML 서비스 계층

| 계층      | 대상                                                        | 서비스                                                                                    |
| --------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| AI 서비스 | ML 지식 없이 API로 기능을 쓰고 싶은 개발자                  | Rekognition, Comprehend, Transcribe, Translate, Polly, Lex, Textract, Personalize, Kendra |
| ML 서비스 | 직접 모델을 만들고 학습·배포하는 데이터 과학자              | Amazon SageMaker AI                                                                       |
| 생성형 AI | 파운데이션 모델로 애플리케이션을 만드는 개발자, 업무 사용자 | Amazon Bedrock, Amazon Q                                                                  |

### 자주 나오는 AI 서비스

| 서비스             | 하는 일                                   |
| ------------------ | ----------------------------------------- |
| Amazon Rekognition | 이미지·동영상에서 객체, 얼굴, 텍스트 인식 |
| Amazon Comprehend  | 텍스트의 감정, 핵심 구문, 개체 분석       |
| Amazon Transcribe  | 음성을 텍스트로                           |
| Amazon Polly       | 텍스트를 음성으로                         |
| Amazon Translate   | 언어 번역                                 |
| Amazon Lex         | 음성·텍스트 챗봇                          |
| Amazon Textract    | 문서에서 텍스트와 표, 양식 데이터 추출    |
| Amazon Personalize | 개인화 추천                               |

## 2. Amazon SageMaker AI

데이터 준비, 모델 구축, 학습, 배포, 모니터링까지 ML 전 과정을 한곳에서 하는 관리형 서비스입니다. 인프라를 직접 꾸리지 않고 노트북 환경과 학습·추론용 컴퓨팅을 필요한 만큼 씁니다.

## 3. 생성형 AI

- **파운데이션 모델(FM)**: 대규모 데이터로 미리 학습되어 여러 작업에 쓸 수 있는 모델입니다.
- **Amazon Bedrock**: 여러 회사의 파운데이션 모델을 API 하나로 쓰는 완전 관리형 서비스. 자체 데이터로 맞춤화하거나 검색 증강 생성(RAG), 에이전트, 가드레일을 붙일 수 있습니다.
- **Amazon Q**: 생성형 AI 어시스턴트. Q Developer는 코드 작성과 AWS 작업을, Q Business는 사내 데이터 기반 질의응답을 돕습니다.

## 4. 데이터 분석과 파이프라인

데이터는 **수집 → 저장 → 처리(ETL) → 분석·시각화** 순서로 흐릅니다.

| 단계           | 서비스                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| 수집           | Amazon Kinesis(실시간 스트리밍), Amazon Data Firehose                   |
| 저장           | Amazon S3(데이터 레이크)                                                |
| 처리·ETL       | AWS Glue(서버리스 ETL, 데이터 카탈로그), Amazon EMR(Spark·Hadoop)       |
| 쿼리           | Amazon Athena(S3를 SQL로 바로 조회), Amazon Redshift(데이터 웨어하우스) |
| 검색·로그 분석 | Amazon OpenSearch Service                                               |
| 시각화         | Amazon QuickSight                                                       |

강의의 실제 사례 레슨에서는 이 파이프라인으로 정리한 데이터가 ML 모델의 입력이 되는 흐름을 보여 줍니다. **좋은 AI는 좋은 데이터 파이프라인 위에 선다**는 점이 이 모듈에서 가장 기억에 남았습니다.

## 정리

- AI 서비스는 API로 바로, SageMaker AI는 직접 모델링, Bedrock은 파운데이션 모델
- ETL은 Glue, S3 쿼리는 Athena, 웨어하우스는 Redshift, 시각화는 QuickSight
