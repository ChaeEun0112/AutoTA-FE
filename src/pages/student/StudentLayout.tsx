import {
  BookOpen,
  Code2,
  History,
  Home,
  Plus,
} from "lucide-react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AppShell,
  SidebarHelpCard,
  type MenuItem,
} from "../../components";
import { clearAuth, getUser } from "../../auth/storage";

const MENU: MenuItem[] = [
  {
    path: "/student",
    label: "홈",
    icon: <Home size={24} strokeWidth={1.75} />,
  },
  {
    path: "/student/join",
    label: "수업 참여",
    icon: <Plus size={24} strokeWidth={1.75} />,
  },
  {
    path: "/student/problems",
    label: "문제 목록",
    icon: <BookOpen size={24} strokeWidth={1.75} />,
  },
  {
    path: "/student/submit",
    label: "코드 제출",
    icon: <Code2 size={24} strokeWidth={1.75} />,
  },
  {
    path: "/student/results",
    label: "제출 및 채점 결과",
    icon: <History size={24} strokeWidth={1.75} />,
  },
];

/** 학생 화면의 사이드바와 상단바. 안쪽 화면은 <Outlet />에 들어간다. */
export function StudentLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // 로그인 API 응답으로 저장해 둔 학생 정보
  const me = getUser();
  const user = {
    name: me?.name ?? "",
    sub: me?.studentNo ? `학번 ${me.studentNo}` : (me?.email ?? ""),
  };

  // /student/results/3 같은 하위 주소에서도 "제출 및 채점 결과" 메뉴가 선택되게 한다.
  // 홈(/student)은 모든 학생 주소의 앞부분이라 정확히 같을 때만 선택한다 (공지·가이드 화면에서는 선택 없음).
  const activePath =
    MENU.map((m) => m.path)
      .filter(
        (p) =>
          pathname === p || (p !== "/student" && pathname.startsWith(`${p}/`)),
      )
      .sort((a, b) => b.length - a.length)[0] ?? pathname;

  return (
    <AppShell
      role="student"
      user={user}
      hideNotifications
      sectionLabel="학습"
      menuItems={MENU}
      activePath={activePath}
      onNavigate={navigate}
      onLogout={() => {
        clearAuth(); // 로그아웃 API는 없다. 저장된 토큰과 사용자 정보만 지운다
        navigate("/login", { replace: true });
      }}
      helpCard={<SidebarHelpCard onClick={() => navigate("/student/guide")} />}
    >
      <Outlet />
    </AppShell>
  );
}
