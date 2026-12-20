---
layout: post
title: "[React] JSX와 컴포넌트, Props와 State"
date: 2022-10-16 12:00:00 +0900
description: "React의 특징과 JSX 문법, 공식 자습서의 클래스 컴포넌트와 함수형 컴포넌트, 읽기 전용 Props와 렌더링을 일으키는 State를 정리했습니다."
categories: [Development, Study]
tags: [React, JavaScript, 프론트엔드, 개발 기초]
image: assets/images/react-study/react-logo.jpg
---

2022년 10월 16일

{% raw %}
개발환경을 갖춘 뒤 본격적으로 React 기초를 공부했습니다. 먼저 React가 왜 많이 쓰이는지 특징을 정리하고, JSX와 컴포넌트, Props와 State 순서로 문법을 익혔습니다.

## 내용 정리

### 1. React의 특징

| 특징                  | 설명                                             |
| --------------------- | ------------------------------------------------ |
| 컴포넌트 기반 개발    | 화면을 작은 블록 단위로 쪼개어 관리              |
| 가상 DOM(Virtual DOM) | 실제 DOM을 직접 조작하지 않고 변경된 부분만 반영 |
| 단방향 데이터 흐름    | 데이터가 부모 → 자식으로 흘러 상태 관리가 명확   |
| 풍부한 생태계         | 라이브러리·도구·커뮤니티가 많아 확장성이 높음    |

### 2. JSX 문법

JSX(JavaScript XML)는 HTML처럼 보이지만 실제로는 `React.createElement` 호출로 변환되는 자바스크립트 문법입니다. `App.jsx`의 내용을 지우고 아래처럼 바꿔 확인했습니다.

```jsx
import "./App.css";

function App() {
  const element = <h1>Hello, React!</h1>;

  return <>{element}</>;
}

export default App;
```

JSX에는 몇 가지 규칙이 있습니다.

- 태그는 반드시 닫습니다. (`<br />`, `<img />`)
- 자바스크립트 표현식은 `{ }` 안에 넣습니다.
- 클래스 속성은 `class`가 아니라 `className`으로 씁니다.

```jsx
const name = "홍길동";
const element = <h1 className="title">안녕하세요, {name}님!</h1>;
```

JSX는 빌드 시점에 `React.createElement` 호출로 바뀝니다. 공식 자습서의 예시로 보면 `<div className="shopping-list">…</div>`는 아래와 같이 변환됩니다.

```jsx
return React.createElement(
  "div",
  { className: "shopping-list" },
  React.createElement("h1" /* ... h1 children ... */),
  React.createElement("ul" /* ... ul children ... */),
);
```

그래서 React 엘리먼트는 결국 자바스크립트 객체이고, 변수에 담거나 다른 곳에 전달할 수 있습니다. 중괄호 안에는 어떤 자바스크립트 표현식이든 넣을 수 있습니다.

### 3. 클래스 컴포넌트와 함수형 컴포넌트

컴포넌트는 UI의 조각이고, 작은 블록을 조립해 큰 화면을 만듭니다. 각 컴포넌트는 캡슐화되어 독립적으로 동작하기 때문에 단순한 컴포넌트를 조합해 복잡한 UI를 만들 수 있습니다.

React 공식 자습서(틱택토 자습서)는 `React.Component`를 상속한 클래스 컴포넌트로 설명을 시작합니다. 컴포넌트는 `props`를 받고, `render` 함수가 화면에 그릴 내용을 React 엘리먼트로 반환합니다.

```jsx
class ShoppingList extends React.Component {
  render() {
    return (
      <div className="shopping-list">
        <h1>Shopping List for {this.props.name}</h1>
        <ul>
          <li>Instagram</li>
          <li>WhatsApp</li>
          <li>Oculus</li>
        </ul>
      </div>
    );
  }
}

// 사용 예: <ShoppingList name="Mark" />
```

같은 내용을 더 간단하게 쓰는 방법이 함수형 컴포넌트입니다. 함수형 컴포넌트는 입력(props)을 받아 출력(UI)을 돌려주는 구조입니다.

```jsx
function Welcome(props) {
  return <h1>Hello, {props.name}!</h1>;
}

function App() {
  return (
    <>
      <Welcome name="영희" />
      <Welcome name="철수" />
    </>
  );
}
```

### 4. Props

컴포넌트가 외부에서 전달받는 데이터가 props입니다.

```jsx
function User(props) {
  return <p>사용자 이름: {props.name}</p>;
}
```

Props는 읽기 전용이라 자식 컴포넌트에서 직접 바꿀 수 없습니다. 부모가 내려준 값을 그대로 표시하거나, 이벤트로 부모에게 알리는 방식으로만 동작합니다. 덕분에 같은 컴포넌트를 다른 데이터로 재사용할 수 있습니다.

### 5. State

State는 컴포넌트 내부에서 관리하는 값으로, 값이 바뀌면 해당 컴포넌트가 다시 렌더링됩니다.

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0); // 초기값 0

  return (
    <div>
      <p>현재 값: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}
```

{% endraw %}
