---
layout: post
title: "0&1 2020-1학기 자료구조 스터디"
date: 2020-06-08 20:00:00 +0900
description: "한양대학교 ERICA 컴퓨터 전공 학회 0&1의 2020년 1학기 자료구조 스터디 백준 그룹 문제집을 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 알고리즘, 백준, C++ ]
image: assets/images/2020-06-08-zero-one-data-structure-2020-1/zerone-logo.png
---

2020년 6월 8일 · @gongsoonyee

한양대학교 ERICA 컴퓨터 전공 학회 **0&1**에서 열린 2020년 1학기 자료구조 스터디에 참여했습니다.

## 백준 그룹

- **그룹:** [2020 0&1 자료구조](https://acmicpc.net/group/7628)

### 스택

스택은 **나중에 들어간 것이 먼저 나오는(LIFO)** 자료구조입니다. 위쪽(top)으로만 넣고(push) 뺍니다(pop). 비어 있는데 pop을 하면 스택 언더플로가 납니다.

대표 예시가 괄호 검사(9012 괄호)입니다.

- `(`를 만나면 push, `)`를 만나면 pop합니다.
- 중간에 pop할 게 없거나, 끝까지 읽었는데 스택에 괄호가 남아 있으면 올바른 괄호 문자열이 아닙니다.

```cpp
bool valid(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(') st.push(c);
        else {
            if (st.empty()) return false; // 닫을 괄호가 없음
            st.pop();
        }
    }
    return st.empty(); // 남은 괄호가 없어야 함
}
```

### 큐

큐는 **먼저 들어간 것이 먼저 나오는(FIFO)** 자료구조입니다. 뒤(rear)로 넣고 앞(front)에서 뺍니다. 줄 서기와 같아서, 1158 요세푸스 문제나 1966 프린터 큐처럼 순서대로 돌아가며 처리하는 문제에 씁니다. 그리고 아래 BFS의 핵심 도구이기도 합니다.

### 그래프

그래프는 정점(vertex)과 정점을 잇는 간선(edge)으로 이루어집니다.

- **방향 그래프 / 무방향 그래프:** 간선에 방향이 있는지 없는지
- **인접(adjacent):** 간선 하나로 바로 연결된 두 정점
- **차수(degree):** 한 정점에 연결된 간선 수
- **사이클(cycle):** 한 정점에서 출발해 같은 간선을 다시 쓰지 않고 출발점으로 돌아오는 경로

### DFS와 BFS

- **DFS(깊이 우선 탐색):** 한 정점에서 갈 수 있는 데까지 깊게 들어갔다가, 더 갈 곳이 없으면 되돌아와 다른 길로 갑니다. 스택(또는 재귀)으로 구현합니다.
- **BFS(너비 우선 탐색):** 시작점에서 가까운 정점부터 차례로 방문합니다. 큐로 구현합니다.

BFS는 시작점에서 거리가 1씩 늘어날 때마다 갈 수 있는 모든 정점을 탐색하기 때문에, 가중치가 없는 그래프에서는 **항상 최단 경로**를 찾습니다. 둘 다 연결된 정점을 빠짐없이 찾을 수 있지만, 최단 경로가 필요하면 BFS를 씁니다.

### 그래프 구현

| 방법 | 공간 | 설명 |
|---|---|---|
| 인접 행렬 | O(V²) | `adj[i][j] = 1`이면 i와 j가 연결 |
| 인접 리스트 | O(V + E) | 정점마다 연결된 정점 목록을 저장 |

정점은 많고 간선이 적은 그래프에서는 인접 리스트가 훨씬 가볍습니다.
### Flood fill

Flood fill은 격자(2차원 배열)를 그래프로 보고, 한 칸에서 시작해 상하좌우로 이어진 칸을 전부 칠해 나가는 방법입니다. 그림판의 페인트 통 기능과 같습니다. 각 칸이 정점이고, 상하좌우로 맞닿은 칸끼리 간선이 있다고 생각하면 됩니다.

- **영역 세기:** 아직 방문하지 않은 칸을 만날 때마다 DFS/BFS로 그 영역을 전부 칠하고 개수를 하나 늘립니다(1926 그림, 2667 단지번호붙이기).
- **최단 거리:** 시작 칸을 0으로 두고 BFS로 퍼져 나가면서 `dist[다음 칸] = dist[현재 칸] + 1`로 채웁니다. BFS라서 처음 도착한 값이 곧 최단 거리입니다(2178 미로 탐색, 14940 쉬운 최단거리).
- **여러 시작점:** 시작점이 여러 개면 처음에 전부 큐에 넣고 동시에 퍼뜨립니다(7576 토마토).

```cpp
int dy[] = {-1, 1, 0, 0}, dx[] = {0, 0, -1, 1};

queue<pair<int,int>> q;
q.push({sy, sx});
dist[sy][sx] = 0;
while (!q.empty()) {
    auto [y, x] = q.front(); q.pop();
    for (int d = 0; d < 4; d++) {
        int ny = y + dy[d], nx = x + dx[d];
        if (ny < 0 || ny >= n || nx < 0 || nx >= m) continue; // 격자 밖
        if (wall[ny][nx] || dist[ny][nx] != -1) continue;     // 벽이거나 이미 방문
        dist[ny][nx] = dist[y][x] + 1;
        q.push({ny, nx});
    }
}
```

### 트리

트리는 사이클이 없는 연결 그래프입니다. 자료에서는 node, edge, root, parent, child, subtree, depth, height 같은 용어부터 정리했습니다.

**이진 트리**는 자식이 최대 2개인 트리입니다. 노드 번호를 1부터 매기면 노드 n의 왼쪽 자식은 2n, 오른쪽 자식은 2n+1이라서 배열 하나로 표현할 수 있습니다.

| 순회 | 순서 |
|---|---|
| 전위(Preorder) | Root → Left → Right |
| 중위(Inorder) | Left → Root → Right |
| 후위(Postorder) | Left → Right → Root |

수식 트리(`+`, `*`, `-`가 내부 노드, 숫자가 리프)를 중위 순회하면 평소에 쓰는 계산식 순서가 나옵니다. 5주차 1991 트리 순회 문제가 바로 이 세 가지 순회입니다.

### 힙

힙은 부모가 자식보다 항상 작거나(Min-Heap) 큰(Max-Heap) 완전 이진 트리입니다.

- **삽입:** 맨 끝에 넣고, 부모보다 크면(Max-Heap 기준) 자리를 바꾸며 위로 올립니다.
- **삭제:** 루트를 꺼내고 맨 끝 원소를 루트로 옮긴 뒤, 더 큰 자식과 자리를 바꾸며 아래로 내립니다.

둘 다 트리 높이만큼만 움직이므로 O(log N)입니다. 6주차의 최대 힙, 최소 힙, 절댓값 힙, 가운데를 말해요 문제에서 씁니다.

## 문제집

주제별 문제집 6개, 총 63문제가 있습니다.

| 문제집 | 문제 수 |
|---|---|
| 1주차. STL | 11 |
| 2주차. 스택, 큐 | 11 |
| 3주차. Flood fill | 8 |
| 4주차. 그래프 | 18 |
| 5주차. 트리 | 7 |
| 6주차. 맵, 덱, 힙 | 8 |

### 1주차. STL

| 번호 | 문제 |
|---|---|
| 2743 | [단어 길이 재기](https://www.acmicpc.net/problem/2743) |
| 9086 | [문자열](https://www.acmicpc.net/problem/9086) |
| 2751 | [수 정렬하기 2](https://www.acmicpc.net/problem/2751) |
| 11931 | [수 정렬하기 4](https://www.acmicpc.net/problem/11931) |
| 11656 | [접미사 배열](https://www.acmicpc.net/problem/11656) |
| 11651 | [좌표 정렬하기 2](https://www.acmicpc.net/problem/11651) |
| 10814 | [나이순 정렬](https://www.acmicpc.net/problem/10814) |
| 1431 | [시리얼 번호](https://www.acmicpc.net/problem/1431) |
| 10825 | [국영수](https://www.acmicpc.net/problem/10825) |
| 1764 | [듣보잡](https://www.acmicpc.net/problem/1764) |
| 1251 | [단어 나누기](https://www.acmicpc.net/problem/1251) |

### 2주차. 스택, 큐

| 번호 | 문제 |
|---|---|
| 10828 | [스택](https://www.acmicpc.net/problem/10828) |
| 9012 | [괄호](https://www.acmicpc.net/problem/9012) |
| 5397 | [키로거](https://www.acmicpc.net/problem/5397) |
| 1935 | [후위 표기식2](https://www.acmicpc.net/problem/1935) |
| 10845 | [큐](https://www.acmicpc.net/problem/10845) |
| 15828 | [Router](https://www.acmicpc.net/problem/15828) |
| 1158 | [요세푸스 문제](https://www.acmicpc.net/problem/1158) |
| 1966 | [프린터 큐](https://www.acmicpc.net/problem/1966) |
| 1863 | [스카이라인 쉬운거](https://www.acmicpc.net/problem/1863) |
| 3190 | [뱀](https://www.acmicpc.net/problem/3190) |
| 22866 | [탑 보기](https://www.acmicpc.net/problem/22866) |

### 3주차. Flood fill

| 번호 | 문제 |
|---|---|
| 1926 | [그림](https://www.acmicpc.net/problem/1926) |
| 2178 | [미로 탐색](https://www.acmicpc.net/problem/2178) |
| 2667 | [단지번호붙이기](https://www.acmicpc.net/problem/2667) |
| 7576 | [토마토](https://www.acmicpc.net/problem/7576) |
| 14940 | [쉬운 최단거리](https://www.acmicpc.net/problem/14940) |
| 2573 | [빙산](https://www.acmicpc.net/problem/2573) |
| 1113 | [수영장 만들기](https://www.acmicpc.net/problem/1113) |
| 15730 | [수영장 사장님](https://www.acmicpc.net/problem/15730) |

### 4주차. 그래프

| 번호 | 문제 |
|---|---|
| 1260 | [DFS와 BFS](https://www.acmicpc.net/problem/1260) |
| 11724 | [연결 요소의 개수](https://www.acmicpc.net/problem/11724) |
| 18243 | [Small World Network](https://www.acmicpc.net/problem/18243) |
| 5014 | [스타트링크](https://www.acmicpc.net/problem/5014) |
| 17220 | [마약수사대](https://www.acmicpc.net/problem/17220) |
| 14267 | [회사 문화 1](https://www.acmicpc.net/problem/14267) |
| 16928 | [뱀과 사다리 게임](https://www.acmicpc.net/problem/16928) |
| 10026 | [적록색약](https://www.acmicpc.net/problem/10026) |
| 2589 | [보물섬](https://www.acmicpc.net/problem/2589) |
| 14226 | [이모티콘](https://www.acmicpc.net/problem/14226) |
| 9019 | [DSLR](https://www.acmicpc.net/problem/9019) |
| 17141 | [연구소 2](https://www.acmicpc.net/problem/17141) |
| 3055 | [탈출](https://www.acmicpc.net/problem/3055) |
| 16946 | [벽 부수고 이동하기 4](https://www.acmicpc.net/problem/16946) |
| 1039 | [교환](https://www.acmicpc.net/problem/1039) |
| 11967 | [불켜기](https://www.acmicpc.net/problem/11967) |
| 1939 | [중량제한](https://www.acmicpc.net/problem/1939) |
| 9328 | [열쇠](https://www.acmicpc.net/problem/9328) |

### 5주차. 트리

| 번호 | 문제 |
|---|---|
| 1991 | [트리 순회](https://www.acmicpc.net/problem/1991) |
| 11725 | [트리의 부모 찾기](https://www.acmicpc.net/problem/11725) |
| 1068 | [트리](https://www.acmicpc.net/problem/1068) |
| 1967 | [트리의 지름](https://www.acmicpc.net/problem/1967) |
| 2533 | [사회망 서비스(SNS)](https://www.acmicpc.net/problem/2533) |
| 16437 | [양 구출 작전](https://www.acmicpc.net/problem/16437) |
| 2250 | [트리의 높이와 너비](https://www.acmicpc.net/problem/2250) |

### 6주차. 맵, 덱, 힙

| 번호 | 문제 |
|---|---|
| 10866 | [덱](https://www.acmicpc.net/problem/10866) |
| 11279 | [최대 힙](https://www.acmicpc.net/problem/11279) |
| 1927 | [최소 힙](https://www.acmicpc.net/problem/1927) |
| 17219 | [비밀번호 찾기](https://www.acmicpc.net/problem/17219) |
| 5430 | [AC](https://www.acmicpc.net/problem/5430) |
| 11286 | [절댓값 힙](https://www.acmicpc.net/problem/11286) |
| 13414 | [수강신청](https://www.acmicpc.net/problem/13414) |
| 1655 | [가운데를 말해요](https://www.acmicpc.net/problem/1655) |
