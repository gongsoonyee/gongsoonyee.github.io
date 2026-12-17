---
layout: post
title: "[GitHub] 방문자 수 배지를 Hits Counter로 바꾸기"
date: 2025-12-03 12:00:00 +0900
description: "hits.seeyoufarm.com 지원이 끊겨 GitHub 프로필의 방문자 수 배지를 Hits Counter(hits.donaldzou.dev)로 바꾼 방법을 정리했습니다."
categories: [ Development ]
tags: [ GitHub ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2025년 12월 3일 · @gongsoonyee

[GitHub 프로필 꾸미기]({{ '/github-profile-readme/' | relative_url }}) 글에서 방문자 수 배지로 hits.seeyoufarm.com을 썼는데, 지원이 끊겨서 다른 서비스로 바꿨습니다.

## Hits Counter

- [Hits Counter](https://hits.donaldzou.dev)

hits.seeyoufarm.com이 닫힌 뒤 같은 기능을 Nuxt로 다시 만든 서비스입니다.
웹사이트, GitHub 프로필, GitHub 레포 방문 횟수를 배지로 기록해 줍니다.

지금은 [hitscounter.dev](https://hitscounter.dev)로 주소가 옮겨져서, hits.donaldzou.dev로 들어가도 이쪽으로 연결됩니다.

## 사용 방법

![Hits Counter 배지 만들기 화면: URL, Label, Icon, Color 입력 후 Generate, 아래에 Preview와 URL·Markdown·HTML 코드]({{ '/assets/images/2025-12-03-hits-counter-badge/hits-counter.png' | relative_url }})

URL, 라벨, 아이콘, 색상을 입력하고 Generate를 누르면 붙여 넣을 마크다운 코드가 나옵니다.
README.md에 있던 기존 hits 배지 자리에 바꿔 넣으면 됩니다.

```markdown
![Hits](https://hitscounter.dev/api/hit?url=https%3A%2F%2Fgithub.com%2Fgongsoonyee&label=Visitors&icon=github&color=%23198754)
```

## Reference

- [Hits Counter](https://hitscounter.dev)
- [donaldzou/hits-counter](https://github.com/donaldzou/hits-counter)
