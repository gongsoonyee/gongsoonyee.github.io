# gongsoonyee

[seungah.is-a.dev](https://seungah.is-a.dev) · 공부, 연구, 대회·활동 기록과 개발 메모를 모아 두는 블로그입니다.

## 기능

### 검색

홈 화면과 `/search/`에서 제목, 본문, 태그, 카테고리를 검색할 수 있습니다.
검색 결과는 최신 게시일 순으로 표시하고, 게시일이 같으면 키워드 관련도가 높은 글을 먼저 보여 줍니다.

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


## 테마

[Mediumish for Jekyll](https://github.com/wowthemesnet/mediumish-theme-jekyll)을 바탕으로 만들었습니다.

Copyright (C) 2019 Sal, https://www.wowthemes.net. Mediumish is free under the MIT license (see [LICENSE.txt](LICENSE.txt)).
