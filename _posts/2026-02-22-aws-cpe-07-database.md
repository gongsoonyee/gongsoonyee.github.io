---
layout: post
title: "[AWS] 7 데이터베이스"
date: 2026-02-22 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 7편. 관계형 데이터베이스 Amazon RDS와 Aurora, NoSQL Amazon DynamoDB, 인메모리 캐시 ElastiCache, DocumentDB·Neptune 같은 목적별 데이터베이스와 마이그레이션 도구를 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증, 데이터베이스]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 2월 22일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'                  | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                         | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'                  | relative_url }}) |
| 3   | [서버리스와 컨테이너]({{ '/aws-cpe-03-serverless-containers/'         | relative_url }}) |
| 4   | [글로벌 인프라]({{ '/aws-cpe-04-global-infrastructure/'               | relative_url }}) |
| 5   | [네트워킹]({{ '/aws-cpe-05-networking/'                               | relative_url }}) |
| 6   | [스토리지]({{ '/aws-cpe-06-storage/'                                  | relative_url }}) |
| 7   | 데이터베이스                                                          |
| 8   | [AI/ML과 데이터 분석]({{ '/aws-cpe-08-ai-ml-analytics/'               | relative_url }}) |
| 9   | [보안]({{ '/aws-cpe-09-security/'                                     | relative_url }}) |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

7편은 데이터베이스입니다. 강의의 메시지는 하나로 요약됩니다. **하나의 데이터베이스로 모든 걸 하지 말고, 데이터 모델과 접근 패턴에 맞는 목적별 데이터베이스를 고르자.**

## 1. 관리형 데이터베이스를 쓰는 이유

EC2에 직접 DB를 설치하면 OS 패치, 백업, 복제, 장애 조치를 모두 직접 해야 합니다. 관리형 서비스는 이런 운영 작업을 AWS가 대신해, 고객은 스키마 설계와 쿼리 최적화에 집중할 수 있습니다.

## 2. 관계형 데이터베이스

| 서비스        | 특징                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Amazon RDS    | MySQL, PostgreSQL, MariaDB, Oracle, SQL Server, Db2를 관리형으로 제공. 자동 백업, 패치, 다중 AZ 배포, 읽기 전용 복제본 |
| Amazon Aurora | MySQL·PostgreSQL 호환 엔터프라이즈급 DB. 데이터를 3개 AZ에 6개 사본으로 저장하고, 표준 MySQL·PostgreSQL보다 높은 성능  |

정형 데이터, 테이블 간 관계, 트랜잭션(SQL)이 필요할 때 씁니다.

## 3. NoSQL: Amazon DynamoDB

- **키-값·문서** 데이터베이스이고 **서버리스**입니다. 서버나 용량을 관리하지 않습니다.
- 규모와 상관없이 한 자릿수 밀리초 응답을 목표로 하고, 트래픽에 따라 자동으로 확장됩니다.
- 스키마가 유연해서 항목마다 속성이 달라도 됩니다. 대신 복잡한 조인은 어렵기 때문에 **접근 패턴을 먼저 설계**해야 합니다.

## 4. 인메모리 캐시

| 서비스             | 용도                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------- |
| Amazon ElastiCache | Valkey·Redis OSS·Memcached 호환 캐시. 자주 읽는 데이터를 메모리에 두어 DB 부하를 줄임 |
| Amazon MemoryDB    | Redis 호환이면서 내구성 있는 인메모리 데이터베이스                                    |

## 5. 그 밖의 목적별 데이터베이스

| 서비스            | 데이터 모델                 | 예                                       |
| ----------------- | --------------------------- | ---------------------------------------- |
| Amazon DocumentDB | 문서(MongoDB 호환)          | 콘텐츠 관리, 카탈로그                    |
| Amazon Neptune    | 그래프                      | 소셜 네트워크, 추천, 사기 탐지           |
| Amazon Keyspaces  | 와이드 컬럼(Cassandra 호환) | 대규모 IoT 데이터                        |
| Amazon Timestream | 시계열                      | 센서, 모니터링 지표                      |
| Amazon Redshift   | 데이터 웨어하우스(분석용)   | BI, 대규모 집계 쿼리 (8편에서 다시 다룸) |

## 6. 데이터베이스 마이그레이션

- **AWS DMS(Database Migration Service)**: 원본 DB를 운영하면서 대상 DB로 데이터를 옮깁니다. 같은 엔진끼리(동종), 다른 엔진끼리(이기종) 모두 가능합니다.
- 이기종 마이그레이션에서는 **스키마 변환** 도구로 스키마와 코드를 먼저 변환합니다.

## 정리

- 관계형: RDS, 고성능·고가용성이 필요하면 Aurora
- NoSQL 키-값, 서버리스, 밀리초 응답: DynamoDB
- 읽기 성능은 ElastiCache, 데이터 모델이 특수하면 DocumentDB·Neptune 등 목적별 DB
