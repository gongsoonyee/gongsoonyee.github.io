---
title: "[백엔드] MSA · Kafka · Redis · Docker · Kubernetes 핵심 기술 실전 적용 정리"
date: 2026-06-22
categories: [인프라]
tags: [MSA, Kafka, Redis, Docker, Kubernetes, 대용량트래픽]
---

AI 물류·배송 시스템이나 대용량 트래픽을 다루는 백엔드 아키텍처를 설계할 때 자주 조합되는 5가지 핵심 기술(**MSA, Kafka, Redis, Docker, Kubernetes**)의 역할과 실전 적용 포인트를 한 번에 정리합니다.

## 1. 아키텍처 내 각 기술의 역할
| 기술 | 핵심 역할 | 해결하는 문제 |
|---|---|---|
| **MSA** | 도메인 단위 서비스 분리 | 배포 독립성, 장애 격리, 팀별 확장성 |
| **Kafka** | 분산 이벤트 스트리밍 | 서비스 간 비동기 결합 해제(Decoupling), 대량 트래픽 버퍼링 |
| **Redis** | 인메모리 캐시 & 분산 락 | DB 읽기 부하 절감, 재고·배차 동시성 제어 |
| **Docker** | 컨테이너 패키징 | 로컬-개발-운영 환경 불일치 제거 |
| **Kubernetes** | 컨테이너 오케스트레이션 | 자동 스케일링(HPA), 무중단 배포, 자가 치유(Self-healing) |

## 2. 실전 적용 시 핵심 설계 포인트
- **MSA 경계와 분산 트랜잭션:** 서비스를 잘게 쪼개면 단일 DB 트랜잭션이 깨진다. 주문 → 재고 → 배송 같은 흐름은 동기 호출 체인 대신 **Kafka 이벤트 + Outbox 패턴 / Saga 패턴**으로 최종 일관성(Eventual Consistency)을 맞추는 것이 안정적입니다.
- **Kafka Consumer 멱등성(Idempotency):** 네트워크 재시도로 같은 이벤트가 두 번 소비될 수 있으므로, 이벤트 ID 기반 중복 처리 방지가 필수입니다.
- **Redis 캐시 전략:** 읽기 트래픽이 몰리는 조회 API는 `Cache-Aside` 패턴을 적용하되, TTL 만료 시 요청이 한꺼번에 DB로 몰리는 **Cache Stampede**와 동시성 경쟁 조건을 함께 고려해야 합니다.
- **Docker & Kubernetes 운영:** 멀티 스테이지 빌드로 이미지 크기를 줄이고, Kubernetes에서는 `readinessProbe` / `livenessProbe`와 `requests` / `limits` 리소스 스펙을 정확히 잡아두어야 롤링 업데이트와 오토스케일링이 의도대로 동작합니다.
