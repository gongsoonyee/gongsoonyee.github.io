---
layout: post
title: "[AWS] 13 Well-Architected 솔루션"
date: 2026-04-05 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 13편. 업종·용도별 AWS 전문 서비스와 AWS Well-Architected Framework의 6가지 핵심 요소, Well-Architected Tool을 정리하고 시리즈를 마무리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 4월 5일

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
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | Well-Architected 솔루션                                               |

마지막 13편은 지금까지 본 서비스들을 **어떻게 잘 조합해 설계할 것인가**를 다룹니다. 그 기준이 AWS Well-Architected Framework입니다.

## 1. AWS 전문 서비스

컴퓨팅, 스토리지, 데이터베이스 같은 기본 서비스 외에도 특정 용도에 맞춘 서비스가 있습니다.

| 분야               | 서비스 예                                                |
| ------------------ | -------------------------------------------------------- |
| 고객 응대          | Amazon Connect(클라우드 콜센터), Amazon SES(이메일 발송) |
| 최종 사용자 컴퓨팅 | Amazon WorkSpaces(가상 데스크톱)                         |
| IoT                | AWS IoT Core(디바이스 연결과 메시지 처리)                |
| 애플리케이션 통합  | AWS Step Functions(워크플로), Amazon EventBridge         |
| 프런트엔드·모바일  | AWS Amplify                                              |

직접 만들 필요가 없는 부분은 이런 서비스로 해결하고, 비즈니스의 차별화 요소에 집중하자는 것이 강의의 메시지입니다.

## 2. Well-Architected Framework의 6가지 핵심 요소

| 핵심 요소   | 질문                                     | 예시 원칙                                     |
| ----------- | ---------------------------------------- | --------------------------------------------- |
| 운영 우수성 | 시스템을 잘 운영하고 계속 개선하는가     | 작업을 코드로 수행, 작고 되돌릴 수 있는 변경  |
| 보안        | 데이터와 시스템을 보호하는가             | 최소 권한, 모든 계층에 보안 적용, 추적성 확보 |
| 안정성      | 장애에서 복구하고 수요에 맞게 동작하는가 | 자동 복구, 수평 확장, 용량 추측 중단          |
| 성능 효율성 | 리소스를 효율적으로 쓰는가               | 서버리스 활용, 몇 분 만에 글로벌 배포, 실험   |
| 비용 최적화 | 불필요한 비용 없이 가치를 내는가         | 사용량 기반 지불, 지출 분석과 귀속            |
| 지속 가능성 | 환경 영향을 줄이는가                     | 사용률 극대화, 관리형 서비스 사용             |

## 3. AWS Well-Architected Tool

콘솔에서 워크로드를 6가지 요소별 질문에 답하며 검토하면, 위험 수준과 개선 계획을 보여 주는 무료 도구입니다. 한 번 하고 끝내는 것이 아니라 **주기적으로** 검토하는 것이 핵심입니다.

## 4. 시리즈를 돌아보며

13편을 정리하면서 서비스가 따로 노는 목록이 아니라 하나의 그림으로 이어진다는 걸 느꼈습니다.

- 사용자는 **Route 53과 CloudFront**를 거쳐
- **VPC** 안의 **ELB**와 **Auto Scaling** 그룹의 **EC2** 또는 **Lambda**에 도착하고
- 데이터는 **RDS·DynamoDB**와 **S3**에 저장되며
- **IAM, KMS, WAF**가 지키고, **CloudWatch·CloudTrail**이 지켜보고
- **Budgets·Cost Explorer**로 비용을 관리하고
- 그 전체를 **Well-Architected**의 6가지 기준으로 점검합니다.

다음 목표는 이 내용을 바탕으로 AWS Certified Cloud Practitioner 시험을 보는 것입니다.

## 정리

- 6가지 핵심 요소: 운영 우수성, 보안, 안정성, 성능 효율성, 비용 최적화, 지속 가능성
- 검토는 Well-Architected Tool로, 한 번이 아니라 주기적으로
