---
layout: post
title: "[팁·노트] Obsidian 설치와 동기화 방법"
date: 2023-07-21 12:00:00 +0900
description: "맥에서 마크다운 노트 앱 Obsidian을 설치하고 보관소를 만드는 과정과, Obsidian Sync, iCloud Drive, Git, Self-hosted LiveSync 플러그인으로 노트를 동기화하는 방법을 정리했습니다."
categories: [ Development ]
tags: [ 개발 생산성, 개발 도구 ]
image: assets/images/2023-07-21-obsidian-install-sync/obsidian-logo.png
---

2023년 7월 21일 · @gongsoonyee

Obsidian은 노트를 마크다운 파일로 내 컴퓨터에 저장하는 노트 앱입니다. 업무 내역이나 공부한 내용을 기록해 두기에 좋습니다. 여러 기기에서 같은 노트를 보려면 유료인 Obsidian Sync를 결제하는 방법도 있지만, Git이나 클라우드 드라이브로도 연결할 수 있습니다. 설치와 설정 과정은 맥(macOS) 기준으로 적었습니다.

## 1. Obsidian의 특징

| 항목 | 내용 |
|---|---|
| 저장 방식 | 보관소(vault)라고 부르는 폴더 안에 노트를 `.md` 파일로 저장합니다. |
| 계정 | 계정을 만들지 않아도 오프라인에서 쓸 수 있습니다. |
| 노트 연결 | `[[노트 이름]]`으로 다른 노트에 링크를 걸고, 그래프 뷰에서 노트 사이의 연결을 봅니다. |
| 플러그인 | 기본으로 들어 있는 코어 플러그인과 사용자가 만든 커뮤니티 플러그인을 골라서 켭니다. |
| 지원 환경 | macOS, Windows, Linux, iOS, Android |
| 비용 | 앱은 무료이고, 동기화(Obsidian Sync)와 웹 게시(Obsidian Publish)는 유료 구독 서비스입니다. |

노트가 일반 텍스트 파일이라서 Obsidian이 아닌 편집기로도 열 수 있고, 보관소 폴더를 통째로 복사해 두면 백업이 됩니다.

![Obsidian의 그래프 뷰. 점은 노트이고 선은 노트 사이의 링크입니다. 노트 이름은 흐리게 처리했습니다]({{ '/assets/images/2023-07-21-obsidian-install-sync/graph-view.png' | relative_url }})

## 2. 맥에 설치하기

[공식 다운로드 페이지](https://obsidian.md/download)에 맥으로 접속하면 Download for macOS 버튼이 나옵니다.

![Obsidian 공식 다운로드 페이지. macOS에서 접속하면 Download for macOS 버튼이 나옵니다]({{ '/assets/images/2023-07-21-obsidian-install-sync/download-page.jpg' | relative_url }})

*출처: obsidian.md*

1. Download for macOS를 눌러 디스크 이미지(`.dmg`) 파일을 내려받습니다. Apple 실리콘 맥과 인텔 맥이 같은 Universal 파일을 씁니다.
2. 내려받은 파일을 열고, 창에 보이는 Obsidian 아이콘을 Applications 폴더로 끌어다 놓습니다.
3. Launchpad나 Spotlight(`Cmd + Space`)에서 Obsidian을 찾아 실행합니다. 인터넷에서 내려받은 앱이라는 확인 창이 뜨면 열기를 누릅니다.

Homebrew를 쓴다면 터미널에서 설치해도 됩니다.

```bash
brew install --cask obsidian
```

아이폰과 아이패드에서는 App Store에서 Obsidian을 검색해 설치합니다. Windows와 Linux용 설치 파일도 같은 다운로드 페이지에 있습니다.

## 3. 보관소 만들기

Obsidian을 처음 실행하면 보관소를 고르는 창이 뜹니다.

1. 새 보관소 생성(Create new vault)을 누릅니다.
2. 보관소 이름을 적고 저장할 위치를 정합니다. 문서 폴더(`~/Documents`) 아래에 두면 Finder에서 찾기 쉽습니다.
3. 생성 버튼을 누릅니다. 마크다운 파일이 든 폴더가 이미 있다면 Open folder as vault로 그 폴더를 엽니다.

화면이 영어로 나오면 같은 창 아래쪽의 언어 선택에서 한국어로 바꿉니다.

보관소 폴더 안에는 `.obsidian`이라는 숨김 폴더가 생기고, 테마, 단축키, 플러그인 설정이 이 폴더에 저장됩니다. 그래서 보관소 폴더를 통째로 옮기면 설정도 함께 옮겨집니다. Finder에서 `Cmd + Shift + .`을 누르면 숨김 폴더가 보입니다.

| 단축키 | 동작 |
|---|---|
| `Cmd + N` | 새 노트 만들기 |
| `Cmd + O` | 노트 이름으로 찾아 열기 |
| `Cmd + P` | 명령어 팔레트 열기 |
| `Cmd + E` | 편집 모드와 읽기 모드 전환 |
| `Cmd + ,` | 설정 열기 |

![Obsidian 편집 화면. 왼쪽 파일 탐색기에서 노트를 고르면 오른쪽에 내용이 열립니다. 노트 내용은 흐리게 처리했습니다]({{ '/assets/images/2023-07-21-obsidian-install-sync/editor.png' | relative_url }})

## 4. 기기 간 동기화

Obsidian은 노트를 기기 안에 저장하므로, 다른 기기에서 같은 노트를 보려면 동기화 방법을 따로 정해야 합니다. 공식 도움말에 나온 방법 가운데 맥에서 쓰기 좋은 Obsidian Sync, iCloud Drive, Git을 비교했습니다.

| 방법 | 비용 | 설정 | 확인할 점 |
|---|---|---|---|
| Obsidian Sync | 유료 구독 | Obsidian 계정으로 로그인하고 설정의 코어 플러그인에서 Sync를 켭니다. | Obsidian이 공식으로 지원하는 방법이고, 맥과 아이폰, 다른 운영체제 기기에서 모두 씁니다. |
| iCloud Drive | iCloud 요금제에 따라 다름 | iCloud Drive의 Obsidian 폴더 안에 보관소를 만듭니다. | 맥, 아이폰, 아이패드 사이에서 씁니다. Windows용 iCloud Drive에서는 파일이 중복되거나 손상될 수 있습니다. |
| Git | 무료 | 보관소 폴더를 Git 저장소로 만들고 원격 저장소에 push합니다. | commit, push, pull을 직접 실행해야 합니다. |

같은 보관소에 동기화 방법을 두 개 이상 함께 쓰지 않습니다. 공식 도움말은 Obsidian Sync와 iCloud를 한 보관소에 같이 쓰면 데이터가 충돌하거나 손상될 수 있다고 안내합니다.

### iCloud Drive로 동기화하기

1. 맥의 시스템 설정에서 Apple ID, iCloud, iCloud Drive 순서로 들어가 iCloud Drive를 켭니다.
2. Obsidian에서 새 보관소를 만들 때 저장 위치를 iCloud Drive의 Obsidian 폴더로 정합니다.
3. 아이폰에서는 Obsidian 앱에서 새 보관소를 만들 때 Store in iCloud를 켭니다. 맥에서 만든 보관소는 Open folder as vault로 엽니다.

보관소는 `iCloud Drive/Obsidian/보관소 이름` 위치에 있어야 합니다. 공식 도움말은 아이폰과 아이패드에서 보관소가 이 위치를 벗어나면 동기화에 문제가 생길 수 있다고 안내합니다.

맥이 저장 공간을 줄이려고 파일을 iCloud에만 남겨 두면 Obsidian에서 보관소를 여는 시간이 길어집니다. 그래서 보관소 폴더를 항상 맥에 내려받아 둡니다. macOS 15 이상에서는 Finder에서 iCloud Drive의 Obsidian 폴더를 오른쪽 클릭해 Keep Downloaded를 고르고, macOS 14 이하에서는 iCloud 설정에서 Mac 저장 공간 최적화를 끕니다. Mac 저장 공간 최적화를 끄면 Obsidian 폴더뿐 아니라 iCloud Drive 전체에 적용됩니다.

OneDrive와 Google Drive도 맥에서 같은 방식으로 씁니다. 드라이브 폴더 안에 보관소를 만들고, 그 폴더를 오프라인에서도 쓸 수 있게 설정합니다. 두 드라이브 모두 iOS는 공식 지원 대상이 아닙니다.

### Git으로 동기화하기

맥에는 Xcode 명령어 도구에 Git이 들어 있습니다. 터미널에서 `git --version`을 실행했을 때 설치 안내 창이 뜨면 설치를 누르거나, 아래 명령으로 설치합니다.

```bash
xcode-select --install
```

보관소 폴더에서 Git 저장소를 만들고 원격 저장소에 올립니다. 노트에 업무 내용이 들어 있다면 원격 저장소는 비공개로 만듭니다.

```bash
cd ~/Documents/my-vault
git init
git branch -M main
git add .
git commit -m "Add notes"
git remote add origin git@github.com:<아이디>/<저장소 이름>.git
git push -u origin main
```

열어 둔 탭과 창 배치는 `.obsidian/workspace.json`에 저장되고 기기마다 내용이 다릅니다. Finder가 폴더마다 만드는 `.DS_Store`와 함께 `.gitignore`에 넣어 둡니다.

```text
.obsidian/workspace.json
.trash/
.DS_Store
```

다른 맥에서는 저장소를 clone한 뒤 그 폴더를 보관소로 엽니다. commit과 push를 매번 직접 하기 번거로우면 커뮤니티 플러그인 Git(Vinzent03/obsidian-git)을 설치합니다. 이 플러그인은 정해 둔 간격마다 commit, pull, push를 실행하고, Obsidian을 켤 때 자동으로 pull합니다. 플러그인 README에는 모바일에서 매우 불안정하다고 적혀 있습니다.

## 5. Self-hosted LiveSync 플러그인

Self-hosted LiveSync는 내가 정한 서버로 보관소를 동기화하는 커뮤니티 플러그인입니다. 서버에 노트가 한 벌 더 저장되므로 백업을 위해 이 플러그인을 씁니다.

![Obsidian 커뮤니티 플러그인 목록의 Self-hosted LiveSync 페이지]({{ '/assets/images/2023-07-21-obsidian-install-sync/livesync-plugin-page.jpg' | relative_url }})

*출처: community.obsidian.md*

| 항목 | 내용 |
|---|---|
| 서버 | CouchDB를 직접 운영하거나 Docker, Fly.io, IBM Cloudant에 올려서 씁니다. README에는 S3 호환 객체 저장소와, 서버 없이 기기끼리 WebRTC로 주고받는 방식도 나와 있습니다. |
| 암호화 | 종단 간 암호화를 켤 수 있습니다. |
| 충돌 처리 | 여러 기기에서 같은 노트를 고쳤을 때 단순한 충돌은 자동으로 병합합니다. |
| 호환 | 공식 Obsidian Sync와 호환되지 않습니다. |
| 라이선스 | MIT |

플러그인은 Obsidian 설정 화면에서 설치합니다.

1. 보관소 폴더를 다른 위치에 복사해 둡니다. README는 플러그인을 설치하거나 업그레이드하기 전에 보관소를 백업하라고 안내합니다.
2. `Cmd + ,`으로 설정을 열고, 커뮤니티 플러그인 메뉴에서 커뮤니티 플러그인을 켭니다.
3. 탐색(Browse)을 눌러 Self-hosted LiveSync를 검색하고, 설치한 뒤 활성화합니다.
4. 플러그인 설정에 서버 연결 정보를 넣습니다. CouchDB를 쓴다면 서버 주소, 사용자 이름, 비밀번호, 데이터베이스 이름이 필요합니다.

설치한 뒤에는 README의 주의 사항을 지킵니다.

- iCloud나 Obsidian Sync 같은 다른 동기화 방법과 함께 켜지 않습니다. 보관소가 iCloud Drive 안에 있다면 iCloud Drive 밖으로 옮긴 뒤에 이 플러그인을 켭니다.
- 동기화와 백업은 목적이 다릅니다. 한 기기에서 노트를 실수로 지우면 그 삭제가 다른 기기에도 반영됩니다. 지운 노트까지 되살리려면 보관소 폴더를 주기적으로 따로 복사해 두거나 Git 이력을 함께 남깁니다.
