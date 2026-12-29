---
title: "[AWS] AWS S3 Presigned URL & boto3: 서버 부하 없이 안전하게 파일 업로드·다운로드하기"
date: 2026-03-14
categories: [백엔드]
tags: [AWS, S3, PresignedURL, boto3, Python]
---

대용량 이미지나 영상 파일을 클라이언트가 백엔드 API 서버를 거쳐 S3로 올리면, 백엔드 서버의 메모리와 네트워크 대역폭이 금방 병목에 걸린다. 이 문제를 깔끔하게 해결하는 표준 패턴이 **S3 Presigned URL**입니다.

## 1. Presigned URL 동작 흐름
1. 클라이언트가 백엔드에 "파일 업로드/다운로드 권한"을 요청합니다.
2. 백엔드는 사용자 인증·권한을 검증한 뒤, AWS IAM 자격증명(`boto3`)으로 **제한 시간(예: 5분)만 유효한 서명된 URL**을 발급해 반환합니다.
3. 클라이언트는 그 URL을 사용해 **S3와 직접 파일을 주고받는다.** (백엔드 서버를 거치지 않음)

## 2. Python `boto3` 구현 예시
```python
import boto3

s3 = boto3.client("s3", region_name="ap-northeast-2")

# 다운로드용 (GET) Presigned URL
def create_download_url(bucket: str, key: str, expires_in: int = 300) -> str:
    return s3.generate_presigned_url(
        ClientMethod="get_object",
        Params={"Bucket": bucket, "Key": key},
        ExpiresIn=expires_in,
    )

# 업로드용 (PUT) Presigned URL
def create_upload_url(bucket: str, key: str, content_type: str, expires_in: int = 300) -> str:
    return s3.generate_presigned_url(
        ClientMethod="put_object",
        Params={"Bucket": bucket, "Key": key, "ContentType": content_type},
        ExpiresIn=expires_in,
    )
```

## 3. 실무에서 자주 겪는 주의사항
- **CORS 설정 필수:** 브라우저에서 S3로 직접 `PUT` 요청을 보내려면 대상 S3 버킷의 CORS 정책에 프론트엔드 출처(Origin)와 `PUT` 메서드가 허용되어 있어야 합니다.
- **`Content-Type` 일치:** `put_object` 서명 시 지정한 `ContentType`과 클라이언트가 실제 요청 헤더에 보내는 `Content-Type`이 다르면 `403 SignatureDoesNotMatch` 에러가 발생합니다.
- **파일 크기 제한:** `PUT` Presigned URL은 크기 제한을 강제하기 어렵다. 업로드 용량 상한을 엄격히 제한해야 한다면 `generate_presigned_post`의 `content-length-range` 조건을 사용하는 편이 안전합니다.
