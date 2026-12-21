---
title: "SQL Injection이란? (+ 실전 코드 130곳 전수 점검과 LIKE 와일드카드 함정)"
date: 2021-10-12
categories: [보안]
tags: [SQLInjection, 보안, DB, Python, MySQL, PostgreSQL]
---

<!-- 발행 전 확인: 아래 점검 기록의 실제 파일명·줄 번호(policy_db.py:2176 등)는 공개 전 일반화된 예시명으로 치환하는 것을 권장합니다. -->

## 1. SQL Injection이란?
**SQL Injection**은 사용자가 입력한 값이 SQL 쿼리 문장의 일부로 그대로 해석되면서, 개발자가 의도하지 않은 쿼리가 실행되는 대표적인 웹 보안 취약점입니다.

예를 들어 아래처럼 문자열을 직접 이어 붙여 쿼리를 만들면 위험합니다.

```python
# 위험한 예시 (문자열 포매팅 / 이어 붙이기)
query = f"SELECT * FROM users WHERE username = '{user_input}'"
cursor.execute(query)
```

공격자가 `user_input`에 `' OR '1'='1` 같은 문자열을 넣으면 조건절이 항상 참이 되어 전체 계정이 조회되거나, 심하면 데이터 변조·삭제까지 이어질 수 있습니다.

### 기본 방어 원칙
1. **파라미터 바인딩(Prepared Statement):** 사용자 입력값은 절대 문자열로 합치지 않고 `%s`, `?` 같은 플레이스홀더로 바인딩합니다.
2. **화이트리스트 검증:** 컬럼명, 테이블명, 정렬 방향(`ASC`/`DESC`)처럼 바인딩이 불가능한 식별자는 반드시 코드에 고정된 화이트리스트와 대조합니다.
3. **최소 권한 DB 계정:** 애플리케이션 DB 계정에 불필요한 `DROP`, `ALTER` 권한을 주지 않습니다.

---

## 2. 실전 점검 사례: DB 접근 코드 130곳 전수 확인

실제 프로젝트에서 SQL Injection 취약점이 없는지 확인하기 위해 DB 접근 코드를 전수 점검했습니다.

### 점검 범위
- `backend/api/persistence/`의 `mysql_db.py`, `policy_db.py`, `postgres_db.py`
- `services/`, `core/batch`, `core/policy_build`에서 DB에 접근하는 코드
- SQL 문장 안에 변수를 끼워 넣는 곳 **약 130곳**을 전부 추출해 하나씩 확인
- `.format()`, `%` 포매팅, 문자열 이어 붙이기로 `execute()`에 넘기는 경로도 함께 확인

### Injection 관점에서 안전했던 이유
- **사용자 입력값:** 전부 `%s` 바인딩으로 넘어간다. `IN (...)` 절도 개수만큼 `%s`를 동적으로 생성해 바인딩하고, 검색어는 `LIKE` 패턴을 문자열로 만든 뒤 바인딩합니다.
- **정렬 컬럼과 방향:** 정렬 컬럼은 `_SORT_COLUMNS` 화이트리스트에 있는 값만 허용하고(`policy_db.py:2176`), 방향은 `ASC`나 `DESC` 둘 중 하나로 고정된다(`mysql_db.py:1899`).
- **동적 컬럼명과 테이블명:** 전부 코드에 박힌 상수 튜플이거나, `SHOW COLUMNS`로 확인한 고정 이름 중에서만 고릅니다. 요청 본문의 키가 컬럼명으로 들어가는 경로는 없습니다.
- **DDL (`ALTER TABLE ... ADD COLUMN`):** 상수로 정의된 DDL만 실행합니다.
- **Raw SQL 경로:** SQLAlchemy `text()` 같은 raw SQL 실행 경로는 없었습니다.
- **운영용 CLI 스크립트:** `scripts/` 아래 스크립트(예: `migrate_datetimes_utc_to_kst.py`)도 f-string으로 SQL을 만들지만, 끼워 넣는 값이 모두 코드 상수라 외부 입력이 들어오지 않습니다.

---

## 3. 덤으로 발견한 함정: `LIKE` 와일드카드 미처리

점검 과정에서 Injection은 아니지만 놓치기 쉬운 정확도 이슈를 하나 발견했습니다.

- `policy_db.py:4273`의 `keyword LIKE %s`는 바인딩을 쓰므로 SQL Injection은 발생하지 않지만, **검색어 자체에 `%`나 `_`가 들어갔을 때 이를 일반 글자로 이스케이프하지 않았다.**
- 사용자가 `%`를 입력하면 의도치 않게 전체 행이 매칭되어 검색 결과가 지나치게 넓어질 수 있습니다.

```python
def escape_like(value: str) -> str:
    return value.replace("\", "\\").replace("%", "\%").replace("_", "\_")
```

`mysql_db.py`에는 이미 이스케이프 헬퍼가 구현되어 있었는데, 다른 모듈에서 누락된 케이스였습니다. 보안 점검을 할 때는 Injection 여부뿐 아니라 이런 **검색 정확도·화이트리스트 일관성**까지 같이 확인하는 습관이 확실히 도움이 됩니다.
