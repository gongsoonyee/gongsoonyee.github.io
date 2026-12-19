---
layout: post
title: "[AWS] 6 스토리지"
date: 2026-02-15 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 6편. 블록·객체·파일 스토리지의 차이와 인스턴스 스토어·EBS, S3 스토리지 클래스와 수명 주기, EFS·FSx, Storage Gateway와 Elastic Disaster Recovery를 비교했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 2월 15일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'                  | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                         | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'                  | relative_url }}) |
| 3   | [서버리스와 컨테이너]({{ '/aws-cpe-03-serverless-containers/'         | relative_url }}) |
| 4   | [글로벌 인프라]({{ '/aws-cpe-04-global-infrastructure/'               | relative_url }}) |
| 5   | [네트워킹]({{ '/aws-cpe-05-networking/'                               | relative_url }}) |
| 6   | 스토리지                                                              |
| 7   | [데이터베이스]({{ '/aws-cpe-07-database/'                             | relative_url }}) |
| 8   | [AI/ML과 데이터 분석]({{ '/aws-cpe-08-ai-ml-analytics/'               | relative_url }}) |
| 9   | [보안]({{ '/aws-cpe-09-security/'                                     | relative_url }}) |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

6편은 데이터를 어디에 어떻게 저장할지 다룹니다. 서비스가 많아 헷갈리기 쉬운데, **블록 / 객체 / 파일** 세 갈래로 나누면 정리가 쉬워집니다.

## 1. 블록 스토리지

| 서비스          | 특징                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------- |
| 인스턴스 스토어 | EC2 호스트에 물리적으로 붙은 임시 디스크. 인스턴스를 **중지하거나 종료하면 데이터가 사라짐** |
| Amazon EBS      | EC2에 연결하는 네트워크 블록 볼륨. 인스턴스를 중지해도 데이터 유지                           |

- EBS 볼륨은 **하나의 가용 영역**에 속하고, 같은 AZ의 인스턴스에 연결합니다.
- **스냅샷**은 증분 백업입니다. 첫 스냅샷 이후에는 바뀐 블록만 저장하고, S3에 보관되어 다른 AZ에서 볼륨을 복원할 수 있습니다.
- **Amazon Data Lifecycle Manager**로 스냅샷 생성·보존·삭제를 자동화합니다.

## 2. 객체 스토리지: Amazon S3

S3는 데이터를 **버킷** 안의 **객체**(데이터 + 메타데이터 + 키)로 저장합니다. 용량 제한 없이 쓸 수 있고, 설계상 내구성은 99.999999999%(11개의 9)입니다.

| 스토리지 클래스               | 용도                                       |
| ----------------------------- | ------------------------------------------ |
| S3 Standard                   | 자주 접근하는 데이터                       |
| S3 Intelligent-Tiering        | 접근 패턴을 모를 때, 자동으로 계층 이동    |
| S3 Standard-IA                | 가끔 접근하지만 빨리 꺼내야 하는 데이터    |
| S3 One Zone-IA                | 단일 AZ에 저장, 재생성 가능한 데이터       |
| S3 Express One Zone           | 단일 AZ, 한 자릿수 밀리초의 매우 빠른 접근 |
| S3 Glacier Instant Retrieval  | 아카이브지만 밀리초 단위로 꺼냄            |
| S3 Glacier Flexible Retrieval | 아카이브, 몇 분~몇 시간 내 복원            |
| S3 Glacier Deep Archive       | 가장 저렴, 복원에 최대 수십 시간           |

- **S3 수명 주기 정책**으로 "30일 후 Standard-IA, 1년 후 Glacier로 이동, 7년 후 삭제" 같은 규칙을 자동 적용합니다.
- 버전 관리, 정적 웹사이트 호스팅, 버킷 정책을 통한 접근 제어도 많이 씁니다.

## 3. 파일 스토리지

| 서비스     | 특징                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| Amazon EFS | Linux용 관리형 NFS 파일 시스템. 여러 AZ의 여러 인스턴스가 동시에 접근, 자동으로 늘고 줄어듦           |
| Amazon FSx | 특정 파일 시스템을 관리형으로 제공: Windows File Server, Lustre(고성능 컴퓨팅), NetApp ONTAP, OpenZFS |

EBS는 한 AZ의 한 인스턴스에 붙는 디스크, EFS는 여러 인스턴스가 함께 쓰는 공유 폴더라고 구분하면 됩니다.

## 4. 추가 스토리지 솔루션

- **AWS Storage Gateway**: 온프레미스 애플리케이션이 클라우드 스토리지를 쓰게 해 주는 하이브리드 서비스. File Gateway, Volume Gateway, Tape Gateway가 있습니다.
- **AWS Elastic Disaster Recovery**: 온프레미스나 클라우드 서버를 AWS로 계속 복제해 두었다가 장애 시 빠르게 복구합니다.

## 5. 한눈에 비교

| 상황                                 | 선택            |
| ------------------------------------ | --------------- |
| EC2 부팅 디스크, 데이터베이스 볼륨   | EBS             |
| 임시 캐시, 버퍼                      | 인스턴스 스토어 |
| 이미지, 백업, 데이터 레이크, 정적 웹 | S3              |
| 장기 보관 아카이브                   | S3 Glacier 계열 |
| 여러 Linux 서버가 공유하는 파일      | EFS             |
| Windows 공유 폴더, HPC 파일 시스템   | FSx             |
| 온프레미스와 클라우드 연결           | Storage Gateway |

## 정리

- 블록(EBS·인스턴스 스토어) / 객체(S3) / 파일(EFS·FSx)
- 인스턴스 스토어는 임시, EBS는 AZ 단위 영구 볼륨
- S3는 접근 빈도에 맞는 클래스 + 수명 주기 정책으로 비용 최적화
