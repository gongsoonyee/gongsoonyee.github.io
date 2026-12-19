---
layout: post
title: "[AWS] 5 네트워킹"
date: 2026-02-08 12:00:00 +0900
description: "AWS Cloud Practitioner Essentials 5편. Amazon VPC와 퍼블릭·프라이빗 서브넷, 인터넷 게이트웨이와 VPN·Direct Connect, 보안 그룹과 네트워크 ACL의 차이, Route 53과 CloudFront를 이용한 글로벌 네트워킹을 정리했습니다."
categories: [Study]
tags: [AWS, 클라우드, 자격증, 네트워크]
image: assets/images/aws-cloud-practitioner-essentials/aws-logo.png
---

2026년 2월 8일

| 글  | 내용                                                                  |
| --- | --------------------------------------------------------------------- | ---------------- |
| 0   | [과정 개요]({{ '/aws-cloud-practitioner-essentials/'                  | relative_url }}) |
| 1   | [클라우드 소개]({{ '/aws-cpe-01-cloud-intro/'                         | relative_url }}) |
| 2   | [클라우드 컴퓨팅과 Amazon EC2]({{ '/aws-cpe-02-ec2/'                  | relative_url }}) |
| 3   | [서버리스와 컨테이너]({{ '/aws-cpe-03-serverless-containers/'         | relative_url }}) |
| 4   | [글로벌 인프라]({{ '/aws-cpe-04-global-infrastructure/'               | relative_url }}) |
| 5   | 네트워킹                                                              |
| 6   | [스토리지]({{ '/aws-cpe-06-storage/'                                  | relative_url }}) |
| 7   | [데이터베이스]({{ '/aws-cpe-07-database/'                             | relative_url }}) |
| 8   | [AI/ML과 데이터 분석]({{ '/aws-cpe-08-ai-ml-analytics/'               | relative_url }}) |
| 9   | [보안]({{ '/aws-cpe-09-security/'                                     | relative_url }}) |
| 10  | [모니터링·규정 준수·거버넌스]({{ '/aws-cpe-10-monitoring-governance/' | relative_url }}) |
| 11  | [요금과 지원]({{ '/aws-cpe-11-pricing-support/'                       | relative_url }}) |
| 12  | [AWS 클라우드로 마이그레이션]({{ '/aws-cpe-12-migration/'             | relative_url }}) |
| 13  | [Well-Architected 솔루션]({{ '/aws-cpe-13-well-architected/'          | relative_url }}) |

5편은 AWS 리소스를 어떤 네트워크 안에 두고, 누가 어디서 접근할 수 있게 할지를 다룹니다. 시험에서 보안 그룹과 네트워크 ACL 비교가 특히 자주 나옵니다.

## 1. Amazon VPC

**VPC(Virtual Private Cloud)**는 AWS 안에 만드는 나만의 격리된 가상 네트워크입니다. IP 주소 범위를 정하고, 그 안을 **서브넷**으로 나눕니다.

| 서브넷          | 특징                      | 예                              |
| --------------- | ------------------------- | ------------------------------- |
| 퍼블릭 서브넷   | 인터넷에서 접근 가능      | 웹 서버, 로드 밸런서            |
| 프라이빗 서브넷 | 인터넷에서 직접 접근 불가 | 데이터베이스, 내부 애플리케이션 |

## 2. VPC를 바깥과 연결하는 방법

| 구성 요소                                   | 연결 대상             | 특징                                            |
| ------------------------------------------- | --------------------- | ----------------------------------------------- |
| 인터넷 게이트웨이                           | 인터넷                | 퍼블릭 트래픽 출입구                            |
| NAT 게이트웨이                              | 인터넷(나가는 방향만) | 프라이빗 서브넷이 업데이트 등을 받을 때 사용    |
| 가상 프라이빗 게이트웨이 + Site-to-Site VPN | 온프레미스            | 인터넷 위의 암호화 터널                         |
| AWS Direct Connect                          | 온프레미스            | 인터넷을 거치지 않는 전용 회선, 안정적인 대역폭 |
| AWS Transit Gateway                         | 여러 VPC·온프레미스   | 허브처럼 연결을 한곳에서 관리                   |

강의의 커피숍 비유로는 인터넷 게이트웨이가 손님이 들어오는 정문, 가상 프라이빗 게이트웨이는 직원만 쓰는 뒷문, Direct Connect는 공급업체 전용 통로입니다.

## 3. 보안 그룹 vs 네트워크 ACL

| 항목      | 보안 그룹                                               | 네트워크 ACL                                                 |
| --------- | ------------------------------------------------------- | ------------------------------------------------------------ |
| 적용 범위 | 인스턴스(ENI) 단위                                      | 서브넷 단위                                                  |
| 상태      | **상태 저장(stateful)**: 허용한 요청의 응답은 자동 허용 | **상태 비저장(stateless)**: 들어오고 나가는 방향을 각각 확인 |
| 규칙      | 허용 규칙만                                             | 허용과 거부 모두                                             |
| 기본값    | 인바운드 전부 거부, 아웃바운드 전부 허용                | 기본 ACL은 전부 허용                                         |
| 평가      | 모든 규칙을 함께 평가                                   | 번호가 작은 규칙부터 순서대로                                |

패킷이 서브넷 경계를 넘을 때는 네트워크 ACL을, 인스턴스에 도달할 때는 보안 그룹을 통과합니다. 두 겹의 방어로 생각하면 됩니다.

## 4. 글로벌 네트워킹

- **Amazon Route 53**: 도메인 등록과 DNS. 지연 시간 기반, 지리 위치 기반, 장애 조치, 가중치 기반 등 **라우팅 정책**으로 사용자를 적절한 엔드포인트로 보냅니다.
- **Amazon CloudFront**: 엣지 로케이션에서 콘텐츠를 캐시해 전달합니다. Route 53이 사용자를 가까운 엣지로 안내하고, CloudFront가 그곳에서 응답하는 흐름으로 함께 쓰입니다.

## 정리

- VPC 안을 퍼블릭/프라이빗 서브넷으로 나누고, DB는 프라이빗에
- 인터넷은 인터넷 게이트웨이, 온프레미스는 VPN 또는 Direct Connect
- 보안 그룹 = 인스턴스·상태 저장·허용만 / NACL = 서브넷·상태 비저장·허용+거부
