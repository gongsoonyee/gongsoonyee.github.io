---
title: "Nginx 기초 정리: 리버스 프록시와 기본 설정 구조"
date: 2023-05-20
categories: [인프라]
tags: [Nginx, 웹서버, 리버스프록시, 인프라]
---

백엔드 API 서버(FastAPI, Spring Boot, Node.js 등)를 운영 환경에 올릴 때 거의 항상 앞단에 세우는 웹 서버가 **Nginx**다. 기본 역할과 `nginx.conf` 핵심 패턴을 정리합니다.

## 1. Nginx를 앞단에 두는 이유
- **리버스 프록시(Reverse Proxy):** 외부 요청을 받아 내부 포트(예: `localhost:8000`)의 애플리케이션 서버로 전달합니다. 내부 서버 구조를 숨길 수 있습니다.
- **정적 파일 서빙:** HTML, CSS, JS, 이미지 같은 정적 리소스를 애플리케이션 서버 대신 Nginx가 매우 빠르게 처리합니다.
- **SSL/TLS 종료(Termination):** HTTPS 인증서 처리를 Nginx 한 곳에서 담당하면 뒤쪽 백엔드 서버는 HTTP 통신에만 집중할 수 있습니다.
- **로드 밸런싱:** 여러 대의 백엔드 인스턴스로 트래픽을 분산(`upstream`)합니다.

## 2. 기본 리버스 프록시 설정 예시
```nginx
server {
    listen 80;
    server_name example.com;

    # 정적 파일 서빙
    location /static/ {
        alias /var/www/app/static/;
    }

    # 백엔드 API 프록시
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 3. 자주 쓰는 운영 명령어
```bash
# 설정 파일 문법 검사 (재시작 전 필수!)
sudo nginx -t

# 무중단 설정 반영
sudo systemctl reload nginx

# 서비스 상태 확인 및 로그 보기
sudo systemctl status nginx
tail -f /var/log/nginx/error.log
```

설정을 바꾼 뒤 `nginx -t`로 문법 검사를 먼저 돌리는 습관만 들여도 실수로 웹 서버가 내려가는 상황을 대부분 막을 수 있습니다.
