# GrowFlow · 홈페이지형 블로그 디자인 홍보·신청 사이트

그로우플로(GrowFlow)의 블로그 디자인 홍보·신청 사이트입니다. 정적 사이트(Vercel)로 배포하며, 신청서는 Supabase에 저장됩니다.

- **라이브**: https://growflow-design.vercel.app
- `main` 브랜치에 푸시하면 Vercel이 자동으로 다시 배포합니다.
- 경로는 루트 기준 절대경로(`/assets/...`)입니다. 하위 경로에 호스팅하려면 경로를 조정해야 합니다.

## 페이지

| 경로 | 파일 | 내용 |
| --- | --- | --- |
| `/` | `index.html` | 홈(원페이지) — 히어로 · 공통 혜택 · 포트폴리오 · 패키지/옵션 · 진행 과정 · 문의 |
| `/samples/a` | `samples/a/index.html` | A타입 교체형 샘플·조건 |
| `/samples/b` | `samples/b/index.html` | B타입 커스텀형 샘플·조건 |
| `/samples/c` | `samples/c/index.html` | C타입 맞춤형 샘플·조건 |
| `/apply` | `apply/index.html` | 신청 폼 (`?type=A\|B\|C` 로 타입 자동 선택) |

## 가격·조건 (단일 기준)

| 항목 | A 교체형 | B 커스텀형 | C 맞춤형 |
| --- | --- | --- | --- |
| 가격 | 100,000원 | 150,000원 | 250,000원 |
| 기간 | 3일 | 5일 | 7일 |
| 수정 | 1회 | 3회 | 상담 포함 · 수정 협의 (최대 5회) |

옵션: 위젯 개당 5,000원 · GIF 20,000원 · 3D 캐릭터 15,000원 · 일러스트 30,000원 · 완성 썸네일 2장 15,000원 · 미캔·캔바 템플릿 변경 +20,000원.

## 신청 접수 (Supabase)

- 테이블: `public.growflow_design_applies` (RLS 활성, `anon` 은 **INSERT 전용**. SELECT 권한 없음)
- 브라우저는 publishable(anon) 키로 REST `POST` 만 수행합니다. 노션·서비스 키 같은 비밀 값은 프론트엔드에 없습니다.
- 조회는 Supabase 대시보드 Table Editor 또는 키가 필요한 RPC `public.growflow_applies_read(p_key, p_limit)` 로 합니다(키는 서버·운영 문서에만 보관).

## 배포

- Vercel 프로젝트 `growflow-design` (GitHub `dodalog/growflow-design` 연동).
- `vercel.json`: `cleanUrls: true`, `trailingSlash: false` — `/samples/a`, `/apply` 가 확장자 없이 열립니다.
- 이미지: `assets/screens/`(포트폴리오), `assets/samples/{a,b,c}/`(타입별 실제 작업 시안).

## 로컬 확인

```bash
python3 -m http.server 8000
# http://localhost:8000/  ·  /samples/a  ·  /apply?type=B
```
