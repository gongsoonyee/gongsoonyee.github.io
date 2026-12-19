---
layout: post
title: "[AWS] 11 요금과 지원"
date: 2026-03-22 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 11편. AWS 요금의 기본 원칙, 프리 티어, Pricing Calculator·Budgets·Cost Explorer 같은 비용 관리 도구, AWS Support 플랜, AWS Marketplace와 파트너 네트워크, 비용 최적화 사례를 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 3월 22일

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
| 8   | [AI/ML과 데이터 분석]({{ '/aws-cpe-08-ai-ml-analytics/'               | relative_url }}) |
| 9   | [보안]({{ '/aws-cpe-09-security/'                                     | relative_url }}) |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | 요금과 지원                                                           |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

11편은 돈 이야기입니다. 얼마가 나올지 예측하고, 쓰는 동안 추적하고, 줄이는 방법과 도움을 받을 곳을 다룹니다.

## 1. AWS 요금의 기본 원칙

| 원칙                  | 의미                                                  |
| --------------------- | ----------------------------------------------------- |
| 사용한 만큼 지불      | 약정이나 선행 투자 없이 쓴 만큼만 냅니다              |
| 약정하면 할인         | Savings Plans, 예약 인스턴스처럼 1년·3년 약정 시 할인 |
| 많이 쓸수록 단가 인하 | S3 등은 사용량이 늘수록 구간별 단가가 내려갑니다      |

일반적으로 비용을 만드는 요소는 **컴퓨팅, 스토리지, 그리고 밖으로 나가는 데이터 전송**입니다. AWS로 들어오는 데이터 전송은 대부분 무료입니다.

**AWS 프리 티어**로 일정 한도 안에서 서비스를 무료로 체험할 수 있습니다. 서비스마다 기간과 한도가 달라 시작 전에 확인이 필요합니다.

## 2. 요금 및 결제 서비스

| 도구                                 | 언제                                           |
| ------------------------------------ | ---------------------------------------------- |
| AWS Pricing Calculator               | 쓰기 **전에** 아키텍처 비용을 추정             |
| AWS Billing and Cost Management 콘솔 | 청구서, 결제, 사용량 확인                      |
| AWS Budgets                          | 예산을 정하고 초과하거나 초과가 예상되면 알림  |
| AWS Cost Explorer                    | 지난 비용과 사용량을 시각화하고 추세·예측 분석 |
| AWS Cost and Usage Report            | 가장 상세한 사용량·비용 데이터                 |
| 비용 할당 태그                       | 프로젝트·팀별로 비용을 나눠 보기               |
| Organizations 통합 결제              | 여러 계정의 청구서를 하나로, 사용량 합산 할인  |

## 3. AWS Support 플랜

| 플랜               | 특징                                                                  |
| ------------------ | --------------------------------------------------------------------- |
| Basic              | 모든 고객 무료. 문서, 포럼, AWS Health, 핵심 Trusted Advisor 점검     |
| Developer          | 업무 시간 이메일 지원. 테스트·개발 환경용                             |
| Business           | 24시간 전화·채팅 지원, 전체 Trusted Advisor 점검. 프로덕션 워크로드용 |
| Enterprise On-Ramp | 비즈니스 크리티컬 워크로드. 기술 계정 관리자(TAM) 풀 지원             |
| Enterprise         | 미션 크리티컬 워크로드. 전담 TAM, 컨시어지 지원, 가장 빠른 응답       |

플랜이 올라갈수록 응답 시간이 짧아지고 사전 예방적인 지원이 늘어납니다. TAM이 언제부터 붙는지는 시험에 자주 나옵니다.

## 4. AWS Marketplace와 파트너

- **AWS Marketplace**: 독립 소프트웨어 공급업체(ISV)의 소프트웨어를 찾고 평가하고 구매하는 디지털 카탈로그입니다. SaaS, ML 모델, 데이터·분석 도구 등이 있고 요금 옵션과 리뷰를 볼 수 있습니다.
- **AWS 파트너 네트워크(APN)**: AWS 기술로 고객 솔루션을 만드는 파트너 커뮤니티입니다. 파트너와 협력해 전문 솔루션을 쓰거나, 직접 파트너가 되어 자금 지원, 이벤트, 교육 혜택을 받을 수 있습니다.

## 5. 실제 환경에서의 비용 최적화

강의의 사례에서 반복되는 방법들입니다.

1. 사용률이 낮은 인스턴스는 **크기 조정(Right-sizing)**
2. 꾸준한 사용량은 **Savings Plans·예약 인스턴스**, 중단돼도 되는 작업은 **스팟**
3. 개발 환경은 업무 시간 외에 **중지**
4. S3는 **수명 주기 정책**과 Intelligent-Tiering
5. Budgets 알림과 Cost Explorer로 **계속 관찰**

## 정리

- 사용한 만큼 / 약정 할인 / 볼륨 할인
- 사전 추정은 Pricing Calculator, 알림은 Budgets, 분석은 Cost Explorer
- Support는 Basic → Developer → Business → Enterprise On-Ramp → Enterprise
