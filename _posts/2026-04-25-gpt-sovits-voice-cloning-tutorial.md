---
layout: post
title: "[AI·도구] GPT-SoVITS로 3분짜리 음성으로 내 TTS 모델 만들기 (v2Pro 튜토리얼)"
date: 2026-04-25 12:00:00 +0900
description: "음성 에이전트에 원하는 목소리를 입힐 수 있는지 보려고 GPT-SoVITS v2Pro를 돌려 봤습니다. 3분 남짓한 음성을 잘라 받아쓰고, SoVITS와 GPT를 미세 조정해 WebUI에서 합성하기까지의 과정을 화면 캡처와 함께 정리했습니다."
categories: [ AI ]
tags: [ 딥러닝, 음성 합성, 오픈소스, Python ]
image: assets/images/2026-04-25-gpt-sovits-voice-cloning/08-inference.jpg
---

2026년 4월 25일 · @gongsoonyee

## 시작하게 된 계기

요즘 목소리로 일을 시키는 에이전트를 테스트하고 있습니다. 그러다 에이전트 목소리도 원하는 목소리로 커스텀할 수 있는지 확인해 보고 싶어졌습니다.

그러다 평소 즐겨 보는 코딩애플 채널에서 [「이 말투로 TTS를 만들면 어떻게 될까」](https://www.youtube.com/watch?v=bYxwtLvFNRI) 영상을 봤습니다. 영상에서 쓴 도구가 [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS)였고, 그대로 따라 해 봤습니다. 통합 패키지를 바탕화면에 풀고, 성우 샘플 음성 3개(약 3분)로 데이터셋을 만들어 미세 조정(fine-tuning)한 다음 새 문장을 읽혀 봤습니다. 음성을 자르기 시작해서 학습이 끝날 때까지 25분쯤 걸렸습니다.

아래는 그때 남은 파일과 로그를 다시 열어 보며 WebUI 단계를 순서대로 정리한 기록입니다.

## GPT-SoVITS 구조

GPT-SoVITS는 모델 두 개를 이어 붙인 구조입니다.

| 구성 요소 | 하는 일 | 학습 결과 파일 |
|---|---|---|
| GPT (s1) | 텍스트(음소)와 참고 음성을 보고 말투와 억양이 담긴 의미론적 토큰을 자기회귀 방식으로 만든다 | `GPT_weights_v2Pro/*.ckpt` |
| SoVITS (s2) | 의미론적 토큰과 참고 음성의 음색으로 실제 파형(wav)을 만든다 | `SoVITS_weights_v2Pro/*.pth` |

README에 따르면 사전 학습된 베이스 모델만으로도 5초짜리 참고 음성을 넣어 비슷한 목소리를 내는 제로샷(zero-shot) 합성이 되고, 1분 정도의 데이터로 미세 조정하면 음색이 더 비슷해집니다. 지원 언어는 중국어, 영어, 일본어, 한국어, 광둥어입니다.

버전은 v1, v2, v3, v4, v2Pro, v2ProPlus가 있습니다. 제가 받은 패키지는 `GPT-SoVITS-v2pro-20250604`이고 기본값인 v2Pro로 진행했습니다. README 설명으로는 v2Pro가 v2보다 VRAM을 조금 더 쓰지만, v2와 같은 하드웨어 비용과 속도로 v4보다 좋은 성능을 냅니다. v2와 다른 점은 화자 인증(speaker verification) 모델에서 뽑은 화자 특성을 함께 쓴다는 것입니다.

## 테스트 환경

| 항목 | 내용 |
|---|---|
| OS | Windows 10 |
| GPU | NVIDIA GeForce RTX 3090 (24GB) |
| 패키지 | GPT-SoVITS-v2pro-20250604 윈도우 통합 패키지 (`runtime/` 안에 Python 포함) |
| 모델 버전 | v2Pro |
| 학습 데이터 | 성우 샘플 음성 mp3 3개, 잘라서 33개 구간, 약 3분 26초 |

## 0. 설치와 실행

윈도우에서는 통합 패키지가 제일 편합니다. [GitHub 릴리스](https://github.com/RVC-Boss/GPT-SoVITS/releases)나 README의 링크에서 7z 파일을 받아 압축을 풀면 됩니다. 파이썬, PyTorch, 사전 학습 모델이 `runtime/`과 `GPT_SoVITS/pretrained_models/` 안에 들어 있어서 따로 설치할 게 없습니다.

`go-webui.bat`을 더블클릭하면 실행됩니다. 저는 한국어 UI로 뜨도록 마지막 인자를 `ko-KR`로 바꿔 뒀습니다.

```bat
set "SCRIPT_DIR=%~dp0"
set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"
cd /d "%SCRIPT_DIR%"
set "PATH=%SCRIPT_DIR%\runtime;%PATH%"
runtime\python.exe -I webui.py ko-KR
pause
```

잠시 뒤 브라우저에 `http://127.0.0.1:9874`로 메인 WebUI가 열립니다. 탭은 세 개입니다.

- 0-전처리 데이터셋 획득 도구: 보컬 분리, 음성 자르기, 받아쓰기(ASR), 텍스트 교정
- 1-GPT-SoVITS-TTS: 데이터셋 포맷팅, 미세 조정 학습, 추론
- 2-GPT-SoVITS-음성 변환: 음성 변환(VC)

리눅스나 맥에서는 저장소를 클론해 `install.sh`(윈도우 소스 설치는 `install.ps1`)로 환경을 만든 뒤 `python webui.py ko-KR`로 실행하면 같은 화면이 나옵니다.

## 1. 음성 자르기 (0b)

원본 음성을 학습하기 좋은 길이로 자르는 단계입니다. 배경음악이 섞인 음성이라면 0a의 UVR5로 보컬만 먼저 분리하면 되는데, 제 샘플은 깨끗한 낭독 음성이라 건너뛰었습니다.

`0b-음성 분할 도구`의 입력 경로에 mp3가 든 폴더(`C:\Users\SA\Desktop\voice-dataset`)를 넣고 `켜기음성 분할`을 누릅니다. 나머지 값은 기본값 그대로 뒀습니다.

![0b 음성 분할 도구 설정 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/01-slicer.jpg' | relative_url }})

| 파라미터 | 기본값 | 의미 |
|---|---|---|
| threshold | -34 | 이 값(dB)보다 조용한 구간을 자를 후보로 본다 |
| min_length | 4000 | 한 조각의 최소 길이(ms). 짧으면 다음 조각과 이어 붙인다 |
| min_interval | 300 | 자르는 데 필요한 최소 무음 간격(ms) |
| max_sil_kept | 500 | 자른 뒤 앞뒤에 남길 최대 무음 길이(ms) |

결과는 `output/slicer_opt/`에 `원본파일명.mp3_시작샘플_끝샘플.wav` 형식으로 저장됩니다. 파일 3개가 조각 33개로 나뉘었고, 32kHz 기준으로 합치면 약 206초(3분 26초)였습니다. 마지막 조각 하나는 40초 넘게 잘렸는데, 이렇게 긴 조각은 학습에 부담이 되니 직접 나눠 주는 편이 좋습니다.

## 2. 받아쓰기 (0c ASR)

잘라 낸 wav마다 무슨 문장을 말하는지 텍스트가 있어야 합니다. `0c-음성 인식 도구`에서 입력 폴더를 `output/slicer_opt`로 두고, 한국어라면 Faster Whisper를 골라야 합니다. 기본값인 达摩 ASR은 중국어 전용입니다.

![0c 음성 인식 도구에서 Faster Whisper와 한국어를 선택한 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/02-asr.jpg' | relative_url }})

- ASR 모델: `Faster Whisper (多语种)`
- 모델 크기: `large-v3-turbo`
- 언어: `ko`
- 정밀도: GPU면 `float16`, CPU면 `float32`

끝나면 `output/asr_opt/slicer_opt.list`가 생깁니다. 한 줄에 `wav 경로|화자명|언어|텍스트`가 들어 있습니다.

![ASR 결과 slicer_opt.list 파일 내용]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/asr-list.jpg' | relative_url }})

대부분 맞게 받아 적었지만 "꿰뚫을 듯"은 "꾀뚫을 듯"으로, "태울 듯"은 "대일뜻"으로 적혔습니다. 텍스트가 틀리면 모델이 발음을 잘못 배우니, 시간이 있으면 `0d-음성 텍스트 교정 및 주석 도구`를 켜고 오디오를 들으면서 고치는 게 좋습니다. 저는 이번에는 그대로 진행했습니다.

## 3. 훈련 데이터셋 포맷팅 (1A)

`1-GPT-SoVITS-TTS` 탭으로 넘어가서 맨 위에 실험 이름과 모델 버전을 정합니다. 저는 `PROJECT1`이라고 쓰려다 `PROEJCT1`로 오타를 냈습니다. 이 이름이 이후 폴더와 가중치 파일명에 전부 붙으니 처음에 잘 정해 두세요.

![1A 훈련 데이터셋 포맷팅 도구 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/03-format.jpg' | relative_url }})

- 텍스트 주석 파일: `output/asr_opt/slicer_opt.list`
- 훈련 세트 오디오 디렉터리: `output/slicer_opt` (list에 경로가 들어 있으면 비워도 됩니다)

`1Aabc-훈련 데이터셋 포맷팅 원클릭 실행`을 누르면 세 단계가 차례로 돌아갑니다.

| 단계 | 하는 일 | 결과물 (`logs/실험이름/`) |
|---|---|---|
| 1Aa 텍스트 토큰화 | 텍스트를 음소로 바꾸고 BERT 특성 추출 | `2-name2text.txt`, `3-bert/` |
| 1Ab 음성 SSL 특성 | HuBERT로 음성 특성 추출, 32kHz로 리샘플링 | `4-cnhubert/`, `5-wav32k/` (v2Pro는 화자 특성 `7-sv_cn/`도 생성) |
| 1Ac 의미론적 토큰 | SoVITS 사전 학습 모델로 의미론적 토큰 추출 | `6-name2semantic.tsv` |

조각 33개라 1분 남짓이면 끝났습니다.

## 4. 미세 조정 학습 (1B)

`1B-미세 조정 훈련` 탭에서 SoVITS와 GPT를 따로 학습합니다. 순서는 상관없지만 보통 SoVITS부터 돌립니다.

![1B 미세 조정 훈련 화면, SoVITS와 GPT 학습 설정]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/04-train.jpg' | relative_url }})

데이터가 적어서 배치 크기만 2로 낮추고 나머지는 기본값을 썼습니다.

| 항목 | SoVITS | GPT |
|---|---|---|
| 배치 크기 | 2 | 2 |
| 총 epoch | 8 | 15 |
| 저장 주기 | 4 epoch마다 | 5 epoch마다 |
| 기타 | 텍스트 모듈 학습률 가중치 0.4, fp16 | DPO 끔, 16-mixed precision |
| 사전 학습 모델 | `v2Pro/s2Gv2Pro.pth`, `s2Dv2Pro.pth` | `s1v3.ckpt` |

학습 로그(`logs/PROEJCT1/train.log`)를 보면 SoVITS 8 epoch는 13시 39분에 시작해 13시 43분에 끝났습니다. RTX 3090으로 4분쯤 걸렸고 epoch 4와 8에서 가중치가 저장됐습니다. 이어서 돌린 GPT 15 epoch는 2분 정도 걸렸습니다.

![SoVITS 학습 로그 train.log]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/train-log.jpg' | relative_url }})

학습을 마친 프로젝트 폴더는 아래와 같습니다. 추론에는 `SoVITS_weights_v2Pro/`와 `GPT_weights_v2Pro/`에 있는 가중치 파일 두 개만 있으면 됩니다.

![학습 후 프로젝트 폴더 구조]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/folder.jpg' | relative_url }})

epoch를 늘린다고 꼭 좋아지지는 않습니다. 데이터가 몇 분 정도라면 SoVITS는 8~10, GPT는 10~15 epoch로 먼저 들어 보고, 중간 저장본(e4/e8, e5/e10/e15)끼리 비교해서 고르면 됩니다.

## 5. 추론 (1C)

`1C-추론` 탭에서 방금 만든 GPT(`PROEJCT1-e15.ckpt`)와 SoVITS(`PROEJCT1_e8_s392.pth`) 가중치를 고르고 `켜기TTS 추론 WebUI`를 누릅니다. 새 파일이 목록에 없으면 `모델 경로 새로 고침`을 누르세요.

![1C 추론 탭에서 학습한 가중치를 선택하고 추론 WebUI를 켠 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/05-infer-launch.jpg' | relative_url }})

그러면 `http://127.0.0.1:9872`에 추론용 WebUI가 따로 뜹니다.

![추론 WebUI에서 참고 음성과 목표 텍스트를 넣고 합성한 결과]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/08-inference.jpg' | relative_url }})

1. 참고 오디오: 학습 데이터 중 발음이 깨끗한 3~10초짜리 조각을 하나 올립니다. 저는 6.4초짜리를 썼습니다. 10초를 넘으면 오류가 납니다.
2. 참고 오디오의 텍스트와 언어: 그 조각의 대사를 정확히 적고 언어를 `한국어`로 고릅니다. 텍스트를 비우면 "참고 텍스트 없이" 모드로 돌아가는데, 이때는 미세 조정한 GPT를 쓰는 게 좋습니다.
3. 합성할 텍스트와 언어: 읽힐 문장을 넣습니다. 영어 단어가 섞여 있으면 `한영 혼합`을 고릅니다.
4. `합성 음성`을 누르면 오른쪽 아래에 결과 오디오가 나옵니다.

"안녕하세요. GPT-SoVITS로 직접 학습시킨 목소리입니다. 오늘은 음성 합성 튜토리얼을 함께 따라가 보겠습니다."를 넣었더니 10초쯤 되는 음성이 몇 초 만에 나왔습니다. 콘솔 로그를 보면 GPT가 의미론적 토큰을 초당 100개 넘게 만들었습니다. 같은 로그의 텍스트 전처리 결과에서는 `GPT-SoVITS`가 `G P T- So V I T S`처럼 글자 단위로 쪼개져 있었습니다. 영어 약어나 고유명사를 원하는 발음으로 읽히려면 한글로 풀어 쓰는 편이 안전합니다.

자주 건드리는 옵션은 이 정도입니다.

| 옵션 | 기본값 | 팁 |
|---|---|---|
| 자르기 옵션 | 네 문장씩 묶기 | 긴 글은 문장 단위로 잘라야 중간에 뭉개지지 않는다 |
| 언어 속도 | 1.0 | 0.9~1.1 사이에서 조금씩 조절 |
| top_k / top_p / temperature | 15 / 1 / 1 | 결과가 들쭉날쭉하면 temperature를 조금 낮춘다 |
| 문장 간 정지 시간 | 0.3초 | 낭독체라면 조금 늘리면 자연스럽다 |

## 6. 에이전트에 붙이려면: API 서버

원래 목적은 에이전트의 목소리를 바꾸는 것이었으니, WebUI 말고 코드에서 부를 방법이 필요합니다. 패키지에 들어 있는 `api_v2.py`가 그 역할을 합니다. 학습한 가중치는 `GPT_SoVITS/configs/tts_infer.yaml`의 `custom` 항목에 적습니다. 통합 패키지에는 `device: cpu`로 되어 있으니 GPU를 쓰려면 `cuda`로 바꿔 줍니다.

```yaml
custom:
  device: cuda
  is_half: true
  version: v2Pro
  t2s_weights_path: GPT_weights_v2Pro/PROEJCT1-e15.ckpt
  vits_weights_path: SoVITS_weights_v2Pro/PROEJCT1_e8_s392.pth
```

```bash
runtime\python.exe api_v2.py -a 127.0.0.1 -p 9880 -c GPT_SoVITS/configs/tts_infer.yaml
```

서버가 뜨면 GET 요청 하나로 wav를 받을 수 있습니다.

```text
http://127.0.0.1:9880/tts?text=안녕하세요&text_lang=ko&ref_audio_path=ref.wav&prompt_lang=ko&prompt_text=참고음성대사&text_split_method=cut5&media_type=wav
```

가중치는 `/set_gpt_weights?weights_path=...`, `/set_sovits_weights?weights_path=...`로 바꿀 수 있습니다. 에이전트에서는 이 주소로 요청을 보내고 돌아온 wav를 재생하면 됩니다.

## 정리

| 단계 | 걸린 시간(대략) |
|---|---|
| 음성 자르기 + ASR | 5분 |
| 데이터셋 포맷팅 | 1분 |
| SoVITS 학습 (8 epoch) | 4분 |
| GPT 학습 (15 epoch) | 2분 |
| 추론 (10초 음성) | 몇 초 |

확인하고 싶었던 건 에이전트 목소리를 원하는 목소리로 바꿀 수 있느냐였습니다. 3분 남짓한 음성과 RTX 3090 한 장으로 학습까지 10분이 안 걸렸고, 결과는 API로 받아 쓸 수 있으니 바꾸는 것 자체는 어렵지 않습니다. 품질을 더 올리고 싶다면 데이터를 늘리는 것과 함께 ASR 텍스트 교정, 깨끗한 참고 음성 고르기, 중간 저장본 비교부터 해 볼 만합니다.

## 참고

- [코딩애플, 「이 말투로 TTS를 만들면 어떻게 될까」](https://www.youtube.com/watch?v=bYxwtLvFNRI)
- [RVC-Boss/GPT-SoVITS GitHub](https://github.com/RVC-Boss/GPT-SoVITS)
- [GPT-SoVITS 릴리스 페이지](https://github.com/RVC-Boss/GPT-SoVITS/releases)
