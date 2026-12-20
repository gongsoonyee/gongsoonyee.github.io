---
layout: post
title: "[React] 상태와 Hook, 틱택토로 익힌 이벤트와 불변성"
date: 2022-10-30 12:00:00 +0900
description: "React 내장·라이브러리·커스텀 Hook과 useState를 정리하고, 공식 자습서의 틱택토 게임으로 state 끌어올리기·불변성·key·시간 여행을 익혔습니다."
categories: [Development, Study]
tags: [React, JavaScript, 프론트엔드, 개발 기초]
image: assets/images/react-study/react-logo.jpg
---

2022년 10월 30일

{% raw %}
React 화면은 결국 상태(state)를 그려낸 결과이고, 사용자의 클릭·키 입력·제출 같은 이벤트가 상태를 바꾸면 화면이 다시 갱신됩니다. 이 흐름을 이해하는 것이 React 개발의 핵심이라, 이번에는 상태와 Hook을 정리했습니다.

## 내용 정리

### 1. 실습 프로젝트 생성

```powershell
PS > npm create vite@latest my-state-app
PS > cd my-state-app
PS > npm install
PS > npm run dev
```

### 2. Hook의 개념

Hook은 함수형 컴포넌트에서 상태 관리나 생명 주기 같은 React 기능을 "갈고리처럼 걸어" 쓰게 해 주는 함수입니다. `use`로 시작하는 함수들이 이 규칙을 따릅니다.

### 3. React 내장 Hook

종류가 많아 우선 이름과 역할만 익혀 두었습니다.

| 구분 | Hook                  | 역할                                           |
| ---- | --------------------- | ---------------------------------------------- |
| 기본 | `useState`            | 컴포넌트 상태 관리                             |
| 기본 | `useEffect`           | 렌더링 이후의 부수 효과(side effect) 처리      |
| 기본 | `useContext`          | 컴포넌트 트리 전체에 값 공유                   |
| 추가 | `useReducer`          | 복잡한 상태 로직 관리, `useState`의 대안       |
| 추가 | `useCallback`         | 의존성이 바뀔 때만 함수 재생성                 |
| 추가 | `useMemo`             | 의존성이 바뀔 때만 비싼 계산 재수행            |
| 추가 | `useRef`              | DOM 직접 접근, 렌더링과 무관한 값 보관         |
| 추가 | `useLayoutEffect`     | DOM 업데이트 직후 동기적으로 실행              |
| 추가 | `useDebugValue`       | 커스텀 Hook 디버깅 정보 표시                   |
| 추가 | `useImperativeHandle` | 부모가 자식의 특정 메서드에 접근하도록 허용    |
| 추가 | `useTransition`       | 상태 업데이트를 전환으로 표시해 UI 멈춤 방지   |
| 추가 | `useDeferredValue`    | 느린 업데이트를 미뤄 다른 업데이트를 막지 않음 |
| 추가 | `useId`               | 접근성 속성(`aria-*`)용 고유 ID 생성           |

### 4. 라이브러리 Hook과 커스텀 Hook

라이브러리들도 목적에 맞는 Hook을 제공합니다.

- react-router: `useParams`, `useLocation`, `useNavigate`로 라우팅 정보 관리
- react-query: `useQuery`, `useMutation`으로 서버 상태 관리와 데이터 페칭 최적화

직접 만드는 커스텀 Hook은 `use` 접두사를 붙여 재사용할 로직을 분리합니다. API 호출을 묶는 `useFetch`, 폼 상태를 관리하는 `useForm`이 대표적인 예입니다.

### 5. useState 기본

`useState`는 컴포넌트 안에 상태 변수와 그 값을 바꾸는 함수를 함께 만듭니다.

```jsx
// src/App.jsx
import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>count: {count}</p>
      <button onClick={() => setCount(count + 1)}>증가</button>
    </div>
  );
}
```

상태 값은 직접 바꾸지 않고 반드시 `setCount` 같은 setter로 바꿔야 React가 변경을 알고 다시 렌더링합니다.

### 6. 공식 자습서로 틱택토 만들기

상태와 이벤트가 실제로 어떻게 맞물리는지 보려고 React 공식 자습서의 틱택토 게임을 손으로 따라 쳐 보았습니다. 자습서는 클래스 컴포넌트로 진행되고, 초기 코드에는 `Square`(버튼 하나), `Board`(사각형 9개), `Game`(게임판과 정보 영역) 세 컴포넌트가 있습니다.

#### Props로 값 내려 주기와 클릭 이벤트

먼저 `Board`가 `Square`에 `value` prop을 넘겨 각 칸에 숫자를 표시했습니다. 부모에서 자식으로 정보가 흐르는 가장 기본 형태입니다.

클릭 이벤트는 `onClick`에 함수를 넘겨 처리합니다. `this` 동작이 헷갈리지 않도록 화살표 함수를 씁니다.

```jsx
<button className="square" onClick={() => console.log("click")}>
  {this.props.value}
</button>
```

`onClick={console.log('click')}`처럼 `() =>`를 빼먹으면 클릭할 때가 아니라 렌더링할 때마다 함수가 실행됩니다. 자주 하는 실수라 따로 적어 두었습니다.

#### 클래스 컴포넌트의 state

클릭한 칸을 "기억"하려면 state가 필요합니다. 클래스 컴포넌트는 생성자에서 `this.state`를 초기화하고 `this.setState`로 바꿉니다. 하위 클래스 생성자에서는 항상 `super(props)`를 먼저 호출해야 합니다.

```jsx
class Square extends React.Component {
  constructor(props) {
    super(props);
    this.state = { value: null };
  }

  render() {
    return (
      <button className="square" onClick={() => this.setState({ value: "X" })}>
        {this.state.value}
      </button>
    );
  }
}
```

`setState`를 호출하면 해당 컴포넌트와 자식 컴포넌트가 다시 렌더링됩니다. Chrome·Firefox용 React DevTools를 설치하면 개발자 도구의 "⚛️ Components" 탭에서 컴포넌트 트리와 props, state를 확인할 수 있습니다.

#### State 끌어올리기

승자를 판정하려면 9칸의 값을 한곳에서 알아야 합니다. 그래서 각 `Square`에 있던 state를 부모 `Board`로 올리고, `Board`가 값과 클릭 함수를 props로 내려 줍니다.

```jsx
class Board extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      squares: Array(9).fill(null),
      xIsNext: true,
    };
  }

  handleClick(i) {
    const squares = this.state.squares.slice();
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    squares[i] = this.state.xIsNext ? "X" : "O";
    this.setState({
      squares: squares,
      xIsNext: !this.state.xIsNext,
    });
  }

  renderSquare(i) {
    return (
      <Square
        value={this.state.squares[i]}
        onClick={() => this.handleClick(i)}
      />
    );
  }
  // render()에서 renderSquare(0)~(8)로 3x3 게임판을 그립니다.
}
```

이제 `Square`는 자기 state 없이 값을 받아 표시하고 클릭을 부모에게 알리기만 하는 제어되는 컴포넌트(controlled component)가 됩니다. state가 없으니 함수 컴포넌트로 더 짧게 쓸 수 있습니다.

```jsx
function Square(props) {
  return (
    <button className="square" onClick={props.onClick}>
      {props.value}
    </button>
  );
}
```

이벤트를 나타내는 prop은 `on[Event]`, 처리 함수는 `handle[Event]`로 이름 짓는 것이 관례입니다.

#### 불변성이 중요한 이유

`handleClick`에서 `squares`를 직접 고치지 않고 `.slice()`로 사본을 만든 데에는 이유가 있습니다.

```js
var player = { score: 1, name: "Jeff" };

// 직접 변경
player.score = 2;

// 사본으로 교체 (player는 그대로)
var newPlayer = { ...player, score: 2 };
```

- 되돌리기·다시 하기 같은 기능을 구현하기 쉬워집니다. 이전 데이터가 그대로 남기 때문입니다.
- 변화 감지가 쉬워집니다. 참조가 이전 객체와 다르면 바뀐 것입니다.
- React가 다시 렌더링할 시점을 판단하기 쉬워 순수 컴포넌트를 만드는 데 도움이 됩니다.

#### 승자 판정

가로·세로·대각선 8줄 중 같은 기호 세 개가 놓인 줄이 있는지 확인하는 도우미 함수를 둡니다.

```js
function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
```

#### 시간 여행과 key

마지막으로 지난 수로 되돌아가는 기능을 만들었습니다. 매 수마다 `squares`의 사본을 만들어 왔기 때문에 모든 판 상태를 `history` 배열에 쌓을 수 있습니다. 이동 목록을 그려야 하는 최상위 `Game`으로 state를 한 번 더 끌어올리고, `Board`는 `squares`와 `onClick`을 props로만 받게 바꿨습니다.

```jsx
handleClick(i) {
  const history = this.state.history.slice(0, this.state.stepNumber + 1);
  const current = history[history.length - 1];
  const squares = current.squares.slice();
  if (calculateWinner(squares) || squares[i]) {
    return;
  }
  squares[i] = this.state.xIsNext ? 'X' : 'O';
  this.setState({
    history: history.concat([{ squares: squares }]),
    stepNumber: history.length,
    xIsNext: !this.state.xIsNext,
  });
}

jumpTo(step) {
  this.setState({
    stepNumber: step,
    xIsNext: (step % 2) === 0,
  });
}
```

- `push()` 대신 기존 배열을 바꾸지 않는 `concat()`을 씁니다.
- 과거로 돌아간 뒤 새 수를 두면 `slice(0, stepNumber + 1)`로 그 이후의 "미래" 기록을 버립니다.
- `setState`는 넘긴 속성만 병합해 업데이트하므로 `jumpTo`에서 `history`를 건드리지 않아도 됩니다.

이동 목록은 `history.map()`으로 버튼 리스트를 만드는데, 이때 각 `<li>`에 `key`가 없으면 경고가 뜹니다.

```jsx
const moves = history.map((step, move) => {
  const desc = move ? "Go to move #" + move : "Go to game start";
  return (
    <li key={move}>
      <button onClick={() => this.jumpTo(move)}>{desc}</button>
    </li>
  );
});
```

key는 리스트가 바뀔 때 React가 어떤 항목이 추가·삭제·이동했는지 구분하는 기준입니다. 데이터베이스 ID처럼 항목마다 고유한 값을 쓰는 것이 원칙이고, 배열 인덱스는 순서가 바뀌거나 중간에 끼어들면 문제가 됩니다. 틱택토의 수는 순서가 바뀌거나 삭제되지 않으므로 여기서는 인덱스 `move`를 key로 써도 안전합니다. key는 props처럼 보이지만 컴포넌트 안에서 `this.props.key`로 읽을 수 없습니다.

{% endraw %}
