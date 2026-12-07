---
layout: post
title: "[GitHub] PR 템플릿 만들기"
date: 2023-07-03 12:00:00 +0900
description: "GitLab MR 템플릿을 GitHub PR 템플릿으로 옮기는 방법을 정리했습니다. 기본 PR 템플릿, 용도별 여러 템플릿, 이슈 템플릿, 조직 공통 템플릿까지 GitLab과 비교해 다룹니다."
categories: [ Development ]
tags: [ GitHub, GitLab, 개발 생산성 ]
image: assets/images/2019-05-10-git-vs-github/github-logo.png
---

2023년 7월 3일 · @gongsoonyee

## 들어가며

GitLab에서 MR(Merge Request) 템플릿을 만드는 글을 보고, 같은 것을 GitHub에서는 어떻게 하는지 정리해 봤습니다. GitHub에서는 MR 대신 **PR(Pull Request)** 이라는 이름을 쓰고, 템플릿을 두는 폴더도 `.gitlab`이 아니라 `.github`입니다. 개념은 같고 위치와 몇 가지 동작만 다릅니다.

## 1. 템플릿을 만드는 이유

가장 큰 이유는 **협업**입니다.

- 개발자마다 PR 설명을 쓰는 스타일이 다릅니다.
- 스타일이 제각각이면 꼭 필요한 정보(테스트 여부, 관련 이슈, 스크린샷)가 빠지기 쉽습니다.
- 공통 양식이 있으면 리뷰어는 어디를 봐야 할지 바로 알고, 작성자는 빠뜨린 것이 없는지 확인할 수 있습니다.

결과적으로 가독성이 좋아지고 코드 리뷰가 수월해집니다.

## 2. GitLab과 GitHub의 템플릿 위치 비교

| 구분 | GitLab | GitHub |
| --- | --- | --- |
| 이름 | Merge Request (MR) | Pull Request (PR) |
| 설정 폴더 | `.gitlab/` | `.github/` (또는 루트, `docs/`) |
| MR/PR 템플릿 (1개) | `.gitlab/merge_request_templates/Default.md` | `.github/pull_request_template.md` |
| MR/PR 템플릿 (여러 개) | `.gitlab/merge_request_templates/*.md` | `.github/PULL_REQUEST_TEMPLATE/*.md` |
| 이슈 템플릿 | `.gitlab/issue_templates/*.md` | `.github/ISSUE_TEMPLATE/*.md` (또는 `*.yml` 폼) |
| 템플릿 선택 방식 | MR 작성 화면 드롭다운 | 1개면 자동 적용 / 여러 개면 URL 쿼리 파라미터 |
| 적용 조건 | 기본 브랜치에 있어야 함 | 기본 브랜치에 있어야 함 |

## 3. 기본 PR 템플릿 만들기

### 3.1 파일 생성

저장소 루트에 아래 경로로 파일을 만듭니다.

```
my-repo/
└── .github/
    └── pull_request_template.md
```

파일명은 대소문자를 구분하지 않아서 `PULL_REQUEST_TEMPLATE.md`도 됩니다. 위치는 `.github/` 외에 저장소 루트나 `docs/`도 인식하지만, 설정 파일을 한곳에 모으려면 `.github/`가 깔끔합니다.

### 3.2 템플릿 작성

원문의 GitLab 템플릿(Part / 작업 내용 / 이미지 / 앞으로의 과제 / 지라 링크)을 GitHub 문법에 맞게 옮기면 이렇습니다.

```markdown
<!--
PR 제목 규칙: type(지라 코드): 기능명
예) feat(PROJ-123): login
이 주석은 PR 본문에 보이지 않으니 지우지 않아도 된다.
-->

## Part
- [ ] FE
- [ ] BE
- [ ] Other

## 작업 내용
- 어떤 기능의 어떤 부분을 구현했는지 적어 주세요.

## 스크린샷
<!-- 이미지는 여기로 드래그 앤 드롭하면 자동 업로드된다 -->
| Before | After |
| --- | --- |
|  |  |

## 테스트
- [ ] 로컬에서 동작 확인
- [ ] 테스트 코드 추가/통과

## 앞으로의 과제
- 후속 작업이 있다면 적어 주세요.

## 관련 이슈 / 지라
- Closes #
- [PROJ-000](지라 주소)
```

GitLab 버전과 달라진 점은 아래와 같습니다.

- **안내 문구는 HTML 주석 `<!-- -->`으로**: 원문은 "(확인 후 지워주세요)"라고 적어 두었는데, 주석으로 쓰면 PR 화면에 렌더링되지 않아서 지울 필요가 없습니다.
- **이미지는 드래그 앤 드롭**: `<img src="파일주소">`를 직접 쓰는 대신 GitHub 에디터에 이미지를 끌어다 놓으면 업로드와 링크 삽입이 자동으로 됩니다.
- **`Closes #이슈번호`**: PR이 기본 브랜치에 머지되면 연결된 이슈가 자동으로 닫힙니다.
- **체크박스**: `- [ ]`는 PR 화면에서 클릭할 수 있는 체크박스가 되고, PR 목록에 "2 of 4 tasks" 같은 진행률이 표시됩니다.

### 3.3 기본 브랜치에 머지

템플릿 파일은 **기본 브랜치(main 등)에 있어야** 적용됩니다. 템플릿을 추가하는 PR을 머지하고 나면, 이후 새 PR을 열 때 본문에 템플릿이 자동으로 채워집니다.

## 4. 여러 개의 PR 템플릿 사용하기

기능 추가, 버그 수정, 변경 사항처럼 용도별로 템플릿을 나누고 싶다면 `PULL_REQUEST_TEMPLATE` 폴더를 만듭니다.

```
.github/
└── PULL_REQUEST_TEMPLATE/
    ├── feature.md
    ├── bugfix.md
    └── modify.md
```

**bugfix.md**

```markdown
<!-- PR 제목: fix(지라 코드): 기능명 -->

## 오류 내용
- 어떤 오류가 발생했는지 적어 주세요.

## 원인
- 왜 발생했는지 적어 주세요.

## 수정 내용
- 어떻게 고쳤는지 적어 주세요.

## 관련 이슈 / 지라
- Fixes #
- [PROJ-000](지라 주소)
```

**modify.md**

```markdown
<!-- PR 제목: modify(지라 코드): 기능명 -->

## 변경 사항
- 무엇을, 왜 바꿨는지 적어 주세요.

## 영향 범위
- 이 변경으로 영향을 받는 기능/모듈을 적어 주세요.

## 관련 이슈 / 지라
- [PROJ-000](지라 주소)
```

### 주의: 여러 템플릿은 드롭다운이 없습니다

GitLab은 MR 작성 화면에서 템플릿을 드롭다운으로 고르지만, **GitHub PR은 템플릿 선택 화면이 없습니다.** 대신 PR 생성 URL에 쿼리 파라미터를 붙여서 선택합니다.

```
https://github.com/<owner>/<repo>/compare/main...<branch>?quick_pull=1&template=bugfix.md
```

매번 URL을 입력하기 번거로우니 보통은 아래 둘 중 하나로 운영합니다.

1. `.github/pull_request_template.md`(기본 템플릿)를 두고, 특수한 경우에만 쿼리 파라미터 사용
2. 기본 템플릿 하나에 "기능 / 버그 / 변경" 섹션을 모두 넣고 해당 없는 섹션은 지우게 하기

원문 작성자도 결국 default 템플릿만 쓴다고 했는데, GitHub에서는 더더욱 **기본 템플릿 하나**가 현실적입니다.

## 5. 보너스: 이슈 템플릿

이슈 템플릿은 PR과 달리 **선택 화면이 있습니다.** `.github/ISSUE_TEMPLATE/` 아래에 파일을 만들면 "New issue"를 눌렀을 때 템플릿 목록이 뜹니다.

```
.github/
└── ISSUE_TEMPLATE/
    ├── bug_report.md
    ├── feature_request.md
    └── config.yml
```

**bug_report.md** (상단 YAML front matter로 이름, 설명, 라벨을 지정)

```markdown
---
name: Bug report
about: 버그 제보용 템플릿
title: "[BUG] "
labels: bug
assignees: ''
---

## 오류 내용

## 재현 방법
1.
2.

## 기대 동작

## 환경
- OS:
- 브라우저/버전:
```

**config.yml** (빈 이슈 허용 여부, 외부 링크)

```yaml
blank_issues_enabled: false
contact_links:
  - name: 사내 위키
    url: https://wiki.example.com
    about: 질문은 위키 Q&A 게시판을 이용해 주세요.
```

마크다운 대신 `.yml`로 작성하면 입력 칸, 드롭다운, 필수 체크박스가 있는 **이슈 폼(Issue Forms)** 을 만들 수도 있습니다.

## 6. 조직 전체에 같은 템플릿 적용하기

저장소마다 템플릿을 복사하기 싫다면, 조직(Organization)에 `.github`라는 이름의 public 저장소를 만들고 그 안에 템플릿을 두면 됩니다. 자체 템플릿이 없는 저장소에는 이 기본 템플릿이 적용됩니다.

## 정리

| 하고 싶은 것 | GitHub에서 할 일 |
| --- | --- |
| 기본 PR 템플릿 | `.github/pull_request_template.md` |
| 용도별 PR 템플릿 | `.github/PULL_REQUEST_TEMPLATE/*.md` + URL `?template=파일명.md` |
| 이슈 템플릿 | `.github/ISSUE_TEMPLATE/*.md` 또는 `*.yml` + `config.yml` |
| 조직 공통 템플릿 | 조직의 `.github` 저장소 |
| 적용 조건 | 기본 브랜치에 머지 |

## 참고

- [Git GitLab MR Template 만들기 (yeguu037)](https://velog.io/@yeguu037/Git-GitLab-MR-Template-%EB%A7%8C%EB%93%A4%EA%B8%B0)
- [GitHub Docs - Creating a pull request template for your repository](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository)
- [GitHub Docs - Configuring issue templates for your repository](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository)
