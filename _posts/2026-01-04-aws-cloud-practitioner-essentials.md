---
layout: post
title: "[AWS] 0 과정 개요"
date: 2026-01-04 12:00:00 +0900
description: "AWS Skill Builder의 AWS Cloud Practitioner Essentials 과정을 13편에 나눠 정리하는 시리즈의 시작입니다. 과정 구성과 학습 목표, 시리즈 순서를 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 1월 4일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | 과정 개요                                                             |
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
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

AWS를 쓰다 보면 서비스 이름은 많이 들어 봤는데, 각 서비스가 어떤 문제를 풀려고 만들어졌는지, 서로 어떻게 연결되는지는 흐릿할 때가 많았습니다. 그래서 AWS Skill Builder의 **AWS Cloud Practitioner Essentials(한국어)** 과정을 처음부터 다시 듣고, 모듈마다 한 편씩 정리하기로 했습니다.

## 과정 정보

| 항목      | 내용                                                                     |
| --------- | ------------------------------------------------------------------------ |
| 제공      | AWS Skill Builder (무료 디지털 과정)                                     |
| 레벨      | 초급                                                                     |
| 학습 시간 | 약 12시간 45분                                                           |
| 구성      | 13개 모듈, 115개 레슨                                                    |
| 대상      | 클라우드를 처음 시작하는 학습자, AWS Certified Cloud Practitioner 준비생 |
| 권장 지식 | 일반적인 IT 비즈니스·기술 지식                                           |

각 모듈은 개념 설명 → 서비스 소개 → 데모나 실제 사례 → 학습 내용 점검 → 모듈 평가와 요약 순서로 진행됩니다. 강의 전체에 걸쳐 **커피숍** 비유가 나오는데, 바리스타는 서버, 손님은 클라이언트, 바리스타를 더 뽑는 것은 확장, 줄을 나누는 것은 로드 밸런싱처럼 개념을 하나씩 연결해 줍니다.

## 시리즈 구성

| 편  | 모듈                        | 핵심 서비스·개념                                                   |
| --- | --------------------------- | ------------------------------------------------------------------ |
| 1   | 클라우드 소개               | 클라우드 컴퓨팅, 6가지 이점, 공동 책임 모델                        |
| 2   | 클라우드 컴퓨팅             | Amazon EC2, 인스턴스 유형, 요금 옵션, Auto Scaling, ELB, SQS·SNS   |
| 3   | 컴퓨팅 서비스 살펴보기      | AWS Lambda, ECS·EKS·Fargate, Elastic Beanstalk                     |
| 4   | 글로벌 시장 진출            | 리전, 가용 영역, 엣지 로케이션, CloudFront, CloudFormation         |
| 5   | 네트워킹                    | VPC, 서브넷, 보안 그룹·네트워크 ACL, VPN, Direct Connect, Route 53 |
| 6   | 스토리지                    | EBS, S3 스토리지 클래스, EFS, FSx, Storage Gateway                 |
| 7   | 데이터베이스                | RDS, Aurora, DynamoDB, ElastiCache, 목적별 데이터베이스            |
| 8   | AI/ML 및 데이터 분석        | SageMaker AI, Bedrock, Amazon Q, Glue, Athena, Redshift            |
| 9   | 보안                        | IAM, Shield, WAF, KMS, GuardDuty, Security Hub                     |
| 10  | 모니터링·규정 준수·거버넌스 | CloudWatch, CloudTrail, Config, Organizations, Trusted Advisor     |
| 11  | 요금 및 지원                | 요금 원칙, Budgets, Cost Explorer, Support 플랜, Marketplace       |
| 12  | 마이그레이션                | AWS CAF, 7R 전략, DMS, DataSync, Snow Family                       |
| 13  | Well-Architected 솔루션     | 6가지 핵심 요소, Well-Architected Tool                             |

## 정리하면서 지킬 원칙

1. 서비스 이름보다 **어떤 문제를 푸는지**를 먼저 적습니다.
2. 비슷한 서비스는 표로 나란히 놓고 **언제 무엇을 고르는지** 비교합니다.
3. 강의의 학습 내용 점검에서 헷갈렸던 부분은 따로 짚어 둡니다.

매주 한 편씩, 1월 11일 1편부터 4월 5일 13편까지 이어서 올립니다.

## 참고 자료

- [AWS Cloud Practitioner Essentials (한국어)](https://skillbuilder.aws/learn/94T2BEN85A/aws-cloud-practitioner-essentials-/KEGU7KUPF6)
- [AWS Certified Cloud Practitioner](https://aws.amazon.com/certification/certified-cloud-practitioner/)
