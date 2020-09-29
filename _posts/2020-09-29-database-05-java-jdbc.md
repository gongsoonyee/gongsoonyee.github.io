---
layout: post
title: "[데이터베이스] 5차_Java와 데이터베이스 연동"
date: 2020-09-29 12:00:00 +0900
description: "데이터베이스 5차. Java에서 JDBC로 Oracle에 연결하고, 사무용 기기 스키마에 질의·갱신하고, Swing으로 로그인 창과 PC Store 조회·구매 화면을 만든 실습 여섯 개를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 데이터베이스, Java ]
---

2020년 9월 29일 · @gongsoonyee

5차는 강의 대신 **Java 프로그램에서 데이터베이스를 쓰는 실습**으로 이루어졌습니다. JDBC로 연결하고 질의하는 단계에서 시작해, Swing 화면을 붙여 작은 PC 판매 프로그램을 만드는 데까지 갔습니다. 데이터는 3·4차 퀴즈에서 쓴 사무용 기기 스키마(PRODUCT, PC, LAPTOP, PRINTER)입니다.

제출물이 대부분 실행 화면 캡처라 코드가 남아 있지 않은 실습이 많습니다. 확인할 수 있는 부분만 적습니다.

## 1. Java–DB 연결

Java에서 데이터베이스에 연결하고, 연결되면 자기 이름이 들어간 문장을 출력하는 실습입니다.

```
(이름)님이 데이터베이스에 연결되었습니다.
```

Eclipse에서 `DB_Connect`를 실행해 Console에 이 문장이 출력되는 것을 확인했습니다. 연결 코드는 캡처에 없습니다.

## 2. JDBC 질의 1

JDBC로 질의하고 결과를 출력하는 5문제입니다.

1. 사용자가 접근할 수 있는 테이블 이름 출력
2. RAM > 24인 PC의 평균 가격
3. 가격 2000 이상인 PC의 가격을 100씩 내리고 바뀐 행 출력
4. 유형이 pc이고 속도 140~190인 모델 수와 최대 가격 (natural join, 집계 함수)
5. RAM이 16인 PC의 제조업체와 평균 가격, 평균 가격 오름차순 (natural join, group by, order by)

3번처럼 데이터를 바꾸는 UPDATE는 `stmt.executeUpdate()`로 실행하고, 결과를 출력할 때만 SELECT를 따로 실행해 `ResultSet`으로 받는다는 점이 포인트였습니다.

## 3. JDBC 질의 2

같은 방식으로 7문제를 더 풀었습니다.

1. CD '8x'이고 RAM ≥ 24인 PC의 제조업체, 모델, 가격
2. 화면 > 11이고 제조업체가 'D' 또는 'G'인 Laptop의 가격 합계
3. HD > 2.4인 PC와 속도 > 130인 Laptop 모델의 총 개수
4. CD '8x'이고 어떤 Laptop보다 빠른 PC의 모델 번호와 가격
5. HD 1GB 이상 Laptop의 속도와 제조업체
6. 모델 2005보다 빠른 PC나 Laptop
7. 'D' 제조업체의 컬러 Printer 모델, 타입, 가격

## 4. Swing 로그인 화면과 PC Store

여기서부터 화면이 붙습니다.

1. 프로그램을 실행하면 로그인 창이 뜨고, 아이디와 비밀번호를 입력해 데이터베이스에 접속합니다. 성공하면 Console에 1절의 연결 문장이 출력됩니다.
2. 로그인 후 PC Store 창이 뜨고, ComboBox에서 항목을 고르면 그 테이블의 데이터를 보여 줍니다. 항목에 Product를 추가해 Product 데이터도 볼 수 있게 했습니다.

캡처에서 확인되는 클래스 구성은 다음과 같습니다. 이벤트 처리와 질의 부분은 캡처에서 접혀 있어 보이지 않습니다.

- `Training_11th implements ActionListener`
- 필드: `JFrame`, `JPanel`, `JLabel("아이디")`, `JLabel("비밀번호")`, `JTextField idInput`, `JPasswordField pwdInput`, `JButton("로그인")`

PC Store 창에서 Product를 고르면 MAKER, MODEL, TYPE 열의 표가 나옵니다(A 1001 pc, A 1002 pc, B 3002 printer …).

## 5. 구매 시 없는 모델 예외 처리

PC Store 창에 구매 기능을 붙이고, 해당 품목에 없는 모델 번호로 구매하면 메시지 창을 띄우는 실습입니다. 화면은 품목 ComboBox(PC), 모델 번호 입력란, 수량 ComboBox, `구매` 버튼, 아래쪽의 목록 표로 이루어집니다.

없는 모델 번호 2222를 입력하고 구매를 누르면 메시지 창이 뜹니다.

```
(이름)님, 입력한 모델명2222은 존재하지 않기 때문에 구매할 수 없습니다.
```

보이는 코드는 창 설정 부분입니다.

```java
frame.setTitle("PC Store");
frame.setSize(400, 300);
panel.setLayout(null);
```

## 6. 탭 UI와 모델 검색

마지막 실습은 PC, Laptop, Printer 탭을 붙이고, 콤보 박스 옆에 모델명을 입력해 찾는 기능을 더하는 것이었습니다. 없는 모델을 입력하면 5절과 같은 메시지 창을 띄웁니다. Product, PC, Laptop, Printer 네 화면과 메시지 창을 캡처해 제출했는데, 그 캡처는 정리 과정에서 옮기지 못해 결과는 남아 있지 않습니다.
