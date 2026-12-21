---
title: "프론트엔드 개발 시 자주 쓰는 npm 명령어 모음"
date: 2022-12-08
categories: [개발도구]
tags: [npm, NodeJS, 프론트엔드, CLI]
---

React나 Node.js 프로젝트를 다룰 때마다 매번 헷갈리는 `npm` 핵심 명령어와 옵션을 치트시트 형태로 정리해 둡니다.

## 1. 프로젝트 초기화 & 패키지 설치
```bash
# package.json 생성 (-y는 기본값으로 바로 생성)
npm init -y

# package.json에 명시된 모든 의존성 설치
npm install

# 프로덕션 의존성 설치 (dependencies)
npm install axios

# 개발 전용 의존성 설치 (devDependencies)
npm install -D eslint prettier

# 전역(Global) 설치
npm install -g typescript

# CI/CD나 배포 환경에서 package-lock.json 기준으로 정확히 재현 설치
npm ci
```

> **`npm install` vs `npm ci`:** 협업이나 CI 환경에서는 `package-lock.json`을 수정하지 않고 `node_modules`를 깨끗하게 다시 설치하는 `npm ci`가 훨씬 안전합니다.

## 2. 패키지 삭제 · 업데이트 · 조회
```bash
# 패키지 삭제
npm uninstall axios

# 설치된 패키지 목록 확인 (최상위만)
npm list --depth=0

# 구버전 패키지 확인
npm outdated

# 패키지 업데이트
npm update
```

## 3. 스크립트 실행 및 보안 점검
```bash
# package.json의 scripts 실행
npm run dev
npm run build

# start, test는 run 생략 가능
npm start
npm test

# 의존성 보안 취약점 검사 및 자동 수정
npm audit
npm audit fix
```

## 4. `npx`는 언제 쓸까?
전역으로 깔기 애매한 CLI 도구를 **일회성으로 최신 버전 실행**하고 싶을 때 사용합니다.
```bash
npx create-vite@latest my-app
```
