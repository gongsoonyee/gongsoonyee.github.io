---
title: "[Python] FastAPI 정리: Starlette 라우팅 구조와 snake_case / camelCase 자동 변환"
date: 2026-09-21
categories: [백엔드]
tags: [FastAPI, Starlette, Python, Pydantic, API]
---

Python 백엔드에서 **FastAPI**를 쓰다 보면 내부적으로 **Starlette**(웹·ASGI)과 **Pydantic**(데이터 검증·직렬화) 두 축이 어떻게 맞물려 돌아가는지 이해해 둘 때가 온다. 자주 부딪히는 Starlette 라우팅 구조와 프론트엔드 협업 시 필수인 `snake_case` ↔ `camelCase` 변환 패턴을 정리합니다.

## 1. FastAPI 아래의 Starlette 라우팅 시스템
FastAPI의 `APIRouter`와 `FastAPI` 앱은 Starlette의 `Router`를 상속해 확장한 구조입니다.
- **라우트 매칭 순서:** 등록된 순서대로 경로 패턴을 검사합니다. 따라서 `/users/me` 같은 고정 경로는 반드시 `/users/{user_id}` 같은 동적 경로보다 **먼저** 선언해야 합니다.
- **ASGI 미들웨어 & Lifespan:** Starlette의 `lifespan` 컨텍스트 매니저를 사용하면 앱 시작 시 DB 커넥션 풀·ML 모델을 로드하고 종료 시 깔끔하게 해제할 수 있습니다.
- **Mount:** 하위 앱이나 정적 파일(`StaticFiles`)을 특정 경로 아래에 통째로 마운트할 때도 Starlette 라우팅 메커니즘이 그대로 동작합니다.

## 2. Python(`snake_case`) ↔ Frontend(`camelCase`) 자동 변환
Python 백엔드는 `snake_case`를 쓰고, TypeScript/React 프론트엔드는 `camelCase`를 쓰는 경우가 대부분입니다. 필드마다 수동으로 변환하지 않고 Pydantic v2의 `BaseModel` 공통 클래스를 하나 만들어 두면 깔끔합니다.

```python
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,  # Python 코드에서는 snake_case로도 생성 가능
    )

class UserResponse(CamelModel):
    user_id: int
    created_at: str
```

- 응답 직렬화 시 FastAPI가 `response_model=UserResponse`를 기준으로 `{"userId": 1, "createdAt": "..."}` 형태로 반환하게 하려면, 라우터 옵션에 `response_model_by_alias=True`(기본값)를 유지하면 됩니다.
- 요청 본문 역시 클라이언트가 `camelCase`로 보내면 백엔드에서는 자연스럽게 `req.user_id`로 접근할 수 있어 양쪽 코드 컨벤션을 모두 지킬 수 있습니다.
