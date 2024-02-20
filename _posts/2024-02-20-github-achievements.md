---
layout: post
title: "GitHub Achievements 배지 모으기"
date: 2024-02-20 14:30:00 +0900
description: "GitHub 프로필에 표시되는 Achievements 배지의 획득 조건과 등급(x2·x3·x4)의 의미, 앞으로 받을 수 있는 배지와 Highlights 배지, 더 이상 받을 수 없는 배지까지 정리했다."
categories: [ Development ]
tags: [ GitHub, GitHub Achievements, 배지, 오픈소스, 프로필 ]
image: assets/images/2024-02-20-github-achievements/earned-achievements.png
---

2024년 2월 20일 · @gongsoonyee

GitHub 프로필 왼쪽 아래에 있는 동그란 배지는 **GitHub Achievements**다. GitHub에서 특정 활동을 하면 자동으로 받는 업적 배지로, 지금까지 받은 배지와 앞으로 받을 수 있는 배지를 정리했다.

![GitHub 프로필의 Earned achievements: Pull Shark x2, Pair Extraordinaire x2, YOLO, Galaxy Brain, Quickdraw, Arctic Code Vault Contributor]({{ '/assets/images/2024-02-20-github-achievements/earned-achievements.png' | relative_url }})

## 1. 내가 받은 배지

| 배지 | 받는 조건 |
|---|---|
| **Pull Shark** | 내가 연 Pull Request가 병합(merge)됨 |
| **Pair Extraordinaire** | 공동 작성자(co-author)로 들어간 커밋이 포함된 Pull Request가 병합됨 |
| **YOLO** | 코드 리뷰 없이 Pull Request를 병합함 |
| **Galaxy Brain** | Discussions에서 내 답변이 채택(Accepted answer)됨 |
| **Quickdraw** | 이슈나 Pull Request를 연 뒤 5분 안에 닫음 |
| **Arctic Code Vault Contributor** | 2020 GitHub Archive Program에 보관된 저장소에 코드를 기여함 (지금은 받을 수 없음) |

Pair Extraordinaire는 커밋 메시지 끝에 공동 작성자를 아래처럼 적으면 집계된다. 페어 프로그래밍처럼 함께 작업한 커밋에 이름을 남길 때 쓰는 방식이다.

```text
Co-authored-by: 이름 <github-계정에-등록된-이메일>
```

## 2. x2, x3, x4는 등급이다

일부 배지는 같은 활동을 더 많이 하면 등급이 올라간다. 배지 옆 `x2`는 브론즈, `x3`는 실버, `x4`는 골드다.

| 배지 | 기본 | x2 (브론즈) | x3 (실버) | x4 (골드) |
|---|---|---|---|---|
| Pull Shark (병합된 PR 수) | 2 | 16 | 128 | 1024 |
| Pair Extraordinaire (공동 작성 PR 수) | 1 | 10 | 24 | 48 |
| Galaxy Brain (채택된 답변 수) | 2 | 8 | 16 | 32 |
| Starstruck (저장소 스타 수) | 16 | 128 | 512 | 4096 |

내 Pull Shark x2는 병합된 PR이 16개 이상, Pair Extraordinaire x2는 공동 작성 커밋이 들어간 PR이 10개 이상이라는 뜻이다. Galaxy Brain은 채택된 답변이 8개가 되면 x2가 된다.

## 3. 아직 받을 수 있는 배지

| 배지 | 받는 조건 | 받는 방법 |
|---|---|---|
| **Starstruck** | 내가 만든 저장소가 스타를 16개 이상 받음 | 유용한 도구나 정리 자료를 공개 저장소로 만들고 README를 잘 써 둔다 |
| **Public Sponsor** | GitHub Sponsors로 오픈소스 개발자를 공개 후원함 | 자주 쓰는 라이브러리 개발자를 [GitHub Sponsors](https://github.com/sponsors)에서 후원한다 |
| **Heart On Your Sleeve** | 아직 정식 공개 전이라 조건이 알려지지 않음 | — |
| **Open Sourcerer** | 아직 정식 공개 전이라 조건이 알려지지 않음 | — |

## 4. Highlights 배지

Achievements와 별도로 프로필의 **Highlights** 영역에 표시되는 배지도 있다. 활동 횟수가 아니라 프로그램 참여나 계정 상태로 받는다.

| 배지 | 받는 조건 |
|---|---|
| **Pro** | GitHub Pro 플랜 사용 |
| **Developer Program Member** | GitHub Developer Program 등록 |
| **Security Bug Bounty Hunter** | GitHub 보안 버그 바운티에서 취약점 제보 |
| **GitHub Campus Expert** | GitHub Campus Expert 프로그램 참여 |
| **Security advisory credit** | 제출한 보안 권고가 GitHub Advisory Database에 채택 |

## 5. 더 이상 받을 수 없는 배지

| 배지 | 조건 |
|---|---|
| **Mars 2020 Contributor** | Mars 2020 임무의 화성 헬리콥터 Ingenuity에 쓰인 오픈소스 저장소에 기여 |
| **Arctic Code Vault Contributor** | 2020년 2월 2일 기준 공개 저장소를 노르웨이 스발바르의 북극 지하 저장소에 보관한 2020 GitHub Archive Program 대상 저장소에 기여 |

## 알아 두면 좋은 점

- **받은 기록 보기:** 프로필의 배지를 누르면 언제, 어떤 활동으로 받았는지 볼 수 있다.
- **숨기기:** 배지를 프로필에 보이고 싶지 않다면 **Settings → Public profile**에서 Achievements 표시를 끌 수 있다.
- **비공개 활동:** 비공개 저장소에서의 활동은 설정에 따라 배지 상세에 저장소 정보 없이 표시된다.
- **기준 변경:** 배지 종류와 등급 기준은 GitHub가 바꾸거나 새로 추가하기도 한다. 위 내용은 이 글을 쓴 시점 기준이다.
