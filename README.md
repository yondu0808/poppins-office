# 포핀스 비서실

욘두 님의 하루를 한눈에 보는 반응형 대시보드입니다. GitHub Pages로 배포됩니다.

- 라이브: https://yondu0808.github.io/poppins-office/
- 기준 스냅샷: 2026.11.30

## 구성

```
index.html                화면 뼈대 (헤더 · 탭 · 검색 · 히어로 · 파트 카드)
css/style.css             Japandi 크림/베이지 톤 반응형 스타일
js/app.js                 데이터 렌더링, 탭/검색 필터, 3D 맵 핀 이동
data/dashboard.json       대시보드 데이터 (여기만 고치면 화면이 갱신됩니다)
assets/poppins-office-3d.png  3D 오피스 맵 이미지
assets/favicon.svg        파비콘 원본 (SVG)
assets/favicon-32x32.png  탭 아이콘 32×32
assets/apple-touch-icon.png  iOS 홈 화면 아이콘 180×180 (풀블리드)
assets/icon-192.png       Android 홈 화면 아이콘 192×192 (풀블리드)
manifest.webmanifest      웹 앱 매니페스트 (이름·아이콘)
```

파비콘 PNG는 `assets/favicon.svg`를 원본으로 렌더해 만듭니다. 둥근 모서리 타일은 SVG 그대로,
홈 화면 아이콘은 OS가 직접 마스킹하도록 모서리 없는 풀블리드로 렌더합니다.

## 파트와 핀 위치

| 파트 | id | 맵 위 자리 | 핀 좌표 (x%, y%) |
| --- | --- | --- | --- |
| 일정·알림 | `schedule` | 책장 | 74.5, 33.5 |
| 완두·육아 | `baby` | 창가 | 22, 34 |
| 이사·인테리어 | `move` | 러그 | 47, 76 |
| 루틴·혜택 | `routine` | 책상 모니터 | 43, 52.5 |

좌표는 3D 이미지 기준 백분율이라, 핀을 옮기려면 `data/dashboard.json`의
`parts[].pin` 값만 바꾸면 됩니다.

## 데이터 갱신

1. `data/dashboard.json`의 `snapshot`, `updatedAt`, `parts[].items`를 수정합니다.
2. 각 항목 형식:

```json
{
  "when": "12.09 (수)",
  "time": "10:00–11:00",
  "title": "조리원 퇴소",
  "note": "부가 설명 (선택)",
  "badge": "D-9",
  "tone": "plain",
  "progress": { "done": 46, "total": 87 }
}
```

- `tone`: `today` · `soon` · `plain` · `wait` · `done` · `paused` · `deadline` · `routine`
- `badge`, `note`, `time`, `progress`는 선택 항목입니다.
- 히어로의 하이라이트 칩은 `highlights` 배열에서 관리합니다.

## 공개 범위

이 저장소는 공개(public)입니다. 연락처, 상세 주소(동·호수), 이메일, 계좌·카드번호,
로그인·보안 경고 상세는 넣지 않습니다. 일정 제목과 생활 요약만 담습니다.
