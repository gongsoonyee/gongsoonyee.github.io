---
cover: "[운영체제론] 운영체제"
layout: post
title: "[운영체제론] 6차_Simple Shell"
date: 2021-04-01 14:00:00 +0900
description: "운영체제론 6차. fork·execvp·waitpid로 간단한 UNIX 쉘을 구현한 과제5를 기록했습니다. 포그라운드·백그라운드 실행과 실행 결과를 정리했습니다."
categories: [ Study ]
tags: [ 대학교, 운영체제, 리눅스, C ]
image: assets/images/2021-04-01-operating-system-06-simple-shell/simple-shell-run.png
---

2021년 4월 1일 · @gongsoonyee

6차 실습 주제는 4차 끝에 예고된 **UNIX 쉘과 History 기능 구현**입니다. 이번 글은 과제 구현을 중심으로 정리합니다.

## 1. 과제5: 간단한 UNIX 쉘

사용자 입력을 받아 명령을 실행하는 간단한 쉘(`simple_shell.c`)을 구현하고 보고서와 함께 제출했습니다. 입력한 명령을 다시 불러오는 History 기능은 이번 구현에 넣지 못했습니다.

쉘은 `my_shell> ` 프롬프트를 띄우고 다음 순서로 동작합니다.

1. `fgets`로 한 줄을 읽고 끝의 개행을 지웁니다. 빈 줄이면 아무것도 하지 않고 다시 프롬프트를 띄웁니다.
2. `strtok`으로 공백 기준으로 잘라 `args` 배열을 만듭니다(마지막은 `NULL`).
3. 첫 단어가 `exit`이면 루프를 빠져나와 종료합니다.
4. 마지막 단어가 `&`이면 백그라운드 실행으로 표시하고 `args`에서 지웁니다.
5. `fork()`로 자식을 만들고, 자식은 `execvp(args[0], args)`로 명령을 실행합니다. 부모는 포그라운드면 `waitpid`로 자식이 끝날 때까지 기다리고, 백그라운드면 기다리지 않고 바로 다음 프롬프트로 돌아갑니다.

```c
fgets(input, MAX_LEN, stdin);
input[strlen(input)-1] = '\0';
if (*input == '\0') goto null_input;

args[0] = strtok(input, " ");
int i = 0;
while (args[i] != NULL) {
    i++;
    args[i] = strtok(NULL, " ");
}
if (strcmp(args[0], "exit") == 0) break;
if (strcmp(args[i-1], "&") == 0) { background = 1; args[i-1] = NULL; }

pid_t pid = fork();
if (pid == 0) {
    execvp(args[0], args);
} else if (pid > 0) {
    if (background == 0) {
        printf("waiting for a child, not a background process\n");
        waitpid(pid, &status, 0);
        printf("child process complete\n");
    } else {
        printf("background process\n");
        background = 0;
    }
}
```

실행해 보면 빈 줄 입력이 무시되고, `ls -l`과 `pwd`는 "waiting for a child ..." → 명령 출력 → "child process complete" 순서로 끝났습니다. `ls -l &`는 "background process"가 먼저 찍힌 뒤 프롬프트가 다시 뜨고, 그 뒤에 `ls`의 출력이 섞여 나왔습니다. 부모가 자식을 기다리지 않기 때문입니다. 마지막으로 `exit`를 입력해 원래 터미널로 돌아왔습니다.

![simple_shell 실행 결과: 빈 줄 입력, ls -l, ls -l &, pwd, exit]({{ '/assets/images/2021-04-01-operating-system-06-simple-shell/simple-shell-run.png' | relative_url }})
