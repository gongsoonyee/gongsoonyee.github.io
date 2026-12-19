---
layout: post
title: "[AWS] 12 AWS 클라우드로 마이그레이션"
date: 2026-03-29 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 12편. AWS Cloud Adoption Framework의 6가지 관점, 7가지 마이그레이션 전략(7R), Application Migration Service·DMS 같은 마이그레이션 도구, 온라인·오프라인 데이터 전송 방법을 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 3월 29일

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
| 12  | AWS 클라우드로 마이그레이션                                           |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

12편은 이미 온프레미스에서 돌아가는 시스템을 AWS로 옮기는 방법입니다. 기술보다 **어떤 전략으로, 어떤 순서로** 옮길지가 중심입니다.

## 1. AWS Cloud Adoption Framework(AWS CAF)

클라우드 도입을 조직 전체의 변화로 보고, 6가지 관점에서 준비할 것을 정리한 프레임워크입니다.

| 관점     | 주요 이해관계자           | 초점                                       |
| -------- | ------------------------- | ------------------------------------------ |
| 비즈니스 | CEO, CFO, 비즈니스 관리자 | 클라우드 투자가 비즈니스 목표에 기여하는가 |
| 인력     | 인사, 교육 담당           | 역량, 조직 구조, 변화 관리                 |
| 거버넌스 | CIO, 리스크·규정 담당     | 이점은 키우고 위험은 줄이는 관리 체계      |
| 플랫폼   | CTO, 아키텍트             | 확장 가능한 클라우드 플랫폼 설계           |
| 보안     | CISO, 보안 담당           | 기밀성, 무결성, 가용성                     |
| 운영     | IT 운영 관리자            | 서비스를 합의된 수준으로 운영              |

앞의 세 개는 비즈니스 역량, 뒤의 세 개는 기술 역량에 가깝습니다.

## 2. 7가지 마이그레이션 전략(7R)

| 전략                   | 설명                              | 예                                      |
| ---------------------- | --------------------------------- | --------------------------------------- |
| 리호스팅(Rehost)       | 그대로 옮기기(lift-and-shift)     | VM을 EC2로 이전                         |
| 재배치(Relocate)       | 하이퍼바이저 수준에서 통째로 이동 | VMware 환경을 VMware Cloud on AWS로     |
| 리플랫포밍(Replatform) | 핵심 구조는 두고 일부 최적화      | 자체 관리 DB를 Amazon RDS로             |
| 재구매(Repurchase)     | 다른 제품, 주로 SaaS로 교체       | 자체 CRM을 SaaS CRM으로                 |
| 리팩터링(Refactor)     | 클라우드 네이티브로 재설계        | 모놀리스를 서버리스·마이크로서비스로    |
| 보존(Retain)           | 당분간 온프레미스에 유지          | 곧 지원 종료되거나 옮기기 어려운 시스템 |
| 폐기(Retire)           | 더 이상 필요 없는 것은 종료       | 사용하지 않는 애플리케이션              |

노력과 이점은 대체로 리호스팅 → 리팩터링 쪽으로 갈수록 커집니다.

## 3. 마이그레이션 서비스와 도구

| 서비스                              | 역할                                                    |
| ----------------------------------- | ------------------------------------------------------- |
| AWS Application Discovery Service   | 온프레미스 서버 사용량과 의존성 정보를 수집해 계획 수립 |
| AWS Application Migration Service   | 서버를 AWS로 복제해 리호스팅을 자동화                   |
| AWS Database Migration Service(DMS) | 운영 중인 DB를 다운타임을 최소화하며 이전               |
| 스키마 변환 도구                    | 이기종 DB 이전 시 스키마와 코드를 변환                  |

## 4. 데이터를 옮기는 방법

**온라인 전송**

- **AWS DataSync**: 온프레미스 스토리지와 S3·EFS·FSx 사이의 데이터 전송을 자동화하고 가속
- **AWS Transfer Family**: SFTP, FTPS, FTP로 S3·EFS에 파일 전송
- **AWS Direct Connect**: 전용 회선으로 안정적으로 대용량 전송

**오프라인 전송**

- **AWS Snow Family**: 물리 장치를 받아 데이터를 담고 AWS로 보내면 S3에 올려 줍니다. 네트워크로 옮기기엔 너무 큰 데이터나 네트워크가 열악한 환경에서 씁니다.

판단 기준은 단순합니다. **데이터 양 ÷ 사용할 수 있는 대역폭**이 감당할 수 없을 만큼 길면 오프라인 전송을 고려합니다.

## 정리

- CAF 6가지 관점: 비즈니스, 인력, 거버넌스 / 플랫폼, 보안, 운영
- 7R: Rehost, Relocate, Replatform, Repurchase, Refactor, Retain, Retire
- 서버는 Application Migration Service, DB는 DMS, 파일은 DataSync, 초대용량은 Snow Family
