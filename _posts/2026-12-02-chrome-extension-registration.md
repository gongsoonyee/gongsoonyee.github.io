---
layout: post
title: "[크롬 확장 프로그램] 2. 크롬 확장 프로그램 등록"
date: 2026-12-02 12:00:00 +0900
description: "BOJ Workbook Progress를 Chrome 웹 스토어에 올리면서 거친 개발자 계정 등록, zip 업로드, 스토어 등록정보와 개인정보 보호 항목 작성, 검토 제출 과정을 정리했습니다."
categories: [ Development ]
tags: [ 크롬 확장 프로그램, 프론트엔드 ]
image: assets/images/2026-12-01-chrome-extension-development/chrome-logo.jpg
---

2026년 12월 2일 · @gongsoonyee

![2. 크롬 확장 프로그램 등록]({{ '/assets/images/2026-12-02-chrome-extension-registration/store-page.jpg' | relative_url }})

| 글 | 내용 |
|---|---|
| 1 | 크롬 확장 프로그램 개발 |
| 2 | 크롬 확장 프로그램 등록 |
| 3 | BOJ Workbook Progress |

## 들어가며

[1편]({{ '/chrome-extension-development/' | relative_url }})에서 정리한 구조로 만든 BOJ Workbook Progress를 Chrome 웹 스토어에 올렸습니다. 내 크롬에서만 쓸 확장 프로그램은 '압축해제된 확장 프로그램 로드'로 불러오면 되고, 다른 사람이 설치하게 하려면 스토어에 등록해야 합니다. 등록은 Chrome 웹 스토어 개발자 대시보드에서 합니다.

## 1. 등록 순서

| 순서 | 할 일 | 하는 곳 |
|---|---|---|
| 1 | 개발자 계정을 등록하고 등록비를 냅니다 | 개발자 대시보드 첫 화면 |
| 2 | 확장 프로그램 파일을 zip으로 묶습니다 | 내 컴퓨터 |
| 3 | zip을 새 항목으로 올립니다 | 대시보드의 '새 항목' |
| 4 | 설명, 카테고리, 언어, 이미지를 넣습니다 | '스토어 등록정보' 탭 |
| 5 | 단일 목적, 권한 사용 이유, 데이터 사용 여부를 적습니다 | '개인정보 보호' 탭 |
| 6 | 공개 범위와 배포 지역을 고릅니다 | '배포' 탭 |
| 7 | 검토를 요청합니다 | '제출하여 검토받기' 버튼 |

## 2. 개발자 계정 등록

구글 계정으로 [Chrome 웹 스토어 개발자 대시보드](https://chrome.google.com/webstore/devconsole)에 처음 들어가면 등록 화면이 나옵니다. 개발자 약관에 동의하고 등록비 5달러를 결제하면 등록이 끝납니다. 등록비는 처음 한 번만 냅니다.

계정을 만들기 전에 아래 내용을 확인합니다.

- 개발자 계정의 이메일 주소는 등록한 뒤에 바꿀 수 없습니다. 주소를 바꾸려면 계정을 새로 만들고 항목을 옮겨야 합니다.
- 반려나 게시 중단 같은 알림이 이 이메일로 옵니다. Chrome 문서는 자주 확인하는 주소를 쓰라고 안내합니다.
- 새 계정은 대시보드의 계정 페이지에서 연락처 이메일을 인증해야 합니다.
- 게시된 스토어 페이지의 세부정보에는 '제공' 항목이 있고, 제 항목에는 계정 이메일 주소가 나옵니다.
- Chrome 문서의 등록 지원 국가 목록에 대한민국(South Korea)이 들어 있습니다.

## 3. 올리기 전 준비

### manifest.json 확인

zip을 올린 뒤에는 대시보드에서 매니페스트의 값을 고칠 수 없습니다. 이름이나 설명에 오타가 있으면 `manifest.json`을 고치고, 버전을 올리고, zip을 다시 만들어 올려야 합니다. 올리기 전에 아래 값을 확인합니다.

| 키 | 확인할 내용 |
|---|---|
| `name` | Chrome 웹 스토어와 크롬 브라우저에 표시되는 이름입니다 |
| `version` | 새 버전을 올릴 때마다 이전 버전보다 큰 값이어야 합니다 |
| `description` | 132자 이하로 씁니다 |
| `icons` | 128x128 아이콘 파일이 zip 안에 있어야 합니다 |

`manifest.json`에 주석이 있으면 올릴 때 "Cannot parse the manifest" 오류가 날 수 있으니 주석은 지웁니다.

### zip 만들기

`manifest.json`은 zip의 최상위에 있어야 합니다. 폴더를 통째로 압축하면 `boj-workbook-progress/manifest.json`처럼 한 단계 안에 들어가므로, 폴더 안에서 파일을 골라 압축합니다.

```sh
cd boj-workbook-progress
zip -r ../boj-workbook-progress.zip manifest.json content.js styles.css popup.html popup.js icons
```

BOJ Workbook Progress는 `scripts/build.sh`로 zip을 만듭니다. 이 스크립트는 배포에 쓰는 파일만 임시 폴더에 복사한 뒤 그 안에서 압축해서, README용 스크린샷과 `.git` 폴더는 zip에 들어가지 않습니다.

```sh
FILES=(content.js styles.css popup.html popup.js icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png)

mkdir -p "$tmp/icons"
for f in "${FILES[@]}"; do cp "$f" "$tmp/$f"; done
# (manifest.json을 "$tmp"에 쓰는 부분은 생략)
(cd "$tmp" && zip -qr -X "$out" manifest.json "${FILES[@]}")
```

올릴 수 있는 패키지 크기는 2GB까지입니다. 게시된 BOJ Workbook Progress 1.0.0의 크기는 18.47KiB입니다.

## 4. 새 항목 올리기

1. 개발자 대시보드에서 '새 항목'을 누릅니다.
2. zip 파일을 선택해 올립니다.
3. 매니페스트와 zip에 문제가 없으면 항목을 편집하는 화면으로 넘어갑니다.

편집 화면의 왼쪽 메뉴에서 아래 탭을 차례로 채웁니다.

| 탭 | 내용 |
|---|---|
| 패키지 | 올린 zip의 정보를 봅니다. 항목을 처음 만들 때는 고칠 수 없습니다 |
| 스토어 등록정보 | 스토어 페이지에 보일 설명과 이미지를 넣습니다 |
| 개인정보 보호 | 확장 프로그램의 단일 목적과 사용자 데이터 처리 방식을 적습니다 |
| 배포 | 유료 여부, 공개 범위, 배포 지역을 고릅니다 |
| 테스트 안내 | 검토자가 테스트할 때 로그인 정보나 설명이 필요하면 적습니다 |

새로 만든 게시자 계정은 확장 프로그램을 2개까지 게시할 수 있습니다. 한도에 닿으면 대시보드에서 상향을 요청합니다.

## 5. 스토어 등록정보

![Chrome 웹 스토어 개발자 대시보드의 스토어 등록정보 탭에 BOJ Workbook Progress의 설명, 카테고리, 언어를 입력한 화면]({{ '/assets/images/2026-12-02-chrome-extension-registration/store-listing.jpg' | relative_url }})

'패키지 제목'과 '패키지 요약'은 `manifest.json`의 `name`과 `description`에서 가져온 값이고, 이 화면에서는 고칠 수 없습니다. 제가 직접 채운 항목은 아래와 같습니다.

| 항목 | 넣은 값 |
|---|---|
| 설명 | 백준 문제집 목록에서 사라진 진행도 바를 되살립니다. 문제집을 열거나 '전체 불러오기'를 누르면 푼 문제 수를 계산해 저장하고 목록에 표시합니다. |
| 카테고리 | 개발자 도구 |
| 언어 | 한국어 |

설명은 16,000자까지 쓸 수 있습니다. Chrome 문서는 확장 프로그램이 하는 일을 첫 문장에 짧게 쓰고, 그 뒤에 세부 기능을 적으라고 안내합니다. 게시된 스토어 페이지의 '개요'에는 패키지 요약 뒤에 이 설명이 이어서 나옵니다.

### 그래픽 저작물

| 이미지 | 크기 | 필수 여부 |
|---|---|---|
| 스토어 아이콘 | 128x128 | 필수 |
| 캡처화면 | 1280x800 또는 640x400, 1개 이상 5개 이하 | 필수 |
| 프로모션 동영상 | YouTube 동영상 주소 | 선택 |
| 작은 프로모션 타일 | 440x280 | 선택 |
| 마키 프로모션 타일 | 1400x560 | 선택 |

![Chrome 웹 스토어 개발자 대시보드의 그래픽 저작물 입력 화면에 스토어 아이콘, 캡처화면 두 장, 작은 프로모션 타일을 올린 모습]({{ '/assets/images/2026-12-03-boj-workbook-progress/store-graphics.png' | relative_url }})

저는 스토어 아이콘, 진행도 바가 그려진 문제집 목록 캡처화면 두 장, 작은 프로모션 타일을 올렸고, 프로모션 동영상과 마키 프로모션 타일은 비워 두었습니다. 캡처화면과 프로모션 타일은 JPEG 또는 알파 채널이 없는 24비트 PNG로 올립니다. 스토어 아이콘은 128x128 가운데 96x96 영역에 그림을 넣고, 사방 16픽셀을 투명하게 비워 두는 것이 Chrome의 권장 규격입니다.

## 6. 개인정보 보호

| 항목 | 적는 내용 |
|---|---|
| 단일 목적 | 확장 프로그램이 하는 일 한 가지를 좁고 알기 쉽게 적습니다 |
| 권한 사용 이유 | 매니페스트에 선언한 권한마다 그 권한이 필요한 이유를 적습니다 |
| 원격 코드 | 원격 코드를 실행하는지 고릅니다. Manifest V3에서는 원격에 있는 파일을 불러와 실행할 수 없습니다 |
| 데이터 사용 | 수집하는 사용자 데이터의 종류를 표시하고, 데이터 사용 정책을 지킨다고 확인합니다 |
| 개인정보처리방침 | 개인정보처리방침 페이지의 주소를 넣습니다 |

BOJ Workbook Progress의 작성 예시입니다.

| 항목 | 작성 예시 |
|---|---|
| 단일 목적 | 백준 문제집 목록에 문제집별 진행도를 표시합니다 |
| `storage` | 계산한 진행도를 브라우저에 저장하고, 다음에 문제집 목록을 열었을 때 다시 표시하기 위해 사용합니다 |
| 사이트 접근 | 백준 문제집과 프로필에서 문제 번호를 읽어 진행도를 계산하기 위해 사용합니다 |
| 데이터 수집 | 수집하지 않습니다. 모든 데이터는 사용자의 브라우저에만 저장됩니다 |

쓰지 않는 권한이 이 탭에 보이면 매니페스트에서 지우고 새 패키지를 올린 뒤 이어서 작성합니다. 필요한 것보다 넓은 권한을 요청하면 반려될 수 있고, `<all_urls>`나 `https://*/*` 같은 넓은 호스트 권한과 민감한 권한을 요청하면 검토가 길어집니다.

게시된 스토어 페이지의 '개인정보 보호' 영역에는 "개발자가 데이터를 수집하거나 사용하지 않겠다고 명시했습니다."라는 문구와, 이 탭에서 확인한 데이터 사용 항목이 표시됩니다.

## 7. 배포

공개 범위는 Public, Unlisted, Private 중에서 고릅니다.

| 공개 범위 | 내용 |
|---|---|
| Public | 스토어 검색에 나오고 누구나 설치할 수 있습니다 |
| Unlisted | 스토어 검색에는 나오지 않고, 스토어 주소를 아는 사람은 설치할 수 있습니다 |
| Private | 지정한 테스터와 그룹만 설치할 수 있습니다 |

어느 공개 범위를 골라도 같은 정책이 적용되고 같은 검토를 거칩니다. 배포 지역은 모든 지역으로 두거나, 특정 국가만 고르거나, 일부 국가를 뺄 수 있습니다. BOJ Workbook Progress는 스토어에서 이름으로 검색하면 나옵니다.

## 8. 제출과 검토

스토어 등록정보, 개인정보 보호, 배포 탭을 채우고 오른쪽 위의 '제출하여 검토받기' 버튼을 누릅니다. 확인 창이 뜨면 검토가 끝난 뒤 바로 게시할지 정합니다. 바로 게시하지 않기로 하면 검토가 끝난 날부터 30일 안에 직접 게시해야 하고, 30일이 지나면 항목이 초안으로 돌아가서 다시 제출해야 합니다.

5번의 스토어 등록정보 화면은 제출한 뒤에 캡처해서, 항목 이름 아래 상태가 '검토 대기 중'이고 '임시저장'과 '제출하여 검토받기' 버튼이 회색입니다.

Chrome 문서에는 대부분의 확장 프로그램이 며칠 안에 검토가 끝나고 길면 몇 주가 걸린다고 적혀 있습니다. 3주 넘게 검토 대기 상태이면 개발자 지원팀에 문의합니다. BOJ Workbook Progress는 체감상 하루 안에 승인됐습니다. 권한이 `storage` 하나이고 콘텐츠 스크립트가 백준 문제집 주소에서만 실행되어서, 개인정보 보호 탭에 적을 내용도 많지 않았습니다.

반려 알림은 기본으로 메일이 오고, 게시 완료 메일은 대시보드의 계정 페이지에서 알림을 켜야 옵니다.

게시된 항목의 스토어 주소는 `https://chromewebstore.google.com/detail/{이름}/{항목 ID}` 형식입니다. 항목 ID는 대시보드의 항목 이름 아래에 나옵니다. [BOJ Workbook Progress 스토어 페이지](https://chromewebstore.google.com/detail/boj-workbook-progress/aoeinkfkpipanakgfaklcodcnnagnkol)의 세부정보에는 버전 1.0.0, 크기 18.47KiB, 언어 한국어가 표시됩니다.

## 9. 새 버전 올리기

`manifest.json`의 `version`을 이전보다 큰 값으로 올리고 zip을 다시 만든 뒤, 대시보드의 '패키지' 탭에서 새 패키지를 올립니다. 새 버전도 처음 등록할 때와 같은 검토를 거치고, 검토가 끝날 때까지는 게시된 이전 버전이 그대로 배포됩니다.

## 정리

제출하기 전에 아래 항목을 확인합니다.

1. `manifest.json`의 `name`, `version`, `description`(132자 이하), `icons`를 확인했고 주석이 없습니다.
2. zip의 최상위에 `manifest.json`이 있습니다.
3. 128x128 스토어 아이콘과 1280x800 또는 640x400 캡처화면을 한 장 이상 준비했습니다.
4. 단일 목적과 권한별 사용 이유를 실제 기능에 맞춰 적었습니다.
5. 쓰지 않는 권한을 매니페스트에서 지웠습니다.

BOJ Workbook Progress의 동작 방식과 코드는 [3편]({{ '/boj-workbook-progress/' | relative_url }})에 적었습니다.

## 참고

- [Chrome for Developers: Register your developer account](https://developer.chrome.com/docs/webstore/register)
- [Chrome for Developers: Prepare your extension](https://developer.chrome.com/docs/webstore/prepare)
- [Chrome for Developers: Publish in the Chrome Web Store](https://developer.chrome.com/docs/webstore/publish)
- [Chrome for Developers: Complete your listing information](https://developer.chrome.com/docs/webstore/cws-dashboard-listing)
- [Chrome for Developers: Supplying images](https://developer.chrome.com/docs/webstore/images)
- [Chrome for Developers: Fill out the privacy fields](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy)
- [Chrome for Developers: Set up distribution](https://developer.chrome.com/docs/webstore/cws-dashboard-distribution)
- [Chrome for Developers: Chrome Web Store review process](https://developer.chrome.com/docs/webstore/review-process)
- [Chrome for Developers: Update your Chrome Web Store item](https://developer.chrome.com/docs/webstore/update)
- [JT, 크롬 확장 프로그램 개발 (2) - 등록](https://velog.io/@njt6419/%ED%81%AC%EB%A1%AC-%ED%99%95%EC%9E%A5-%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8-%EA%B0%9C%EB%B0%9C-2-%EB%93%B1%EB%A1%9D)
