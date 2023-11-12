---
layout: post
title: "[개발기] Gradio와 LangChain으로 UI·챗봇 만들기"
date: 2023-11-12 12:00:00 +0900
description: "Hugging Face KREW 해커톤 2023에서 Gradio로 BERT 질의응답 데모 UI를 만들고, ChatInterface와 LangChain을 연결해 대화형 AI 튜터 챗봇으로 확장한 과정을 정리했습니다."
categories: [AI]
tags: [Hugging Face, 자연어 처리, Python, LLM]
image: assets/images/2023-11-12-gradio-langchain-chatbot/ai-tutor-bert-demo.png
---

2023년 11월 12일

[Hugging Face KREW Hackathon 2023 : Everyday AI]({{ '/hf-krew-hackathon-2023-aibert/' | relative_url }})에 참가하면서 AI 서비스 데모 UI를 빠르게 구현해야 할 일이 생겼습니다. Python만으로 간편하게 UI를 만들 수 있는 Gradio를 활용했고, 호스팅은 Hugging Face Spaces에 연결해 프로토타입을 완성했습니다.

- 데모: AI_Tutor_BERT (Hugging Face Spaces)
- 모델: [CountingMstar/ai-tutor-bert-model](https://huggingface.co/CountingMstar/ai-tutor-bert-model)

## Gradio와 LangChain 소개

### Gradio란?

인공지능 서비스의 UI를 프로토타입으로 간편하게 만들 수 있는 프레임워크입니다.
Python과 JavaScript를 지원하고, Hugging Face 플랫폼을 중심으로 독자적인 생태계를 갖추고 있어 데모를 빠르게 만들고 배포하기에 적합합니다.

이 글에서는 해커톤에서 처음 구현한 BertForQuestionAnswering 기반 AI 용어 질의응답(AI Tutor) UI를 중심으로 Gradio의 기본 구조를 살펴보고, ChatInterface와 LangChain을 결합해 대화형 AI 튜터 챗봇으로 확장하는 과정을 정리합니다.

## 1. Gradio 기본 구조: BERT 질의응답 UI

Gradio는 React.js에서 컴포넌트를 조합하듯, 제공되는 블록을 쌓고 함수를 이벤트로 연결해 UI를 구성합니다. 먼저 터미널에서 Gradio를 설치합니다.

```bash
pip install gradio
```

### 자주 사용하는 Gradio 컴포넌트

| 컴포넌트             | 설명                                                                              |
| -------------------- | --------------------------------------------------------------------------------- |
| `Interface()`        | 입력·출력 컴포넌트와 추론 함수를 연결해 기본 UI(Clear, Submit 포함)를 빠르게 생성 |
| `Blocks()`           | 자유로운 레이아웃을 구성할 수 있는 최상위 컨테이너                                |
| `Row()` / `Column()` | 내부 블록을 가로(Row) 또는 세로(Column)로 배치                                    |
| `Markdown()`         | 입력한 문자열을 마크다운 문법으로 렌더링                                          |
| `Textbox()`          | 텍스트 입력·출력 칸 (HTML의 `<input>` / `<textarea>`와 유사)                      |
| `Button()`           | 클릭할 수 있는 버튼                                                               |
| `Chatbot()`          | 채팅 화면 컴포넌트                                                                |
| `State()`            | Gradio 내부에서 상태를 유지할 변수 객체                                           |
| `queue()`            | 요청을 순차적으로 처리할 큐 정의                                                  |
| `launch()`           | 로컬(127.0.0.1)에서 실행, `share=True`이면 임시 외부 접속 링크 생성               |

### 해커톤 적용 예제: 문맥 기반 Extractive QA

![AI_Tutor_BERT 실행 화면: 왼쪽에 context·question 입력창과 Clear·Submit 버튼, 오른쪽에 output 답변창]({{ '/assets/images/2023-11-12-gradio-langchain-chatbot/ai-tutor-bert-demo.png' | relative_url }})

처음 구현한 프로토타입은 Hugging Face Transformers의 `BertForQuestionAnswering`을 활용한 추출형 질의응답(Extractive QA) 봇이었습니다. 인공지능 관련 지문(context)과 용어 질문(question)을 입력하고 Submit을 누르면, BERT 모델이 지문 안에서 정답의 시작·끝 토큰 위치를 예측해 오른쪽 output 영역에 보여 줍니다.

실제 입출력 예시는 다음과 같습니다.

- **context:** A large language model (LLM) is a type of language model notable for its ability to achieve general-purpose language understanding and generation. LLMs acquire these abilities by using massive amounts of data to learn billions of parameters during training and consuming large computational resources during their training and operation.[1] LLMs are artificial neural networks (mainly transformers[2]) and are (pre-)trained using self-supervised learning and semi-supervised learning.
- **question:** What is large language model?
- **output:** a large language model ( llm ) is a type of language model notable for its ability to achieve general - purpose language understanding and generation.

이런 2-입력(context, question), 1-출력(output) 구조는 `BertForQuestionAnswering` 모델과 `gr.Interface`를 연결하면 몇 줄의 코드로 구현할 수 있습니다.

```python
import gradio as gr
import torch
from transformers import AutoTokenizer, BertForQuestionAnswering

# 사전 학습된 AI Tutor BERT QA 모델 및 토크나이저 로드
model_name = "CountingMstar/ai-tutor-bert-model"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = BertForQuestionAnswering.from_pretrained(model_name)

def answer_question(context: str, question: str) -> str:
    inputs = tokenizer(question, context, return_tensors="pt", truncation=True)
    with torch.no_grad():
        outputs = model(**inputs)

    # 정답 구간의 시작(start)과 끝(end) 인덱스 추출
    answer_start = torch.argmax(outputs.start_logits)
    answer_end = torch.argmax(outputs.end_logits) + 1

    # 토큰을 문자열로 복원
    answer_tokens = inputs["input_ids"][0][answer_start:answer_end]
    return tokenizer.convert_tokens_to_string(tokenizer.convert_ids_to_tokens(answer_tokens))

demo = gr.Interface(
    fn=answer_question,
    inputs=[
        gr.Textbox(label="context", lines=6, placeholder="인공지능 관련 지문(문맥)을 입력하세요."),
        gr.Textbox(label="question", placeholder="궁금한 AI 용어에 대해 질문하세요.")
    ],
    outputs=gr.Textbox(label="output"),
    examples=[
        [
            "A large language model (LLM) is a type of language model notable for its ability to achieve general-purpose language understanding and generation. LLMs acquire these abilities by using massive amounts of data to learn billions of parameters during training and consuming large computational resources during their training and operation.[1] LLMs are artificial neural networks (mainly transformers[2]) and are (pre-)trained using self-supervised learning and semi-supervised learning.",
            "What is large language model?"
        ]
    ]
)

demo.launch()
```

`Blocks`로 레이아웃을 직접 꾸미고 싶다면, 위의 `answer_question` 함수를 그대로 연결해 `Row`와 `Column`으로 구성하면 됩니다.

```python
with gr.Blocks() as iface:
    gr.Markdown("## AI Tutor: 인공지능 용어 질의응답")
    with gr.Row():
        with gr.Column():
            context_in = gr.Textbox(label="context", lines=6, placeholder="지문(문맥)을 입력하세요.")
            question_in = gr.Textbox(label="question", placeholder="질문을 입력하세요.")
            with gr.Row():
                clear_btn = gr.Button("Clear")
                submit_btn = gr.Button("Submit", variant="primary")
        with gr.Column():
            output_box = gr.Textbox(label="output", lines=4)

    submit_btn.click(fn=answer_question, inputs=[context_in, question_in], outputs=output_box)
    clear_btn.click(fn=lambda: ("", "", ""), inputs=None, outputs=[context_in, question_in, output_box])

iface.launch()
```

## 2. ChatInterface로 대화형 UI 확장

단발성 BERT 질의응답에서 나아가 연속 대화가 가능한 챗봇으로 확장하려면 `ChatInterface` 컴포넌트를 쓰면 됩니다. `Blocks` 안에 컴포넌트를 하나하나 쌓고 이벤트 리스너를 연결할 필요 없이, 챗봇 화면·입력창·버튼·예시 질문·추가 입력을 파라미터로 한 번에 설정할 수 있습니다.

### ChatInterface 주요 옵션

| 옵션                | 설명                                              |
| ------------------- | ------------------------------------------------- |
| `fn`                | 사용자가 메시지를 보낼 때 호출되는 콜백 함수      |
| `chatbot`           | 채팅 화면(`gr.Chatbot`) 커스터마이징              |
| `textbox`           | 메시지 입력창(`gr.Textbox`) 커스터마이징          |
| `title`             | 챗봇 상단 제목                                    |
| `description`       | 제목 아래에 표시되는 설명                         |
| `theme`             | UI 디자인 테마 (예: `"soft"`, `gr.themes.Soft()`) |
| `examples`          | 클릭해서 바로 테스트할 수 있는 예시 질문 목록     |
| `retry_btn`         | 마지막 질문을 다시 보내는 버튼 텍스트             |
| `undo_btn`          | 이전 대화를 취소하는 버튼 텍스트                  |
| `clear_btn`         | 전체 채팅 기록을 지우는 버튼 텍스트               |
| `additional_inputs` | 추가 입력 컴포넌트 (예: 참고 지문, System Prompt) |

## 3. LangChain으로 GPT-3.5 연결

대화형 AI 튜터에 LLM을 연결하기 위해 LangChain을 설치합니다.

```bash
pip install langchain
```

Gradio가 넘겨주는 `history`를 LangChain의 메시지 객체(`SystemMessage`, `HumanMessage`, `AIMessage`) 형식으로 바꿔 전달합니다. `additional_inputs`에 참고 지문(context)을 넣으면, 그 문맥을 바탕으로 AI 용어를 설명하고 꼬리 질문에도 답하는 챗봇이 완성됩니다.

```python
import os
import gradio as gr
from langchain.chat_models import ChatOpenAI
from langchain.schema import AIMessage, HumanMessage, SystemMessage

# OpenAI API 키 설정
os.environ["OPENAI_API_KEY"] = "..."

# GPT-3.5 모델 로드 (temperature는 답변의 창의성·자유도 조절)
llm = ChatOpenAI(temperature=0.3, model="gpt-3.5-turbo-0613")

def response(message, history, context_text):
    history_langchain_format = [
        SystemMessage(
            content=(
                "당신은 친절한 AI 튜터입니다. "
                "아래 지문(context)을 참고해 사용자의 AI 용어 질문에 명확하게 답변하세요.\n\n"
                f"[Context]\n{context_text}"
            )
        )
    ]
    for human, ai in history:
        history_langchain_format.append(HumanMessage(content=human))
        history_langchain_format.append(AIMessage(content=ai))
    history_langchain_format.append(HumanMessage(content=message))

    gpt_response = llm(history_langchain_format)
    return gpt_response.content

gr.ChatInterface(
    fn=response,
    textbox=gr.Textbox(placeholder="궁금한 AI 용어를 물어보세요...", container=False, scale=7),
    chatbot=gr.Chatbot(height=600),
    title="AI Tutor 챗봇",
    description="인공지능 관련 지문(Context)을 입력하고 용어에 대해 질문해 보세요.",
    theme="soft",
    examples=[
        ["What is large language model?"],
        ["Self-supervised learning과 Semi-supervised learning의 차이는 무엇인가요?"],
        ["LLM 학습에 왜 많은 컴퓨팅 리소스가 필요한가요?"]
    ],
    retry_btn="다시보내기 ↩",
    undo_btn="이전챗 삭제 ❌",
    clear_btn="전챗 삭제 💫",
    additional_inputs=[
        gr.Textbox(
            label="Context (참고 지문)",
            lines=5,
            value="A large language model (LLM) is a type of language model notable for its ability to achieve general-purpose language understanding and generation. LLMs acquire these abilities by using massive amounts of data to learn billions of parameters during training and consuming large computational resources during their training and operation. LLMs are artificial neural networks (mainly transformers) and are (pre-)trained using self-supervised learning and semi-supervised learning."
        )
    ]
).launch()
```

위 코드로 구성한 화면은 아래와 같은 형태입니다. 상단 챗봇 창에서 대화를 이어 가고, 입력창 아래에 직접 이름 붙인 버튼 세 개와 예시 질문이 배치되며, `Additional Inputs`를 펼치면 참고 지문(Context)을 수정할 수 있습니다.

![AI Tutor 챗봇 ChatInterface 화면 구성 예시: 챗봇 창, 입력창, 다시보내기·이전챗 삭제·전챗 삭제 버튼, 예시 질문, Context 입력란]({{ '/assets/images/2023-11-12-gradio-langchain-chatbot/gpt35-chatinterface.png' | relative_url }})

## 4. [응용] LangChain Agent 연동과 예외 처리

단순 LLM 호출에서 나아가 검색 도구나 외부 지식베이스와 연동된 LangChain `AgentExecutor`를 연결하고, 최근 대화 기록만 유지(`chat_history[-2:]`)하면서 `try-except`로 예외 처리를 더하면 실제 서비스에 더 가까운 AI 튜터로 확장할 수 있습니다.

```python
from typing import List, Tuple
import gradio as gr
from langchain.schema import AIMessage, HumanMessage

def answer_invoke(message: str, history: List[Tuple[str, str]]) -> str:
    try:
        # 채팅 기록을 LangChain 메시지 형식으로 변환
        chat_history = []
        for human, ai in history:
            chat_history.append(HumanMessage(content=human))
            chat_history.append(AIMessage(content=ai))

        # agent_executor로 응답 생성 (최근 2개의 메시지 기록만 활용)
        response = agent_executor.invoke({
            "input": message,
            "chat_history": chat_history[-2:]
        })

        return response["output"]
    except Exception as e:
        print(f"Error occurred: {str(e)}")
        return "죄송합니다. 응답을 생성하는 동안 오류가 발생했습니다. 다시 시도해 주세요."

example_questions = [
    "What is large language model?",
    "Transformer 아키텍처의 핵심 개념을 쉽게 설명해 주세요.",
    "BERT와 GPT 모델의 주요 차이점은 무엇인가요?",
    "Self-supervised learning이 LLM 학습에서 어떤 역할을 하나요?"
]

demo = gr.ChatInterface(
    fn=answer_invoke,
    title="AI Tutor 어시스턴트",
    description="인공지능 논문, 용어, 개념 관련 질문에 답변해 드립니다.",
    examples=example_questions,
    theme=gr.themes.Soft()
)

demo.launch()
```

## 마치며

Hugging Face KREW Hackathon 2023 : Everyday AI를 계기로, BertForQuestionAnswering 기반의 간단한 QA 봇에서 시작해 Gradio와 LangChain으로 대화형 AI 튜터까지 확장하고 Hugging Face Spaces에 배포하는 과정을 정리해 보았습니다.

짧은 해커톤 기간 동안에 Gradio를 통해 프레임워크로 부가적인 개발 부담을 줄이고, 그렇게 확보한 시간을 모델 개발쪽에 집중할 수 있었다는 점이 크게 와닿았습니다.
