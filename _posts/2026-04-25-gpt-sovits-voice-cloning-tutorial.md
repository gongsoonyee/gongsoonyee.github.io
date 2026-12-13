---
layout: post
title: "[AI·도구] GPT-SoVITS로 3분짜리 음성으로 내 TTS 모델 만들기 (v2Pro 튜토리얼)"
date: 2026-04-25 12:00:00 +0900
description: "GPT-SoVITS v2Pro 윈도우 통합 패키지로 약 3분 분량의 한국어 음성을 잘라 받아쓰고, SoVITS·GPT 두 모델을 미세 조정한 뒤 WebUI에서 합성까지 해 본 과정을 화면 캡처와 함께 정리했습니다."
categories: [ AI ]
tags: [ 딥러닝, 음성 합성, 오픈소스, Python ]
image: assets/images/2026-04-25-gpt-sovits-voice-cloning/08-inference.jpg
---

2026년 4월 25일 · @gongsoonyee

## 들어가며

몇 초짜리 목소리만 있으면 그 사람처럼 말하는 TTS를 만들 수 있다는 이야기를 자주 듣습니다. 실제로 얼마나 쉬운지 궁금해서 오픈소스 음성 합성 프로젝트인 [GPT-SoVITS](https://github.com/RVC-Boss/GPT-SoVITS)를 직접 돌려 봤습니다. 바탕화면에 통합 패키지를 풀어 두고, 약 3분 분량의 한국어 음성으로 데이터셋을 만들고, 미세 조정(fine-tuning)한 모델로 새 문장을 읽혀 보는 데까지 했습니다.

결론부터 말하면, 데이터 준비부터 학습 완료까지 **30분이 채 걸리지 않았습니다**. 이 글은 그때 남은 파일과 로그를 다시 열어 보면서 WebUI의 각 단계를 순서대로 정리한 튜토리얼입니다.

> 이 글에서 사용한 음성은 개인 테스트용으로만 썼고, 학습한 모델과 합성 음성은 공개하지 않습니다. 남의 목소리로 모델을 만들 때는 반드시 당사자의 동의와 저작권·초상권(음성권) 문제를 먼저 확인해야 합니다. 화면 캡처 속 원본 파일명은 `voice_sample_A/B/C`로 바꿨습니다.

## GPT-SoVITS란?

GPT-SoVITS는 이름 그대로 두 개의 모델을 이어 붙인 구조입니다.

| 구성 요소 | 하는 일 | 학습 결과 파일 |
|---|---|---|
| **GPT (s1)** | 텍스트(음소)와 참고 음성을 보고, 말투·억양을 담은 **의미론적 토큰**을 자기회귀 방식으로 생성 | `GPT_weights_v2Pro/*.ckpt` |
| **SoVITS (s2)** | 의미론적 토큰과 참고 음성의 음색을 받아 실제 **파형(wav)**으로 복원 | `SoVITS_weights_v2Pro/*.pth` |

사전 학습된 베이스 모델이 이미 들어 있어서, 학습 없이 5초 정도의 참고 음성만으로도 비슷한 목소리를 흉내 내는 제로샷(zero-shot) 합성이 가능합니다. 여기에 1분 이상의 데이터로 미세 조정을 하면 음색과 말투가 훨씬 안정적으로 따라옵니다. 지원 언어는 중국어, 영어, 일본어, 한국어, 광둥어입니다.

버전은 v1, v2, v3, v4, v2Pro, v2ProPlus가 있습니다. 제가 받은 패키지는 `GPT-SoVITS-v2pro-20250604`이고, 기본값인 **v2Pro**로 진행했습니다. README에 따르면 v2Pro는 v2보다 VRAM을 조금 더 쓰지만, v2와 같은 하드웨어 비용과 속도로 v4보다 좋은 성능을 내는 버전입니다. 화자 인증(speaker verification) 모델에서 뽑은 화자 특성을 함께 쓰는 것이 v2와의 차이입니다.

## 테스트 환경

| 항목 | 내용 |
|---|---|
| OS | Windows 10 |
| GPU | NVIDIA GeForce RTX 3090 (24GB) |
| 패키지 | GPT-SoVITS-v2pro-20250604 윈도우 통합 패키지 (`runtime/` 안에 Python 포함) |
| 모델 버전 | v2Pro |
| 학습 데이터 | 성우 샘플 음성 mp3 3개 → 잘라서 33개 구간, 약 3분 26초 |

## 0. 설치와 실행

윈도우라면 통합 패키지가 가장 편합니다. [GitHub 릴리스](https://github.com/RVC-Boss/GPT-SoVITS/releases)나 README에 안내된 링크에서 7z 파일을 받아 압축을 풀면 끝입니다. 파이썬, PyTorch, 사전 학습 모델이 모두 `runtime/`과 `GPT_SoVITS/pretrained_models/` 안에 들어 있어서 따로 설치할 것이 없습니다.

실행은 `go-webui.bat`을 더블클릭하면 됩니다. 저는 한국어 UI로 띄우도록 마지막 인자를 `ko-KR`로 바꿔 두었습니다.

```bat
set "SCRIPT_DIR=%~dp0"
set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"
cd /d "%SCRIPT_DIR%"
set "PATH=%SCRIPT_DIR%\runtime;%PATH%"
runtime\python.exe -I webui.py ko-KR
pause
```

잠시 기다리면 브라우저에 `http://127.0.0.1:9874`로 메인 WebUI가 열립니다. 탭은 크게 세 개입니다.

- **0-전처리 데이터셋 획득 도구**: 보컬 분리, 음성 자르기, 받아쓰기(ASR), 텍스트 교정
- **1-GPT-SoVITS-TTS**: 데이터셋 포맷팅, 미세 조정 학습, 추론
- **2-GPT-SoVITS-음성 변환**: 음성 변환(VC) 탭

리눅스나 맥이라면 저장소를 클론한 뒤 `install.sh`(윈도우 소스 설치는 `install.ps1`)로 환경을 만들고 `python webui.py ko-KR`로 실행하면 같은 화면이 나옵니다.

## 1. 음성 자르기 (0b)

먼저 원본 음성 파일을 학습하기 좋은 길이로 자릅니다. 배경음악이 섞여 있다면 0a의 UVR5로 보컬만 분리하는 단계를 먼저 거치면 되는데, 제 샘플은 깨끗한 낭독 음성이라 건너뛰었습니다.

`0b-음성 분할 도구`의 입력 경로에 mp3가 들어 있는 폴더(`C:\Users\SA\Desktop\voice-dataset`)를 넣고 `켜기음성 분할`을 누릅니다. 나머지 값은 기본값 그대로 두었습니다.

![0b 음성 분할 도구 설정 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/01-slicer.jpg' | relative_url }})

| 파라미터 | 기본값 | 의미 |
|---|---|---|
| threshold | -34 | 이 값(dB)보다 조용한 구간을 자를 후보로 봅니다 |
| min_length | 4000 | 한 조각의 최소 길이(ms). 짧으면 다음 조각과 이어 붙입니다 |
| min_interval | 300 | 자르기 위한 최소 무음 간격(ms) |
| max_sil_kept | 500 | 자른 뒤 앞뒤에 남겨 둘 최대 무음 길이(ms) |

결과는 `output/slicer_opt/`에 `원본파일명.mp3_시작샘플_끝샘플.wav` 형식으로 저장됩니다. 제 경우 3개 파일이 33개 조각이 됐고, 32kHz 기준으로 합치면 약 206초(3분 26초)였습니다. 마지막 조각 하나는 40초가 넘게 잘렸는데, 너무 긴 조각은 학습에 부담이 되니 직접 나눠 주는 편이 좋습니다.

## 2. 받아쓰기 (0c ASR)

잘라 낸 wav마다 어떤 문장을 말하는지 텍스트가 필요합니다. `0c-음성 인식 도구`에서 입력 폴더를 `output/slicer_opt`로 두고, 한국어는 **Faster Whisper**를 골라야 합니다. 기본값인 达摩 ASR은 중국어 전용입니다.

![0c 음성 인식 도구에서 Faster Whisper와 한국어를 선택한 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/02-asr.jpg' | relative_url }})

- ASR 모델: `Faster Whisper (多语种)`
- 모델 크기: `large-v3-turbo`
- 언어: `ko`
- 정밀도: GPU면 `float16`, CPU면 `float32`

실행이 끝나면 `output/asr_opt/slicer_opt.list` 파일이 생깁니다. 한 줄에 `wav 경로|화자명|언어|텍스트` 형식으로 들어 있습니다.

![ASR 결과 slicer_opt.list 파일 내용]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/asr-list.jpg' | relative_url }})

결과를 보면 꽤 정확하지만 틀린 곳도 보입니다. 예를 들어 "꿰뚫을 듯"이 "꾀뚫을 듯"으로, "태울 듯"이 "대일뜻"으로 적혔습니다. 텍스트가 틀리면 모델이 발음을 잘못 배우기 때문에, 시간이 된다면 `0d-음성 텍스트 교정 및 주석 도구`를 켜서 오디오를 들으며 고치는 것을 추천합니다. 저는 이번엔 빠른 테스트라 그대로 진행했습니다.

## 3. 훈련 데이터셋 포맷팅 (1A)

이제 `1-GPT-SoVITS-TTS` 탭으로 넘어갑니다. 맨 위에서 실험 이름과 모델 버전을 정합니다. 저는 실험 이름을 `PROJECT1`로 쓰려다 오타가 나서 `PROEJCT1`이 됐는데, 이 이름이 이후 모든 폴더와 가중치 파일명에 그대로 붙으니 처음에 잘 정해 두세요.

![1A 훈련 데이터셋 포맷팅 도구 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/03-format.jpg' | relative_url }})

- 텍스트 주석 파일: `output/asr_opt/slicer_opt.list`
- 훈련 세트 오디오 디렉터리: `output/slicer_opt` (list에 경로가 들어 있으면 비워 둬도 됩니다)

그다음 `1Aabc-훈련 데이터셋 포맷팅 원클릭 실행`을 누르면 아래 세 단계가 차례로 돌아갑니다.

| 단계 | 하는 일 | 결과물 (`logs/실험이름/`) |
|---|---|---|
| 1Aa 텍스트 토큰화 | 텍스트를 음소로 바꾸고 BERT 특성 추출 | `2-name2text.txt`, `3-bert/` |
| 1Ab 음성 SSL 특성 | HuBERT로 음성 특성 추출, 32kHz로 리샘플링 | `4-cnhubert/`, `5-wav32k/` (v2Pro는 화자 특성 `7-sv_cn/`도 생성) |
| 1Ac 의미론적 토큰 | SoVITS 사전 학습 모델로 의미론적 토큰 추출 | `6-name2semantic.tsv` |

33개 조각 기준으로 1분 남짓이면 끝났습니다.

## 4. 미세 조정 학습 (1B)

`1B-미세 조정 훈련` 탭에서 SoVITS와 GPT를 각각 학습합니다. 순서는 상관없지만 보통 SoVITS → GPT 순으로 돌립니다.

![1B 미세 조정 훈련 화면, SoVITS와 GPT 학습 설정]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/04-train.jpg' | relative_url }})

제가 쓴 설정은 아래와 같습니다. 배치 크기는 데이터가 적어 2로 낮췄고, 나머지는 기본값입니다.

| 항목 | SoVITS | GPT |
|---|---|---|
| 배치 크기 | 2 | 2 |
| 총 epoch | 8 | 15 |
| 저장 주기 | 4 epoch마다 | 5 epoch마다 |
| 기타 | 텍스트 모듈 학습률 가중치 0.4, fp16 | DPO 끔, 16-mixed precision |
| 사전 학습 모델 | `v2Pro/s2Gv2Pro.pth`, `s2Dv2Pro.pth` | `s1v3.ckpt` |

학습 로그(`logs/PROEJCT1/train.log`)를 보면 SoVITS 8 epoch가 13시 39분에 시작해 13시 43분에 끝났습니다. RTX 3090에서 **약 4분**이고, epoch 4와 8에서 가중치가 저장됐습니다. 이어서 돌린 GPT 15 epoch도 2분 정도면 끝났습니다.

![SoVITS 학습 로그 train.log]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/train-log.jpg' | relative_url }})

학습이 끝나면 프로젝트 폴더는 아래처럼 정리됩니다. 추론에 필요한 것은 `SoVITS_weights_v2Pro/`와 `GPT_weights_v2Pro/`에 저장된 작은 가중치 파일 두 개뿐입니다.

![학습 후 프로젝트 폴더 구조]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/folder.jpg' | relative_url }})

> epoch를 많이 돌린다고 무조건 좋아지지는 않습니다. 데이터가 몇 분 수준이면 SoVITS는 8~10, GPT는 10~15 정도에서 먼저 들어 보고, 중간 저장본(e4/e8, e5/e10/e15)끼리 비교해서 고르는 것이 효율적입니다.

## 5. 추론 (1C)

`1C-추론` 탭에서 방금 만든 GPT(`PROEJCT1-e15.ckpt`)와 SoVITS(`PROEJCT1_e8_s392.pth`) 가중치를 고르고 `켜기TTS 추론 WebUI`를 누릅니다. 목록에 새 파일이 안 보이면 `모델 경로 새로 고침`을 누르면 됩니다.

![1C 추론 탭에서 학습한 가중치를 선택하고 추론 WebUI를 켠 화면]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/05-infer-launch.jpg' | relative_url }})

그러면 `http://127.0.0.1:9872`에 추론 전용 WebUI가 새로 뜹니다.

![추론 WebUI에서 참고 음성과 목표 텍스트를 넣고 합성한 결과]({{ '/assets/images/2026-04-25-gpt-sovits-voice-cloning/08-inference.jpg' | relative_url }})

1. **참고 오디오 업로드**: 학습 데이터 중 발음이 깨끗한 3~10초짜리 조각을 하나 넣습니다. 저는 6.4초짜리 조각을 썼습니다. 10초를 넘으면 오류가 납니다.
2. **참고 오디오의 텍스트/언어**: 그 조각의 대사를 정확히 적고 언어를 `한국어`로 고릅니다. 텍스트를 비우면 "참고 텍스트 없이" 모드로 동작하는데, 이때는 미세 조정한 GPT를 쓰는 것이 좋습니다.
3. **합성할 텍스트/언어**: 읽힐 문장을 넣습니다. 문장에 영어 단어가 섞여 있으면 `한영 혼합`을 고르면 됩니다.
4. **합성 음성** 버튼을 누르면 오른쪽 아래에 결과 오디오가 나옵니다.

"안녕하세요. GPT-SoVITS로 직접 학습시킨 목소리입니다. 오늘은 음성 합성 튜토리얼을 함께 따라가 보겠습니다."라는 문장을 넣었더니 약 10초 길이의 음성이 몇 초 만에 나왔습니다. 콘솔 로그를 보면 GPT가 의미론적 토큰을 초당 100개 이상의 속도로 생성했습니다. 같은 로그에서 텍스트 전처리 결과를 보면 `GPT-SoVITS`가 `G P T- So V I T S`처럼 글자 단위로 쪼개져 있어서, 영어 약어나 고유명사를 원하는 발음으로 읽히려면 한글로 풀어 쓰는 편이 안전합니다.

자주 만지는 옵션은 이 정도입니다.

| 옵션 | 기본값 | 팁 |
|---|---|---|
| 자르기 옵션 | 네 문장씩 묶기 | 긴 글은 문장 단위로 잘라야 중간에 뭉개지지 않습니다 |
| 언어 속도 | 1.0 | 0.9~1.1 정도로 미세하게 조절 |
| top_k / top_p / temperature | 15 / 1 / 1 | 결과가 불안정하면 temperature를 조금 낮춰 봅니다 |
| 문장 간 정지 시간 | 0.3초 | 낭독체라면 조금 늘리면 자연스럽습니다 |

## 6. 보너스: API 서버로 쓰기

WebUI 말고 다른 프로그램(챗봇, VTuber 등)에서 부르고 싶다면 `api_v2.py`를 쓰면 됩니다. 학습한 가중치는 `GPT_SoVITS/configs/tts_infer.yaml`의 `custom` 항목에 적어 두면 되고, 통합 패키지에서는 `device: cpu`로 되어 있으니 GPU를 쓰려면 `cuda`로 바꿔 줍니다.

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

가중치를 바꿀 때는 `/set_gpt_weights?weights_path=...`, `/set_sovits_weights?weights_path=...`를 호출하면 됩니다.

## 정리하며

| 단계 | 소요 시간(대략) |
|---|---|
| 음성 자르기 + ASR | 5분 |
| 데이터셋 포맷팅 | 1분 |
| SoVITS 학습 (8 epoch) | 4분 |
| GPT 학습 (15 epoch) | 2분 |
| 추론 (10초 음성) | 수 초 |

GPT-SoVITS는 WebUI가 단계별로 잘 나뉘어 있어서, 버튼을 위에서 아래로 순서대로 누르기만 해도 나만의 TTS 모델이 나옵니다. 3분 남짓한 데이터와 RTX 3090 한 장으로 학습까지 10분이 안 걸렸습니다. 품질을 더 올리고 싶다면 데이터 양을 늘리는 것과 함께 **ASR 텍스트 교정**, **깨끗한 참고 음성 고르기**, **중간 저장본 비교**를 먼저 챙겨 볼 만합니다.

그만큼 남의 목소리를 쉽게 흉내 낼 수 있다는 뜻이기도 합니다. 본인 목소리나 사용 허락을 받은 음성으로만 실험하고, 생성한 음성을 공개할 때는 AI로 합성했다는 사실을 꼭 밝히는 것이 좋겠습니다.

## 참고

- [RVC-Boss/GPT-SoVITS GitHub](https://github.com/RVC-Boss/GPT-SoVITS)
- [GPT-SoVITS 릴리스 페이지](https://github.com/RVC-Boss/GPT-SoVITS/releases)
