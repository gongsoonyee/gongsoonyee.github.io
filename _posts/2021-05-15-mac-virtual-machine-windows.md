---
title: "Mac에서 Windows 구동하기: Virtual Machine 선택과 설정 정리"
date: 2021-05-15
categories: [개발도구]
tags: [macOS, Windows, VirtualMachine, Parallels, UTM]
---

macOS를 메인 개발 환경으로 쓰다 보면 관공서 사이트, 학교/회사 전용 프로그램, Windows 전용 개발 툴 때문에 어쩔 수 없이 Windows가 필요할 때가 생긴다. Boot Camp를 쓸 수 없거나 재부팅 없이 바로 오가고 싶을 때 선택하는 **Virtual Machine(가상머신)** 옵션과 기본 설정 포인트를 정리합니다.

## 1. Mac용 주요 가상머신 비교
| 도구 | 가격 | 특징 | 추천 대상 |
|---|---|---|---|
| **Parallels Desktop** | 유료(구독/일시불) | macOS 통합(Coherence 모드), 성능·편의성 최상 | Windows를 자주 쓰고 시간을 아끼고 싶을 때 |
| **VMware Fusion** | 개인 비상업적 무료 정책 등 변동 확인 필요 | 안정적인 가상화, 스냅샷 기능 우수 | 실무·테스트용 VM을 여러 개 굴릴 때 |
| **UTM** | 무료 (오픈소스) | QEMU 기반, Apple Silicon 지원 | 가끔 Windows나 Linux가 필요할 때 |
| **VirtualBox** | 무료 (오픈소스) | Intel Mac에서 널리 쓰임 (Apple Silicon 지원은 제한적) | Intel Mac 사용자 |

## 2. 설치 전 확인해야 할 것
1. **CPU 아키텍처 확인:** Intel Mac은 `x86_64(x64)` Windows ISO를, Apple Silicon(M 시리즈) Mac은 `ARM64` Windows 이미지를 사용해야 네이티브에 가까운 속도가 나옵니다.
2. **RAM과 디스크 여유 공간:** 호스트(macOS)가 버벅이지 않으려면 최소 16GB RAM 환경에서 VM에 4~8GB 정도를 할당하는 것이 안정적입니다. 디스크는 최소 40~60GB 이상 여유를 확보해 둡니다.

## 3. 설치 후 바로 챙기는 편의 설정
- **게스트 확장 도구(Guest Additions / Parallels Tools) 설치:** 이 도구를 설치해야 화면 해상도 자동 조절, 클립보드 공유, 마우스 자연스러운 이동이 활성화됩니다.
- **공유 폴더 연결:** Mac의 특정 폴더(예: `~/VM_Shared`)만 공유 폴더로 마운트해 두면 파일을 옮기기 편하면서도 호스트 전체 디스크 노출을 막을 수 있습니다.
- **스냅샷(Snapshot) 찍어두기:** Windows 초기 세팅과 필수 프로그램 설치가 끝난 직후 스냅샷을 하나 저장해 두면, 나중에 환경이 꼬였을 때 몇 초 만에 깔끔하게 되돌릴 수 있습니다.
