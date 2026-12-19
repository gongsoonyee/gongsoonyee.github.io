---
layout: post
title: "[GitHub] 연구실 홈페이지 리뉴얼하기"
date: 2024-01-02 12:00:00 +0900
description: "외부 업체가 운영하던 연구실 홈페이지를 Jekyll과 GitHub Pages로 옮겼습니다. 플랫폼 선택 이유, 멤버·논문·갤러리 페이지 구성, 학교 도메인 연결, 관리용 코드 구조를 정리했습니다."
categories: [Development]
tags: [GitHub Pages, Jekyll, GitHub, 대학원]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2024년 1월 2일

![연구실 홈페이지 리뉴얼하기]({{ '/assets/images/2024-01-02-lab-homepage-renewal/homepage.png' | relative_url }})

약 5년 정도 사용해 온 연구실 웹페이지를 리뉴얼하게 되었습니다. 기존 웹페이지는 외부 업체에 맡겨 운영하던 사이트였는데, 연구 분야나 멤버를 보여 주는 방식 등 아쉬운 점이 많았고 내용을 조금 바꾸려 해도 연구실에서 바로 고치기 어려웠습니다. 그래서 GitHub Pages로 옮기면서 디자인을 손보는 것과 함께, 쉽게 편집할 수 있는 구조로 바꾸는 데 초점을 맞췄습니다.

작업 기간의 경우, 다른 일과 병행하면서 도메인 이전까지 약 2주 정도 걸렸습니다.

작업한 저장소: [lab-page-template](https://github.com/gongsoonyee/lab-page-template)
결과물: [vil.kaist.ac.kr](https://vil.kaist.ac.kr/)

## 왜 GitHub Pages였나

코딩 없이 만들 수 있는 Google Sites, Wix, Notion 등도 대안으로 생각하고 있었으나,

- **Wix**: 무료 버전은 사이트에 광고가 들어감
- **Google Sites**: 정해진 템플릿과 블록 안에서만 꾸밀 수 있어서, 멤버 카드나 논문 분류처럼 원하는 구성을 만드는데 한계가 있음
- **Notion**: 여러 사람이 같이 고치다 보면 누가 어디를 바꿨는지 추적하기 어려움

등의 이유로 다른 웹사이트 템플릿 등을 참고해서 원하는 페이지들은 커스텀하고, 호스팅은 GitHub Pages로 하기로 했습니다.

### GitHub Pages 홈페이지의 장점과 단점

**장점**

- 호스팅 비용이 무료입니다. 서버를 따로 빌리거나 관리할 필요가 없습니다.
- 모든 수정 기록이 Git에 남아서 누가 언제 무엇을 바꿨는지 알 수 있고, 잘못 고쳐도 되돌릴 수 있습니다.
- 학교 도메인 같은 커스텀 도메인을 연결할 수 있고 HTTPS도 무료로 지원됩니다.

**단점**

- 편집하려면 Git과 YAML/Markdown에 어느 정도 익숙해야 합니다.
- 수정 후 사이트에 반영되기까지 빌드 시간이 조금 걸립니다.
- 저장소 용량 제한이 있어서 사진을 많이 올리는 경우 이미지 크기를 신경 써야 합니다.

## 0. 연구실 GitHub 계정 만들기

홈페이지 저장소를 개인 계정에 두면, 관리하던 사람이 졸업할 때 저장소 권한과 도메인 설정까지 함께 넘겨야 합니다. 그래서 연구실 공용 GitHub 계정 **KAIST-VIL**을 새로 만들고, 실제로 배포되는 저장소는 해당 계정에 두었습니다.

작업은 다음 순서로 했습니다.

1. 각자 개인 계정으로 연구실 저장소를 포크합니다.
2. 포크한 저장소에서 수정하고, Codespaces나 로컬 환경에서 미리 보며 확인합니다. (방법은 [아래](#미리-보기-codespaces-또는-로컬)에 정리했습니다.)
3. 연구실 저장소로 Pull Request를 보내서 반영합니다.

이렇게 하면 연구실 저장소에는 확인된 변경만 들어가고, 담당자가 바뀌어도 계정 정보만 인수인계하면 됩니다.

## 1. 페이지 기획

메뉴는 Info Research Members Publications Gallery 다섯 개로 구성했습니다. 내용은 대부분 `_data` 폴더의 YAML/CSV 파일에서 읽어 오도록 해서, 디자인을 건드리지 않고 내용만 추가할 때 편하도록 준비했습니다.

### Info

연구실 소개 페이지입니다. 소개 글과 함께 카카오맵 약도를 넣어 연구실 위치를 바로 확인할 수 있게 했습니다. 메인 화면의 슬라이드 이미지와 문구도 같은 `info.yml`에서 관리합니다.

### Research

연구실에서 진행하는 연구 주제를 세분화해서, 각 주제마다 카드와 상세 설명으로 구성했습니다. 주제를 추가할 때는 `research.yml`에 제목과 설명을 양식대로 적으면 되고, 그림은 넣어도 되고 빼도 됩니다.

### Members

교수님, 재학생, 졸업생을 나눠서 보여 줍니다. 기존 페이지는 멤버 소개가 이름과 사진 정도라서 각자 어떤 연구를 하는지 알기 어려웠으므로, 각 멤버 카드에 다음 항목을 옵션으로 추가할 수 있게 했습니다.

- **연구 분야**: 누가 어떤 주제를 연구하는지
- **Google Scholar**: 아이콘을 누르면 해당 멤버의 Scholar 프로필로 이동
- **LinkedIn**: 졸업 후 진로나 경력 확인
- **개인 홈페이지**: 개인 홈페이지나 블로그가 있는 멤버는 링크 추가 가능

### Publications

논문 목록을 CSV로 정리해 두면 바로 반영되도록 세팅해 두었습니다. 논문 하나가 한 줄이고, `Journal`, `Conference`, `Patent` 중 값을 넣은 열에 따라 저널·학회·특허로 자동 분류됩니다. `Important`를 `yes`로 두면 대표 논문으로 메인 화면에도 보입니다.

| A   | Title          | Authors                   | Journal              | Conference        | Patent | Year | Link        | Important |
| --- | -------------- | ------------------------- | -------------------- | ----------------- | ------ | ---- | ----------- | --------- |
|     | 저널 논문 제목 | Gildong Hong, Dongsoo Har | IEEE Sensors Journal |                   |        | 2023 | https://... | yes       |
|     | 학회 논문 제목 | Gildong Hong, Dongsoo Har |                      | 2023 IEEE SENSORS |        | 2023 |             |           |

### Gallery

2017년부터의 연구실 행사 사진을 연도별로 모아 보는 페이지입니다. `img/photos/<연도>/` 폴더에 `(1).jpg`, `(2).jpg`처럼 번호를 붙여 넣으면 연도별 탭에 3열 갤러리로 자동 배치됩니다.

### 공지 팝업

신입생·인턴 모집 같은 공지를 메인에 띄우기 위해 `notice.yml`을 만들었습니다. 공지마다 `status`를 두고 `open`인 것만 메인 화면에 보여 줍니다. 모집이 끝나면 지우지 않고 `close`로 바꾸면 됩니다.

```yaml
- title: "석박사 인턴 및 신입생 모집"
  notice: |
    Vehicular Intelligence Lab의 연관분야에 관심이 있고 ...
  status: open # 모집이 끝나면 close
```

## 2. 도메인 연결

GitHub Pages 기본 주소(`kaist-vil.github.io`) 대신 학교 도메인 `vil.kaist.ac.kr`을 쓰려면 두 군데를 설정하면 됩니다.

**① 저장소에 `CNAME` 파일 추가**

저장소 루트에 `CNAME`이라는 파일을 만들고, 연결할 도메인 한 줄만 적습니다. `https://`나 경로 없이 도메인만 씁니다.

```
vil.kaist.ac.kr
```

저장소 **Settings → Pages → Custom domain**에 도메인을 입력하고 저장해도 같은 파일이 자동으로 만들어집니다.

**② DNS에 CNAME 레코드 등록**

도메인 쪽에서는 `vil.kaist.ac.kr`이 GitHub Pages 주소를 가리키도록 CNAME 레코드를 추가합니다. 학교 도메인이라 DNS는 도메인을 관리하는 쪽에 요청해서 등록했습니다.

```
vil.kaist.ac.kr.  CNAME  kaist-vil.github.io.
```

**③ 연결 확인**

DNS가 반영되면 **Settings → Pages**에서 DNS check가 통과되고, 그다음 **Enforce HTTPS**를 켜면 `https://vil.kaist.ac.kr`로 접속됩니다.

## 3. 수정 관련

### 환경 세팅

- **로컬**: [RubyInstaller](https://rubyinstaller.org/downloads/)에서 **Ruby+Devkit**을 설치하고(설치 중 **"Add Ruby executables to your PATH"** 체크)

```bash
gem install jekyll bundler
```

- 의존성 패키지(Gem) 설치 : 처음 세팅하는 경우

```bash
bundle install #처음 세팅하는 경우만
bundle exec jekyll server
```

### 내용 추가/수정의 경우

| 고칠 것                           | 파일                                                  |
| --------------------------------- | ----------------------------------------------------- |
| 메인 슬라이드 사진, 연구실 소개   | `_data/info.yml` (+ `img/info/`)                      |
| 메인 공지 팝업                    | `_data/notice.yml`                                    |
| 연구 주제 (AI Energy) 설명과 그림 | `_data/research.yml` (+ `img/research/`)              |
| 멤버 목록 / 멤버 정보             | `_data/members.yml` (+ 사진 `img/ppl/`)               |
| 논문 학회 특허                    | `_data/publications.csv`                              |
| Gallery 사진                      | `img/photos/<연도>/` (연도 탭은 `_pages/4.photos.md`) |
| 사이트 제목 설명                  | `_config.yml`                                         |
| 도메인                            | `CNAME`                                               |

### 기능이나 디자인을 수정하는 경우

이 부분은 HTML과 CSS에 대한 기본 지식이 필요합니다. 각 탭 페이지는 대부분 Markdown으로 만들어져 있습니다.

| 폴더         | 역할                                                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `_includes/` | `head.html`, `header.html`, `footer.html` 같은 공통 구성 요소                                                                 |
| `_layouts/`  | `default.html`(메인 페이지), `page.html`(Info·Research·Members·Publications 탭)                                               |
| `_pages/`    | 각 탭의 Markdown 파일 (`0.info.md`, `1.research.md`, `2.members.md`, `3.publications.md`, `4.photos.md` 등)                   |
| `_sass/`     | `_base.scss`(전역 기본 스타일), `_colors.scss`(색상), `_header.scss`·`_headerColor.scss`(헤더), `_layout.scss`(전체 레이아웃) |
