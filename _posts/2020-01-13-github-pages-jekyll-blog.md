---
layout: post
title: "[GitHub] GitHub Pages와 Jekyll 테마로 블로그 시작하기"
date: 2020-01-13 20:37:00 +0900
description: "GitHub Pages의 동작 방식을 정리하고, Jekyll 테마 Mediumish를 포크해 username.github.io 블로그를 만들고 설정·글 작성·로컬 미리보기까지 해 본 과정을 기록했습니다."
categories: [ Development ]
tags: [ GitHub Pages, 블로그, GitHub, Jekyll ]
image: assets/images/2020-01-13-github-pages-jekyll-blog/forked-repo.png
---

2020년 1월 13일 · @gongsoonyee

**GitHub Pages**는 GitHub 저장소에 올린 파일을 그대로 웹사이트로 공개해 주는 무료 정적 웹 호스팅 서비스다. 서버를 따로 운영하지 않아도 저장소에 푸시만 하면 사이트가 배포되기 때문에 개인 블로그, 포트폴리오, 프로젝트 문서를 올리기 좋다.

이 블로그도 GitHub Pages로 운영합니다. 처음부터 만들지 않고, Jekyll 테마인 Mediumish를 포크해서 시작했습니다.

## GitHub Pages가 동작하는 방식

1. **저장소 이름:** `<username>.github.io` 이름의 공개 저장소를 만들면 `https://<username>.github.io` 주소의 사용자 사이트가 됩니다. 내 계정이라면 `gongsoonyee.github.io`다.
2. **배포 브랜치:** 사용자 사이트는 `master` 브랜치의 내용이 배포됩니다.
3. **자동 빌드:** 저장소에 Jekyll 설정이 있으면 GitHub가 푸시할 때마다 Jekyll로 사이트를 빌드합니다. Markdown으로 쓴 글이 이 과정에서 HTML 페이지로 바뀐다.
4. **사용자 지정 도메인:** 기본 주소 대신 가지고 있는 도메인을 연결할 수도 있습니다. 저장소 설정에서 도메인을 입력하면 루트에 `CNAME` 파일이 생긴다.

정적 사이트라서 서버 코드나 데이터베이스는 쓸 수 없습니다. 댓글이나 검색 같은 기능은 외부 서비스나 브라우저 JavaScript로 해결합니다.

## 1. Jekyll 테마 포크하기

빈 저장소에서 레이아웃과 CSS를 모두 만드는 대신, 마음에 드는 Jekyll 테마를 포크했습니다. Medium 스타일의 [Mediumish](https://github.com/wowthemesnet/mediumish-theme-jekyll) 테마를 고른 뒤 포크한 저장소의 이름을 `gongsoonyee.github.io`로 바꿨다.

![codebygina/mediumish-theme-jekyll에서 포크한 gongsoonyee.github.io 저장소]({{ '/assets/images/2020-01-13-github-pages-jekyll-blog/forked-repo.png' | relative_url }})

저장소 이름을 바꾸고 커밋을 하나 푸시하면 `https://gongsoonyee.github.io`에서 테마의 데모 사이트가 열린다. 여기서부터 내 블로그로 하나씩 바꿔 나가면 됩니다.

## 2. 폴더 구조 이해하기

Jekyll 사이트는 정해진 폴더 이름으로 역할을 나눈다.

| 위치 | 역할 |
|---|---|
| `_config.yml` | 사이트 이름, 주소, 플러그인 등 전체 설정 |
| `_posts/` | 블로그 글. `YYYY-MM-DD-제목.md` 형식의 파일 이름 |
| `_layouts/` | 페이지 틀 (`default`, `post`, `page` 등) |
| `_includes/` | 여러 레이아웃에서 재사용하는 조각 (공유 버튼, 페이지네이션 등) |
| `_pages/` | 카테고리, 태그, 검색 같은 고정 페이지 |
| `assets/` | CSS, JavaScript, 이미지 |

`_`로 시작하는 폴더는 Jekyll이 빌드에 사용하는 재료이고, 실제 사이트에 그대로 복사되지는 않는다.

## 3. `_config.yml` 수정하기

포크한 직후에는 테마 데모 정보가 들어 있으므로 내 정보로 바꾼다.

```yaml
name: "gongsoonyee"
title: "gongsoonyee"
url: "https://gongsoonyee.github.io"
baseurl: ""
permalink: /:title/

plugins:
  - jekyll-sitemap
  - jekyll-feed
  - jekyll-seo-tag
```

- **`url`:** 사이트의 실제 주소. 사이트맵이나 RSS 피드의 링크를 만들 때 쓰인다.
- **`baseurl`:** 사용자 사이트(`<username>.github.io`)는 루트에서 열리므로 비워 둔다.
- **`permalink`:** 글 주소 형식. `/:title/`로 두면 날짜 없이 `/파일제목/`으로 열린다.
- **`plugins`:** 사이트맵, RSS 피드, SEO 메타 태그를 자동으로 만든다. GitHub Pages는 지원하는 플러그인만 빌드에 쓸 수 있으니, 다른 플러그인을 추가할 때는 지원 목록을 먼저 확인합니다.

작성자 정보(`authors`), 댓글(Disqus), 분석 도구 ID 같은 항목도 데모 값이 들어 있으니 쓰지 않는다면 지우거나 내 값으로 바꾼다.

## 4. 글 쓰기

`_posts/`에 `2020-01-13-github-pages-jekyll-blog.md`처럼 날짜로 시작하는 Markdown 파일을 만들고, 맨 위에 Front Matter를 적는다.

```markdown
---
layout: post
title: "GitHub Pages와 Jekyll 테마로 블로그 시작하기"
categories: [ Development ]
tags: [ GitHub Pages, Jekyll ]
---

본문은 Markdown으로 쓴다.
```

커밋하고 `master`에 푸시하면 잠시 뒤 사이트에 글이 올라간다.

## 5. 로컬에서 미리 보기

푸시할 때마다 배포를 기다리면 번거로워서, 로컬에서 먼저 확인합니다.

**Ruby와 Bundler로 실행**

```bash
bundle install
bundle exec jekyll serve
```

`http://localhost:4000`에서 사이트를 볼 수 있고, 파일을 저장하면 자동으로 다시 빌드됩니다. Windows에서는 RubyInstaller(DevKit 포함)로 Ruby를 설치하거나, WSL의 Linux 환경에 Ruby를 설치해서 쓴다.

**Docker로 실행**

Ruby를 설치하기 번거롭다면 Docker로도 띄울 수 있습니다. 저장소에 있는 `docker-compose.yml`을 사용합니다.

```yaml
jekyll:
    image: jekyll/jekyll:latest
    command: jekyll serve --force_polling
    ports:
        - 4000:4000
    volumes:
        - .:/srv/jekyll
```

```bash
docker-compose up
```

## 정리

- `<username>.github.io` 저장소를 만들고 `master`에 푸시하면 GitHub Pages가 사이트를 배포합니다.
- Jekyll 테마를 포크하면 레이아웃을 처음부터 만들지 않고 바로 블로그를 시작할 수 있습니다.
- `_config.yml`의 데모 값을 내 정보로 바꾸고, `_posts/`에 Markdown으로 글을 쓴다.
- 배포 전에는 `bundle exec jekyll serve`나 Docker로 로컬에서 확인합니다.
