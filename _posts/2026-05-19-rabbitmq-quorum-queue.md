---
title: "[백엔드] RabbitMQ Classic Queue 메모리 장애와 Quorum Queue 전환기"
date: 2026-05-19
categories: [인프라]
tags: [RabbitMQ, ClassicQueue, QuorumQueue, 트러블슈팅, 메시지큐]
---

메시지 브로커로 RabbitMQ를 운영할 때, 기본값인 **Classic Queue**를 그대로 쓰다가 메시지 적체로 인해 메모리 알람(High Memory Watermark)이 울리고 브로커 전체가 멈추는 장애를 겪는 경우가 흔합니다. Classic Queue의 구조적 한계와 **Quorum Queue**로 전환해야 하는 이유, 전환 시 체크포인트를 정리합니다.

## 1. Classic Queue에서 메모리 장애가 터지는 이유
- 소비(Consume) 속도보다 발행(Publish) 속도가 빨라져 큐에 메시지가 급격히 쌓이면, Classic Queue는 메시지 메타데이터와 페이로드를 메모리에 유지하려다 **Memory Watermark**에 도달합니다.
- Watermark를 넘기면 RabbitMQ는 모든 Publisher를 차단(Flow Control)하고, 페이징(디스크 스왑) 과정에서 응답 지연과 OOM 위험이 급증합니다.
- 또한 클러스터 환경에서 과거 사용되던 Classic Mirrored Queue(HA)는 복제 일관성과 장애 복구 성능 문제로 deprecated되었습니다.

## 2. Quorum Queue의 특징
RabbitMQ 3.8부터 도입된 **Quorum Queue**는 **Raft 합의 알고리즘**을 기반으로 설계된 복제 큐입니다.
- **데이터 안전성:** 리더와 팔로워 노드 간 과반수(Quorum) 합의를 거쳐 메시지를 디스크에 기록하므로 노드 장애 시 데이터 유실 위험이 크게 줄어듭니다.
- **메모리 효율성:** 최신 버전의 Quorum Queue는 메시지를 기본적으로 디스크 중심으로 관리하고 메모리에 최소한의 인덱스만 유지해, 대량 적체 시에도 메모리 사용량이 훨씬 예측 가능합니다.
- **Poison Message 방어:** `x-delivery-limit` 속성으로 반복 실패하는 메시지가 무한 재시도되며 워커를 마비시키는 현상을 막고 Dead Letter Exchange(DLX)로 안전하게 보낼 수 있습니다.

## 3. 전환 시 주의사항 (체크리스트)
- **기존 큐 타입 직접 변경 불가:** Classic Queue를 Quorum Queue로 제자리에서 바꿀 수 없으므로, 새 Quorum Queue(`x-queue-type: quorum`)를 생성하고 소비자를 이관(또는 Blue-Green 전환)해야 합니다.
- **미지원 기능 확인:** Non-durable 큐, Priority Queue, Global QoS 등은 Quorum Queue에서 지원되지 않으므로 기존 코드의 선언 옵션을 먼저 점검해야 합니다.
- **노드 수:** Raft 과반수 합의를 위해 클러스터 노드는 **홀수(최소 3대)** 구성이 권장됩니다.

*(실제 장애 당시의 메모리 그래프 및 전환 전후 메트릭은 내부 지표 정리 후 추가 예정)*
