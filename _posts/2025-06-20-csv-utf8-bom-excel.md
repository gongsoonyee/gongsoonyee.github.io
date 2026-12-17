---
layout: post
title: "[팁·노트] UTF-8로 내보낸 CSV 파일이 Excel에서 한글 깨지는 이유"
date: 2025-06-20 14:20:00 +0900
description: "DBeaver에서 UTF-8로 내보낸 CSV가 Numbers에서는 정상인데 Excel에서만 한글이 깨지는 이유를 BOM으로 설명하고, Insert BOM 옵션과 Excel 데이터 가져오기로 해결하는 방법을 정리했습니다."
categories: [ Development ]
tags: [ 데이터 분석, 개발 기초 ]
image: assets/images/2025-06-20-csv-utf8-bom/dbeaver-output-insert-bom.png
---
2025년 6월 20일 · @gongsoonyee

DBeaver에서 조회 결과를 CSV 파일로 내보내면서 인코딩을 **UTF-8**로 선택했습니다. 문제없을 거라 생각했는데 한글이 깨져 보였습니다.

이상한 점은 같은 파일을 Numbers에서 열면 한글이 정상으로 보이고, Excel에서 열 때만 깨진다는 것입니다. 왜 이런 차이가 생길까?

## CSV 파일의 인코딩과 프로그램의 해석 방식

CSV는 데이터를 구분자로 나누어 저장하는 텍스트 파일입니다. 파일을 읽는 프로그램은 저장된 바이트를 어떤 문자 인코딩으로 해석할지 정해야 합니다.

이때 **파일을 저장한 인코딩과 프로그램이 해석한 인코딩이 다르면** 한글이 깨져 보인다.

```text
DBeaver에서 CSV 저장
        ↓
UTF-8로 저장된 CSV 파일
        ↓
Numbers: UTF-8로 해석 → 한글 정상 표시
Excel: 다른 인코딩으로 해석 → 한글 깨짐
```

즉 **UTF-8로 내보냈다는 것과 Excel이 그 파일을 UTF-8로 인식한다는 것은 별개의 문제**다.

Numbers에서는 정상이고 Excel에서만 깨진다면 파일 내용이 손상됐다기보다 Excel이 인코딩을 다르게 인식했을 가능성이 크다. Microsoft도 UTF-8 CSV 파일에 BOM이 있으면 Excel에서 바로 열 수 있고, 없으면 데이터 가져오기 기능을 쓰라고 안내합니다.

## BOM이란?

BOM(Byte Order Mark)은 텍스트 파일 맨 앞에 들어가는 특별한 표식입니다. 프로그램은 이 표식을 보고 파일의 인코딩이나 바이트 순서를 판단할 수 있습니다.

인코딩마다 BOM의 바이트 값이 다르다.

| 인코딩    | BOM             |
| --------- | --------------- |
| UTF-8     | `EF BB BF`    |
| UTF-16 LE | `FF FE`       |
| UTF-16 BE | `FE FF`       |
| UTF-32 LE | `FF FE 00 00` |
| UTF-32 BE | `00 00 FE FF` |

UTF-16과 UTF-32에서는 BOM이 바이트 순서를 알려주는 역할을 합니다. 반면 **UTF-8은 바이트 순서를 구분할 필요가 없어서 BOM이 필수가 아니다.** UTF-8에서 BOM은 "이 파일은 UTF-8입니다"라고 알려주는 *서명* 정도의 역할입니다.

그래서 아래 두 파일은 모두 올바른 UTF-8 파일입니다.

```text
UTF-8 without BOM
[CSV 데이터]

UTF-8 with BOM
[EF BB BF][CSV 데이터]
```

차이는 파일 앞에 UTF-8임을 알려주는 표식이 있느냐뿐입니다. 파일에 BOM이 있는지는 터미널에서 첫 3바이트를 확인하면 알 수 있습니다.

```bash
head -c 3 data.csv | xxd
# 00000000: efbb bf    → BOM 있음
```

## 해결 방법 1. DBeaver에서 BOM을 포함해 다시 내보내기

Excel에서 파일을 바로 열어야 한다면 CSV를 내보낼 때 BOM을 함께 넣는다.

1. DBeaver에서 조회 결과를 CSV로 내보낸다.
2. **Output** 단계의 **Advanced settings**에서 **Encoding**을 `UTF-8`로 선택합니다.
3. 바로 옆의 **Insert BOM**을 체크합니다.
4. 파일을 저장한 뒤 Excel에서 다시 열어 확인합니다.

![DBeaver 내보내기 Output 단계에서 Encoding UTF-8과 Insert BOM을 선택한 화면]({{ '/assets/images/2025-06-20-csv-utf8-bom/dbeaver-output-insert-bom.png' | relative_url }})

DBeaver 공식 문서에도 출력 파일에 BOM을 넣는 `Insert BOM` 설정이 나와 있습니다. 버전에 따라 옵션 위치는 조금 다를 수 있습니다.

## 해결 방법 2. Excel에서 UTF-8을 지정해 가져오기

이미 만들어 둔 CSV 파일이 있다면 다시 내보내지 않고 Excel에서 인코딩을 지정해 가져올 수 있습니다.

1. Excel에서 새 통합 문서를 연다.
2. **데이터** 탭에서 **텍스트/CSV에서 가져오기**를 선택합니다.
3. CSV 파일을 선택합니다.
4. 미리 보기에서 파일 원본(인코딩)을 **UTF-8**로 지정합니다.
5. 한글이 정상으로 보이는지 확인하고 데이터를 가져온다.

메뉴 이름과 위치는 Excel 버전에 따라 조금 다를 수 있습니다.

## BOM을 항상 넣어야 할까?

Excel에서 바로 열 CSV라면 BOM이 인코딩을 인식하는 데 도움이 됩니다.

반면 개발 환경에서는 BOM을 예상하지 못한 프로그램이 파일 앞의 3바이트를 데이터로 읽을 수 있습니다.
예를 들어 CSV를 코드로 읽을 때 첫 번째 열 이름 앞에 보이지 않는 문자가 붙어 `id` 열을 찾지 못하는 경우가 생긴다. Python에서는 `encoding="utf-8-sig"`로 읽으면 BOM을 자동으로 건너뛴다.
유닉스 셸 스크립트도 마찬가지로, 파일 맨 앞의 `#!`를 보고 실행할 프로그램을 정하는데, 그 앞에 BOM이 있으면 제대로 실행되지 않을 수 있습니다.

## 정리

- CSV를 UTF-8로 저장해도 파일을 여는 프로그램이 인코딩을 다르게 인식하면 한글이 깨진다.
- Numbers에서는 정상인데 Excel에서만 깨진다면 Excel의 인코딩 인식을 먼저 의심해 본다.
- UTF-8 BOM은 파일 앞에 붙는 `EF BB BF` 표식으로, 프로그램이 UTF-8을 인식하도록 돕는다.
- Excel용 CSV는 DBeaver에서 **Insert BOM**을 켜고 내보내거나, Excel의 데이터 가져오기에서 UTF-8을 직접 지정합니다.

### 참고 자료

- [Microsoft — Excel에서 CSV UTF-8 파일을 올바르게 열기](https://support.microsoft.com/ko-kr/excel/opening-csv-utf-8-files-correctly-in-excel)
- [Unicode — UTF-8, UTF-16, UTF-32와 BOM FAQ](https://www.unicode.org/faq/utf_bom.html)
- [DBeaver — Export command](https://dbeaver.com/docs/dbeaver/Export-Command/)
