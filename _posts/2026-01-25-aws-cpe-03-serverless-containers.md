---
layout: post
title: "[AWS] 3 서버리스와 컨테이너"
date: 2026-01-25 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 3편. 서버리스 컴퓨팅과 AWS Lambda, Amazon ECS·EKS·Fargate를 이용한 컨테이너 오케스트레이션, Elastic Beanstalk·Lightsail·Batch 같은 추가 컴퓨팅 서비스를 비교했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 1월 25일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'                  | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                         | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'                  | relative_url }}) |
| 3   | 서버리스와 컨테이너                                                   |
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

2편의 EC2는 서버를 직접 관리합니다. 3편은 그 관리 부담을 얼마나 AWS에 넘길 수 있는지에 따라 **서버리스**와 **컨테이너**를 살펴봅니다.

## 1. 관리 범위로 본 컴퓨팅 선택지

| 방식      | 고객이 관리                                  | 대표 서비스             |
| --------- | -------------------------------------------- | ----------------------- |
| 가상 머신 | OS, 런타임, 확장 설정, 애플리케이션          | Amazon EC2              |
| 컨테이너  | 컨테이너 이미지, (선택에 따라) 클러스터 노드 | Amazon ECS, Amazon EKS  |
| 서버리스  | 코드와 설정만                                | AWS Lambda, AWS Fargate |

## 2. 서버리스와 AWS Lambda

**서버리스**는 서버가 없다는 뜻이 아니라, 서버를 **프로비저닝하거나 관리할 필요가 없다**는 뜻입니다. 확장과 가용성도 AWS가 처리합니다.

**AWS Lambda**의 동작 방식

1. 코드를 Lambda 함수로 업로드합니다.
2. S3 업로드, API 요청, 일정 같은 **이벤트 소스**를 트리거로 연결합니다.
3. 이벤트가 오면 함수가 실행되고, 실행한 시간과 요청 수만큼만 요금을 냅니다.

- 요청이 몰리면 자동으로 동시 실행이 늘어납니다.
- 한 번 실행은 최대 15분까지라, 짧고 이벤트 중심인 작업에 맞습니다. 예: 업로드된 이미지 썸네일 만들기, API 백엔드.

## 3. 컨테이너와 오케스트레이션

컨테이너는 애플리케이션과 필요한 라이브러리를 하나로 묶어 어디서나 같은 방식으로 실행되게 합니다. 컨테이너가 많아지면 배포·확장·복구를 대신해 줄 **오케스트레이션**이 필요합니다.

| 서비스      | 역할                                                                  |
| ----------- | --------------------------------------------------------------------- |
| Amazon ECS  | AWS의 자체 컨테이너 오케스트레이션 서비스                             |
| Amazon EKS  | 관리형 Kubernetes                                                     |
| AWS Fargate | ECS·EKS용 서버리스 컨테이너 실행 환경, 노드(EC2)를 직접 관리하지 않음 |
| Amazon ECR  | 컨테이너 이미지 저장소                                                |

ECS나 EKS를 쓸 때 컨테이너를 **EC2 위에서 직접 관리**할지, **Fargate에 맡길지**를 고를 수 있다는 점이 핵심입니다.

## 4. 추가 컴퓨팅 서비스

| 서비스                | 한 줄 설명                                                                        |
| --------------------- | --------------------------------------------------------------------------------- |
| AWS Elastic Beanstalk | 코드만 올리면 용량, 로드 밸런싱, 확장, 모니터링 환경을 자동 구성                  |
| Amazon Lightsail      | 가상 서버, 스토리지, 네트워킹을 묶은 단순한 월정액 서비스. 소규모 웹사이트에 적합 |
| AWS Batch             | 대규모 배치 작업을 대기열에 넣고 필요한 컴퓨팅을 자동으로 할당                    |
| AWS Outposts          | AWS 인프라와 서비스를 온프레미스로 확장                                           |

## 5. 어떤 걸 고를까

- OS 수준 제어가 필요하거나 오래 실행되는 서버 → **EC2**
- 마이크로서비스, 이식성, Kubernetes 생태계 → **ECS/EKS (+ Fargate)**
- 이벤트에 반응하는 짧은 작업, 운영 부담 최소화 → **Lambda**
- 인프라 몰라도 웹앱 배포 → **Elastic Beanstalk**, 아주 단순하게 → **Lightsail**

## 정리

- 서버리스 = 서버 관리 없음 + 자동 확장 + 사용한 만큼 지불
- Lambda는 이벤트 기반, 최대 15분
- 컨테이너는 ECS/EKS로 오케스트레이션하고, 노드 관리는 Fargate로 넘길 수 있음
