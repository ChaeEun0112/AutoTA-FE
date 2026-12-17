# AutoTA FE

AutoTA는 프로그래밍 과제를 자동으로 채점하는 서비스입니다. 이 레포는 웹 화면(FE)으로, 로그인·학생·교수·관리자 화면을 제공하고 서버 API와 연결되어 동작합니다.

- 로그인·학생 화면: 김채은
- 교수·관리자 화면: 박은아

## 프로젝트 문서

- 팀 노션: [AutoTA](https://app.notion.com/p/AutoTA-3d8606cfd1b080d19e55e8d4c212b502?source=copy_link) (기획서, 기능 명세서, API 명세서, 화면별 담당자와 진행 현황)
- 디자인: [AutoTA Figma Make](https://www.figma.com/make/OlfzBPA1OLLboDl6eOhRVD/AutoTA-Design)
- GitHub 조직: [pproject-AutoTA](https://github.com/pproject-AutoTA) (`FE`, `server`)

## 기술 스택

| 구분      | 사용                                                         |
| --------- | ------------------------------------------------------------ |
| 빌드      | Vite 5                                                       |
| UI        | React 18 + TypeScript 5                                      |
| 라우팅    | react-router-dom 6                                           |
| 스타일    | Tailwind CSS 4 (`@tailwindcss/vite`, 디자인 토큰은 `@theme`) |
| 아이콘    | lucide-react (stroke 1.75)                                   |
| 코드 표시 | highlight.js                                                 |
| 폰트      | Noto Sans KR (400 / 500 / 700), JetBrains Mono               |
| 서버 통신 | 브라우저 `fetch` (별도 라이브러리 없음)                      |

## 시작하기

```bash
git clone https://github.com/pproject-AutoTA/FE.git
cd FE
npm install
cp .env.example .env    # Windows PowerShell: Copy-Item .env.example .env
# .env에 서버 주소를 적은 뒤
npm run dev
```

실행 후 `http://localhost:5173/login`에서 시작합니다. 없는 주소는 로그인 화면으로 이동합니다.

```bash
npm run build       # 배포용 빌드 (타입 검사 포함)
npm run typecheck   # 타입 검사만
```

### 서버 주소 설정

서버 주소는 `.env`의 `VITE_API_BASE_URL`에 적습니다. `.env.example`은 값이 비어 있으므로 연결할 서버 주소를 직접 적어야 합니다.

```
VITE_API_BASE_URL=http://localhost:8080
```

- 모든 요청은 이 주소의 `/api/v1` 아래로 보냅니다.
- `.env`, `.env.local`은 커밋하지 않습니다. (`.gitignore`에 등록되어 있습니다.) 값을 바꾼 뒤에는 `npm run dev`를 다시 실행합니다.
- 개발 서버(dev)에 연결할 때의 주소는 BE 담당에게 받아 `.env.local`에 적습니다.
- 서버가 화면 주소를 CORS로 허용해야 합니다. 서버(`develop`)는 `http://localhost:3000`, `http://localhost:5173`과 배포 화면 `https://autota-one.vercel.app`만 허용하므로, 로컬에서 확인할 때는 `npm run dev`로 띄운 화면(`localhost:5173`)을 씁니다. Vercel 미리보기 주소는 허용되지 않습니다.
- 테스트 계정, 참여 코드 같은 값은 코드나 문서에 적지 않고 BE 담당에게 따로 받습니다.

## 화면 주소

로그인이 필요한 화면은 로그인하지 않으면 로그인 화면으로 이동하고, 다른 역할의 주소로 들어가면 본인 역할의 첫 화면으로 이동합니다. 주소는 `src/routes.ts`의 `ROUTES`에 모여 있고, 라우트는 `src/main.tsx`에서 등록합니다.

| 주소                                   | 화면                                         |
| -------------------------------------- | -------------------------------------------- |
| `/login`                               | 학생·교수 로그인                             |
| `/admin/login`                         | 시스템 관리자 로그인                         |
| `/forgot-password`                     | 비밀번호 찾기 (서버 API 없음)                |
| `/contact-admin`                       | 관리자에게 문의 (서버 API 없음)              |
| `/student`                             | 학생 홈                                      |
| `/student/join`                        | 수업 참여                                    |
| `/student/problems`                    | 문제 목록                                    |
| `/student/submit`                      | 코드 제출 (`?problem=문제ID`로 문제 선택)    |
| `/student/results`                     | 제출 및 채점 결과 목록                       |
| `/student/results/:submissionId`       | 채점 결과 상세                               |
| `/student/guide`                       | 학생 이용 가이드                             |
| `/professor`                           | 교수 홈                                      |
| `/professor/classes`                   | 수업 관리 (수업 생성, 과제 등록)             |
| `/professor/problems`                  | 문제 목록                                    |
| `/professor/problems/new`              | 문제 만들기                                  |
| `/professor/problems/:problemKey/edit` | 문제 수정                                    |
| `/professor/review`                    | 채점 검토 (제출 상세, 점수 조정)             |
| `/professor/scores`                    | 점수 공개 (즉시·예약)                        |
| `/professor/guide`                     | 교수 이용 가이드                             |
| `/professor/notices`                   | 교수 공지 (임시 데이터)                      |
| `/admin`                               | 시스템 운영 현황 (큐 처리 현황, 채점 실패 이력) |

## 폴더 구조

```
src/
├─ main.tsx                  # 진입점, 라우터, ToastProvider
├─ routes.ts                 # 화면 주소 상수 (ROUTES)
├─ features.ts               # 기능 켜기·끄기(FEATURES)
├─ resourcePolicy.ts         # 문제의 시간·메모리 제한 범위와 기본값
├─ styles/tailwind.css       # Tailwind 불러오기 + @theme (색, 글꼴, 둥글기, 그림자, 애니메이션)
├─ api/                      # 서버 연동
│  ├─ client.ts              # 공통 요청 함수(request), 토큰 자동 첨부, 오류 문구(errorMessage)
│  ├─ types.ts               # 공통 응답 객체와 API 응답 타입
│  ├─ useLoad.ts             # 화면이 열릴 때 데이터를 불러오는 훅 (데이터·에러·로딩)
│  ├─ auth / courses / enrollments / problems / submissions / runs / away.ts   # 학생 기능
│  ├─ professorCoursesApi / professorCourseAssignmentsApi / professorProblemRegistrationApi
│  │  professorProblemDetailsApi / professorSubmissionsApi / judgePackagesApi.ts   # 교수 기능
│  ├─ admin.ts               # 관리자 운영 현황, 채점 실패 목록
│  └─ inspectionPolicy.ts    # 학습 범위 검사 정책 타입
├─ auth/                     # 로그인 상태: storage.ts(토큰·사용자 저장), RequireAuth.tsx(역할별 접근 제어), home.ts(역할별 첫 화면)
├─ pages/
│  ├─ auth/                  # Login, AdminLogin, ForgotPassword, ContactAdmin
│  ├─ student/               # 학생 화면
│  │  ├─ StudentLayout.tsx   # 공통 틀 (사이드바, 상단바, 알림 패널, 로그아웃)
│  │  ├─ StudentHome / StudentJoin / StudentProblems / StudentSubmit
│  │  ├─ StudentResults / StudentResultDetail / StudentGuide
│  │  ├─ courseData.ts       # 내 수업 + 과제·문제 목록을 화면용 목록으로 합침
│  │  ├─ useCodeRun.ts / RunResultPanel.tsx   # 제출 전 코드 실행
│  │  ├─ useFullscreenGuard.ts / useActivityTracker.ts   # 전체 화면 풀이·이탈 기록, 제출 과정 기록
│  │  ├─ examRules.ts        # 문제·과제 응답의 응시 제한 설정을 화면 규칙으로 합침
│  │  └─ format.ts           # 서버 값(상태, 판정, 시각)을 화면 표시용으로 바꾸는 함수
│  ├─ professor/             # 교수 화면
│  │  ├─ ProfessorHome / ProfessorClasses / ClassAssignmentDetails   # 홈, 수업 관리, 과제 등록·상세
│  │  ├─ ProfessorProblems / ProblemEditor / InspectionPolicyEditor  # 문제 목록, 문제 만들기·수정, 학습 범위 검사 정책
│  │  ├─ GradingReview / GradingReviewStudent / GradingReviewView    # 채점 검토
│  │  ├─ ScoreRelease.tsx    # 점수 공개
│  │  └─ ProfessorGuide / ProfessorNotices
│  └─ admin/                 # AdminHome(운영 현황), AdminLayout
└─ components/
   ├─ layout/                # 화면 뼈대: AppShell, AuthLayout, Sidebar, Topbar, PageHeader ...
   ├─ ui/                    # 범용 UI: Button, FormField, Select, Card, DataTable, Pagination, Toast ...
   └─ domain/                # 채점 서비스 전용: CodeEditor, ScoreDisplay, VerdictBadge, FlagCard ...
```

한 파일에 컴포넌트 하나를 두고, 각 폴더의 `index.ts`가 `export * from "./X"`로 다시 내보냅니다. 따라서 어디서든 아래처럼 불러올 수 있습니다. (예외: `ProgressStepper`는 `Stepper.tsx`에 같이 있습니다.)

```tsx
import { Button, Card, ScoreDisplay } from "../components";
```

## 디자인 기준

- 디자인 원본: [AutoTA Figma Make](https://www.figma.com/make/OlfzBPA1OLLboDl6eOhRVD/AutoTA-Design)
- 색, 글꼴, 둥글기, 그림자, 애니메이션은 `src/styles/tailwind.css`의 `@theme`에서만 정의하고, 컴포넌트와 화면은 Tailwind 유틸리티 클래스로만 작성합니다. 별도 CSS 파일은 만들지 않습니다. (일부 연한 배경색과 크기는 시안에 맞춰 `bg-[#F9FBFF]`, `rounded-[14px]`처럼 값으로 직접 지정한 곳이 있습니다.)
- 주요 색: 네이비 `#123B70`(사이드바), 파랑 `#1D6FF2`(포인트), 배경 `#F5F7FB`.
- 주요 크기: 사이드바 384px, 상단바 105px, 버튼 sm 42 / md 56 / lg 64, 입력창 58px, 카드 모서리 20px.
- 상태 색은 성공 초록, 오류 빨강, FLAG 주황, 안내 파랑, 보라, 중립 회색으로 나눠 씁니다.
- Tailwind의 기본 초기화(preflight)는 쓰지 않습니다. 버튼·입력창처럼 브라우저 기본 모양이 남는 요소는 컴포넌트에서 테두리와 여백을 직접 지정합니다.

## 컴포넌트

컴포넌트별 모습은 `docs/screenshots`의 화면 캡처와 실제 화면에서 확인합니다.

| 분류                | 주요 컴포넌트                                                                                                                  |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Form                | Button, 텍스트 입력·영역, 입력창 + 버튼, Select, `DateTimePicker`, 체크박스, 토글, 라디오 그룹, `SelectCard`, `TagInput`        |
| Overlay & Feedback  | `ConfirmModal`, `Modal`, 토스트, 배너, 알림 패널, 오류 메시지, 스켈레톤, 빈 상태                                               |
| Navigation & Layout | 사이드바(`SidebarHelpCard` 포함), `Topbar`, `PageHeader`, 탭, `Stepper`·`ProgressStepper`, `NumberedSteps`, `AuthLayout`        |
| Data Display        | 카드, `StatCard`, 배지, 판정 배지(AC / WA / TLE / MLE / RE / SKIPPED / FLAG), 제출 상태 배지, `ScoreDisplay`, `DataTable`(기본·로딩·빈 상태·오류), `Pagination`, `DonutChart` |
| Domain              | `CodeEditor`(FLAG 줄 강조), 읽기 전용 코드 블록, FLAG 카드, 허용 범위 카드, 테스트케이스 그룹 카드, `ScoreBreakdown`, 제출 이력, 수업 코드 박스 |

`AuthLayout`은 로그인 화면, `Pagination`은 목록 화면, `ProgressStepper`·`Modal`은 교수 화면에서 확인합니다. 새 컴포넌트를 만들면 해당 폴더의 `index.ts`에서 내보냅니다.

## 학생 화면 동작

- **로그인과 접근 제어**: 로그인하면 서버가 준 역할의 첫 화면으로 이동합니다. "로그인 상태 유지"를 체크하면 `localStorage`, 아니면 `sessionStorage`에 토큰과 사용자 정보를 저장합니다. 로그아웃은 서버 API가 없어서 저장된 값을 지우고 로그인 화면으로 이동합니다. 토큰이 만료되면(`AUTH-002` 등) 저장값을 지우고 로그인 화면으로 이동합니다. 입력 형식 오류(`COMMON-400`)는 입력창별로, 이메일·비밀번호 불일치(`AUTH-003`)는 하나의 메시지로 안내합니다.
- **수업 참여**: 참여 코드를 입력하면 수업에 참여합니다. 잘못된 코드나 이미 참여한 수업은 입력창 아래에 안내합니다.
- **문제 조회·제출**: `?problem=문제ID`로 문제 설명, 공개 테스트케이스, 제출 이력을 보여 주고, 마감 후이거나 재제출이 막힌 문제는 제출 버튼을 비활성화합니다. 임시 저장은 서버 API가 없어서 브라우저에 저장합니다.
- **코드 실행**: 편집기 아래 "코드 실행"으로 제출 전에 공개 테스트케이스로 코드를 돌려 봅니다. 요청(`POST /problems/{id}/runs`) 뒤 결과를 2초마다 조회하고, 케이스별 판정·실행 시간·입력·기대 출력·내 출력·에러 메시지를 보여 줍니다. 서버가 5초에 한 번만 받아서 요청 뒤 5초 동안 버튼을 막고, 150초가 지나면 조회를 멈추고 안내합니다. 실행은 제출 이력과 성적에 남지 않습니다. `FEATURES.run`으로 켜고 끕니다.
- **응시 제한(과제 설정)**: 교수가 과제마다 정한 전체 화면 필수·붙여넣기 차단·과정 기록 수집(`fullscreenRequired`, `pasteBlocked`, `activityLogged`)을 따릅니다. 문제 상세 응답의 값을 우선하고, 없으면 과제 목록 응답의 값을 씁니다. 둘 다 없으면 "과제의 제출 정책을 확인할 수 없어요" 안내를 보여 줍니다.
  - 전체 화면 필수 과제는 전체 화면이 아니면 문제와 편집기가 가려지고, 해제하면 배너로 알립니다.
  - 이탈(탭 숨김·창 이탈)은 횟수와 시간을 화면에 보여 주고, 전체 화면 필수 또는 과정 기록이 켜진 과제에서는 서버(`POST /problems/{id}/away-events`)에도 보냅니다(`FEATURES.awayReport`). 두 설정이 모두 꺼진 과제는 기록하지 않습니다.
  - 붙여넣기 차단이 켜진 과제는 편집기 밖에서 복사한 글을 붙여넣을 수 없고, 문제 영역의 복사·우클릭도 막습니다.
  - 점수에는 반영하지 않고 교수에게 참고용으로만 보입니다.
- **과정 기록**: 과정 기록 수집이 켜진 과제는 제출할 때 입력 시간, 입력·삭제 글자 수, 붙여넣기 시도 등 여덟 값(`activity`)을 함께 보냅니다.
- **채점 결과**: 대기·채점 중이면 2초마다 다시 조회하고 끝나면 멈춥니다. 연결이 끊기면 4초마다 다시 시도하고, 1분이 지나도 채점 중이면 지연 안내를 보여 줍니다. 마감 후에는 비공개 케이스도 "입출력 보기"로 펼칠 수 있습니다.
- **공지·알림**: 서버 API가 없어서 학생 화면에는 두지 않았습니다. (상단바 알림도 숨김)

## 교수 화면 동작

- **수업·과제 등록**: 수업 관리에서 수업을 만들면 학생 참여 코드가 생깁니다. 과제 등록은 제목·마감과 함께 응시 제한(전체 화면 필수, 붙여넣기 차단, 과정 기록 수집)을 정해 저장하며, 저장한 값이 학생 화면의 응시 제한으로 이어집니다.
- **문제 만들기**: 과제에 문제를 등록합니다. 채점 방식은 입출력 비교(STDIO)와 테스트 파일(PYTEST) 중에서 고르고, 시간·메모리 제한은 `resourcePolicy.ts` 범위 안에서 정합니다. PYTEST를 고르면 공개·비공개 테스트 코드(`publicTestCode`, `hiddenTestCode`)를 직접 입력해 보냅니다. 서버의 pytest 채점은 `develop`에 머지되었고, 개발 서버 반영 여부는 BE 담당에게 확인합니다. PYTEST 문제는 서버가 제출 전 코드 실행을 지원하지 않아(`RUN-003`) 학생 화면에서 "코드 실행"을 누르면 안내 문구가 나옵니다. 사용 가능한 패키지는 `GET /judge-packages`로 보여 줍니다. 학습 범위 검사 정책(`InspectionPolicyEditor`)은 아직 서버로 보내지 않고 브라우저에 저장합니다.
- **채점 검토**: 수업·과제·문제를 고르면 학생별 제출 목록이 나오고, 제출 상세에서 코드, 케이스별 결과, 과정 기록, 의심 라벨, 이탈 요약을 확인합니다. 점수 조정은 점수(0~100, 소수 둘째 자리까지)와 사유(500자 이하)를 입력해 저장합니다.
- **점수 공개**: 과제 단위로 즉시 공개하거나 시각을 정해 예약합니다. 공개 전에는 학생 화면에 "공개 전"으로 보입니다.

## 관리자 화면 동작

시스템 운영 현황(`/admin`)에서 큐 처리 현황과 채점 실패 이력(20건씩 페이지 이동)을 봅니다. 불러오지 못하면 오류 안내를 보여 줍니다. 사용자·권한 관리처럼 서버에 없는 기능은 만들지 않았습니다.

## 서비스 규칙을 코드에 넣은 부분

- **점수 숨김**: `ScoreDisplay`가 점수 노출을 한곳에서 처리합니다. 교수가 공개하기 전에는 점수가 전달되어도 숫자를 그리지 않고 "공개 전"으로 표시하고, 미제출이면 "—"로 표시합니다.
- **비공개 테스트케이스**: 마감 전에는 통과 개수로만 알려 주고 입력·정답은 그리지 않습니다. 마감 후에는 서버가 입출력까지 내려 주므로 펼쳐 볼 수 있습니다. 공개 케이스는 항상 입력·기대 출력·실제 출력을 보여 줍니다.
- **마감 판정**: 화면의 마감 표시는 안내용이고 실제 판정은 서버가 합니다. 서버 시각은 Asia/Seoul 기준에 오프셋이 없어서 `format.ts`의 `parseKst`로 읽습니다.
- **FLAG**: 허용되지 않은 요소를 사용한 경우의 표시입니다. 주황색으로 보여 주며 점수는 자동으로 깎지 않습니다.

## 서버 연동 현황

기준은 팀 노션의 API 명세서(v1.8)와 BE 담당 답변입니다.

### 로그인·학생

| 기능           | API       | 화면                              | 상태                                             |
| -------------- | --------- | --------------------------------- | ------------------------------------------------ |
| 로그인         | AUTH-01   | `/login`, `/admin/login`          | 연동 완료 (dev 서버 확인)                        |
| 수업 참여      | COURSE-02 | `/student/join`                   | 연동 완료 (dev 서버 확인)                        |
| 내 수업 목록   | COURSE-03 | 학생 홈, 문제 목록, 결과 목록     | 연동 완료 (dev 서버 확인)                        |
| 과제·문제 목록 | PROB-03   | 학생 홈, 문제 목록, 결과 목록     | 연동 완료 (dev 서버 확인)                        |
| 문제 조회      | PROB-04   | `/student/submit`                 | 연동 완료 (dev 서버 확인)                        |
| 내 제출 목록   | RES-01    | `/student/submit`, 채점 결과 상세 | 연동 완료 (dev 서버 확인)                        |
| 코드 제출      | SUB-01    | `/student/submit`                 | 연동 완료 (채점 워커 연결 후 결과까지 확인)      |
| 제출 결과      | RES-02    | `/student/results/:submissionId`  | 연동 완료 (dev 서버 확인)                        |
| 코드 실행      | SUB-08    | `/student/submit`                 | 연동 완료 (dev 서버 확인)                        |
| 점수·공개 여부 | RES-05    | 학생 홈, 결과 목록·상세           | 연동 완료 (dev 서버 확인) |
| 제출 과정 기록 | PROC-04   | `/student/submit` (제출 시 전송)  | 연동 완료 (dev 서버 확인) |
| 이탈 기록      | PROC-08   | `/student/submit`                 | 연동 완료 (전송 켬, dev 서버 확인)               |

### 교수

| 기능             | API                                                   | FE 연동                   |
| ---------------- | ----------------------------------------------------- | ------------------------- |
| 내 수업 목록     | `GET /courses/me`                                     | 연동 완료 (dev 서버 확인) |
| 수업 생성        | `POST /professor/courses`                             | 연동 완료 (dev 서버 확인) |
| 수업의 과제 목록 | `GET /courses/{courseId}/assignments`                 | 연동 완료 (dev 서버 확인) |
| 과제 생성        | `POST /professor/courses/{courseId}/assignments`      | 연동 완료 (dev 서버 확인) |
| 문제 등록        | `POST /professor/assignments/{assignmentId}/problems` | 연동 완료 (입출력 비교는 dev 서버 확인, pytest는 `develop` 머지 후 dev 확인 전) |
| 문제 상세 조회   | `GET /professor/problems/{problemId}`                 | 연동 완료 (dev 서버 확인) |
| 제출 목록        | `GET /professor/problems/{problemId}/submissions`     | 연동 완료 (dev 서버 확인)     |
| 제출 상세        | `GET /professor/submissions/{submissionId}`           | 연동 완료 (dev 서버 확인)     |
| 과정 기록 조회   | `GET /professor/submissions/{submissionId}/activity`  | 연동 완료 (dev 서버 확인)     |
| 점수 조정        | `PATCH /professor/submissions/{submissionId}/score`   | 연동 완료 (dev 서버 확인)     |
| 이탈 요약        | `GET /professor/problems/{problemId}/away-events`     | 연동 완료 (dev 서버 확인)     |
| 점수 공개        | `POST /professor/assignments/{assignmentId}/release`  | 연동 완료 (dev 서버 확인)     |
| 채점 환경 패키지 | `GET /judge-packages`                                 | 연동 완료 (dev 서버 확인)   |

### 관리자

| 기능             | API                         | FE 연동                           |
| ---------------- | --------------------------- | --------------------------------- |
| 시스템 운영 현황 | `GET /admin/status`         | 연동 완료 (브로커 상태에 따라 응답이 느릴 수 있음) |
| 채점 실패 목록   | `GET /admin/judge-failures` | 연동 완료 (dev 서버 확인)         |

### 공통 사항

- 학생 홈·문제 목록·결과 목록은 내 제출 전체 목록이나 홈 요약 API가 따로 없어서, COURSE-03으로 내 수업을 받고 수업마다 PROB-03을 불러 `courseData.ts`에서 합칩니다.
- **서버에 없거나 dev에 반영되지 않은 기능은 `src/features.ts`의 `FEATURES`로 켜고 끕니다.** 교수 평가(`review`)는 서버 API가 없어서 꺼 두었고, 점수(`score`), 이탈 기록 전송(`awayReport`), 코드 실행(`run`)은 켜 두었습니다. API가 생기면 값을 `true`로 바꾸면 화면이 나타납니다.
- 이용 가이드, 교수 공지, 교수 평가처럼 API가 없는 화면은 고정 문구나 임시 데이터로 동작합니다. API로 바꿀 자리에는 `// TODO: API` 주석을 남겨 두었습니다.
- 채점 워커가 연결되지 않은 동안에는 새로 낸 제출이 대기(`PENDING`)에 머무를 수 있습니다.
- 학생 화면의 예시 데이터(`mockProblems`, `mockSubmissions`)와 관리자 목업은 제거했습니다.

### API 사용 규칙

- 서버 호출은 `src/api`의 함수로만 하고, 화면에서 `fetch`를 직접 쓰지 않습니다. 공통 `request`가 토큰 첨부, 응답 검사(`success: false`이면 `ApiError`), 오류 처리를 맡습니다.
- 서버는 값이 없는 필드를 생략하지 않고 `null`로 내려 주므로, 타입에는 `T | null`로 적고 화면에서 `null`을 처리합니다.
- 화면에 보여 줄 오류 문구는 `errorMessage`로 만듭니다. 연결 실패와 서버 오류(`COMMON-500`)는 "잠시 후 다시 시도해 주세요" 안내로, 나머지는 서버가 준 메시지를 그대로 보여 줍니다.
- 목록을 불러오는 화면은 `useLoad`로 데이터·에러·로딩을 받고, 불러오는 중에는 스켈레톤, 실패하면 "다시 시도" 안내를 보여 줍니다.

## 브랜치와 작업 방식

- 본인 포크(`origin`)에서 기능별 `이름/작업이름` 브랜치를 만들어 작업하고, 원본 레포는 `upstream`으로 등록해 둡니다. 예) `김채은/auth-api`, `김채은/student-api`
- PR은 원본 레포로 올리고, 본문에 `관련 이슈: #번호`와 화면 캡처를 넣습니다. 화면 캡처는 레포에 파일로 두지 않고 PR 본문에만 첨부합니다.
- PR이 서로 쌓여 있으면 앞 PR부터 순서대로 머지 커밋(Squash 아님)으로 머지합니다.
- 커밋 메시지는 `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `style:` 접두사를 씁니다.
- 공통 컴포넌트(`src/components`) 변경은 화면 PR에 섞지 않고 별도 PR로 올립니다.
- 토큰, 비밀번호, 서버 주소 같은 값은 코드·PR·이슈에 올리지 않습니다.
- README 수정은 PR 없이 `main`에서 직접 합니다.

## 개발 메모

- CSS import 오류가 나면 `src/vite-env.d.ts`에 `/// <reference types="vite/client" />`가 있는지 확인하세요.
- 색이나 둥글기를 바꾸고 싶다면 컴포넌트에 값을 직접 쓰지 말고 `tailwind.css`의 `@theme`에서 바꿉니다.
- 화면이 하얗게 나오면 브라우저 콘솔에서 `does not provide an export named` 오류를 먼저 확인하세요. 파일이 저장되지 않았거나 `index.ts`에 export가 빠진 경우가 많습니다.
- API 호출이 실패하면 개발자 도구의 Network 탭에서 요청 주소가 `.env`의 서버 주소로 나가는지, `Authorization: Bearer` 헤더가 붙는지 확인하세요. 서버 주소를 바꾼 뒤에는 `npm run dev`를 다시 실행해야 합니다.
- 토큰 만료(`AUTH-002`) 처리는 개발자 도구의 재정의(Local overrides)로 로그인 이후 API 응답 본문을 `AUTH-002`로 바꾼 뒤 새로고침하면 확인할 수 있습니다. 확인이 끝나면 재정의를 반드시 끄세요. 켜 둔 채로 두면 이후 화면이 가짜 응답으로 보입니다.
