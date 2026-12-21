---
title: "웹 반응속도 측정 지표 정리: LCP, FID (Core Web Vitals)"
date: 2023-04-14
categories: [프론트엔드]
tags: [웹성능, LCP, FID, INP, CoreWebVitals]
---

웹 서비스가 "느리다"는 체감은 단순 서버 응답 시간(TTFB)만으로 설명되지 않는다. Google이 사용자 경험(UX) 관점에서 제시한 핵심 성능 지표 **Core Web Vitals** 중 로딩과 반응성에 해당하는 **LCP**와 **FID**를 정리합니다.

## 1. LCP (Largest Contentful Paint) — 로딩 속도
- **의미:** 사용자가 페이지에 진입한 시점부터, 뷰포트 내에서 **가장 큰 콘텐츠(대표 이미지, 배너, 큰 텍스트 블록 등)가 화면에 렌더링되기까지 걸린 시간**.
- **권장 기준:**
  - 좋음(Good): **2.5초 이하**
  - 개선 필요: 2.5초 ~ 4.0초
  - 나쁨(Poor): 4.0초 초과
- **주요 개선 방법:**
  - 히어로 이미지 최적화(WebP/AVIF 변환, 적절한 해상도, `fetchpriority="high"`)
  - 렌더링 차단 CSS/JS 최소화 및 서버 응답 시간(TTFB) 단축
  - 웹 폰트 로딩 최적화(`font-display: swap`)

## 2. FID (First Input Delay) — 초기 반응성
- **의미:** 사용자가 페이지에서 **처음으로 상호작용(버튼 클릭, 링크 탭 등)을 했을 때부터 브라우저가 실제로 이벤트 핸들러를 처리하기 시작할 때까지의 지연 시간**.
- **권장 기준:**
  - 좋음(Good): **100ms 이하**
  - 개선 필요: 100ms ~ 300ms
  - 나쁨(Poor): 300ms 초과
- **왜 느려질까?** 메인 스레드가 무거운 JavaScript 번들을 파싱·실행하느라 바쁘면 사용자의 클릭 이벤트가 큐에서 대기하게 됩니다.
- **주요 개선 방법:** 코드 스플리팅(Code Splitting), 불필요한 서드파티 스크립트 지연 로딩, 긴 작업(Long Task) 분할.

> **참고:** 이후 Google은 첫 입력만 측정하는 FID의 한계를 보완해 페이지 체류 전체의 상호작용 지연을 측정하는 **INP(Interaction to Next Paint)**로 반응성 지표를 발전시켰습니다.

## 3. 측정 도구
- **Chrome DevTools → Lighthouse:** 로컬 개발 환경에서 즉시 측정 및 개선 항목 확인
- **PageSpeed Insights:** 실제 사용자 데이터(CrUX)와 실험실 데이터(Lab)를 함께 확인

## 참고 링크
- [웹 반응속도 측정(LCP, FID) 참고 글 (goddaehee)](https://goddaehee.tistory.com/349)
