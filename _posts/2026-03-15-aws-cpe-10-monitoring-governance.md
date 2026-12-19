---
layout: post
title: "[AWS] 10 모니터링·규정 준수·거버넌스"
date: 2026-03-15 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 10편. CloudWatch와 CloudTrail로 하는 모니터링과 감사, AWS Config·Audit Manager·Artifact를 이용한 규정 준수, Organizations·Health·Trusted Advisor를 이용한 거버넌스를 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 3월 15일

| 글  | 내용                                                          |
| --- | ------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'          | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                 | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'          | relative_url }}) |
| 3   | [서버리스와 컨테이너]({{ '/aws-cpe-03-serverless-containers/' | relative_url }}) |
| 4   | [글로벌 인프라]({{ '/aws-cpe-04-global-infrastructure/'       | relative_url }}) |
| 5   | [네트워킹]({{ '/aws-cpe-05-networking/'                       | relative_url }}) |
| 6   | [스토리지]({{ '/aws-cpe-06-storage/'                          | relative_url }}) |
| 7   | [데이터베이스]({{ '/aws-cpe-07-database/'                     | relative_url }}) |
| 8   | [AI/ML과 데이터 분석]({{ '/aws-cpe-08-ai-ml-analytics/'       | relative_url }}) |
| 9   | [보안]({{ '/aws-cpe-09-security/'                             | relative_url }}) |
| 10  | 모니터링·규정 준수·거버넌스                                   |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'               | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'     | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'  | relative_url }}) |

10편은 "잘 돌아가고 있는지, 규칙을 지키고 있는지, 누가 무엇을 했는지"를 확인하는 서비스들입니다. 비슷해 보이는 서비스가 많아 **질문별로** 정리했습니다.

## 1. 질문으로 구분하기

| 알고 싶은 것                                    | 서비스              |
| ----------------------------------------------- | ------------------- |
| 리소스와 애플리케이션이 정상인가, 성능은 어떤가 | Amazon CloudWatch   |
| 누가, 언제, 어디서, 어떤 API를 호출했나         | AWS CloudTrail      |
| 리소스 설정이 규칙에 맞는가, 언제 바뀌었나      | AWS Config          |
| 감사에 필요한 증거를 어떻게 모으나              | AWS Audit Manager   |
| AWS가 어떤 인증을 받았나                        | AWS Artifact        |
| 여러 계정을 어떻게 한꺼번에 관리하나            | AWS Organizations   |
| AWS 쪽에 장애나 예정된 변경이 있나              | AWS Health          |
| 비용, 보안, 성능을 개선할 곳이 있나             | AWS Trusted Advisor |

## 2. 모니터링

**Amazon CloudWatch**

- **지표**: CPU 사용률, 요청 수 같은 수치를 수집합니다.
- **경보**: 지표가 임계값을 넘으면 알림을 보내거나 Auto Scaling 같은 작업을 실행합니다.
- **대시보드**: 여러 지표를 한 화면에서 봅니다.
- **Logs**: 애플리케이션과 서비스 로그를 모아 검색합니다.

**AWS CloudTrail**

- 계정에서 일어난 API 호출을 기록합니다. 콘솔 클릭도 결국 API 호출이라 모두 남습니다.
- 보안 사고 조사, 변경 이력 추적에 씁니다. 로그는 S3에 보관하고 무결성 검증을 켤 수 있습니다.

## 3. 규정 준수

- **AWS Config**: 리소스 구성을 계속 기록하고, "S3 버킷은 퍼블릭이면 안 된다" 같은 규칙에 맞는지 평가합니다.
- **AWS Audit Manager**: 감사 프레임워크에 맞춰 증거를 자동으로 수집합니다.
- **AWS Artifact**: SOC, ISO 등 AWS의 규정 준수 보고서를 내려받고 계약에 동의하는 포털입니다.

## 4. 거버넌스

**AWS Organizations**

- 여러 AWS 계정을 **조직 단위(OU)**로 묶어 관리합니다.
- **서비스 제어 정책(SCP)**으로 계정이나 OU에서 쓸 수 있는 최대 권한을 제한합니다.
- **통합 결제**로 청구서를 하나로 받고, 사용량을 합산해 볼륨 할인을 받습니다.

**AWS Health**: AWS 서비스 상태와 내 리소스에 영향을 주는 이벤트, 예정된 유지 관리를 알려 줍니다.

**AWS Trusted Advisor**: 계정을 점검해 권장 사항을 줍니다.

| 범주        | 예                                   |
| ----------- | ------------------------------------ |
| 비용 최적화 | 사용률 낮은 인스턴스                 |
| 성능        | 과도하게 사용되는 볼륨               |
| 보안        | 루트 MFA 미설정, 너무 열린 보안 그룹 |
| 내결함성    | 단일 AZ 배포, 스냅샷 없음            |
| 서비스 한도 | 할당량에 가까워진 리소스             |
| 운영 우수성 | 운영 모범 사례 위반                  |

## 정리

- 상태와 성능은 CloudWatch, API 기록은 CloudTrail, 설정 규칙은 Config
- 다계정 관리와 권한 상한은 Organizations와 SCP
- 개선 권장 사항은 Trusted Advisor, AWS 쪽 이벤트는 Health
