---
title: "[데이터베이스] PostgreSQL 정리: 실무에서 사랑받는 이유와 JSONB · pgvector"
date: 2026-02-10
categories: [DB]
tags: [PostgreSQL, DB, RDBMS, JSONB, pgvector]
---

최근 백엔드와 AI 서비스를 새로 구축할 때 가장 먼저 검토하는 RDBMS가 **PostgreSQL**입니다. 표준 SQL 준수도가 높을 뿐 아니라, 반정형 데이터와 벡터 검색까지 하나의 DB 안에서 해결할 수 있는 확장성이 강력합니다.

## 1. 실무에서 PostgreSQL을 선택하는 이유
- **강력한 MVCC와 트랜잭션 안정성:** 읽기/쓰기 동시성이 우수하고 DDL까지 트랜잭션으로 롤백할 수 있습니다.
- **JSONB 지원:** 스키마가 유동적인 메타데이터나 외부 API 응답을 바이너리 JSON(`JSONB`)으로 저장하고, **GIN 인덱스**를 걸어 빠르게 조회할 수 있습니다.
- **풍부한 확장 생태계(Extensions):** 전문 검색, 지리 정보(`PostGIS`), 시계열(`TimescaleDB`), 벡터 검색(`pgvector`)을 확장 모듈로 바로 얹을 수 있습니다.

## 2. AI 서비스에서의 활용: `pgvector`
별도의 전용 Vector DB를 운영하기 부담스러운 규모라면, 기존 PostgreSQL에 `pgvector`를 붙여 관계형 데이터(권한, 카테고리, 날짜)와 벡터 유사도 검색을 **단일 SQL 트랜잭션**으로 처리할 수 있습니다.

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documents (
    id BIGSERIAL PRIMARY KEY,
    category TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(1536)
);

-- 코사인 거리(<=>) 기반 유사도 검색 + 메타데이터 필터
SELECT id, content
FROM documents
WHERE category = 'cosmetics'
ORDER BY embedding <=> '[0.01, -0.02, ...]'
LIMIT 5;
```

## 3. 운영 시 기본 체크포인트
- 커넥션 수가 많아지면 프로세스 기반 구조상 메모리 부담이 커지므로 **PgBouncer** 같은 커넥션 풀러를 앞단에 두는 것이 좋습니다.
- `VACUUM` / `AUTOVACUUM` 설정과 슬로우 쿼리(`pg_stat_statements`) 모니터링을 초기에 켜두면 장애 예방에 큰 도움이 됩니다.
