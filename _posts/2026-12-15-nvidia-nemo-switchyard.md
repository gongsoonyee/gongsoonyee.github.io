---
title: "[AI·도구] NVIDIA NeMo Switchyard"
date: 2026-12-15
categories: [AI/ML]
tags: [NVIDIA, NeMo, Switchyard, LLMRouting, 비용최적화, AIAgent]
image: assets/images/2026-12-15-nvidia-nemo-switchyard/switchyard-og.png
image: assets/images/2026-12-15-nvidia-nemo-switchyard/switchyard-og.png
image: assets/images/2026-12-15-nvidia-nemo-switchyard/switchyard-og.png
---

LLM 앱이나 에이전트를 운영하다 보면 단순 분류·요약부터 복잡한 추론까지 매번 가장 비싼 최상위 모델만 호출해 비용이 눈덩이처럼 불어나곤 합니다. **NVIDIA NeMo Switchyard**는 에이전트 코드는 한 줄도 건드리지 않으면서, 각 LLM 호출을 **"그 일을 해낼 수 있는 가장 저렴한 모델"**로 자동 라우팅해 주는 오픈소스 도구입니다.

## 1. 핵심 아이디어
- 모든 요청에 최대 성능 모델이 필요한 것은 아니다.
- Switchyard는 요청의 난이도와 문맥을 보고 **쉬운 작업은 저렴한 모델(cheap)**로, **복잡한 작업은 고성능 모델(capable)**로 분기합니다.
- **OpenAI 및 Anthropic 네이티브 API 호환**을 유지하므로 기존 클라이언트 코드를 그대로 두고 모델·프로바이더 간 트래픽을 유연하게 라우팅할 수 있습니다.

## 2. 통합 경로 3가지
환경에 따라 세 가지 방식으로 바로 붙일 수 있습니다.
1. **NeMo Relay 플러그인:** 기존 Relay 배포판에 `routes.toml` 설정 파일 하나만 추가하면 끝.
2. **라이브러리 임베드:** Python 또는 Rust로 라우팅 알고리즘을 직접 호출하되, 실제 모델 호출은 기존 클라이언트를 그대로 사용.
3. **Standalone 프록시:** `cargo install switchyard-server`로 설치해 포트 `4000`에서 OpenAI/Anthropic 호환 엔드포인트를 띄워 사용. (LiteLLM이나 자체 게이트웨이에도 연동 가능)

## 3. 지원하는 라우팅 알고리즘
- **Capability:** 첫 요청을 LLM이 분석해 적합한 모델 등급을 판단.
- **Stage:** 도구(Tool) 응답이나 작업 단계를 패턴/LLM으로 판단해 전환.
- **Escalation:** 저렴한 모델부터 시도하고, 품질·실패 징후가 보이면 상위 모델로 승격(Escalation).
- **Advisor Gate:** 강한 모델이 약한 모델의 계획을 검토·승인하는 구조.
- 이 외에도 커스텀 기준과 Multi-target 라우팅을 지원합니다.

## 4. Terminal-Bench 2.1 (v0.2.0) 벤치마크 요약
| 전략 | 정확도 | 비용 | 비고 |
|---|---|---|---|
| **Opus 4.8 baseline** | 76.0% | $98.06 | 기준선 |
| **Escalation** | 75.7% | $85.00 | 정확도 99.6% 유지, 비용 13.3% 절감 |
| **Stage** | 72.7% | $68.19 | 정확도 95.7% 유지, 비용 30.5% 절감 |
| **Capability** | 71.2% | $79.32 | 정확도 93.7% 유지, 비용 19.1% 절감 |

## 마무리
일일이 태스크마다 모델을 하드코딩하기 번거롭고 API 비용도 절감하고 싶다면 충분히 도입을 검토해 볼 만한 도구다. 아직 pre-1.0 단계라 API 변경 가능성은 있지만, NeMo Relay / LiteLLM / Standalone 프록시 세 경로가 모두 동작하므로 실험 환경에 가볍게 붙여 벤치마크해 보기 좋습니다.

## 참고 링크
- [NVIDIA 공식 블로그: Route AI Agent Workloads Across Models with NVIDIA NeMo Switchyard](https://developer.nvidia.com/blog/route-ai-agent-workloads-across-models-with-nvidia-nemo-switchyard/)
- [Switchyard 소개 글 (note)](https://note.com/mutedgiant4126/n/n8a6bd6e59f6b?hl=ko)
- [Switchyard 정리 (tilnote)](https://tilnote.io/pages/6a986b2404a1f611c19e1e00)
- [NeMo Switchyard Wiki (AI SparkUp)](https://aisparkup.com/wiki/nemo-switchyard)
