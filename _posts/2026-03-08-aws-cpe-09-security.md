---
layout: post
title: "[AWS] 9 보안"
date: 2026-03-08 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 9편. IAM 사용자·그룹·역할·정책과 최소 권한 원칙, Shield·WAF를 이용한 네트워크·애플리케이션 보호, KMS를 이용한 데이터 보호, GuardDuty·Inspector·Security Hub로 하는 위협 탐지와 대응을 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증, 보안]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 3월 8일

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
| 9   | 보안                                                                  |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

9편은 보안입니다. 1편의 공동 책임 모델에서 **고객 책임**이었던 부분을 실제로 어떤 서비스로 지키는지 살펴봅니다.

## 1. 무단 액세스 차단: IAM

| 구성 요소   | 설명                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------ |
| 루트 사용자 | 계정을 만든 이메일로 로그인하는, 모든 권한을 가진 사용자. **MFA를 켜고 일상 작업에는 쓰지 않음** |
| IAM 사용자  | 사람이나 애플리케이션을 나타내는 개별 자격 증명                                                  |
| IAM 그룹    | 사용자 묶음. 그룹에 정책을 붙여 권한을 한 번에 관리                                              |
| IAM 역할    | 임시로 맡는 권한. EC2·Lambda 같은 서비스나 다른 계정, 외부 자격 증명이 사용                      |
| IAM 정책    | 허용·거부할 작업과 리소스를 적은 JSON 문서                                                       |

- **최소 권한 원칙**: 필요한 권한만 주고, 기본은 모두 거부입니다.
- **MFA**로 비밀번호 외에 한 가지 인증을 더합니다.
- 여러 계정의 사람 사용자를 한곳에서 관리할 때는 **IAM Identity Center**로 SSO를 구성합니다.

## 2. 네트워크와 애플리케이션 보호

| 서비스                 | 보호 대상                                                                  |
| ---------------------- | -------------------------------------------------------------------------- |
| AWS Shield Standard    | 모든 고객에게 무료로 적용되는 기본 DDoS 방어                               |
| AWS Shield Advanced    | 유료. 정교한 DDoS 탐지·완화, 대응팀 지원, 비용 보호                        |
| AWS WAF                | 웹 애플리케이션 방화벽. SQL 인젝션, XSS, 특정 IP 같은 요청을 규칙으로 차단 |
| 보안 그룹·네트워크 ACL | VPC 내부 트래픽 제어 (5편)                                                 |

## 3. 데이터 보호

- **저장 중 암호화**와 **전송 중 암호화(TLS)**를 모두 적용합니다.
- **AWS KMS**: 암호화 키를 만들고 관리하며, 누가 키를 쓸 수 있는지 IAM으로 통제합니다.
- **AWS Secrets Manager**: DB 비밀번호, API 키를 안전하게 저장하고 자동 교체합니다.
- **Amazon Macie**: S3에서 개인정보 같은 민감한 데이터를 찾아냅니다.

## 4. 보안 인시던트 탐지와 대응

| 서비스           | 역할                                                            |
| ---------------- | --------------------------------------------------------------- |
| Amazon GuardDuty | 로그와 네트워크 활동을 분석해 위협을 지능적으로 탐지            |
| Amazon Inspector | EC2, 컨테이너 이미지, Lambda의 소프트웨어 취약점 자동 점검      |
| Amazon Detective | 보안 이슈의 근본 원인 조사                                      |
| AWS Security Hub | 여러 보안 서비스의 결과를 한곳에 모으고 모범 사례 기준으로 점검 |

## 5. 추가 보안 리소스

- **AWS Artifact**: AWS의 규정 준수 보고서와 계약서를 내려받는 곳 (10편에서 다시)
- AWS 보안 블로그, 보안 모범 사례 문서, Well-Architected의 보안 요소

## 정리

- 계정 보호: 루트는 MFA 후 봉인, IAM은 최소 권한, 서비스에는 역할
- DDoS는 Shield, 웹 공격은 WAF, 키는 KMS, 비밀 값은 Secrets Manager
- 위협 탐지는 GuardDuty, 취약점은 Inspector, 통합 관리는 Security Hub
