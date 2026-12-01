---
layout: post
title: "[크롬 확장 프로그램] 1. 크롬 확장 프로그램 개발"
date: 2026-12-01 12:00:00 +0900
description: "크롬 확장 프로그램을 이루는 manifest.json, 서비스 워커, 콘텐츠 스크립트, 팝업의 역할과 통신 방법을 Manifest V3 기준으로 정리하고, 예제 확장 프로그램을 만들어 크롬에 로드했습니다."
categories: [ Development ]
tags: [ 크롬 확장 프로그램, JavaScript, 프론트엔드, 개발 기초 ]
image: assets/images/2026-12-01-chrome-extension-development/extension-structure.jpg
---

2026년 12월 1일 · @gongsoonyee

| 글 | 내용 |
|---|---|
| 1 | 크롬 확장 프로그램 개발 |
| 2 | 크롬 확장 프로그램 등록 |
| 3 | BOJ Workbook Progress |

## 들어가며

백준 문제집 목록에 진행도 바를 다시 그려 주는 확장 프로그램 [BOJ Workbook Progress](https://github.com/gongsoonyee/boj-workbook-progress)를 만들었습니다. 크롬 확장 프로그램은 HTML, CSS, JavaScript로 만들어서, 웹 페이지를 만들어 본 사람은 언어를 새로 배우지 않아도 됩니다. 대신 파일마다 실행되는 위치와 쓸 수 있는 API가 달라서, 코드를 쓰기 전에 어떤 기능을 어느 파일에 둘지 정해야 합니다. 확장 프로그램을 이루는 파일과 실행 흐름을 Manifest V3 기준으로 정리했고, 예시 코드 일부는 BOJ Workbook Progress에서 가져왔습니다.

## 1. 확장 프로그램을 이루는 파일

크롬 확장 프로그램은 `manifest.json`과 그 파일에 경로를 적은 HTML, CSS, JavaScript 파일을 한 폴더에 모은 것입니다. 자주 쓰는 구성 요소는 아래 표와 같습니다.

| 구성 요소 | 실행되는 곳 | 웹 페이지 DOM | 하는 일 |
|---|---|---|---|
| `manifest.json` | 실행하지 않는 설정 파일 | - | 이름, 버전, 권한, 나머지 파일의 경로를 적습니다 |
| 서비스 워커 | 브라우저 백그라운드 | 접근할 수 없습니다 | 설치, 탭 변경, 알람 같은 브라우저 이벤트를 받아 처리합니다 |
| 콘텐츠 스크립트 | 웹 페이지 안 | 읽고 고칠 수 있습니다 | 페이지 내용을 읽거나 화면에 요소를 추가합니다 |
| 팝업 | 툴바 아이콘을 누르면 열리는 작은 창 | 접근할 수 없습니다 | 설정 화면이나 조작 화면을 보여 줍니다 |

필수 파일은 `manifest.json` 하나이고, 나머지는 기능에 필요한 것만 넣습니다. BOJ Workbook Progress에는 서비스 워커가 없습니다. 백준 페이지에 진행도 바를 그리는 콘텐츠 스크립트와 아이디를 입력하는 팝업만 있습니다.

## 2. manifest.json

`manifest.json`은 확장 프로그램 폴더의 최상위에 둡니다. 크롬은 이 파일에서 확장 프로그램의 이름과 버전, 요청하는 권한, 실행할 파일을 읽습니다. 아래는 BOJ Workbook Progress의 `manifest.json`입니다.

```json
{
  "manifest_version": 3,
  "name": "BOJ Workbook Progress",
  "version": "1.0.0",
  "description": "백준 문제집 목록에서 사라진 진행도 바를 되살립니다. 문제집을 열거나 '전체 불러오기'를 누르면 푼 문제 수를 계산해 저장하고 목록에 표시합니다.",
  "permissions": ["storage"],
  "icons": {
    "16": "icons/icon16.png",
    "32": "icons/icon32.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  },
  "action": {
    "default_title": "BOJ 문제집 진행도",
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "32": "icons/icon32.png"
    }
  },
  "content_scripts": [
    {
      "matches": [
        "https://www.acmicpc.net/workbook/*",
        "https://acmicpc.net/workbook/*"
      ],
      "js": ["content.js"],
      "css": ["styles.css"],
      "run_at": "document_idle"
    }
  ]
}
```

| 키 | 구분 | 내용 |
|---|---|---|
| `manifest_version` | 필수 | 매니페스트 형식의 버전입니다. 지원하는 값은 `3`뿐입니다 |
| `name`, `version` | 필수 | 확장 프로그램의 이름(75자 이하)과 버전입니다 |
| `description`, `icons` | Chrome 웹 스토어에 올릴 때 필수 | 설명(132자 이하)과 아이콘 파일의 경로입니다 |
| `permissions` | 선택 | `storage`, `alarms`, `scripting`처럼 사용할 확장 API의 권한을 적습니다 |
| `host_permissions` | 선택 | 확장 프로그램이 접근할 사이트의 URL 패턴을 적습니다 |
| `action` | 선택 | 툴바 아이콘과, 아이콘을 눌렀을 때 열 팝업을 정합니다 |
| `background` | 선택 | `service_worker`에 서비스 워커 파일을 적습니다 |
| `content_scripts` | 선택 | 웹 페이지에 넣을 JavaScript와 CSS, 대상 URL 패턴을 적습니다 |

`manifest.json`에는 주석을 넣지 않습니다. Chrome 문서는 주석이 들어간 파일을 웹 스토어에 올리면 "Cannot parse the manifest" 오류가 날 수 있다고 안내합니다.

권한은 실제로 쓰는 것만 적습니다. `permissions`와 `host_permissions`에 적은 항목 중 일부는 설치할 때 사용자에게 경고로 보이고, Chrome 웹 스토어에 등록할 때는 권한마다 사용하는 이유를 적어야 합니다. 매니페스트에 선언한 콘텐츠 스크립트를 `matches`의 주소에 넣는 데에는 `host_permissions`가 필요하지 않습니다. 그래서 BOJ Workbook Progress의 `permissions`에는 `storage` 하나만 있습니다.

## 3. 서비스 워커

서비스 워커는 확장 프로그램의 이벤트를 처리하는 JavaScript 파일이고, `background.service_worker`에 파일 하나를 등록합니다. 확장 프로그램 설치, 탭 이동, 알람, 다른 스크립트가 보낸 메시지 같은 이벤트가 오면 크롬이 서비스 워커를 불러와 실행합니다.

```json
{
  "background": {
    "service_worker": "background.js"
  }
}
```

```js
// background.js
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') {
    chrome.storage.local.set({ color: '#ff9800' });
  }
});
```

서비스 워커 코드를 쓸 때는 아래 내용을 지킵니다.

- 남겨야 하는 값은 `chrome.storage`에 저장합니다. 서비스 워커가 이벤트를 받지 않고 확장 API도 호출하지 않은 채 30초가 지나면 크롬이 서비스 워커를 종료하고, 전역 변수에 둔 값도 그때 사라집니다.
- 이벤트 리스너는 파일의 최상위에서 등록합니다. 함수 안에서 등록하면 서비스 워커가 다시 시작됐을 때 크롬이 이벤트를 전달하지 못할 수 있습니다.
- 웹 페이지의 내용을 읽거나 고치는 코드는 콘텐츠 스크립트에 둡니다. 서비스 워커에서는 DOM을 쓸 수 없습니다.

## 4. 콘텐츠 스크립트

콘텐츠 스크립트는 웹 페이지 안에서 실행되는 스크립트입니다. `document.querySelector` 같은 DOM API로 페이지 내용을 읽고 고칠 수 있습니다. `manifest.json`의 `content_scripts`에 대상 주소와 파일을 적어 두면, 크롬이 주소가 맞는 페이지를 열 때마다 스크립트를 넣습니다.

| 키 | 내용 |
|---|---|
| `matches` | 스크립트를 넣을 페이지의 URL 패턴입니다. 꼭 적어야 합니다 |
| `js`, `css` | 페이지에 넣을 JavaScript 파일과 CSS 파일입니다 |
| `run_at` | 스크립트를 넣는 시점입니다. 기본값은 `document_idle`이고, `document_start`와 `document_end`도 쓸 수 있습니다 |

아래는 BOJ Workbook Progress의 콘텐츠 스크립트에서 문제집 표의 '진행도' 칸을 찾는 부분을 줄인 코드입니다.

```js
// content.js
for (const table of document.querySelectorAll('table')) {
  const headerRow = table.querySelector('thead tr') || table.querySelector('tr');
  if (!headerRow) continue;
  const col = [...headerRow.children].findIndex(
    (c) => c.textContent.trim().startsWith('진행도')
  );
  if (col >= 0) console.log('[bwp] 진행도 칸의 위치:', col);
}
```

콘텐츠 스크립트는 격리된 환경(isolated world)에서 실행됩니다. 페이지와 DOM은 같이 쓰지만 JavaScript 변수와 함수는 따로여서, 콘텐츠 스크립트에서 페이지 스크립트의 변수를 읽을 수 없고 페이지 스크립트도 콘텐츠 스크립트의 변수를 읽을 수 없습니다.

콘텐츠 스크립트에서 바로 쓸 수 있는 확장 API는 `dom`, `i18n`, `storage`와 `runtime`의 일부(`sendMessage`, `onMessage`, `connect`, `onConnect`, `getURL`, `getManifest`, `id`)입니다. `chrome.tabs`나 `chrome.alarms` 같은 나머지 API가 필요하면 서비스 워커에 메시지를 보내 대신 실행하게 합니다.

## 5. 팝업

툴바의 확장 프로그램 아이콘을 누르면 `action.default_popup`에 적은 HTML 파일이 작은 창으로 열립니다. 팝업은 일반 웹 페이지처럼 HTML, CSS, JavaScript로 만듭니다. 아래는 BOJ Workbook Progress의 `popup.html`에서 스타일을 뺀 부분입니다.

```html
<body>
  <h1>BOJ 문제집 진행도</h1>
  <label for="username">백준 아이디</label>
  <input id="username" placeholder="비우면 자동 감지" autocomplete="off">
  <label for="cacheDays">캐시 유지 기간</label>
  <div class="days"><input id="cacheDays" type="number" min="1" max="365" step="1" placeholder="7"> 일</div>
  <div class="row">
    <button id="save" class="primary">저장</button>
    <button id="clear">캐시 삭제</button>
  </div>
  <div id="status"></div>
  <script src="popup.js"></script>
</body>
```

![BOJ Workbook Progress의 팝업에 백준 아이디 입력 칸, 캐시 유지 기간 입력 칸, 저장 버튼과 캐시 삭제 버튼이 있는 화면]({{ '/assets/images/2026-12-01-chrome-extension-development/popup.jpg' | relative_url }})

```js
// popup.js: 팝업이 열릴 때 저장된 설정을 읽어 입력 칸에 채웁니다
chrome.storage.local.get('bwp:config', ({ 'bwp:config': config }) => {
  input.value = (config && config.username) || '';
  daysInput.value = (config && config.cacheDays) || DEFAULT_CACHE_DAYS;
});
```

- 입력한 값은 `chrome.storage`에 저장하고, 팝업을 열 때 다시 읽습니다. 팝업은 닫힐 때마다 페이지가 사라지고, 다시 열면 `popup.html`을 처음부터 불러옵니다.
- 스크립트는 `popup.js`처럼 파일로 분리해 `<script src>`로 불러옵니다. 확장 프로그램 페이지의 기본 콘텐츠 보안 정책(CSP)이 `script-src 'self'`라서 HTML 안에 쓴 인라인 스크립트는 실행되지 않습니다.

## 6. 구성 요소 사이의 통신과 데이터 저장

서비스 워커, 콘텐츠 스크립트, 팝업은 서로의 변수와 함수를 직접 쓸 수 없습니다. 값을 주고받을 때는 메시지나 `chrome.storage`를 씁니다.

### 메시지

콘텐츠 스크립트나 팝업에서 `chrome.runtime.sendMessage`를 호출하면 확장 프로그램의 다른 스크립트로 메시지를 한 번 보내고 응답을 받습니다. 받는 쪽은 `chrome.runtime.onMessage`에 리스너를 등록합니다. 서비스 워커나 팝업에서 특정 탭의 콘텐츠 스크립트로 보낼 때는 `chrome.tabs.sendMessage`에 탭 ID를 넣습니다. 메시지에는 JSON으로 바꿀 수 있는 값만 담습니다.

아래 예시에서는 `chrome.tabs`를 쓸 수 없는 콘텐츠 스크립트가 서비스 워커에 열린 탭의 개수를 물어봅니다.

```js
// content.js
(async () => {
  const response = await chrome.runtime.sendMessage({ type: 'count-tabs' });
  console.log('열린 탭:', response.count);
})();
```

```js
// background.js
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== 'count-tabs') return;
  chrome.tabs.query({}).then((tabs) => sendResponse({ count: tabs.length }));
  return true; // 응답을 비동기로 보낼 때는 true를 반환합니다
});
```

### 저장소

`chrome.storage`는 확장 프로그램 전용 저장소이고, `permissions`에 `storage`를 적어야 쓸 수 있습니다.

| 영역 | 내용 |
|---|---|
| `storage.local` | 이 기기에만 저장합니다. 용량은 10MB이고, 확장 프로그램을 삭제하면 같이 지워집니다 |
| `storage.sync` | 사용자가 동기화를 켜면 로그인한 크롬 브라우저끼리 값을 맞춥니다. 전체 용량은 약 100KB, 항목 하나는 8KB까지입니다 |
| `storage.session` | 메모리에만 저장하고, 브라우저를 다시 시작하거나 확장 프로그램을 다시 로드하면 지워집니다. 기본 설정에서는 콘텐츠 스크립트에서 읽을 수 없습니다 |

`chrome.storage.onChanged`에 리스너를 등록하면 다른 스크립트가 값을 바꿨을 때 알림을 받습니다. BOJ Workbook Progress는 메시지를 쓰지 않고 `storage.local`만 씁니다. 팝업에서 저장한 아이디를 콘텐츠 스크립트가 읽고, 다른 탭에서 문제집 진행도가 갱신되면 목록 탭의 콘텐츠 스크립트가 `onChanged` 알림을 받아 바를 다시 그립니다.

```js
// content.js: 다른 탭에서 진행도가 갱신되면 목록을 다시 그립니다
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  if (Object.keys(changes).some((k) => k.startsWith(`bwp:${user}:`))) {
    renderList(user, targets);
  }
});
```

## 7. 예제 확장 프로그램 만들기

위키백과 문서의 링크에 테두리를 그리고, 팝업에서 테두리 색을 바꾸는 확장 프로그램을 만듭니다. 콘텐츠 스크립트, 팝업, 저장소를 모두 씁니다. 빈 폴더에 아래 네 파일을 만듭니다.

```json
{
  "manifest_version": 3,
  "name": "Link Highlighter",
  "version": "0.1.0",
  "description": "위키백과 문서의 링크에 테두리를 그립니다.",
  "permissions": ["storage"],
  "action": {
    "default_popup": "popup.html"
  },
  "content_scripts": [
    {
      "matches": ["https://*.wikipedia.org/*"],
      "js": ["content.js"]
    }
  ]
}
```

```js
// content.js
const DEFAULT_COLOR = '#ff9800';

function paint(color) {
  for (const a of document.querySelectorAll('a[href]')) {
    a.style.outline = `1px solid ${color}`;
  }
}

// 저장된 색을 읽어 링크에 테두리를 그립니다
chrome.storage.local.get('color').then(({ color }) => paint(color || DEFAULT_COLOR));

// 팝업에서 색을 바꾸면 열려 있는 페이지에도 바로 반영합니다
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.color) paint(changes.color.newValue);
});
```

```html
<!-- popup.html -->
<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <style>
    body { width: 200px; margin: 12px; font: 13px sans-serif; }
    button { margin-left: 6px; }
  </style>
</head>
<body>
  <label for="color">테두리 색</label>
  <input id="color" type="color">
  <button id="save">저장</button>
  <script src="popup.js"></script>
</body>
</html>
```

```js
// popup.js
const input = document.getElementById('color');

chrome.storage.local.get('color').then(({ color }) => {
  input.value = color || '#ff9800';
});

document.getElementById('save').addEventListener('click', () => {
  chrome.storage.local.set({ color: input.value });
});
```

### 크롬에 로드하기

1. 주소창에 `chrome://extensions`를 입력합니다.
2. 오른쪽 위의 '개발자 모드'를 켭니다.
3. '압축해제된 확장 프로그램 로드'를 누르고 네 파일을 만든 폴더를 선택합니다.
4. `https://ko.wikipedia.org`에서 문서를 열어 링크에 주황색 테두리가 생겼는지 확인합니다.
5. 툴바의 확장 프로그램 아이콘을 눌러 색을 고르고 '저장'을 누릅니다. 열려 있는 문서의 테두리 색이 바로 바뀝니다.

코드를 고친 뒤에는 고친 파일에 따라 다시 불러올 대상이 다릅니다. 확장 프로그램은 `chrome://extensions`의 확장 프로그램 카드에 있는 새로고침 아이콘을 눌러 다시 로드합니다.

| 고친 파일 | 확장 프로그램 다시 로드 | 그 밖에 할 일 |
|---|---|---|
| `manifest.json` | 필요합니다 | - |
| 서비스 워커 | 필요합니다 | - |
| 콘텐츠 스크립트 | 필요합니다 | 열려 있는 웹 페이지도 새로고침합니다 |
| 팝업 | 필요 없습니다 | 팝업을 닫았다가 다시 엽니다 |

## 8. 로그와 오류를 확인하는 위치

| 코드 | 확인하는 곳 |
|---|---|
| 콘텐츠 스크립트 | 스크립트가 들어간 웹 페이지의 개발자 도구 콘솔 |
| 팝업 | 팝업을 연 상태에서 팝업 안을 우클릭하고 '검사'를 누르면 열리는 개발자 도구 |
| 서비스 워커 | `chrome://extensions`의 확장 프로그램 카드에 있는 '서비스 워커' 링크 |
| 로드 오류와 실행 중 오류 | 확장 프로그램 카드의 '오류' 버튼 |

콘텐츠 스크립트의 로그는 웹 페이지가 찍는 로그와 같은 콘솔에 섞여 나옵니다. BOJ Workbook Progress에서는 모든 로그 앞에 `[bwp]`를 붙여서 콘솔 필터로 걸러 볼 수 있게 했습니다.

## 정리

확장 프로그램을 만들기 전에 아래 순서로 정하면 필요한 파일이 나옵니다.

1. 어느 사이트의 화면을 읽거나 고칠지 정하고, 그 주소를 `content_scripts.matches`에 적습니다.
2. 사용자가 입력할 설정이 있으면 팝업을 만들고, 값은 `chrome.storage`에 저장합니다.
3. 탭이나 알람처럼 페이지 밖에서 생기는 이벤트를 받아야 하면 서비스 워커를 추가합니다.
4. 위 기능에 쓰는 권한만 `permissions`에 적습니다.

이렇게 만든 확장 프로그램을 Chrome 웹 스토어에 올리는 과정은 [2편]({{ '/chrome-extension-registration/' | relative_url }})에 적었습니다.

## 참고

- [Chrome for Developers: Manifest file format](https://developer.chrome.com/docs/extensions/reference/manifest)
- [Chrome for Developers: About extension service workers](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers)
- [Chrome for Developers: The extension service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
- [Chrome for Developers: Content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)
- [Chrome for Developers: Message passing](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)
- [Chrome for Developers: chrome.storage](https://developer.chrome.com/docs/extensions/reference/api/storage)
- [Chrome for Developers: Content Security Policy](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy)
- [Chrome for Developers: Hello World extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)
- [JT, 크롬 확장프로그램 개발 (1)](https://velog.io/@njt6419/%ED%81%AC%EB%A1%AC-%ED%99%95%EC%9E%A5%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%A8-%EA%B0%9C%EB%B0%9C-1)
