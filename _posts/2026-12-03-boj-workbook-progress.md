---
layout: post
title: "[boj] 백준 문제집 진행도를 되살리는 크롬 확장 프로그램 만들기"
date: 2026-12-03 12:00:00 +0900
description: "백준 문제집 목록에서 사라진 진행도 바를 다시 그려주는 크롬 확장 프로그램 BOJ Workbook Progress를 만들고, 동작 방식과 로컬 테스트, 브라우저별 빌드, Chrome 웹 스토어 등록까지 정리했습니다."
categories: [ Development ]
tags: [ 백준, 알고리즘, JavaScript, 프론트엔드 ]
image: assets/images/2026-12-03-boj-workbook-progress/workbook-progress.png
---

2026년 12월 3일 · @gongsoonyee

백준에서 문제집을 풀다 보면 목록에서 `6 / 25`처럼 몇 문제를 풀었는지 바로 보고 싶을 때가 있습니다. 예전에는 진행도 바가 있었는데, 표시 기능이 중단된 뒤로는 회색 빈 바만 남아 있었습니다. 문제집을 풀 때마다 아쉬워서 제가 쓰려고 **BOJ Workbook Progress**를 만들었습니다.

![백준 문제집 목록에 진행도 바가 다시 표시된 화면]({{ '/assets/images/2026-12-03-boj-workbook-progress/workbook-progress.png' | relative_url }})

## 어떤 기능이 있나

기획은 단순합니다. 문제집 상세 페이지에서 문제 번호를 모으고, 내 프로필의 **맞은 문제** 목록과 비교해서 진행도를 계산합니다. 계산한 값은 브라우저에 저장해 두고, 문제집 목록을 열면 백준의 기존 스타일로 진행도 바를 그립니다.

| 기능 | 설명 |
|---|---|
| 목록 페이지 진행도 표시 | 저장된 값으로 진행도 칸에 바를 그립니다. 다 푼 문제집(`50 / 50` 등)은 초록색, 아직 불러오지 않은 문제집은 빈 바로 둡니다. 바에 마우스를 올리면 마지막으로 갱신한 시각이 보입니다 |
| 상세 페이지 자동 갱신 | 문제집 상세 페이지(`/workbook/view/{id}`)를 열면 그 문제집의 진행도를 계산해 저장합니다. 원래 백준처럼 상세 페이지에는 바를 표시하지 않습니다 |
| ↻ 전체 불러오기 | 목록의 "진행도" 제목 옆 버튼을 누르면 현재 페이지에 보이는 문제집을 한꺼번에 갱신합니다 |
| 설정 팝업 | 확장 아이콘을 눌러 백준 아이디와 캐시 유지 기간(기본 7일, 1~365일)을 정하고, 캐시를 지울 수 있습니다 |

내 문제집, 인기, code.plus, 시리즈, 공개처럼 표에 "진행도" 칸이 있는 문제집 목록이라면 모두 동작합니다. 코드는 [GitHub 저장소](https://github.com/gongsoonyee/boj-workbook-progress)에 올려 두었습니다.

## 파일 구성

전체 코드는 500줄이 안 될 정도로 작습니다. 빌드 도구나 외부 라이브러리 없이 순수 JavaScript로만 만들었습니다.

| 파일 | 역할 |
|---|---|
| `manifest.json` | 확장 설정 (Manifest V3) |
| `content.js` | 진행도 계산, 저장, 목록 페이지 렌더링, 전체 불러오기 |
| `styles.css` | 전체 불러오기 버튼, 갱신 중 줄무늬, 바 최소 너비 |
| `popup.html`, `popup.js` | 아이디, 캐시 유지 기간 설정, 캐시 삭제 |
| `icons/` | 확장 아이콘 (16, 32, 48, 128px) |
| `scripts/build.sh` | 브라우저별 배포용 zip 생성 |

## manifest.json 작성하기

크롬 확장 프로그램의 시작점은 `manifest.json`입니다. 백준 페이지에서 진행도 바를 그리는 코드는 `content_scripts`에 등록합니다. `matches`에는 스크립트를 실행할 페이지의 URL 패턴을, `js`와 `css`에는 주입할 파일을 적습니다. `run_at`을 `document_idle`로 두면 페이지가 다 그려진 뒤에 실행되어서 표를 바로 찾을 수 있습니다. ([Chrome 문서](https://developer.chrome.com/docs/extensions/get-started/tutorial/scripts-on-every-tab))

```json
{
  "manifest_version": 3,
  "name": "BOJ Workbook Progress",
  "version": "1.0.0",
  "permissions": ["storage"],
  "action": {
    "default_title": "BOJ 문제집 진행도",
    "default_popup": "popup.html"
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

`storage` 권한은 계산한 진행도를 `chrome.storage.local`에 저장하는 데 씁니다. 확장 아이콘을 눌렀을 때 뜨는 설정 화면은 `action.default_popup`에 HTML 파일 경로를 지정하면 됩니다. ([Chrome 문서](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world))

`www`가 붙은 주소와 안 붙은 주소를 모두 적어 둔 이유는 둘 다 백준으로 열리기 때문입니다. 한쪽만 적으면 다른 주소로 들어왔을 때 확장이 실행되지 않습니다.

## 진행도는 어떻게 계산하나

`content.js`는 페이지가 열리면 먼저 백준 아이디를 확인하고, 주소가 `/workbook/view/{id}`면 상세 페이지, 아니면 목록 페이지로 처리합니다.

```js
async function main() {
  const user = await getUsername();
  if (!user) return;
  await loadCacheTtl();
  await pruneExpired();
  const m = location.pathname.match(VIEW_RE);
  if (m) await handleView(user, m[1]);
  else await handleList(user);
}
```

### 1. 아이디 찾기

팝업에서 직접 입력한 아이디가 있으면 그것을 쓰고, 없으면 페이지 상단 로그인 바에서 `/user/{아이디}` 링크를 찾습니다. 처음에는 페이지 전체에서 사용자 링크를 찾았는데, 문제집 목록에는 **만든 사람** 칸에도 사용자 링크가 있어서 다른 사람 아이디를 잡는 문제가 있었습니다. 그래서 찾는 범위를 상단 바(`.loginbar`)로 좁혔고, 그래도 확실하게 하려고 팝업에서 아이디를 직접 입력할 수 있게 했습니다.

### 2. 맞은 문제 목록 가져오기

내 프로필 페이지(`/user/{아이디}`)를 `fetch`로 받아 `DOMParser`로 파싱한 뒤, **맞은 문제** 패널 안의 `/problem/{번호}` 링크를 모읍니다. 문제집을 여러 개 연달아 불러올 때마다 프로필을 다시 요청하지 않도록, 이 목록은 10분 동안 저장해 두고 다시 씁니다.

```js
const resp = await pageFetch(`/user/${encodeURIComponent(user)}`);
const doc = new DOMParser().parseFromString(await resp.text(), 'text/html');

for (const t of doc.querySelectorAll('.panel-title, .panel-heading, h2, h3, h4')) {
  if (t.textContent.trim() === '맞은 문제') {
    panel = t.closest('.panel') || t.parentElement;
    break;
  }
}
```

### 3. 문제집의 문제와 비교하기

문제집 상세 페이지의 문제 표에서도 똑같이 `/problem/{번호}` 링크를 모읍니다. 같은 문제가 두 번 나와도 한 번만 세도록 `Map`에 담고, 맞은 문제 목록에 있으면 푼 문제로 셉니다. 프로필을 못 불러온 경우에도 표에 맞은 문제 표시(`.problem-label-ac`)가 있으면 푼 것으로 처리했습니다.

```js
let solved = 0;
for (const [id, row] of problems) {
  if (solvedSet.has(id) || rowLooksSolved(row)) solved++;
}
const entry = { solved, total: problems.size, updatedAt: Date.now() };
await storageSet({ [`bwp:${user}:${workbookId}`]: entry });
```

결과는 `bwp:{아이디}:{문제집번호}` 키로 저장합니다. 아이디마다 따로 저장하기 때문에 여러 계정을 써도 진행도가 섞이지 않습니다.

## 백준 스타일 그대로 그리기

진행도 바는 새로 디자인하지 않고 백준이 쓰던 Bootstrap 3 마크업(`.progress > .progress-bar`)을 그대로 씁니다. 칸에 원래 빈 바가 남아 있으면 너비와 텍스트만 채우고, 없으면 같은 구조로 만들어 넣습니다. 이렇게 하면 따로 스타일을 만들지 않아도 원래 백준 화면과 똑같이 보입니다.

```js
const pct = total > 0 ? Math.min(100, (solved / total) * 100) : 0;
bar.style.width = `${pct}%`;
bar.textContent = solved > 0 ? `${solved} / ${total}` : '';
// 전부 풀면 Bootstrap 기본 초록색
bar.classList.toggle('progress-bar-success', total > 0 && solved >= total);
```

직접 추가한 CSS는 몇 줄뿐입니다. 진행도가 낮으면 바가 좁아져 `7 / 45` 같은 숫자가 잘려서, 숫자가 있을 때는 `min-width: fit-content`로 최소 너비를 잡았습니다.

## 전체 불러오기

상세 페이지를 하나씩 열지 않아도 되도록 **↻ 전체 불러오기** 버튼을 만들었습니다. 현재 목록에 보이는 문제집의 상세 페이지를 차례로 `fetch`해서 진행도를 계산합니다. 남의 서비스에 요청을 보내는 기능이라 몇 가지 규칙을 정했습니다.

- **요청 사이에 1.2초씩 쉽니다.** 한 페이지에 문제집이 수십 개 있어도 서버에 몰아서 요청하지 않도록 했습니다.
- **아직 불러온 적 없는 문제집부터, 그다음 오래된 순서로 갱신합니다.** 중간에 끊겨도 다음에 누르면 남은 것부터 이어서 진행됩니다.
- **하나 불러올 때마다 바로 저장합니다.** 중간에 페이지를 떠나도 그때까지 불러온 결과는 남습니다.
- **요청이 실패하면 거기서 멈춥니다.** 버튼에 `중단 (n/m)`을 표시하고, 마우스를 올리면 실패 이유가 보입니다.

바의 줄무늬는 평소에는 멈춰 있고, 지금 불러오는 줄에서만 움직이게 해서 어디까지 진행됐는지 눈으로 볼 수 있게 했습니다. 또 `chrome.storage.onChanged`를 듣고 있어서, 다른 탭에서 상세 페이지를 열어 진행도가 갱신되면 목록 탭의 바도 바로 다시 그려집니다.

## 캐시 관리

진행도는 문제집을 마지막으로 불러온 시점 기준이라, 오래된 값이 계속 남아 있으면 오히려 헷갈립니다. 그래서 백준 페이지를 열 때마다 유지 기간(기본 7일)이 지난 진행도를 지우고, 지워진 문제집은 다시 빈 바로 표시합니다. 팝업의 **캐시 삭제**를 누르면 저장된 진행도만 모두 지워지고, 입력한 아이디와 설정은 그대로 남습니다.

모든 요청은 사용자의 브라우저에서 acmicpc.net으로만 보내고, 다른 서버로는 아무 데이터도 보내지 않습니다. 이 부분은 뒤에 스토어에 올릴 때 개인정보 항목을 적는 데도 그대로 쓰였습니다.

## 내 크롬에서 띄워보기

만든 확장 프로그램은 바로 내 크롬에서 띄워볼 수 있습니다.

1. 주소창에 `chrome://extensions`를 입력합니다.
2. 오른쪽 위의 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램 로드**를 눌러 `manifest.json`이 들어 있는 폴더를 선택합니다.
4. 백준에 로그인한 뒤 확장 아이콘을 눌러 아이디를 저장합니다.
5. 문제집 목록 페이지(예: `/workbook/mine`)에서 **↻ 전체 불러오기**를 눌러 진행도 바가 그려지는지 확인합니다.

코드를 수정했다면 확장 프로그램을 다시 로드하고 백준 페이지도 새로고침해야 합니다. 로드 오류는 확장 프로그램 관리 화면에서, 페이지에서 실행되는 코드의 로그는 해당 탭의 개발자 도구 콘솔에서 확인할 수 있습니다. 콘솔 로그에는 모두 `[bwp]`를 앞에 붙여 두어서 백준 페이지의 다른 로그와 구분하기 쉽게 했습니다. 개인용이라면 여기까지면 충분합니다.

## 네이버 웨일과 Firefox 지원하기

네이버 웨일은 크롬과 같은 Chromium 기반이라 코드를 고치지 않아도 그대로 동작합니다. `whale://extensions`에서 **개발자 모드**를 켜고 **압축 해제된 확장 앱을 로드합니다**를 누르면 됩니다.

Firefox는 두 가지를 손봐야 했습니다.

첫 번째는 `fetch`입니다. Chrome과 웨일에서는 콘텐츠 스크립트의 `fetch`가 백준 페이지와 같은 출처로 나가서 로그인 쿠키가 같이 전달됩니다. 반면 Firefox에서는 확장의 권한으로 요청이 나가서, 로그인이 필요한 프로필 페이지를 제대로 받지 못했습니다. 그래서 Firefox에서는 페이지의 `fetch`인 `content.fetch`를 쓰도록 분기했습니다.

```js
const pageFetch = (url) =>
  typeof content !== 'undefined' && content && typeof content.fetch === 'function'
    ? content.fetch(url)
    : fetch(url);
```

두 번째는 manifest입니다. Firefox Add-ons(AMO)에 올리려면 확장 ID와 데이터 수집 여부를 적는 `browser_specific_settings`가 필요합니다. Chrome 웹 스토어용 manifest에는 필요 없는 항목이라, `scripts/build.sh`에서 브라우저별로 zip을 따로 만들고 Firefox용에만 이 설정을 추가했습니다.

```sh
scripts/build.sh
# dist/boj-workbook-progress-chromium-v1.0.0.zip → Chrome 웹 스토어, 웨일 스토어
# dist/boj-workbook-progress-firefox-v1.0.0.zip  → Firefox Add-ons
```

Firefox(140 이상)에서 테스트할 때는 `about:debugging#/runtime/this-firefox`에서 **임시 부가 기능 로드**를 누르고 만든 zip을 선택합니다. 임시 부가 기능은 Firefox를 다시 시작하면 사라집니다.

## Chrome 웹 스토어에 올리기

다른 사람도 설치할 수 있게 하려면 **Chrome 웹 스토어 개발자 계정**을 등록해야 합니다. 구글 계정으로 [개발자 대시보드](https://chrome.google.com/webstore/developer/dashboard)에 들어가 약관에 동의하고 **등록비 약 5달러**를 결제합니다. 등록비는 처음 한 번만 냅니다. ([Chrome 문서](https://developer.chrome.com/docs/webstore/register/))

등록이 끝나면 **새 항목**을 눌러 zip을 올립니다. 이때 `manifest.json`이 압축 파일의 최상위에 있어야 합니다. 폴더째로 압축하면 `boj-workbook-progress/manifest.json`처럼 한 단계 안에 들어가서 업로드가 거절되는데, 빌드 스크립트로 만든 zip은 처음부터 최상위에 들어가도록 만들었습니다.

zip을 올리고 나면 대시보드에서 아래 항목들을 채웁니다.

- **스토어 등록정보**: 설명, 카테고리, 언어, 아이콘(128×128), 스크린샷(1280×800 또는 640×400, 최대 5개), 작은 프로모션 타일(440×280)
- **개인정보 보호**: 확장의 단일 목적, 권한별 사용 이유, 원격 코드 사용 여부, 데이터 수집 여부
- **배포**: 공개 범위와 배포 지역

이미지는 대시보드에서 요구하는 크기에 맞춰 미리 만들어 두면 편합니다. 저는 스토어 아이콘, 진행도 바가 그려진 목록 스크린샷 두 장, 작은 프로모션 타일을 올렸습니다. 홍보 동영상과 마키 프로모션 타일(1400×560)은 선택 사항이라 비워 두었습니다.

![Chrome 웹 스토어 개발자 대시보드의 그래픽 저작물 입력 화면]({{ '/assets/images/2026-12-03-boj-workbook-progress/store-graphics.png' | relative_url }}) 권한 사용 이유는 실제 기능과 연결해서 적으면 됩니다. ([Chrome 문서](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy))

| 항목 | 작성 예시 |
|---|---|
| 단일 목적 | 백준 문제집 목록에 문제집별 진행도를 표시합니다 |
| `storage` | 계산한 진행도를 브라우저에 저장하고, 다음에 문제집 목록을 열었을 때 다시 표시하기 위해 사용합니다 |
| 사이트 접근 | 백준 문제집과 프로필에서 문제 번호를 읽어 진행도를 계산하기 위해 사용합니다 |
| 데이터 수집 | 수집하지 않습니다. 모든 데이터는 사용자의 브라우저에만 저장됩니다 |

권한을 `storage` 하나로 줄이고 콘텐츠 스크립트도 백준 문제집 주소에서만 실행되게 해 둔 덕분에 적을 내용이 많지 않았습니다. 항목을 모두 채운 뒤 검토를 요청하면 되고, 제 경우에는 체감상 하루 안에 승인됐습니다.

## 아쉬운 점

- 진행도는 문제집을 마지막으로 불러온 시점 기준입니다. 새로 푼 문제를 반영하려면 상세 페이지를 다시 열거나 **↻ 전체 불러오기**를 눌러야 합니다.
- 백준 페이지의 HTML을 직접 읽기 때문에 페이지 구조가 바뀌면 동작하지 않을 수 있습니다. 그럴 때는 개발자 도구 콘솔에서 `[bwp]`로 시작하는 메시지를 보면 어디서 막혔는지 확인할 수 있습니다.

## 마무리

**BOJ Workbook Progress**는 Chrome, 네이버 웨일, Firefox를 지원합니다. 저처럼 문제집 진행도가 아쉬웠던 분들께 도움이 되면 좋겠습니다.

- [GitHub 저장소](https://github.com/gongsoonyee/boj-workbook-progress)
- [Chrome 웹 스토어에서 설치하기](https://chromewebstore.google.com/detail/boj-workbook-progress/aoeinkfkpipanakgfaklcodcnnagnkol)
