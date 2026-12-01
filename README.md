# gongsoonyee

[seungah.is-a.dev](https://seungah.is-a.dev) · 공부, 연구, 대회·활동 기록과 개발 메모를 모아 두는 블로그입니다.

## 기능

### 주제별 읽기

홈 화면에는 기존의 Featured와 글 카드가 그대로 있고, **주제별로 읽기** 섹션에서 `/topics/`의
**Topics** 페이지로 이동할 수 있습니다. Topics는 블로그 전체를 주제와 하위 묶음으로 나눠 보여 줍니다.
데스크톱에서는 주제 목차가 화면에 고정되고, 모바일에서는 접었다 펼 수 있는 섹션으로 보입니다.
가장 많이 쓴 태그 6개는 홈 화면에서 따로 필터로 쓸 수 있습니다(개수가 같으면 최근 글이 있는 태그가 먼저).

주제, 묶음, 읽는 순서는 `_data/reading.yml`에서 바꿉니다.

- 글 하나는 주된 묶음 하나에 속합니다. `posts`에는 `/andrej-karpathy-skills`처럼 `/`로 시작하는 slug를 적습니다.
- 글은 날짜나 permalink와 상관없이 `post.slug`로 찾습니다.
- 목록에 없는 새 글은 자동으로 **아직 분류하지 않은 글**에 나타나서, 글을 추가해도 Topics에서 빠지지 않습니다.
- 주제와 묶음마다 바로가기 링크에 쓸 고유한 `id`가 있어야 합니다.
- `/series/`는 Topics로 이동하며, `#` 뒤의 위치도 그대로 유지합니다.
- `sequential: true`인 묶음은 추천 읽기 순서를 보여 주고, 각 글 아래에 이전/다음 글 링크를 붙입니다.
  나머지 묶음은 같은 주제의 글 링크를 보여 줍니다.

```sh
TOPICS_TEST_URL=http://127.0.0.1:4000/topics/ PLAYWRIGHT_MODULE=/path/to/playwright node tests/topics-browser.cjs
```

### 태그 관계 그래프

`/tags/`의 기본 화면은 태그와 글 목록입니다. 그래프 보기로 바꾸면 글과 키워드를 노드로, 둘의 관계를
선으로 이은 그래프를 브라우저에서 바로 그립니다. 그래프를 미리 만들어 두는 단계는 없습니다.

- 키워드는 태그 또는 `_data/concepts.yml`의 개념 중에서 고를 수 있습니다.
- 태그 보기에서는 `_data/tag_groups.yml`의 상위 묶음이 색깔 있는 큰 노드로 표시되고, **상위 묶음** 패널에서
  체크한 묶음만 골라 볼 수 있습니다.
- 확대·축소, 이동, 화면에 맞추기, 노드 선택, 관련 글 바로가기를 지원합니다.
- 힘 조절에서 중심 당김, 반발력, 연결 강도, 연결 거리를 바꿀 수 있습니다.
- 배치는 힘 기반, 연결 수 링, 원형, 태그 묶음 중에서 고르며 부드럽게 전환됩니다. 다시 배치 버튼은 지금
  배치를 한 번 더 적용합니다. 힘 기반 배치에서는 연결이 적은 노드가 가운데로 몰리지 않고 바깥쪽에 놓입니다.
- 노드 크기는 연결 수에 따라 달라지며, 최소·최대 반지름(기본 6px, 8px)을 조절할 수 있습니다.

### 매일 미니 게임

헤더의 **Mini Games** 메뉴에서 Tango, Shikaku, Zip을 `/mini-games/{game}/`으로 엽니다.

- 퍼즐은 **한국 시간(Asia/Seoul)** 자정에 바뀝니다.
- 진행 상황과 힌트 사용 횟수는 게임·날짜별로 지금 브라우저에 저장됩니다. 계정이나 서버는 필요 없습니다.
- 새 퍼즐은 게임 이름, 생성기 버전, 날짜(ISO)의 해시로 브라우저에서 만듭니다. 미리 쌓아 둘 퍼즐 목록이 없습니다.
- 퍼즐을 만들 때 답이 하나뿐인지 확인합니다. 시간이 아니라 정해진 작업량으로 제한하기 때문에, 기기 속도와
  상관없이 같은 날에는 같은 퍼즐이 나옵니다. 지난 날짜도 같은 퍼즐로 다시 만들어집니다.
- 모두 직접 만든 퍼즐이며, LinkedIn이나 다른 게임 서비스에서 가져오지 않습니다.

Tango는 이미 공개한 **2026-11-01 ~ 2026-11-10** 퍼즐을 `assets/data/tango.json`에 보관하고 기존 `v1` 저장 키를
그대로 씁니다. **2026-11-11**부터는 `daily-v1` 생성기와 별도 저장 키를 씁니다.
`node scripts/generate-tango.cjs`는 바뀌지 않는 이 예전 퍼즐 목록을 다시 만드는 용도로만 씁니다.

```sh
node --test tests/*.test.cjs
```

브라우저 통합 테스트는 따로 설치한 Playwright로 로컬 Jekyll 빌드에서 실행합니다(블로그에 npm 의존성을 추가하지 않습니다).

```sh
PLAYWRIGHT_MODULE=/path/to/playwright node tests/tango-browser.cjs
PLAYWRIGHT_MODULE=/path/to/playwright node tests/grid-games-browser.cjs
```

생성기 알고리즘과 버전별 스냅샷 테스트는 바꾸지 않습니다. 생성기를 고쳐야 하면 새 버전을 만들고, 적용 시작
날짜와 저장 키 이전을 명시해야 합니다. 이미 공개한 날짜의 퍼즐이 몰래 바뀌면 안 됩니다. Shikaku와 Zip은
`grid-puzzle-engine.js`, Tango는 `tango-engine.js`를 씁니다.

### 2048

`/mini-games/2048/`은 계속 이어서 하는 자유 플레이 게임입니다.

- 보드를 선택한 뒤 방향키나 WASD, 보드 위 스와이프, 방향 버튼으로 움직입니다.
- 진행 상황과 최고 점수는 브라우저에 저장되며, 날짜가 바뀌어도 게임이 초기화되지 않습니다.
- 새 게임을 시작해도 최고 점수는 남습니다. 2048을 만든 뒤에는 더 큰 타일을 향해 계속할 수 있습니다.
- 타일이 움직였을 때만 새 타일이 하나 생기고, 아무것도 바뀌지 않는 이동에는 생기지 않습니다.

```sh
PLAYWRIGHT_MODULE=/path/to/playwright node tests/2048-browser.cjs
```

### Planet Merge

`/mini-games/planet-merge/`는 행성을 떨어뜨려 합치는 물리 게임입니다. 같은 크기의 행성 두 개가 만나면
11단계 크기 중 다음 크기로 합쳐집니다.

- 물리는 1/120초 고정 간격과 시드 고정 난수로 돌아가서, `planet-merge-engine.js`는 결과가 항상 같고 Node에서 테스트할 수 있습니다.
- 멈춘 행성이 점선 위에 1.6초 동안 머물면 게임이 끝납니다.
- 최고 점수만 브라우저에 저장합니다.

```sh
node --test tests/planet-merge.test.cjs
```

### WorkTools

**WorkTools → vCard QR Maker**(`/work-tools/vcard-qr/`)는 입력한 정보로 vCard 3.0을 만들고(`vcard-engine.js`),
외부 라이브러리 없이 직접 만든 `qr-engine.js`로 QR 코드를 만듭니다(바이트 모드, 버전 1~40, 오류 정정 L/M/Q/H).

- 영어가 아닌 글자가 있으면 UTF-8 ECI 헤더를 붙여서, 까다로운 리더기에서도 한글 이름이 제대로 읽힙니다.
- PNG, SVG, `.vcf`로 내려받을 수 있습니다.
- 입력값은 브라우저(localStorage)에만 남습니다.

```sh
node --test tests/vcard-qr.test.cjs
```

**WorkTools → Diff Checker**(`/work-tools/diffchecker/`)는 두 텍스트를 붙여 넣어 비교합니다.

- 단어, 문장, 글자(grapheme), 줄 단위로 비교하고, 공백 차이를 무시할 수 있습니다.
- 스마트 모드는 Markdown 제목과 장·절 제목을 기준으로 맞춘 뒤 바뀐 장을 통째로 비교합니다. 제목이 없으면
  빈 줄로 나뉜 문단 단위로 비교합니다.
- 공백 포함·제외 글자 수, 단어 수(공백 기준), 줄 수를 보여 줍니다.
- 차이 하나하나 또는 문서 전체를 어느 쪽으로든 합칠 수 있고, 최근 50번의 편집과 작업을 메모리에서 되돌릴 수 있습니다.
- 어느 쪽 문서든 UTF-8 텍스트로 복사하거나 내려받을 수 있습니다.
- 텍스트는 업로드하거나 저장하지 않고 브라우저 안에서만 처리합니다.
- 비교할 내용이 아주 크면 바뀐 구간을 더 크게 묶어 계산량을 제한합니다.
- 최신 브라우저에서는 `Intl.Segmenter`로 한국어에 맞게 나누고, 오래된 브라우저에서는 더 단순하게 나눕니다.

```sh
node --test tests/diff-engine.test.cjs
DIFF_TEST_URL=http://127.0.0.1:4000/work-tools/diffchecker/ PLAYWRIGHT_MODULE=/path/to/playwright node tests/diffchecker-browser.cjs
```

## 테마

[Mediumish for Jekyll](https://github.com/wowthemesnet/mediumish-theme-jekyll)을 바탕으로 만들었습니다.

Copyright (C) 2019 Sal, https://www.wowthemes.net. Mediumish is free under the MIT license (see [LICENSE.txt](LICENSE.txt)).
