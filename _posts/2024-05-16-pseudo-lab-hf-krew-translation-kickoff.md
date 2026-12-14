---
layout: post
title: "[스터디] Hugging Face 공식 문서 번역 프로젝트 (가짜연구소 8기)"
date: 2024-05-16 12:00:00 +0900
description: "가짜연구소 8기 Hugging Face KREW 공식 문서 번역 프로젝트 1주차 OT 정리. 번역 대상 문서, 커밋 메시지 기반 번역 프로세스, Glossary 사용법, PR 생성과 리뷰 방법을 정리했습니다."
categories: [ AI ]
tags: [ Hugging Face, 오픈소스 ]
image: assets/images/2024-03-28-hf-krew-nlp-course-01-transformer-models/pseudolab-logo.png
---

2024년 5월 16일 · @gongsoonyee

![Hugging Face 공식 문서 번역 프로젝트]({{ '/assets/images/2024-04-05-pseudo-lab-hf-krew-translation-kickoff/krew-group-photo.jpg' | relative_url }})

**가짜연구소 8기 Hugging Face KREW**의 공식 문서 번역 프로젝트가 시작됐습니다. 1주차 OT에서는 KREW 소개, 번역할 문서, 번역 PR을 올리고 리뷰하는 방법을 안내받았습니다. 앞으로 계속 참고할 내용이라 정리해 둡니다.

| 항목 | 내용 |
|---|---|
| 활동 | 가짜연구소 8기 Hugging Face KREW |
| 프로젝트 | Hugging Face 공식 문서 한국어 번역 |
| 시작 | 2024년 4월 5일 (1주차 OT) |
| 소통 | 팀 디스코드 채널, Hugging Face 디스코드 `#한국어`·i18n 채널 |

## KREW 리서치팀

Hugging Face KREW는 Transformers 문서 한국어 번역, 오픈소스 컨트리뷰션 아카데미, Hugging Face가 후원한 커뮤니티 행사인 "일상에서의 AI 해커톤" 등을 진행해 온 팀입니다. Hugging Face 팀과도 Slack 채널과 온라인 미팅으로 직접 소통합니다.

OT에서는 참가자들의 지원서를 LangChain의 pandas DataFrame agent로 요약해 보여 준 부분이 재미있었습니다. 지원서 엑셀 파일을 LLM에 넘겨 참여 동기와 실력, 기대하는 점을 정리한 결과는 다음과 같았습니다.

- **참여 동기**: Hugging Face 한글화 프로젝트 참여, 스터디와 오픈소스 기여 경험, AI·NLP 지식 향상, 협업을 통한 성장, 영어 실력 향상, 전문 커뮤니티에서의 네트워킹
- **현재 수준**: 대부분 AI·NLP 관련 업무를 하거나 학위 과정 중이고, Hugging Face 모델이나 API는 써 봤지만 문서를 정독한 수준은 아님
- **목표**: Hugging Face와 AI 이해도 향상, 오픈소스 기여의 성취감, 소통·협업 능력, 영어 실력, 지식 공유·전파 능력

## 번역 대상 문서

| | Hugging Face Docs | Hugging Face Course |
|---|---|---|
| 대상 | Hub Python Library | NLP Course, Audio Course |
| 진행 방식 | 번역만 진행 | 번역 + 스터디 |

각자 맡을 문서는 번역 문서 담당 시트에서 정합니다.

## 커밋 메시지 기반 번역 프로세스

번역은 정해진 커밋 메시지 순서대로 진행합니다.

| 주차 | 커밋 메시지 | 할 일 |
|---|---|---|
| 1주차 | `docs: ko: <file-name>` | 첫 커밋. `ko` 폴더 아래에 영문 원본을 복사하고, 외부·내부 TOC를 편집 |
| 1주차 | `feat: nmt draft` 또는 `feat: manual draft` | 번역기·프롬프트 등으로 파일 전체를 기계 번역(nmt). 직접 번역했다면 manual |
| 2주차 | `fix: manual edits` | 초안 교정. 번역, 문맥, 어휘, 용어 일관성(Glossary), 맞춤법 점검 |
| 2주차 | `fix: resolve suggestions` | 리뷰를 요청하고 제안을 검토·반영 |

2주차 미션은 **첫 번째 문서를 번역해 PR 올리기(필수)**와 **팀원 번역 문서 리뷰하기(권장)**입니다.

## 초안 교정

### 번역 PR·리뷰 체크리스트

- 영어 원문이 남아 있지 않은가
- 서식이 올바르게 옮겨졌는가 (TOC, 코드, URL, 따옴표·백틱 같은 특수문자)
- 오역이나 오탈자가 없는가
- 번역어가 Glossary와 일치하는가 (적어도 문서 안에서는 일관된가)
- 더 자연스러운 한국어 표현이 있는가

번역과 리뷰를 잘하는 팁으로는 다른 사람의 번역 문서를 많이 읽기(= 리뷰 많이 하기), DeepL 같은 다른 번역기도 써 보기, 문서 속 코드를 직접 실행해 보기, 비슷한 내용의 번역된 기술 문서 찾아보기가 소개됐습니다.

### Glossary 사용법

번역 문서 담당 시트와 같은 파일에 있는 **Glossary 시트**에서 용어를 검색합니다. 예를 들어 `sequence`를 "문장"으로 옮길지 "시퀀스"로 옮길지 헷갈리면, Glossary에서 **"시퀀스"**로 정해진 것을 확인하고 따릅니다.

- **찾는 용어가 없을 때**: TTA 정보통신용어사전이나 Microsoft, Google, PyTorch, TensorFlow 같은 기술 문서를 찾아보고, 적절한 용어를 찾으면 링크와 예시 문장을 붙여 Glossary에 추가합니다.
- **다른 번역어를 제안하고 싶을 때**: "후보군" 열에 새 번역어를 적고, 근거가 되는 기술 문서 링크와 의견을 남깁니다. "논의 완료"가 O인 용어는 추가하기 전에 먼저 문의하고, 후보는 이후 논의를 거쳐 결정합니다. (예: `fine-tuning` → 미세 조정 / 후보: 미세 튜닝, 파인튜닝)

## PR 올리기

`fix: manual edits`까지 커밋한 뒤 PR을 만듭니다.

1. Fork한 저장소의 **Pull requests** 탭에서 **New pull request**를 누릅니다.
2. 번역한 브랜치(예: `ko-<문서명>`)를 compare로 고릅니다.
3. 기존 PR 템플릿을 지우고 KREW에서 공유한 **번역 PR 템플릿**으로 내용을 작성한 뒤, 리뷰할 팀원을 멘션합니다. 제목은 `[i18n-KO] Translated <your_file>.md to Korean` 형식입니다.
4. **Create pull request가 아니라 Draft pull request로** 만듭니다.
5. PR을 만들고 10분~3시간 안에 문서 미리보기 링크가 달리면, 미리보기 페이지에서 TOC와 문서 구성을 확인합니다.

원본 번역 문서가 이상하거나 이미 번역된 문서를 고치고 싶을 때도 같은 방식으로 PR을 올리면 됩니다(`Fixed …`, `Updated …` 형식의 제목).

## 리뷰하기

1. 팀원 PR의 **Files changed** 탭으로 이동합니다.
2. 줄 옆 **+** 버튼으로 코멘트를 달고, **Add a suggestion**(또는 `Ctrl+G`)으로 수정안을 직접 제안합니다. **Start a review**로 리뷰를 시작합니다.
3. 오역, 오타, 맞춤법, Glossary, 글의 흐름, 내용 구성 등을 피드백합니다. 남아 있는 영어 문장 지우기, "디폴트/기본값"처럼 섞여 쓰인 용어 통일, "로드하다 → 가져오다" 같은 Glossary 반영이 대표적인 예입니다.
4. 다 끝나면 **Review changes**에서 Comment / Approve / Request changes 중 하나를 골라 **Submit review**합니다.

리뷰가 아직 없는 문서를 먼저 봐 주고, 막히는 부분은 팀 디스코드 채널에 바로 공유하기로 했습니다.

## Hugging Face 디스코드

Hugging Face 공식 사이트 메뉴의 **Discord**로 들어가서, **채널 및 역할 → 채널 훑어보기**에서 "한국어"와 "i18n"을 검색해 카테고리를 팔로우합니다. `#한국어` 채널은 문서·코스 번역 작업을 위한 채널입니다.

## 정리

- 번역은 `docs: ko:` → `feat: draft` → `fix: manual edits` → `fix: resolve suggestions` 순서의 커밋으로 진행하고, PR은 Draft로 올립니다.
- 용어는 Glossary를 기준으로 맞추고, 없으면 근거와 함께 추가·제안합니다.
- 번역만큼 리뷰도 중요합니다. 다른 사람의 번역을 많이 읽는 것이 가장 좋은 연습입니다.
