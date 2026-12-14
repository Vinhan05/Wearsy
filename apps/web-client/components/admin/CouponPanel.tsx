"use client";

import { FormEvent, useEffect, useState } from "react";
import { Copy, Ticket, XCircle } from "lucide-react";

type Coupon = {
  id: string;
  code?: string;
  code_preview?: string;
  benefit_type: "PREMIUM_DAYS" | "PERCENT" | "FIXED";
  value: number;
  used_count: number;
  max_uses?: number | null;
  expires_at?: string | null;
  is_active: boolean;
};

export function CouponPanel({ onNotify }: { onNotify: (message: string) => void }) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [benefitType, setBenefitType] = useState<Coupon["benefit_type"]>("PREMIUM_DAYS");
  const [value, setValue] = useState("30");
  const [maxUses, setMaxUses] = useState("1");
  const [expiresAt, setExpiresAt] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const response = await fetch("/api/admin/coupons", { credentials: "include" });
    if (response.ok) setCoupons(await response.json());
  };
  useEffect(() => { void load(); }, []);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/admin/coupons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ benefit_type: benefitType, value: Number(value), max_uses: maxUses ? Number(maxUses) : undefined, expires_at: expiresAt || undefined }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Không thể tạo coupon");
      await load();
      onNotify(`Đã tạo mã ${result.code}`);
    } catch (error) { onNotify(error instanceof Error ? error.message : "Không thể tạo coupon"); }
    finally { setBusy(false); }
  };

  const revoke = async (id: string) => {
    if (!window.confirm("Bạn có chắc muốn thu hồi coupon này? Coupon sẽ không thể sử dụng tiếp.")) return;
    const response = await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    if (response.ok) { await load(); onNotify("Đã thu hồi coupon"); }
  };

  return <section id="coupons" className="mt-5 scroll-mt-24 rounded-[22px] border border-[#ebe8e2] bg-white p-5 shadow-[0_8px_24px_rgba(24,24,27,0.035)] sm:p-6">
    <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f1eadc] text-[#997435]"><Ticket className="h-5 w-5" /></div><div><h3 className="font-heading text-[17px] font-bold">Cấp mã coupon</h3><p className="mt-1 text-xs text-[#a0a1a6]">Tạo mã ưu đãi và thu hồi mã không còn hiệu lực.</p></div></div>
    <form onSubmit={create} className="mt-5 grid gap-3 sm:grid-cols-4"><select value={benefitType} onChange={(e) => setBenefitType(e.target.value as Coupon["benefit_type"])} className="h-11 rounded-lg border border-[#e7e4de] bg-[#fbfaf8] px-3 text-xs sm:h-10"><option value="PREMIUM_DAYS">Premium (ngày)</option><option value="PERCENT">Giảm theo %</option><option value="FIXED">Giảm cố định</option></select><input value={value} onChange={(e) => setValue(e.target.value)} type="number" min="1" required className="h-11 rounded-lg border border-[#e7e4de] bg-[#fbfaf8] px-3 text-xs sm:h-10" placeholder="Giá trị" /><input value={maxUses} onChange={(e) => setMaxUses(e.target.value)} type="number" min="1" className="h-11 rounded-lg border border-[#e7e4de] bg-[#fbfaf8] px-3 text-xs sm:h-10" placeholder="Số lượt dùng" /><button disabled={busy} className="h-11 rounded-lg bg-[#1b1c1f] px-4 text-xs font-bold text-white disabled:opacity-60 sm:h-10">{busy ? "Đang tạo..." : "Tạo mã tự động"}</button></form>
    <div className="mt-5 hidden overflow-x-auto sm:block"><table className="w-full min-w-[640px] text-left"><thead><tr className="border-b border-[#f0eee9] text-[10px] uppercase tracking-[0.12em] text-[#aaa9a4]"><th className="px-2 py-3">Mã</th><th className="px-2 py-3">Ưu đãi</th><th className="px-2 py-3">Đã dùng</th><th className="px-2 py-3">Trạng thái</th><th className="px-2 py-3 text-right">Thao tác</th></tr></thead><tbody>{coupons.map((coupon) => <tr key={coupon.id} className="border-b border-[#f4f2ee] last:border-0"><td className="px-2 py-3 text-xs font-bold">{coupon.code || coupon.code_preview}<button onClick={() => { if (coupon.code) void navigator.clipboard.writeText(coupon.code); onNotify("Đã sao chép mã"); }} className="ml-2 text-[#9b7b43]" aria-label="Sao chép mã"><Copy className="inline h-3.5 w-3.5" /></button></td><td className="px-2 py-3 text-xs">{coupon.value}{coupon.benefit_type === "PERCENT" ? "%" : coupon.benefit_type === "PREMIUM_DAYS" ? " ngày" : "₫"}</td><td className="px-2 py-3 text-xs text-[#777878]">{coupon.used_count}/{coupon.max_uses ?? "∞"}</td><td className="px-2 py-3 text-xs">{coupon.is_active ? <span className="text-emerald-600">Đang hoạt động</span> : <span className="text-rose-500">Đã thu hồi</span>}</td><td className="px-2 py-3 text-right">{coupon.is_active && <button onClick={() => void revoke(coupon.id)} className="text-rose-500" aria-label="Thu hồi coupon"><XCircle className="h-4 w-4" /></button>}</td></tr>)}</tbody></table>{coupons.length === 0 && <p className="py-6 text-center text-xs text-[#a0a1a6]">Chưa có coupon nào.</p>}</div><div className="mt-5 space-y-3 sm:hidden">{coupons.map((coupon) => <article key={coupon.id} className="rounded-2xl border border-[#eeeae2] bg-[#fcfbf8] p-4"><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><p className="text-sm font-bold">{coupon.code || coupon.code_preview}</p><button onClick={() => { if (coupon.code) void navigator.clipboard.writeText(coupon.code); onNotify("Đã sao chép mã"); }} className="min-h-9 min-w-9 rounded-lg text-[#9b7b43]" aria-label="Sao chép mã"><Copy className="mx-auto h-4 w-4" /></button></div><p className="mt-2 text-xs text-[#777878]">Ưu đãi: {coupon.value}{coupon.benefit_type === "PERCENT" ? "%" : coupon.benefit_type === "PREMIUM_DAYS" ? " ngày" : "₫"}</p><p className="mt-1 text-xs text-[#777878]">Đã dùng: {coupon.used_count}/{coupon.max_uses ?? "∞"}</p></div>{coupon.is_active && <button onClick={() => void revoke(coupon.id)} className="min-h-10 min-w-10 rounded-xl text-rose-500" aria-label="Thu hồi coupon"><XCircle className="mx-auto h-4 w-4" /></button>}</div><p className={`mt-3 text-xs font-semibold ${coupon.is_active ? "text-emerald-600" : "text-rose-500"}`}>{coupon.is_active ? "Đang hoạt động" : "Đã thu hồi"}</p></article>)}{coupons.length === 0 && <p className="py-6 text-center text-xs text-[#a0a1a6]">Chưa có coupon nào.</p>}</div>
  </section>;
}
