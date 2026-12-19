---
layout: post
title: "[HTML] 웹페이지의 구조를 만드는 HTML 기초"
date: 2026-12-19 15:00:00 +0900
description: "HTML의 태그·요소·속성과 기본 문서 구조를 살펴보고 제목, 문단, 링크, 이미지, 목록과 시맨틱 요소로 한 페이지를 만드는 방법을 정리했습니다."
categories: [ Development ]
tags: [ HTML, 프론트엔드, 개발 기초 ]
---

2026년 12월 19일

HTML(HyperText Markup Language)은 웹페이지의 **내용과 구조**를 표현하는 마크업 언어입니다. 제목, 문단, 링크, 이미지가 무엇인지 브라우저에 알려 주는 역할을 합니다. 화면의 색과 배치는 주로 CSS가, 클릭했을 때 일어나는 동작은 주로 JavaScript가 담당합니다.

HTML은 프로그래밍 언어처럼 명령을 차례로 계산하기보다, 콘텐츠의 각 부분에 의미를 표시합니다.

```html
<h1>나의 첫 웹페이지</h1>
<p>HTML로 문서의 구조를 만듭니다.</p>
```

브라우저는 `<h1>`을 가장 중요한 제목으로, `<p>`를 하나의 문단으로 해석합니다.

## 태그, 요소, 속성

HTML 문법을 설명할 때 자주 나오는 세 단어를 먼저 구분합니다.

```html
<a href="https://example.com">예제 사이트</a>
```

- `<a>`와 `</a>`는 시작 태그와 종료 태그입니다.
- 시작 태그부터 종료 태그까지 전체가 요소(element)입니다.
- `href`는 링크의 목적지를 정하는 속성(attribute)입니다.
- `예제 사이트`는 요소의 내용입니다.

요소 안에 다른 요소를 넣을 때는 열린 순서의 반대로 닫습니다.

```html
<!-- 올바른 중첩 -->
<p><strong>중요한 내용</strong>을 표시합니다.</p>

<!-- 잘못된 중첩 -->
<p><strong>태그가 서로</p></strong>
```

`img`, `meta`, `input`처럼 내용을 감싸지 않는 요소는 별도의 종료 태그가 없습니다.

## HTML 문서의 기본 구조

아래 코드를 `index.html`이라는 이름으로 저장하고 브라우저에서 열면 하나의 웹페이지가 됩니다.

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>나의 첫 웹페이지</title>
  </head>
  <body>
    <h1>안녕하세요</h1>
    <p>처음 만든 HTML 페이지입니다.</p>
  </body>
</html>
```

| 코드 | 역할 |
|---|---|
| `<!doctype html>` | 최신 HTML 문서임을 브라우저에 알림 |
| `<html lang="ko">` | 문서 전체와 주 언어를 지정 |
| `<head>` | 문자 인코딩, 제목처럼 화면 밖의 문서 정보를 담음 |
| `<meta charset="utf-8">` | 한글을 포함한 문자를 UTF-8로 해석하도록 지정 |
| `viewport` 메타 태그 | 모바일 화면 너비에 맞게 렌더링하도록 지정 |
| `<title>` | 브라우저 탭과 북마크에 표시할 제목 |
| `<body>` | 방문자에게 실제로 보이는 내용 |

파일을 저장한 뒤 브라우저를 새로 고치면 변경된 내용을 확인할 수 있습니다. 규모가 커지면 VS Code의 Live Server 같은 로컬 서버나 프로젝트가 제공하는 개발 서버를 사용합니다.

## 제목과 문단

제목은 `<h1>`부터 `<h6>`까지 여섯 단계가 있습니다. 글자 크기를 고르기 위해 단계를 건너뛰기보다 문서의 목차 구조에 맞춰 사용합니다.

```html
<h1>HTML 공부 노트</h1>

<h2>기본 문법</h2>
<p>태그로 콘텐츠의 의미를 표시합니다.</p>

<h2>다음 학습</h2>
<h3>CSS</h3>
<p>색상과 레이아웃을 지정합니다.</p>
```

페이지의 핵심 제목은 보통 `<h1>` 하나로 두고, 큰 단원은 `<h2>`, 그 아래 단원은 `<h3>`으로 만듭니다.

## 목록

순서가 중요하지 않은 목록에는 `<ul>`, 단계처럼 순서가 중요한 목록에는 `<ol>`을 사용합니다. 각 항목은 `<li>`로 표시합니다.

```html
<h2>준비물</h2>
<ul>
  <li>텍스트 편집기</li>
  <li>웹 브라우저</li>
</ul>

<h2>실행 순서</h2>
<ol>
  <li>index.html을 만든다.</li>
  <li>HTML 코드를 저장한다.</li>
  <li>브라우저에서 연다.</li>
</ol>
```

목록처럼 보이게 만들기 위해 문단 앞에 직접 `-`를 적는 것보다 목록 요소를 쓰면 브라우저와 화면 읽기 프로그램이 항목 관계를 정확히 이해합니다.

## 링크와 이미지

`<a>`는 다른 페이지나 같은 페이지의 위치로 이동하는 링크를 만듭니다.

```html
<a href="https://developer.mozilla.org/ko/docs/Web/HTML">
  MDN HTML 문서
</a>
```

새 탭으로 외부 링크를 열 때는 `target="_blank"`와 함께 `rel="noopener noreferrer"`를 사용하는 것이 안전합니다.

```html
<a href="https://example.com"
   target="_blank"
   rel="noopener noreferrer">외부 사이트</a>
```

이미지는 `<img>`로 넣습니다. `src`에는 파일 경로, `alt`에는 이미지를 볼 수 없을 때 전달할 대체 설명을 적습니다.

```html
<img src="images/html-structure.png"
     alt="head와 body로 나뉜 HTML 문서 구조">
```

장식용 이미지라 의미가 없다면 `alt=""`로 둡니다. 중요한 정보를 담은 이미지라면 파일 이름 대신 이미지가 전달하는 내용을 설명합니다.

## 의미에 맞는 시맨틱 요소

`<div>`는 요소를 묶는 범용 컨테이너이지만 그 자체로는 의미가 없습니다. 페이지의 역할에 맞는 **시맨틱 요소**를 사용하면 코드만 읽어도 구조를 파악하기 쉽고, 검색엔진과 보조 기술에도 의미가 전달됩니다.

```html
<body>
  <header>
    <h1>HTML 공부 노트</h1>
    <nav aria-label="주요 메뉴">
      <a href="/">홈</a>
      <a href="/posts/">글 목록</a>
    </nav>
  </header>

  <main>
    <article>
      <h2>HTML이란?</h2>
      <p>웹 콘텐츠의 의미와 구조를 표현하는 언어입니다.</p>
    </article>
  </main>

  <footer>
    <p>© 2026 나의 이름</p>
  </footer>
</body>
```

| 요소 | 의미 |
|---|---|
| `<header>` | 페이지나 구역의 머리말 |
| `<nav>` | 주요 탐색 링크 |
| `<main>` | 페이지마다 하나인 핵심 콘텐츠 |
| `<article>` | 독립적으로 읽을 수 있는 글이나 항목 |
| `<section>` | 제목이 있는 주제별 구역 |
| `<aside>` | 본문과 간접적으로 관련된 보조 내용 |
| `<footer>` | 작성자, 저작권, 관련 링크가 있는 꼬리말 |

## 버튼과 링크를 구분한다

링크는 다른 주소로 **이동**할 때, 버튼은 현재 화면에서 어떤 **동작**을 실행할 때 사용합니다.

```html
<a href="/about/">소개 페이지로 이동</a>
<button type="button">메뉴 열기</button>
```

클릭 모양을 만들기 위해 `<div>`에 JavaScript를 붙이면 키보드 조작과 포커스 처리를 직접 구현해야 합니다. 기본 `<button>`은 키보드 동작과 접근성 의미를 브라우저가 제공합니다.

## 자주 생기는 오류

### 태그를 닫지 않음

브라우저는 일부 오류를 추측해 복구하지만, 예상과 다른 범위까지 요소에 포함될 수 있습니다. 특히 따옴표나 `<iframe>` 같은 태그가 중간에서 잘리면 뒤의 콘텐츠 전체가 사라진 것처럼 보일 수 있습니다.

### 경로가 맞지 않음

```html
<img src="images/photo.jpg" alt="프로젝트 화면">
```

상대 경로는 현재 HTML 파일의 위치를 기준으로 계산합니다. 파일 이름의 대소문자도 배포 서버에서는 구분될 수 있습니다.

### 모양만 보고 요소를 선택함

제목을 크게 보이게 하려고 `<h1>`을 여러 개 쓰거나 표를 화면 배치에 사용하면 문서 구조가 흐려집니다. 의미는 HTML로, 크기·색상·배치는 CSS로 정합니다.

### 사용자 입력을 그대로 HTML에 넣음

사용자가 입력한 `<`, `>`, `&`, 따옴표를 그대로 HTML 문자열에 합치면 문서 구조가 깨지거나 보안 문제가 생길 수 있습니다. 텍스트로 보여 줄 값은 HTML 이스케이프를 적용하고, 브라우저에서는 가능하면 `innerHTML` 대신 `textContent`를 사용합니다.

## 한 페이지로 합친 예제

```html
<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="HTML을 공부하며 만든 첫 페이지">
    <title>HTML 공부 노트</title>
  </head>
  <body>
    <header>
      <h1>HTML 공부 노트</h1>
      <nav aria-label="주요 메뉴">
        <a href="#about">소개</a>
        <a href="#plan">학습 계획</a>
      </nav>
    </header>

    <main>
      <section id="about">
        <h2>소개</h2>
        <p>웹페이지의 구조를 직접 만들어 봅니다.</p>
      </section>

      <section id="plan">
        <h2>학습 계획</h2>
        <ol>
          <li>HTML로 의미와 구조 만들기</li>
          <li>CSS로 화면 꾸미기</li>
          <li>JavaScript로 동작 추가하기</li>
        </ol>
      </section>
    </main>

    <footer>
      <p>마지막 수정: <time datetime="2026-12-19">2026년 12월 19일</time></p>
    </footer>
  </body>
</html>
```

이 파일은 별도의 라이브러리나 빌드 도구 없이 브라우저에서 바로 열 수 있습니다. 먼저 의미가 분명한 HTML 문서를 만든 뒤 CSS와 JavaScript를 더하면, 화면이 복잡해져도 각 기술의 역할을 구분하기 쉽습니다.

## 참고 자료

- [MDN — HTML: HyperText Markup Language](https://developer.mozilla.org/ko/docs/Web/HTML)
- [MDN — Basic HTML syntax](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax)
- [MDN — Semantic HTML](https://developer.mozilla.org/en-US/curriculum/core/semantic-html/)

