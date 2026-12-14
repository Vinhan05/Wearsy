"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Download,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Package,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Shirt,
  Sparkles,
  Ticket,
  Users,
  X,
  Zap,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { CouponPanel } from "@/components/admin/CouponPanel";
import { AdminAnalyticsPanels } from "@/components/admin/AdminAnalyticsPanels";

type UserStatus = "Đang hoạt động" | "Chờ xác minh" | "Tạm khóa";

const users = [
  { name: "Võ Thế Dân", email: "demo@wearsy.app", initials: "VD", status: "Đang hoạt động" as UserStatus, plan: "Premium", joined: "27/11/2026", color: "bg-[#eee7d7] text-[#8a6728]" },
  { name: "Nguyễn Minh Anh", email: "minhanh@gmail.com", initials: "MA", status: "Đang hoạt động" as UserStatus, plan: "Free", joined: "26/11/2026", color: "bg-[#e6eff5] text-[#47738f]" },
  { name: "Trần Hoàng Nam", email: "hoangnam@wearsy.app", initials: "TN", status: "Chờ xác minh" as UserStatus, plan: "Free", joined: "24/11/2026", color: "bg-[#f4e8e4] text-[#a75c4a]" },
  { name: "Lê Khánh Linh", email: "khanhlinh@gmail.com", initials: "KL", status: "Đang hoạt động" as UserStatus, plan: "Premium", joined: "21/11/2026", color: "bg-[#eae7f4] text-[#7260a2]" },
  { name: "Phạm Gia Huy", email: "giahuy@wearsy.app", initials: "GH", status: "Tạm khóa" as UserStatus, plan: "Free", joined: "18/11/2026", color: "bg-[#e8eee7] text-[#5b765b]" },
];

const chartData = [42, 58, 48, 74, 65, 83, 78, 92, 86, 101, 96, 118];
const chartDataByPeriod: Record<string, number[]> = {
  "30 ngày qua": chartData,
  "7 ngày qua": [48, 62, 55, 78, 74, 91, 103],
  "12 tháng qua": [54, 61, 68, 72, 79, 83, 88, 92, 97, 103, 109, 118],
};
const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN", "T2", "T3", "T4", "T5", "T6"];

const navItems = [
  { label: "Tổng quan", icon: LayoutDashboard },
  { label: "Người dùng", icon: Users, count: "1.284" },
  { label: "Tủ đồ & sản phẩm", icon: Shirt },
  { label: "AI Stylist", icon: Sparkles },
  { label: "Hoạt động hệ thống", icon: Activity },
  { label: "Coupon", icon: Ticket },
];

function MetricCard({ label, value, trend, description, icon: Icon, tone, onClick }: { label: string; value: string; trend: string; description: string; icon: React.ElementType; tone: string; onClick?: () => void }) {
  const isDown = trend.startsWith("-");
  return (
    <button type="button" onClick={onClick} className="w-full rounded-[22px] border border-[#ebe8e2] bg-white p-5 text-left shadow-[0_8px_24px_rgba(24,24,27,0.035)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(24,24,27,0.07)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b08b4b]">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-[18px] w-[18px]" /></div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${isDown ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
          {isDown ? <ArrowDownRight className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}{trend}
        </span>
      </div>
      <p className="mt-4 text-xs font-medium text-[#7b7d84]">{label}</p>
      <p className="mt-1 font-heading text-[28px] font-extrabold tracking-tight text-[#17181c]">{value}</p>
      <p className="mt-1 text-[11px] text-[#a0a1a6]">{description}</p>
    </button>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated, isCheckingSession, checkSession } = useAuthStore();
  const [activeNav, setActiveNav] = useState("Tổng quan");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("30 ngày qua");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [adminUsers, setAdminUsers] = useState<any[]>(users);
  const [backendSyncNotice, setBackendSyncNotice] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [metricDetail, setMetricDetail] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const pageSize = 5;

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isCheckingSession) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=%2Fadmin");
      return;
    }
    if (user?.role?.toUpperCase() !== "ADMIN") {
      router.replace("/?error=forbidden");
    }
  }, [isAuthenticated, isCheckingSession, router, user]);

  useEffect(() => {
    if (isCheckingSession || !isAuthenticated || user?.role?.toUpperCase() !== "ADMIN") return;
    void fetch("/api/admin/users?limit=100", { credentials: "include" }).then(async (response) => {
      if (!response.ok) {
        if (response.status === 404) {
          setBackendSyncNotice("Backend trên Render chưa deploy các endpoint /v1/admin/*. Hãy deploy lại service api-server từ nhánh feature/web-client để đồng bộ dữ liệu thật.");
        }
        return;
      }
      setBackendSyncNotice("");
      const payload = await response.json();
      const colors = ["bg-[#eee7d7] text-[#8a6728]", "bg-[#e6eff5] text-[#47738f]", "bg-[#eae7f4] text-[#7260a2]", "bg-[#e8eee7] text-[#5b765b]"];
      setAdminUsers((payload.users || []).map((item: any, index: number) => ({ id: item.id, name: item.full_name || item.email, email: item.email, initials: (item.full_name || item.email).split(/\s+/).map((part: string) => part[0]).join("").slice(-2).toUpperCase(), status: item.is_active ? "Đang hoạt động" : "Tạm khóa", plan: item.is_vip ? "Premium" : "Free", joined: new Date(item.created_at).toLocaleDateString("vi-VN"), color: colors[index % colors.length], role: item.role, two_factor_enabled: item.two_factor_enabled })));
    });
  }, [isAuthenticated, isCheckingSession, user]);

  const filteredUsers = useMemo(() => adminUsers.filter((user) => {
    const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? user.status === "Đang hoạt động" : user.status === "Tạm khóa");
    const matchesPlan = planFilter === "all" || (planFilter === "premium" ? user.plan === "Premium" : user.plan === "Free");
    return matchesSearch && matchesStatus && matchesPlan;
  }), [adminUsers, planFilter, search, statusFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const visibleUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);
  const activeChartData = chartDataByPeriod[period] || chartData;

  useEffect(() => { setPage(1); }, [planFilter, search, statusFilter]);

  useEffect(() => {
    const headingText: Record<string, string> = { "Người dùng": "Người dùng mới nhất", "Hoạt động hệ thống": "Nhật ký quản trị", Coupon: "Cấp mã coupon" };
    const heading = headingText[activeNav];
    if (!heading) return;
    const timer = window.setTimeout(() => {
      const target = Array.from(document.querySelectorAll("h3")).find((node) => node.textContent?.trim() === heading);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeNav]);

  useEffect(() => {
    if (isCheckingSession || !isAuthenticated || user?.role?.toUpperCase() !== "ADMIN") return;
    void fetch("/api/admin/audit-logs?limit=8", { credentials: "include" }).then(async (response) => {
      if (response.ok) setAuditLogs(await response.json());
    });
  }, [isAuthenticated, isCheckingSession, user]);

  if (isCheckingSession || !isAuthenticated || user?.role?.toUpperCase() !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f6f4] px-6">
        <div className="rounded-2xl border border-[#ebe8e2] bg-white px-6 py-5 text-center shadow-sm">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#e7dfcf] border-t-[#8a6728]" />
          <p className="text-sm font-semibold text-[#292a2e]">Đang xác thực quyền quản trị...</p>
        </div>
      </div>
    );
  }

  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const navigateSection = (label: string) => {
    setActiveNav(label);
    setMobileOpen(false);
    const headingText: Record<string, string> = { "Người dùng": "Người dùng mới nhất", "Hoạt động hệ thống": "Nhật ký quản trị", Coupon: "Cấp mã coupon" };
    const heading = headingText[label];
    if (heading) {
      const target = Array.from(document.querySelectorAll("h3")).find((node) => node.textContent?.trim() === heading);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (label !== "Tổng quan") notify(`${label} sẽ được mở rộng trong phiên bản quản trị tiếp theo`);
  };
  const changeRole = async (target: any, requestedRole?: string) => {
    if (!target.id) return notify(`Đã mở hồ sơ ${target.name}`);
    const nextRole = requestedRole || (target.role === "ADMIN" ? "USER" : "ADMIN");
    if (!window.confirm(`Bạn có chắc muốn đổi quyền của ${target.name} thành ${nextRole}?`)) return;
    const response = await fetch(`/api/admin/users/${target.id}/role`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: nextRole }) });
    const result = await response.json();
    if (!response.ok) return notify(result.message || "Không thể thay đổi quyền");
    setAdminUsers((current) => current.map((item) => item.id === target.id ? { ...item, role: nextRole } : item));
    if (selectedUser?.id === target.id) setSelectedUser((current: any) => current ? { ...current, role: nextRole } : current);
    notify(`Đã chuyển ${target.name} thành ${nextRole === "ADMIN" ? "admin" : "người dùng"}`);
  };
  const toggleStatus = async (target: any) => {
    if (!target.id) return notify("Tài khoản mẫu chưa kết nối dữ liệu thật");
    const nextActive = target.status !== "Đang hoạt động";
    if (!window.confirm(`Bạn có chắc muốn ${nextActive ? "mở khóa" : "khóa"} tài khoản ${target.name}?`)) return;
    const response = await fetch(`/api/admin/users/${target.id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ is_active: nextActive }) });
    const result = await response.json();
    if (!response.ok) return notify(result.message || "Không thể cập nhật trạng thái");
    setAdminUsers((current) => current.map((item) => item.id === target.id ? { ...item, status: nextActive ? "Đang hoạt động" : "Tạm khóa" } : item));
    if (selectedUser?.id === target.id) setSelectedUser((current: any) => current ? { ...current, is_active: nextActive, status: nextActive ? "Đang hoạt động" : "Tạm khóa" } : current);
    notify(nextActive ? `Đã mở khóa ${target.name}` : `Đã khóa ${target.name}`);
  };
  const openUser = async (target: any) => {
    setSelectedUser(target);
    if (!target.id) return;
    const response = await fetch(`/api/admin/users/${target.id}`, { credentials: "include" });
    if (response.ok) setSelectedUser(await response.json());
  };
  const toggleTwoFactor = async (target: any) => {
    if (!target.id) return notify("Tài khoản mẫu chưa kết nối dữ liệu thật");
    const enabled = !target.two_factor_enabled;
    const response = await fetch(`/api/admin/users/${target.id}/2fa`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ enabled }) });
    const result = await response.json();
    if (!response.ok) return notify(result.message || "Không thể cập nhật 2FA");
    setAdminUsers((current) => current.map((item) => item.id === target.id ? { ...item, two_factor_enabled: enabled } : item));
    setSelectedUser((current: any) => current?.id === target.id ? { ...current, two_factor_enabled: enabled } : current);
    notify(enabled ? "Đã bật 2FA cho tài khoản" : "Đã tắt 2FA cho tài khoản");
  };

  return (
    <div className="min-h-screen bg-[#f6f6f4] text-[#17181c]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col border-r border-[#e9e6df] bg-[#fffefa] px-4 py-5 transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-3 pb-7">
          <div className="flex items-center gap-2.5"><div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e4e0d8] bg-white font-heading text-sm font-bold text-[#8a6728]">W</div><span className="font-heading text-[19px] font-extrabold tracking-tight">WEARSY<span className="text-[#8a6728]">.</span></span></div>
          <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1 text-[#98999e] hover:bg-[#f0efeb] lg:hidden" aria-label="Đóng menu"><X className="h-5 w-5" /></button>
        </div>
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#aaa9a4]">Workspace</p>
        <nav className="space-y-1">
          {navItems.map(({ label, icon: Icon, count }) => <button key={label} onClick={() => { setActiveNav(label); setMobileOpen(false); }} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition ${activeNav === label ? "bg-[#191a1d] text-white shadow-[0_5px_12px_rgba(24,24,27,0.16)]" : "text-[#777878] hover:bg-[#f2f1ed] hover:text-[#232429]"}`}><span className="flex items-center gap-3"><Icon className="h-[17px] w-[17px]" />{label}</span>{count && <span className={`text-[10px] ${activeNav === label ? "text-[#d8c294]" : "text-[#aaa9a4]"}`}>{count}</span>}</button>)}
        </nav>
        <p className="mt-7 px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#aaa9a4]">Quản trị</p>
        <nav className="space-y-1"><button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#777878] hover:bg-[#f2f1ed]" onClick={() => notify("Đã mở cài đặt hệ thống")}><Settings className="h-[17px] w-[17px]" />Cài đặt hệ thống</button><button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#777878] hover:bg-[#f2f1ed]" onClick={() => notify("Đang mở trung tâm hỗ trợ")}><CircleHelp className="h-[17px] w-[17px]" />Trung tâm hỗ trợ</button></nav>
        <div className="mt-auto rounded-2xl bg-[#f3efe5] p-3.5"><div className="mb-2 flex items-center gap-2 text-[#8a6728]"><ShieldCheck className="h-4 w-4" /><span className="text-[11px] font-bold">Hệ thống an toàn</span></div><p className="text-[10px] leading-relaxed text-[#8c877d]">Dữ liệu đã được đồng bộ và bảo vệ theo chuẩn WEARSY.</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e5dcc9]"><div className="h-full w-[92%] rounded-full bg-[#b08b4b]" /></div><p className="mt-1.5 text-[10px] font-medium text-[#a18b65]">92% dung lượng đã tối ưu</p></div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#ebe8e2] bg-[#f6f6f4]/90 px-4 backdrop-blur-xl sm:h-[76px] sm:px-8">
          <div className="flex items-center gap-3"><button onClick={() => setMobileOpen(true)} className="rounded-xl border border-[#e5e2dc] bg-white p-2 text-[#5d5e62] lg:hidden" aria-label="Mở menu"><Menu className="h-5 w-5" /></button><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#aaa9a4]">Admin workspace</p><h1 className="font-heading text-[19px] font-bold tracking-tight">Tổng quan hệ thống</h1></div></div>
          <div className="flex items-center gap-2.5 sm:gap-4"><button onClick={() => notify("Bạn không có thông báo mới")} className="relative rounded-xl border border-[#e5e2dc] bg-white p-2.5 text-[#707176] transition hover:border-[#cfc6b3] hover:text-[#8a6728]" aria-label="Thông báo"><Bell className="h-[17px] w-[17px]" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#b68c4a]" /></button><div className="hidden h-7 w-px bg-[#e5e2dc] sm:block" /><div className="flex items-center gap-2.5"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1b1c1f] text-xs font-bold text-white">{(user?.full_name || user?.email || "QT").slice(0, 2).toUpperCase()}</div><div className="hidden leading-tight sm:block"><p className="text-xs font-bold">{user?.full_name || "Quản trị viên"}</p><p className="mt-0.5 text-[10px] text-[#98999e]">{user?.email || "admin@wearsy.app"}</p></div><ChevronDown className="hidden h-4 w-4 text-[#a0a1a6] sm:block" /></div></div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-8 sm:py-7 lg:px-10">
          {backendSyncNotice && (
            <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>{backendSyncNotice}</span>
            </div>
          )}
          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-[#898b8f]"><span>Thứ sáu, 06 tháng 12, 2026</span><span className="hidden h-1 w-1 rounded-full bg-[#bcbab4] sm:block" /><span className="flex items-center gap-1 text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Tất cả hệ thống đang hoạt động</span></div><h2 className="font-heading text-2xl font-extrabold tracking-[-0.04em] text-[#18191d] sm:text-[36px]">Chào buổi sáng, Admin <span className="text-[#b08b4b]">✦</span></h2><p className="mt-2 max-w-xl text-sm text-[#85868b]">Đây là những gì đang diễn ra với hệ sinh thái WEARSY hôm nay.</p></div><div className="flex w-full gap-2 sm:w-auto"><button onClick={() => notify("Báo cáo đang được chuẩn bị")} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#e2dfd8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#5f6064] transition hover:border-[#bba77d] hover:text-[#8a6728] sm:flex-none"><Download className="h-4 w-4" />Xuất báo cáo</button><button onClick={() => notify("Tính năng thêm mới sắp khả dụng")} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#1b1c1f] px-3.5 py-2.5 text-xs font-semibold text-white shadow-[0_7px_16px_rgba(24,24,27,0.15)] transition hover:bg-[#333439] sm:flex-none"><Plus className="h-4 w-4" />Thêm mới</button></div></div>

          <section className="grid gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard onClick={() => setMetricDetail("Tổng người dùng")} label="Tổng người dùng" value="1.284" trend="+12,5%" description="so với tháng trước" icon={Users} tone="bg-[#f1eadc] text-[#997435]" /><MetricCard onClick={() => setMetricDetail("Trang phục đã số hóa")} label="Trang phục đã số hóa" value="8.492" trend="+8,2%" description="trong toàn hệ thống" icon={Shirt} tone="bg-[#e9eff1] text-[#527b88]" /><MetricCard onClick={() => setMetricDetail("Lượt phối AI")} label="Lượt phối AI" value="24.680" trend="+18,7%" description="trong 30 ngày qua" icon={Sparkles} tone="bg-[#eeeaf5] text-[#7867a3]" /><MetricCard onClick={() => setMetricDetail("Tỉ lệ hoạt động")} label="Tỉ lệ hoạt động" value="86,4%" trend="-2,1%" description="người dùng quay lại tuần này" icon={Zap} tone="bg-[#f5e9e4] text-[#ae6651]" /></section>

          <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.85fr)]"><div className="rounded-[22px] border border-[#ebe8e2] bg-white p-5 shadow-[0_8px_24px_rgba(24,24,27,0.035)] sm:p-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><div className="flex items-center gap-2"><h3 className="font-heading text-[17px] font-bold">Mức độ tương tác</h3><span className="rounded-full bg-[#edf7ef] px-2 py-1 text-[10px] font-bold text-emerald-600">+18,7%</span></div><p className="mt-1 text-xs text-[#a0a1a6]">Lượt hoạt động trên nền tảng · {period}</p></div><select aria-label="Khoảng thời gian biểu đồ" value={period} onChange={(e) => setPeriod(e.target.value)} className="w-fit rounded-lg border border-[#e8e5df] bg-[#fbfaf8] px-3 py-2 text-xs font-medium text-[#67686d] outline-none"><option>30 ngày qua</option><option>7 ngày qua</option><option>12 tháng qua</option></select></div><div className="mt-6 h-[220px] w-full"><div className="relative h-[180px] border-b border-l border-[#eeece7] pl-3"><div className="absolute inset-x-0 top-0 border-t border-dashed border-[#eeece7]" /><div className="absolute inset-x-0 top-1/3 border-t border-dashed border-[#eeece7]" /><div className="absolute inset-x-0 top-2/3 border-t border-dashed border-[#eeece7]" /><div className="absolute -left-7 top-[-6px] text-[10px] text-[#b1b1ae]">120</div><div className="absolute -left-7 top-[31%] text-[10px] text-[#b1b1ae]">80</div><div className="absolute -left-7 top-[64%] text-[10px] text-[#b1b1ae]">40</div><div className="flex h-full items-end gap-2 px-3 sm:gap-3 sm:px-5">{activeChartData.map((value, index) => <div key={`${value}-${index}`} className="group relative flex h-full flex-1 items-end"><div title={`${days[index]} · ${value} lượt · +${index === 0 ? "0" : Math.round(((value - activeChartData[index - 1]) / activeChartData[index - 1]) * 100)}%`} className={`w-full rounded-t-[5px] transition-all duration-300 group-hover:bg-[#9c7538] ${index === activeChartData.length - 1 ? "bg-[#b18a4e]" : "bg-[#ddd1bb]"}`} style={{ height: `${(value / 120) * 100}%` }} /><span className="absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#1b1c1f] px-1.5 py-1 text-[9px] text-white group-hover:block">{days[index]} · {value} lượt · +{index === 0 ? "0" : Math.round(((value - activeChartData[index - 1]) / activeChartData[index - 1]) * 100)}%</span></div>)}</div></div><div className="flex justify-between gap-2 pl-3 pt-3 text-[10px] text-[#aaa9a4] sm:px-5">{days.map((day, i) => <span key={`${day}-${i}`} className="flex-1 text-center">{day}</span>)}</div></div></div>
            <div className="rounded-[22px] border border-[#ebe8e2] bg-[#1b1c1f] p-5 text-white shadow-[0_8px_24px_rgba(24,24,27,0.08)] sm:p-6"><div className="flex items-center justify-between"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#d9bc7c]"><BarChart3 className="h-[18px] w-[18px]" /></div><button onClick={() => notify("Đã mở chi tiết phân tích")} className="rounded-lg p-1.5 text-white/50 hover:bg-white/10 hover:text-white" aria-label="Xem thêm"><MoreHorizontal className="h-5 w-5" /></button></div><p className="mt-7 text-xs text-white/55">Tỉ lệ chuyển đổi Premium</p><p className="mt-1 font-heading text-[34px] font-extrabold tracking-tight">24,8%</p><p className="mt-1 text-[11px] text-[#b7cbb8]">+4,6% so với tháng trước</p><div className="mt-7 flex h-20 items-end gap-1.5">{[32,45,38,56,49,63,58,74,66,81,76,92,85,100].map((height, i) => <div key={i} className={`flex-1 rounded-t-sm ${i > 9 ? "bg-[#c1a56c]" : "bg-white/20"}`} style={{ height: `${height}%` }} />)}</div><div className="mt-5 flex items-start gap-2 border-t border-white/10 pt-4"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#c1a56c]" /><p className="text-[11px] leading-relaxed text-white/55">Mức tăng trưởng tốt. Hãy tiếp tục ưu tiên trải nghiệm AI Stylist.</p></div></div></section>

          <section className="mt-5 rounded-[22px] border border-[#ebe8e2] bg-white shadow-[0_8px_24px_rgba(24,24,27,0.035)]"><div className="flex flex-col justify-between gap-4 border-b border-[#efede8] p-5 sm:flex-row sm:items-center sm:p-6"><div><h3 className="font-heading text-[17px] font-bold">Người dùng mới nhất</h3><p className="mt-1 text-xs text-[#a0a1a6]">Theo dõi những tài khoản vừa tham gia WEARSY</p></div><div className="flex flex-col gap-2 sm:flex-row"><div className="relative"><Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa9a4]" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm người dùng..." className="h-11 w-full rounded-lg border border-[#e7e4de] bg-[#fbfaf8] pl-9 pr-3 text-xs outline-none placeholder:text-[#b1b0ab] focus:border-[#b59a68] sm:h-9 sm:w-[190px]" /></div><select aria-label="Lọc trạng thái" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 rounded-lg border border-[#d9d3c7] bg-[#fbfaf8] px-3 text-xs font-medium text-[#58595d] shadow-sm outline-none transition focus:border-[#b08b4b] focus:ring-2 focus:ring-[#b08b4b]/20 sm:h-9"><option value="all">Mọi trạng thái</option><option value="active">Đang hoạt động</option><option value="inactive">Tạm khóa</option></select><select aria-label="Lọc gói dịch vụ" value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} className="h-11 rounded-lg border border-[#e7e4de] bg-[#fbfaf8] px-3 text-xs sm:h-9"><option value="all">Mọi gói</option><option value="premium">Premium</option><option value="free">Free</option></select><button onClick={() => notify("Bộ lọc ngày đang được mở rộng")} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-[#d9d3c7] px-3 text-xs font-semibold text-[#68696d] shadow-sm transition hover:border-[#b59a77] hover:bg-[#fffdf7] hover:text-[#8a6728] sm:h-9"><CalendarDays className="h-3.5 w-3.5" />Lọc ngày</button></div></div><div className="hidden overflow-x-auto sm:block"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-[#f0eee9] text-[10px] uppercase tracking-[0.12em] text-[#aaa9a4]"><th className="px-6 py-3 font-semibold">Người dùng</th><th className="px-4 py-3 font-semibold">Gói dịch vụ</th><th className="px-4 py-3 font-semibold">Trạng thái</th><th className="px-4 py-3 font-semibold">Ngày tham gia</th><th className="px-6 py-3 text-right font-semibold">Thao tác</th></tr></thead><tbody>{visibleUsers.map((user) => <tr key={user.email} className="border-b border-[#f4f2ee] last:border-0 hover:bg-[#fcfbf8]"><td className="px-6 py-3.5"><div className="flex items-center gap-3"><div className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-bold ${user.color}`}>{user.initials}</div><div><button type="button" onClick={() => void openUser(user)} className="text-left text-xs font-bold text-[#292a2e] hover:text-[#8a6728]">{user.name}</button><p className="mt-0.5 text-[10px] text-[#a0a1a6]">{user.email}</p></div></div></td><td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${user.plan === "Premium" ? "bg-[#f2eadb] text-[#927039]" : "bg-[#f4f4f2] text-[#898a87]"}`}>{user.plan}</span></td><td className="px-4 py-3.5"><span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#6d6e72]"><span className={`h-1.5 w-1.5 rounded-full ${user.status === "Đang hoạt động" ? "bg-emerald-500" : user.status === "Chờ xác minh" ? "bg-amber-400" : "bg-rose-400"}`} />{user.status}</span></td><td className="px-4 py-3.5 text-[11px] text-[#7f8084]">{user.joined}</td><td className="px-6 py-3.5 text-right"><button onClick={() => void changeRole(user)} className={`rounded-lg p-2 transition-all duration-200 hover:scale-110 ${user.role === "ADMIN" ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100" : "text-[#a0a1a6] hover:bg-[#f1eee8] hover:text-[#8a6728]"}`} aria-label={`Đổi quyền ${user.name}`} title={user.role === "ADMIN" ? "Hạ quyền admin" : "Nâng quyền admin"}><ShieldCheck className="h-4 w-4" /></button></td></tr>)}</tbody></table></div><div className="space-y-3 p-4 sm:hidden">{visibleUsers.map((user) => <article key={user.email} className="rounded-2xl border border-[#eeeae2] bg-[#fcfbf8] p-4"><div className="flex items-start gap-3"><div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${user.color}`}>{user.initials}</div><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><button type="button" onClick={() => void openUser(user)} className="truncate text-left text-sm font-bold text-[#292a2e] hover:text-[#8a6728]">{user.name}</button><p className="mt-0.5 truncate text-[11px] text-[#a0a1a6]">{user.email}</p></div><button onClick={() => void changeRole(user)} className={`min-h-10 min-w-10 shrink-0 rounded-xl transition-all duration-200 hover:scale-110 ${user.role === "ADMIN" ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100" : "text-[#8a6728] hover:bg-[#f1eee8]"}`} aria-label={`Đổi quyền ${user.name}`} title={user.role === "ADMIN" ? "Hạ quyền admin" : "Nâng quyền admin"}><ShieldCheck className="mx-auto h-4 w-4" /></button></div><div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]"><span className={`rounded-full px-2.5 py-1 font-bold ${user.plan === "Premium" ? "bg-[#f2eadb] text-[#927039]" : "bg-[#f4f4f2] text-[#898a87]"}`}>{user.plan}</span><span className="inline-flex items-center gap-1.5 text-[#6d6e72]"><span className={`h-1.5 w-1.5 rounded-full ${user.status === "Đang hoạt động" ? "bg-emerald-500" : user.status === "Chờ xác minh" ? "bg-amber-400" : "bg-rose-400"}`} />{user.status}</span><span className="text-[#9a9a9a]">{user.joined}</span></div></div></div></article>)}</div><div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><p className="text-[11px] text-[#aaa9a4]">Hiển thị {filteredUsers.length} trong tổng số {adminUsers.length} người dùng</p><button onClick={() => notify("Đã chuyển đến danh sách người dùng")} className="self-start text-[11px] font-bold text-[#8a6728] hover:text-[#6e501e] sm:self-auto">Xem tất cả <span className="ml-1">→</span></button></div><div className="flex items-center justify-end gap-2 border-t border-[#e5dfd4] bg-[#fcfbf8] px-5 py-3 sm:px-6"><button type="button" disabled={page === 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#d9d3c7] bg-white text-[#777878] shadow-sm transition hover:border-[#b08b4b] hover:text-[#8a6728] disabled:opacity-40" aria-label="Trang trước"><ChevronLeft className="h-4 w-4" /></button><span className="text-[11px] text-[#888983]">Trang {page}/{totalPages}</span><button type="button" disabled={page === totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e7e4de] text-[#777878] disabled:opacity-40" aria-label="Trang sau"><ChevronRight className="h-4 w-4" /></button></div></section>

          <section className="mt-5 grid gap-4 md:grid-cols-3"><div className="flex items-center gap-3 rounded-2xl border border-[#ebe8e2] bg-white p-4"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef6ef] text-emerald-600"><CheckCircle2 className="h-4 w-4" /></div><div><p className="text-xs font-bold">API hoạt động ổn định</p><p className="mt-1 text-[10px] text-[#a0a1a6]">Độ trễ trung bình 124ms</p></div><span className="ml-auto h-2 w-2 rounded-full bg-emerald-500" /></div><div className="flex items-center gap-3 rounded-2xl border border-[#ebe8e2] bg-white p-4"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2eadc] text-[#a47b38]"><Package className="h-4 w-4" /></div><div><p className="text-xs font-bold">Đồng bộ Mobile App</p><p className="mt-1 text-[10px] text-[#a0a1a6]">Lần cuối 2 phút trước</p></div><span className="ml-auto text-[10px] font-bold text-emerald-600">OK</span></div><div className="flex items-center gap-3 rounded-2xl border border-[#ebe8e2] bg-white p-4"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f9ece9] text-rose-500"><AlertTriangle className="h-4 w-4" /></div><div><p className="text-xs font-bold">2 cảnh báo cần xử lý</p><p className="mt-1 text-[10px] text-[#a0a1a6]">Kiểm tra trong hôm nay</p></div><button onClick={() => notify("Đã mở danh sách cảnh báo")} className="ml-auto text-[10px] font-bold text-[#8a6728]">Xem</button></div></section>
<section className="mt-5 rounded-[22px] border border-[#ebe8e2] bg-white p-5 shadow-[0_8px_24px_rgba(24,24,27,0.035)] sm:p-6"><div className="flex items-center justify-between gap-3"><div><h3 className="font-heading text-[17px] font-bold">Nhật ký quản trị</h3><p className="mt-1 text-xs text-[#a0a1a6]">Theo dõi các thao tác nhạy cảm trên hệ thống.</p></div><span className="rounded-full bg-[#f2eadb] px-2.5 py-1 text-[10px] font-bold text-[#927039]">{auditLogs.length} gần nhất</span></div><div className="mt-4 divide-y divide-[#f0eee9]">{auditLogs.length ? auditLogs.map((log) => <div key={log.id} className="flex flex-col gap-1 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-[#292a2e]">{log.action}</p><p className="mt-0.5 text-[11px] text-[#9a9a9a]">{log.target_type}{log.target_id ? " · " + log.target_id.slice(0, 8) : ""}</p></div><time className="text-[11px] text-[#9a9a9a]">{log.created_at ? new Date(log.created_at).toLocaleString("vi-VN") : ""}</time></div>) : <p className="py-5 text-center text-xs text-[#a0a1a6]">Chưa có thao tác quản trị nào.</p>}</div></section>
          <AdminAnalyticsPanels />
          <CouponPanel onNotify={notify} />
        </main>
      </div>
      {metricDetail && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 sm:items-center sm:p-6" onClick={() => setMetricDetail(null)}><div className="w-full rounded-t-[26px] bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-[26px] sm:p-6" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#aaa9a4]">Chi tiết chỉ số</p><h3 className="mt-1 font-heading text-xl font-bold">{metricDetail}</h3></div><button type="button" onClick={() => setMetricDetail(null)} className="rounded-xl p-2 text-[#777878]" aria-label="Đóng chi tiết"><X className="h-5 w-5" /></button></div><div className="mt-5 rounded-2xl bg-[#fbfaf8] p-4"><p className="text-xs text-[#888983]">Dữ liệu đang được tổng hợp theo khoảng thời gian đã chọn.</p><p className="mt-3 text-sm font-semibold text-[#292a2e]">Bạn có thể mở danh sách người dùng hoặc báo cáo chi tiết từ khu vực tương ứng.</p></div><button type="button" onClick={() => setMetricDetail(null)} className="mt-5 min-h-11 w-full rounded-xl bg-[#1b1c1f] text-xs font-semibold text-white">Đóng</button></div></div>}
      {selectedUser && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 sm:items-center sm:p-6" onClick={() => setSelectedUser(null)}><div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-[26px] sm:p-6" onClick={(event) => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#aaa9a4]">Hồ sơ người dùng</p><h3 className="mt-1 font-heading text-xl font-bold">{selectedUser.full_name || selectedUser.name}</h3><p className="mt-1 text-xs text-[#888983]">{selectedUser.email}</p></div><button type="button" onClick={() => setSelectedUser(null)} className="rounded-xl p-2 text-[#777878] hover:bg-[#f4f2ee]" aria-label="Đóng hồ sơ"><X className="h-5 w-5" /></button></div><div className="mt-5 grid grid-cols-2 gap-3 text-xs"><div className="rounded-2xl bg-[#fbfaf8] p-3"><p className="text-[#aaa9a4]">Gói dịch vụ</p><p className="mt-1 font-bold">{selectedUser.is_vip !== undefined ? (selectedUser.is_vip ? "Premium" : "Free") : selectedUser.plan}</p></div><div className="rounded-2xl bg-[#fbfaf8] p-3"><p className="text-[#aaa9a4]">Vai trò</p><p className="mt-1 font-bold">{selectedUser.role || "USER"}</p></div><div className="rounded-2xl bg-[#fbfaf8] p-3"><p className="text-[#aaa9a4]">Trạng thái</p><p className="mt-1 font-bold">{selectedUser.is_active === false || selectedUser.status === "Tạm khóa" ? "Tạm khóa" : "Đang hoạt động"}</p></div><div className="rounded-2xl bg-[#fbfaf8] p-3"><p className="text-[#aaa9a4]">Ngày tham gia</p><p className="mt-1 font-bold">{selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleDateString("vi-VN") : selectedUser.joined}</p></div></div><div className="mt-5 flex items-center justify-between rounded-2xl border border-[#eeeae2] bg-[#fcfbf8] p-3"><div><p className="text-xs font-semibold text-[#292a2e]">Xác thực 2 lớp</p><p className="mt-1 text-[11px] text-[#8c877d]">Yêu cầu OTP email khi đăng nhập quản trị.</p></div><button type="button" onClick={() => void toggleTwoFactor(selectedUser)} className={`relative h-6 w-11 rounded-full transition ${selectedUser.two_factor_enabled ? "bg-emerald-500" : "bg-[#d7d4cc]"}`} aria-label="Bật hoặc tắt xác thực 2 lớp"><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${selectedUser.two_factor_enabled ? "left-6" : "left-1"}`} /></button></div><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => void toggleStatus(selectedUser)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#e7e4de] px-3 text-xs font-semibold text-[#6d6e72]">{selectedUser.is_active === false || selectedUser.status === "Tạm khóa" ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}{selectedUser.is_active === false || selectedUser.status === "Tạm khóa" ? "Mở khóa" : "Khóa tài khoản"}</button><select aria-label="Chọn vai trò" defaultValue={selectedUser.role || "USER"} onChange={(event) => void changeRole(selectedUser, event.target.value)} className="min-h-10 rounded-xl border border-[#e7e4de] bg-white px-3 text-xs font-semibold text-[#6d6e72]"><option value="USER">User</option><option value="ADMIN">Admin</option><option value="MODERATOR">Moderator</option><option value="SUPPORT">Support</option></select></div></div></div>}\n      {toast && <div className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#1b1c1f] px-4 py-3 text-xs font-medium text-white shadow-xl"><CheckCircle2 className="h-4 w-4 text-[#c6a967]" />{toast}</div>}
    </div>
  );
}
