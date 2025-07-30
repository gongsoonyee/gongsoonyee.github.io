---
layout: post
title: "[AI·도구] Ollama에서 vLLM으로: 로컬 LLM 서빙 도구 비교"
date: 2025-07-30 12:00:00 +0900
description: "혼자 쓰기 편한 Ollama와 여러 사용자를 받는 서버용 vLLM을 구조, 모델 형식, 동시 요청 처리, 멀티 GPU, API 관점에서 비교하고, Ollama에서 vLLM으로 옮길 때 확인할 점과 언제 무엇을 쓸지 정리했습니다."
categories: [ AI, Development ]
tags: [ LLM, 오픈소스 ]
image: assets/images/2025-07-30-ollama-vs-vllm/throughput-a100.png
---

2025년 7월 30일 · @gongsoonyee

## 들어가며

로컬에서 LLM을 띄울 때 가장 먼저 손이 가는 도구는 Ollama입니다. 명령 한 줄이면 모델을 받아서 바로 대화할 수 있기 때문입니다. 그런데 여러 사람이 동시에 쓰는 서버로 올리려고 하면 이야기가 달라집니다. 이때 자주 비교 대상으로 나오는 것이 vLLM입니다.

두 도구는 "로컬 LLM 실행기"라는 점은 같지만 목표가 다릅니다. **Ollama는 한 사람이 편하게 쓰는 것**에, **vLLM은 GPU 한 장(또는 여러 장)으로 최대한 많은 요청을 처리하는 것**에 맞춰져 있습니다. 이 글에서는 둘의 차이와, Ollama로 시작한 서비스를 vLLM으로 옮길 때 확인할 점을 정리합니다.

## 1. 한눈에 비교

| 항목 | Ollama | vLLM |
|---|---|---|
| 목표 | 개인 PC에서 쉽게 실행, 빠른 프로토타입 | 여러 사용자를 받는 추론 서버, 처리량과 지연 시간 최적화 |
| 엔진 | llama.cpp 기반 | PyTorch + 자체 CUDA 커널 |
| 모델 형식 | GGUF (Q4_K_M 등) | Hugging Face 형식 (FP16/BF16, AWQ, GPTQ, FP8 등). GGUF는 실험적 지원 |
| 하드웨어 | CPU, Apple Silicon, GPU. VRAM이 부족하면 일부 레이어를 CPU로 넘김 | NVIDIA GPU가 주 무대 (AMD 등 일부 지원). 모델이 GPU 메모리에 올라가야 함 |
| 동시 요청 | 슬롯 수만큼 병렬 처리 (`OLLAMA_NUM_PARALLEL`) | continuous batching으로 요청을 계속 묶어서 처리 |
| 멀티 GPU | 레이어를 GPU별로 나눠 올림 | tensor parallelism, pipeline parallelism |
| 모델 전환 | 요청이 오면 모델을 올리고, 한동안 안 쓰면 내림 | 보통 프로세스 하나에 모델 하나를 띄워 둠 |
| API | 자체 API(`/api/chat`, `/api/generate`) + OpenAI 호환 API 일부 | OpenAI 호환 API (`/v1/chat/completions` 등) |
| 시작 | `ollama run llama3.1` | `vllm serve <모델>` |

## 2. 같은 GPU로 vLLM이 더 많이 처리하는 이유

### PagedAttention

LLM은 토큰을 생성할 때마다 앞 토큰들의 Key/Value(KV 캐시)를 GPU 메모리에 쌓아 둡니다. 요청마다 최대 길이만큼 메모리를 미리 잡아 두면, 실제로 쓰지 않는 공간이 많이 남습니다. vLLM은 운영체제의 페이지처럼 KV 캐시를 작은 블록 단위로 나눠 필요한 만큼만 할당합니다(PagedAttention, 참고 2). 낭비되는 메모리가 줄어드니 같은 GPU에 더 많은 요청을 동시에 올릴 수 있습니다.

![PagedAttention이 KV 캐시를 블록 단위로 나눠 필요한 만큼만 할당하는 과정]({{ '/assets/images/2025-07-30-ollama-vs-vllm/paged-attention.gif' | relative_url }})

*출처: vLLM 팀, vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention (2023)*

### Continuous batching

일반적인 배치 처리는 한 묶음이 모두 끝나야 다음 묶음을 시작합니다. 짧은 답변이 먼저 끝나도 긴 답변이 끝날 때까지 자리가 비어 있게 됩니다. vLLM은 토큰을 생성하는 단계마다 끝난 요청을 빼고 기다리던 요청을 바로 넣습니다. GPU가 쉬는 시간이 줄어서, 동시 사용자가 늘수록 처리량 차이가 커집니다.

vLLM 팀은 2023년 공개 당시 Hugging Face Transformers 대비 최대 24배의 처리량을 보고했습니다(참고 1). 다만 특정 실험 조건에서의 수치이므로 일반적인 성능 차이로 보기는 어렵습니다.

![A100 40GB 한 장에서 LLaMA-13B를 서빙할 때의 분당 처리 요청 수. HF 6.4, TGI 61.8, vLLM 154.2]({{ '/assets/images/2025-07-30-ollama-vs-vllm/throughput-a100.png' | relative_url }})

*출처: vLLM 팀, vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention (2023)*

### Tensor parallelism

GPU 두 장에 모델을 올릴 때 Ollama는 레이어를 나눠 담습니다. 1번 GPU가 앞쪽 레이어를 계산하는 동안 2번 GPU는 기다리는 구조라, 두 장을 동시에 쓰지 못합니다. vLLM은 `--tensor-parallel-size 2`로 각 레이어의 행렬 연산 자체를 두 GPU에 나눠 동시에 계산합니다. NVLink로 연결된 GPU라면 효과가 더 큽니다.

### Ollama도 동시 요청은 받는다

"Ollama는 동시 요청을 못 받는다"는 말은 정확하지 않습니다. `OLLAMA_NUM_PARALLEL`로 모델 하나가 동시에 처리할 요청 수(슬롯)를 정할 수 있습니다. 다만 슬롯마다 컨텍스트 메모리를 따로 잡고, vLLM 같은 정교한 스케줄링은 없습니다. 몇 명이 쓰는 정도는 괜찮지만, 동시 요청이 많아지면 대기 시간이 빠르게 늘어납니다.

## 3. Ollama에서 vLLM으로 옮길 때 확인할 점

### 모델 형식부터 확인하기

가장 큰 걸림돌은 모델 형식입니다. Ollama에서 쓰던 GGUF 파일을 vLLM에서 그대로 쓰기보다는, Hugging Face의 AWQ나 GPTQ 양자화 모델을 쓰는 것이 일반적입니다.

- 쓰려는 모델에 **공식 AWQ/GPTQ 버전**이 있는지 먼저 봅니다.
- 공식 버전이 없어서 커뮤니티가 만든 양자화 모델을 쓴다면, 같은 프롬프트로 Ollama(GGUF) 결과와 비교해 품질을 확인할 시간을 잡아 둡니다. 양자화 방식이 다르면 답변이 똑같이 나오지 않습니다.

### GPU 메모리를 미리 잡는다

vLLM은 시작할 때 GPU 메모리의 일정 비율(`--gpu-memory-utilization`, 기본 0.9)을 미리 잡아 KV 캐시로 씁니다. 같은 GPU에 다른 프로그램이나 다른 모델을 함께 올리려면 이 값을 낮춰야 합니다. 컨텍스트 길이(`--max-model-len`)와 동시 처리 개수(`--max-num-seqs`)도 메모리에 맞춰 정합니다.

```bash
vllm serve Qwen/Qwen2.5-32B-Instruct-AWQ \
  --tensor-parallel-size 2 \
  --max-model-len 8192 \
  --max-num-seqs 16 \
  --gpu-memory-utilization 0.85 \
  --port 8000
```

### 모델 여러 개는 프로세스를 나눠서

Ollama는 모델 이름만 바꾸면 알아서 모델을 올리고 내립니다. 편하지만, 모델을 바꿀 때마다 수십 초씩 기다리는 콜드 스타트가 생깁니다. vLLM은 보통 모델마다 프로세스를 따로 띄우고, 앞단에 LiteLLM 같은 게이트웨이를 두어 모델 이름으로 요청을 나눠 보냅니다. 인증도 게이트웨이에서 한 번에 처리할 수 있습니다.

### 클라이언트는 OpenAI 호환 API로

Ollama 자체 API(`/api/chat`)를 쓰고 있었다면 OpenAI 호환 API(`/v1/chat/completions`)로 바꿔 두는 것이 좋습니다. 이렇게 해 두면 나중에 엔진을 SGLang 같은 다른 서버로 바꿔도 클라이언트 코드는 그대로 둘 수 있습니다. Ollama도 `/v1` 경로를 지원하므로, 옮기기 전에 클라이언트부터 바꿔 두면 전환이 훨씬 수월합니다.

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="EMPTY")
response = client.chat.completions.create(
    model="Qwen/Qwen2.5-32B-Instruct-AWQ",
    messages=[{"role": "user", "content": "vLLM과 Ollama의 차이를 한 문장으로 설명해 줘."}],
)
print(response.choices[0].message.content)
```

## 4. 언제 무엇을 쓸까

| 상황 | 추천 |
|---|---|
| 노트북이나 맥에서 모델을 바로 써 보고 싶을 때 | Ollama |
| GPU 메모리가 부족해 CPU와 나눠 돌려야 할 때 | Ollama (GGUF + CPU 오프로드) |
| 여러 모델을 번갈아 가며 가볍게 테스트할 때 | Ollama |
| 팀이나 서비스에서 여러 명이 동시에 쓸 때 | vLLM |
| GPU 여러 장으로 큰 모델을 빠르게 돌릴 때 | vLLM (tensor parallelism) |
| 대량 배치 작업으로 처리량이 중요할 때 | vLLM |

정리하면 **혼자 쓰고 실험하는 단계는 Ollama, 여러 사람이 쓰는 서비스는 vLLM**입니다. Ollama가 나쁜 도구라서가 아니라, 동시 요청을 효율적으로 처리하는 것이 vLLM이 설계된 목적이기 때문입니다.

로컬에 LLM을 직접 띄운다고 해서 무조건 싸고 빠른 것도 아닙니다. GPU 비용뿐 아니라 운영, 모니터링, 보안(인증·접근 제어·로그)까지 직접 챙겨야 합니다. 상용 서비스에 쓴다면 모델 라이선스도 꼭 확인해야 합니다.

## 참고

1. vLLM 팀, [vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention](https://blog.vllm.ai/2023/06/20/vllm.html) (2023)
2. Kwon et al., [Efficient Memory Management for Large Language Model Serving with PagedAttention](https://arxiv.org/abs/2309.06180) (SOSP 2023)
3. r/LocalLLaMA, [Ollama or vLLM for serving?](https://www.reddit.com/r/LocalLLaMA/comments/1g7c4k5/ollama_or_vllm_for_serving/)
