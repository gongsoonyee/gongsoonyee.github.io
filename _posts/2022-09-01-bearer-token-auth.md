---
title: "Bearer Token Auth 개념과 실무 적용 시 주의사항"
date: 2022-09-01
categories: [백엔드]
tags: [BearerToken, 인증, HTTP, JWT, OAuth2, 보안]
---

REST API를 설계하거나 외부 API를 연동할 때 가장 자주 마주치는 인증 헤더가 `Authorization: Bearer <token>`입니다. 이름의 의미와 동작 흐름, 보안상 챙겨야 할 포인트를 정리합니다.

## 1. Bearer Token이란?
영어 단어 **Bearer**는 **"소지자"**를 뜻합니다. 즉, **"이 토큰을 들고 있는 사람(소지자)에게 접근 권한을 부여한다"**는 의미다. OAuth 2.0(RFC 6750)에서 표준으로 정의된 방식이며, 토큰 자체의 형식은 보통 **JWT(JSON Web Token)**나 랜덤한 불투명(Opaque) 문자열을 사용합니다.

```http
GET /api/v1/profile HTTP/1.1
Host: api.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 2. 세션(Session) 인증 vs Bearer Token(JWT) 인증
| 항목 | 세션 기반 인증 | Bearer Token (JWT) |
|---|---|---|
| **상태 저장** | 서버(메모리/Redis)에 세션 저장 (Stateful) | 토큰 자체에 정보 포함 (Stateless) |
| **확장성** | 서버가 늘어나면 세션 공유 필요 | 별도 세션 저장소 없이 수평 확장 유리 |
| **강제 만료** | 서버에서 세션 삭제 시 즉시 무효화 | 만료 전까지 무효화 어려움 (블랙리스트 등 필요) |
| **모바일/외부 API** | 쿠키 관리 번거로움 | 헤더 전송으로 플랫폼 독립적 |

## 3. 실무에서 반드시 챙겨야 할 보안 포인트
Bearer Token은 **"토큰을 훔친 사람도 곧바로 권한을 얻는다"**는 특성 때문에 관리가 매우 중요합니다.

1. **HTTPS(TLS) 필수:** HTTP 평문으로 전송하면 중간자 공격(MITM)으로 토큰이 그대로 탈취됩니다.
2. **짧은 Access Token + Refresh Token 조합:** Access Token의 만료 시간은 짧게(예: 15분~1시간) 두고, 재발급용 Refresh Token은 안전하게 분리 보관합니다.
3. **URL 쿼리 파라미터에 넣지 않기:** `?access_token=...` 형태는 서버 액세스 로그, 브라우저 히스토리, `Referer` 헤더에 토큰이 남는다. 반드시 HTTP `Authorization` 헤더를 사용합니다.
4. **로그 마스킹:** 서버 디버그 로그에 `Authorization` 헤더 원문이 찍히지 않도록 필터링해야 합니다.
