---
title: "React Flow 정리 (+ React Flow Pro 개요)"
date: 2023-02-16
categories: [프론트엔드]
tags: [React, ReactFlow, 시각화, 워크플로우, 프론트엔드]
---

노드(Node)와 엣지(Edge)를 연결해 워크플로우 에디터, 파이프라인 빌더, 마인드맵 같은 인터랙티브 다이어그램을 만들어야 할 때 가장 많이 선택하는 React 라이브러리가 **React Flow**입니다.

## 1. React Flow의 핵심 구성 요소
- **Nodes:** 캔버스 위에 배치되는 각 블록(카드). 일반 React 컴포넌트로 커스텀 노드를 자유롭게 만들 수 있습니다.
- **Edges:** 노드와 노드를 잇는 연결선. 직선, 베지어 곡선, 애니메이션 라인, 라벨 추가 등을 지원합니다.
- **Handles:** 노드의 어느 위치에서 선이 나가고(`source`) 들어오는지(`target`) 정의하는 연결점.
- **Controls / MiniMap / Background:** 줌·팬 버튼, 전체 지도 미니맵, 도트/그리드 배경을 기본 플러그인으로 제공합니다.

## 2. 기본 사용 구조
```tsx
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes = [
  { id: '1', position: { x: 0, y: 0 }, data: { label: 'Input' } },
  { id: '2', position: { x: 0, y: 120 }, data: { label: 'Process' } },
];

const initialEdges = [{ id: 'e1-2', source: '1', target: '2' }];

export default function FlowCanvas() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ReactFlow nodes={initialNodes} edges={initialEdges} fitView>
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
```

## 3. 실전 커스터마이징 포인트
- **Custom Node:** `nodeTypes` 객체를 컴포넌트 외부(또는 `useMemo`)에 정의해 넘겨야 불필요한 리렌더링을 막을 수 있습니다.
- **자동 레이아웃:** 노드가 많아지면 `dagre`나 `elkjs` 같은 레이아웃 엔진을 붙여 노드 좌표를 자동 계산하는 패턴이 일반적입니다.
- **React Flow Pro:** 오픈소스 코어(MIT)만으로도 대부분의 기능을 구현할 수 있지만, Pro 구독을 통해 Undo/Redo, Copy-Paste, 협업(Collaborative Editing), 자동 레이아웃 고급 예제 등 실무용 레퍼런스 코드와 지원을 받을 수 있습니다.

## 참고 링크
- [React Flow 소개 및 사용법 (daleseo)](https://daleseo.com/react-flow/)
- [React Flow 정리 (wikidocs)](https://wikidocs.net/338128)
