---
title: "MLOps 핵심 도구 정리: MLflow & Databricks"
date: 2024-02-19
categories: [AI/ML]
tags: [MLflow, Databricks, MLOps, 실험관리]
---

모델 실험이 몇십 번씩 쌓이기 시작하면 엑셀이나 파일명(`model_v3_final_real.pt`)으로 하이퍼파라미터와 성능을 관리하는 데 한계가 온다. 이를 체계화해 주는 오픈소스 **MLflow**와 이를 만든 **Databricks** 플랫폼의 핵심 개념을 정리합니다.

## 1. MLflow의 4가지 핵심 구성 요소
1. **MLflow Tracking:** 실험별 파라미터(lr, batch size 등), 메트릭(loss, F1), 아티팩트(가중치, 혼동행렬 이미지)를 기록하고 웹 UI로 비교합니다.
2. **MLflow Models:** PyTorch, scikit-learn, XGBoost 등 프레임워크에 상관없이 표준 포맷으로 모델을 패키징해 재현성과 서빙을 쉽게 만듭니다.
3. **MLflow Model Registry:** 모델 버전 관리와 스테이지/별칭(예: `@staging`, `@champion`) 전환을 중앙에서 통제합니다.
4. **MLflow Projects / Evaluate:** 코드 실행 환경 패키징 및 LLM/ML 모델 평가 기능.

### 간단한 Tracking 코드 예시
```python
import mlflow

mlflow.set_experiment("baseline-exp")

with mlflow.start_run(run_name="rf-depth-10"):
    mlflow.log_param("max_depth", 10)
    mlflow.log_metric("f1_score", 0.874)
    # mlflow.sklearn.log_model(model, "model")
```

## 2. Databricks와 레이크하우스(Lakehouse)
- **Databricks**는 Apache Spark 창시자들이 설립한 데이터·AI 플랫폼으로, 데이터 레이크(저렴한 대용량 스토리지)와 데이터 웨어하우스(ACID 트랜잭션·SQL 성능)의 장점을 결합한 **Lakehouse** 아키텍처를 제공합니다.
- **Delta Lake:** 객체 스토리지(S3 등) 위에서 트랜잭션, 타임 트래블(과거 버전 조회), 스키마 관리를 지원합니다.
- **Unity Catalog:** 데이터와 AI 모델의 접근 권한·계보(Lineage)를 통합 거버넌스로 관리합니다.

## 3. 함께 쓸 때의 시너지
Databricks 환경에는 **Managed MLflow**가 기본 통합되어 있어, 노트북에서 실험을 돌리면 자동으로 Tracking과 Model Registry에 기록되고 바로 서빙 엔드포인트로 연결할 수 있습니다. 소규모 팀이라면 오픈소스 MLflow 서버만 Docker로 띄워 시작하는 것도 충분히 가볍고 실용적입니다.
