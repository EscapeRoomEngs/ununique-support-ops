import type { Assignee, Ticket } from "./types";

export const assignees: Assignee[] = [
  { id: "jiyun", name: "김지윤" },
  { id: "minsu", name: "박민수" },
  { id: "soyeon", name: "이소연" },
];

const baseTickets: Array<Omit<Ticket, "message" | "customer" | "history">> = [
  { id: "TKT-1001", subject: "결제 내역 확인 요청", customerName: "주식회사 유니크", status: "new", assigneeId: "jiyun", updatedAt: "2026-08-03T09:10:00+09:00" },
  { id: "TKT-1002", subject: "로그인 오류 문의", customerName: "스튜디오 알파", status: "in_progress", assigneeId: "minsu", updatedAt: "2026-08-03T08:45:00+09:00" },
  { id: "TKT-1003", subject: "권한 변경 요청", customerName: "베타 컴퍼니", status: "waiting_customer", assigneeId: "jiyun", updatedAt: "2026-08-02T17:20:00+09:00" },
  { id: "TKT-1004", subject: "요금제 변경 상담", customerName: "감마랩", status: "resolved", assigneeId: "soyeon", updatedAt: "2026-08-02T15:30:00+09:00" },
  { id: "TKT-1005", subject: "조직 초대 메일 미수신", customerName: "델타 파트너스", status: "new", assigneeId: "minsu", updatedAt: "2026-08-02T14:10:00+09:00" },
  { id: "TKT-1006", subject: "정산 영수증 발급 요청", customerName: "에코 서비스", status: "in_progress", assigneeId: "soyeon", updatedAt: "2026-08-02T11:45:00+09:00" },
  { id: "TKT-1007", subject: "대시보드 데이터 문의", customerName: "플로우웍스", status: "waiting_customer", assigneeId: "jiyun", updatedAt: "2026-08-01T18:25:00+09:00" },
  { id: "TKT-1008", subject: "계정 삭제 요청", customerName: "그린 컴퍼니", status: "resolved", assigneeId: "minsu", updatedAt: "2026-08-01T16:00:00+09:00" },
  { id: "TKT-1009", subject: "API 사용량 확인", customerName: "하이브 솔루션", status: "new", assigneeId: "soyeon", updatedAt: "2026-08-01T13:50:00+09:00" },
  { id: "TKT-1010", subject: "프로필 정보 수정", customerName: "인사이트랩", status: "in_progress", assigneeId: "jiyun", updatedAt: "2026-08-01T10:15:00+09:00" },
  { id: "TKT-1011", subject: "서비스 해지 문의", customerName: "제타 주식회사", status: "waiting_customer", assigneeId: "minsu", updatedAt: "2026-07-31T17:40:00+09:00" },
  { id: "TKT-1012", subject: "보안 정책 문의", customerName: "코어 네트웍스", status: "resolved", assigneeId: "soyeon", updatedAt: "2026-07-31T15:05:00+09:00" },
];

const planNames = ["Growth", "Business", "Enterprise"];

export const tickets: Ticket[] = baseTickets.map((ticket, index) => ({
  ...ticket,
  message: ticket.id === "TKT-1001"
    ? "결제 내역을 확인하고 싶습니다."
    : `${ticket.subject} 관련 지원을 요청합니다.`,
  customer: {
    organizationName: ticket.customerName,
    contactName: `${ticket.customerName} 운영 담당자`,
    email: `support-${ticket.id.toLowerCase()}@example.com`,
    planName: planNames[index % planNames.length],
  },
  history: [
    {
      id: `${ticket.id}-received`,
      message: "고객 문의가 접수되었습니다.",
      actorName: "시스템",
      createdAt: ticket.updatedAt,
    },
  ],
}));
