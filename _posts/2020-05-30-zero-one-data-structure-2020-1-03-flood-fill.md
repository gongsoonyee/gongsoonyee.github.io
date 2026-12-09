---
layout: post
title: "[0&1 자료구조 2020-1] 3주차_Flood fill"
date: 2020-05-30 20:00:00 +0900
description: "0&1 자료구조 2020-1 3주차. 격자를 그래프로 보고 DFS·BFS로 영역을 칠하는 flood fill, 영역 세기와 BFS 최단 거리, 여러 시작점 BFS를 정리하고 문제 8개를 풀었습니다."
categories: [ Study ]
tags: [알고리즘, 백준, C++ ]
image: assets/images/2020-06-08-zero-one-data-structure-2020-1/zerone-logo.png
---

2020년 5월 30일 · @gongsoonyee

3주차는 flood fill입니다. 2차원 격자에서 이어진 칸을 모두 찾아 칠하는 방법으로, 다음 주차에 다룰 그래프 탐색을 격자 위에서 먼저 익힙니다.

## Flood fill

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

## 방문 표시는 큐에 넣을 때

방문 표시를 큐에서 **꺼낼 때** 하면 같은 칸이 큐에 여러 번 들어가서 메모리와 시간이 크게 늘어납니다. 위 코드처럼 **넣을 때** `dist`를 채워서 방문 표시를 겸합니다.

## 문제

문제는 백준 그룹 [2020 0&1 자료구조](https://acmicpc.net/group/7628)에 모여 있습니다.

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

## 풀이 포인트

- **1926 그림**: 영역 개수와 함께, 칠할 때마다 칸 수를 세서 가장 넓은 영역의 넓이를 구합니다.
- **7576 토마토**: 익은 토마토를 모두 큐에 넣고 시작합니다. 끝나고 안 익은 칸이 남아 있으면 -1입니다.
- **2573 빙산**: 해마다 (1) 주변 바다 칸 수만큼 녹이고 (2) 덩어리 수를 flood fill로 셉니다. 녹이는 양은 미리 다 계산한 뒤 한꺼번에 빼야 같은 해에 녹은 칸이 영향을 주지 않습니다.
- **1113 수영장 만들기**: 물 높이 h를 1부터 올려 가며, 높이가 h 미만인 칸 중 바깥 테두리와 이어지지 않은 칸에 물이 1씩 찹니다. 바깥에서 flood fill해서 물이 새는 칸을 거릅니다.
- **15730 수영장 사장님**: 테두리 칸을 높이 순 우선순위 큐에 넣고 낮은 칸부터 안쪽으로 퍼져 나가며, 현재까지의 최대 높이보다 낮은 칸에 그 차이만큼 물이 찹니다.
