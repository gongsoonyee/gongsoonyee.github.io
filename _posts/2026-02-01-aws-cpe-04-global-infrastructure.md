---
layout: post
title: "[AWS] 4 글로벌 인프라"
date: 2026-02-01 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 4편. 리전 선택 기준 4가지, 가용 영역과 고가용성, 엣지 로케이션과 Amazon CloudFront, Outposts·Local Zones, CloudFormation을 이용한 인프라 자동화를 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 2월 1일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'                  | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                         | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'                  | relative_url }}) |
| 3   | [서버리스와 컨테이너]({{ '/aws-cpe-03-serverless-containers/'         | relative_url }}) |
| 4   | 글로벌 인프라                                                         |
| 5   | [네트워킹]({{ '/aws-cpe-05-networking/'                               | relative_url }}) |
| 6   | [스토리지]({{ '/aws-cpe-06-storage/'                                  | relative_url }}) |
| 7   | [데이터베이스]({{ '/aws-cpe-07-database/'                             | relative_url }}) |
| 8   | [AI/ML과 데이터 분석]({{ '/aws-cpe-08-ai-ml-analytics/'               | relative_url }}) |
| 9   | [보안]({{ '/aws-cpe-09-security/'                                     | relative_url }}) |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

4편은 AWS 인프라가 전 세계에 어떻게 퍼져 있고, 그 구조를 이용해 서비스를 얼마나 안정적이고 빠르게 만들 수 있는지를 다룹니다.

## 1. 구성 요소

| 구성 요소     | 설명                                                             |
| ------------- | ---------------------------------------------------------------- |
| 리전          | 특정 지역에 있는 독립된 AWS 인프라 묶음. 여러 가용 영역으로 구성 |
| 가용 영역(AZ) | 리전 안에서 전력·냉각·네트워크가 분리된 하나 이상의 데이터 센터  |
| 엣지 로케이션 | 사용자 가까이에서 콘텐츠를 캐시하고 DNS를 처리하는 거점          |

가용 영역끼리는 수십 킬로미터 떨어져 있어 한 곳에 재해가 나도 다른 곳은 영향을 받지 않고, 동시에 지연 시간이 낮은 전용 네트워크로 연결되어 있습니다. 그래서 **애플리케이션을 최소 두 개 이상의 가용 영역에 나눠 배포**하는 것이 고가용성의 기본입니다.

## 2. 리전을 고르는 4가지 기준

| 기준                           | 질문                                             |
| ------------------------------ | ------------------------------------------------ |
| 데이터 거버넌스·법적 요구 사항 | 데이터가 반드시 특정 국가 안에 있어야 하는가     |
| 고객과의 근접성                | 사용자가 어디에 있고 지연 시간이 얼마나 중요한가 |
| 서비스 가용성                  | 필요한 서비스나 기능이 그 리전에서 제공되는가    |
| 요금                           | 같은 서비스라도 리전마다 가격이 다르다           |

데이터는 고객이 명시적으로 옮기지 않는 한 선택한 리전 밖으로 나가지 않습니다.

## 3. 엣지와 확장된 인프라

| 서비스            | 역할                                                     |
| ----------------- | -------------------------------------------------------- |
| Amazon CloudFront | 엣지 로케이션에서 콘텐츠를 캐시해 빠르게 전달하는 CDN    |
| Amazon Route 53   | DNS 서비스. 엣지에서 이름 조회를 처리                    |
| AWS Outposts      | AWS가 관리하는 랙을 고객 데이터 센터에 설치              |
| AWS Local Zones   | 대도시 가까이에 컴퓨팅을 두어 한 자릿수 밀리초 지연 제공 |
| AWS Wavelength    | 5G 통신망 안에 AWS 컴퓨팅을 배치                         |

## 4. 인프라 및 자동화

AWS와 상호 작용하는 모든 방법은 결국 **API 호출**입니다. 콘솔, CLI, SDK 모두 같은 API를 부릅니다.

- **AWS CloudFormation**: 템플릿(JSON/YAML)에 인프라를 선언하면 그대로 생성합니다. 같은 환경을 여러 리전과 계정에 똑같이 반복 배포할 수 있고, 수작업 실수를 줄입니다.
- 강의에서는 이를 **코드형 인프라(IaC)**의 장점으로 강조합니다. 인프라도 버전 관리와 리뷰 대상이 됩니다.

## 정리

- 리전 ⊃ 가용 영역 ⊃ 데이터 센터, 그리고 별도의 엣지 로케이션
- 리전 선택: 규정 → 근접성 → 서비스 가용성 → 요금
- 고가용성은 다중 AZ, 전 세계 전달은 CloudFront, 반복 배포는 CloudFormation
