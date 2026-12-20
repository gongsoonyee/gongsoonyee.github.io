---
layout: post
title: "[React] React란 무엇인가와 개발환경 구성"
date: 2022-10-01 12:00:00 +0900
description: "대학원 진학 전 프론트엔드 개발을 맡게 되어 React 공부를 시작했습니다. React가 무엇인지 정리하고 Node.js·nvm·패키지 관리자·Vite·VS Code·GitHub로 개발환경을 구성했습니다."
categories: [Development, Study]
tags: [React, JavaScript, 프론트엔드, 개발 기초]
image: assets/images/react-study/react-logo.jpg
---

2022년 10월 1일

{% raw %}
진학 예정인 대학원 교수님 회사에서 프론트엔드 개발 자리가 비어, 임시로 작업을 맡게 되었습니다. 내년 3월 연구실에 출근하기 전까지 근무하게 되어, 급하게 React 공부를 시작하게 되었습니다.

## 내용 정리

### 1. React란 무엇인가

React는 사용자 인터페이스(UI)를 만들기 위한 선언적이고 효율적인 JavaScript 라이브러리로, Meta(구 Facebook)가 만든 오픈소스입니다. 페이지 전체를 새로 불러오지 않고 필요한 부분만 바꾸는 SPA(Single Page Application)를 만들 때 가장 많이 쓰입니다.

핵심은 "컴포넌트"라고 부르는 작고 독립된 코드 조각입니다. 화면을 컴포넌트 단위로 나눠 만들고 조합하면 복잡한 UI도 관리하기 쉬워집니다. 개발자는 컴포넌트로 "화면에 무엇을 보여 줄지"만 선언하고, 데이터가 바뀌면 React가 해당 컴포넌트를 효율적으로 다시 렌더링합니다.

```jsx
function Hello(props) {
  return <h1>Hello, {props.name}!</h1>;
}

// 사용 예: <Hello name="React" />
```

### 2. Node.js LTS 설치

React 프로젝트는 브라우저 밖에서 자바스크립트를 실행할 환경이 필요하고, 그 역할을 Node.js가 맡습니다. Node.js는 크롬의 V8 엔진 기반 자바스크립트 실행 환경으로, React 개발에서는 빌드 도구 실행, 패키지 설치, 개발 서버 구동을 담당합니다.

Node.js에는 Current(최신 기능) 버전과 LTS(Long-Term Support) 버전이 있는데, 실무에서는 안정성과 호환성이 중요하므로 LTS 버전을 설치합니다.

### 3. nvm으로 Node 버전 관리

프로젝트마다 요구하는 Node.js 버전이 다를 수 있어 버전 관리 도구를 씁니다. macOS·Linux는 nvm, Windows는 nvm-windows를 사용합니다.

```bash
# macOS / Linux: nvm 설치 후 새 터미널에서 확인
nvm --version

# 최신 LTS 설치 및 사용
nvm install --lts
nvm use --lts
```

Windows에서는 nvm-windows 릴리스 페이지에서 설치 파일을 받아 설치한 뒤, PowerShell에서 동작을 먼저 확인하고 LTS를 설치합니다.

```powershell
PS > nvm --version
PS > nvm install lts
PS > nvm use lts
PS > node -v
PS > npm -v
```

### 4. 패키지 관리자 비교: npm, yarn, pnpm

| 구분      | npm                  | yarn               | pnpm                     |
| --------- | -------------------- | ------------------ | ------------------------ |
| 기본 제공 | Node.js 설치 시 포함 | 별도 설치          | 별도 설치                |
| 속도      | 느리지만 안정적      | 캐시 활용으로 빠름 | 하드링크로 디스크 효율적 |
| 장점      | 표준, 문서 풍부      | 병렬 설치          | 속도와 디스크 절약       |
| 용도      | 학습·소규모 프로젝트 | 협업·대형 프로젝트 | 속도가 중요할 때         |

기본은 npm으로 진행하고, 팀 프로젝트에서는 yarn이나 pnpm을 골라도 됩니다. yarn은 `npm install -g yarn`으로 설치합니다.

### 5. .gitignore 설정

React(JavaScript)와 Spring Boot(Java)를 함께 다루는 저장소를 기준으로 `.gitignore`에 두 쪽 항목을 모두 넣었습니다. 핵심만 추리면 다음과 같습니다.

```gitignore
### React
/node_modules
/build
/dist
*.log
.env
.env.local

### Spring Boot (Java, Gradle, Maven)
*.class
*.jar
/target/
.gradle
.mvn/

### IDE / OS
.vscode/
.idea/
.DS_Store
Thumbs.db
```

### 6. React 프로젝트 생성: Vite와 CRA

프로젝트 생성은 Vite와 CRA(Create React App) 두 가지 방법을 비교했습니다. Vite는 빌드가 빠르고 개발 서버가 가벼워 학습용으로 적합합니다.

```bash
npm create vite@latest my-react-app
# Select a framework: React
# Select a variant: JavaScript

cd my-react-app
npm install
npm run dev
```

브라우저에서 `http://localhost:5173`에 접속하면 앱이 실행됩니다. variant에서 `JavaScript + SWC`는 Rust 기반 컴파일러 SWC를 쓰는 옵션입니다.

CRA는 초기 설정이 무겁고 느리지만 자료가 많아 아직 쓰이는 곳이 있습니다.

```bash
npx create-react-app my-app
cd my-app
npm start
```

### 7. VS Code 개발환경

VS Code에 다음 확장을 설치했습니다.

- ES7+ React/Redux/React-Native snippets: 코드 스니펫
- Prettier: 코드 자동 정렬
- ESLint: 문법 검사
- Auto Import: import 자동 관리

프로젝트 루트에 설정 파일을 두면 저장할 때 코드가 정렬되고 잘못된 문법이 바로 표시됩니다.

```json
// .prettierrc
{ "singleQuote": true, "semi": true, "tabWidth": 2 }
```

```json
// .eslintrc.json
{
  "extends": ["react-app", "eslint:recommended"],
  "rules": { "no-unused-vars": "warn", "react/prop-types": "off" }
}
```

### 8. 디렉터리 구조

```text
my-react-app/
┣ src/
┃ ┣ components/   # 재사용 컴포넌트
┃ ┣ pages/        # 페이지 단위 컴포넌트
┃ ┣ hooks/        # 커스텀 훅
┃ ┣ assets/       # 이미지, CSS
┃ ┣ App.jsx
┃ ┗ main.jsx
┣ public/         # 정적 파일
┣ package.json
┗ vite.config.js
```

역할별로 폴더를 나누면 협업할 때 코드가 한눈에 들어오고 컴포넌트 단위로 개발하기 쉬워집니다.

### 9. 개발 서버와 빌드

| 명령              | 역할                                  |
| ----------------- | ------------------------------------- |
| `npm run dev`     | 개발 서버 실행, 수정 시 자동 새로고침 |
| `npm run build`   | 배포용 빌드, `dist/`에 결과물 생성    |
| `npm run preview` | 빌드 결과를 로컬에서 미리보기         |

### 10. GitHub 연동과 초기 커밋

```bash
git init
git add .
git commit -m "Initial commit: React project setup"
git remote add origin https://github.com/<사용자이름>/my-react-app.git
git branch -M main
git push -u origin main
```

{% endraw %}
