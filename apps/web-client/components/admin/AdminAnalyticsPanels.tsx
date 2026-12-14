"use client";

import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Image, Shirt, Sparkles } from 'lucide-react';

type WardrobeData = { totals: { total: number; active: number; processing: number; completed: number }; recent: Array<{ id: string; name: string; brand: string; status: string; ai_processing_status: string }> };
type AiData = { totals: { outfits: number; aiOutfits: number; favorites: number; shoppingChecks: number }; recent: Array<{ id: string; title: string; occasion?: string; ai_generated: boolean; elegance_score?: number; is_favorite: boolean }> };

function Stat({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Shirt }) {
  return <div className="rounded-2xl border border-[#eeeae2] bg-[#fcfbf8] p-4"><div className="flex items-center justify-between"><p className="text-[11px] font-medium text-[#888983]">{label}</p><Icon className="h-4 w-4 text-[#a47b38]" /></div><p className="mt-2 font-heading text-2xl font-extrabold text-[#292a2e]">{value.toLocaleString('vi-VN')}</p></div>;
}

export function AdminAnalyticsPanels() {
  const [wardrobe, setWardrobe] = useState<WardrobeData | null>(null);
  const [ai, setAi] = useState<AiData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetch('/api/admin/analytics/wardrobe', { credentials: 'include' }), fetch('/api/admin/analytics/ai', { credentials: 'include' })])
      .then(async ([wardrobeResponse, aiResponse]) => {
        if (!wardrobeResponse.ok || !aiResponse.ok) throw new Error('Backend chưa triển khai API phân tích quản trị.');
        setWardrobe(await wardrobeResponse.json());
        setAi(await aiResponse.json());
      })
      .catch((reason) => setError(reason instanceof Error ? reason.message : 'Không tải được phân tích quản trị.'));
  }, []);

  return <div className="mt-5 grid gap-5 xl:grid-cols-2">
    <section className="scroll-mt-24 rounded-[22px] border border-[#ebe8e2] bg-white p-5 shadow-[0_8px_24px_rgba(24,24,27,0.035)] sm:p-6"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e9eff1] text-[#527b88]"><Shirt className="h-5 w-5" /></div><div><h3 className="font-heading text-[17px] font-bold">Tủ đồ & sản phẩm</h3><p className="mt-1 text-xs text-[#a0a1a6]">Theo dõi dữ liệu trang phục và xử lý ảnh.</p></div></div>{error ? <p className="mt-5 rounded-xl bg-rose-50 p-3 text-xs text-rose-600">{error}</p> : wardrobe ? <><div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Tổng trang phục" value={wardrobe.totals.total} icon={Shirt} /><Stat label="Đang hoạt động" value={wardrobe.totals.active} icon={CheckCircle2} /><Stat label="Đang xử lý AI" value={wardrobe.totals.processing} icon={Activity} /><Stat label="Đã hoàn tất" value={wardrobe.totals.completed} icon={Image} /></div><div className="mt-5 divide-y divide-[#f0eee9]">{wardrobe.recent.slice(0, 5).map((item) => <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-xs"><div><p className="font-semibold text-[#292a2e]">{item.name}</p><p className="mt-1 text-[11px] text-[#9a9a9a]">{item.brand || 'Không có thương hiệu'}</p></div><span className="rounded-full bg-[#f2eadb] px-2 py-1 text-[10px] font-bold text-[#927039]">{item.ai_processing_status}</span></div>)}</div></> : <p className="mt-6 text-xs text-[#a0a1a6]">Đang tải dữ liệu...</p>}</section>
    <section className="scroll-mt-24 rounded-[22px] border border-[#ebe8e2] bg-white p-5 shadow-[0_8px_24px_rgba(24,24,27,0.035)] sm:p-6"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#eeeaf5] text-[#7867a3]"><Sparkles className="h-5 w-5" /></div><div><h3 className="font-heading text-[17px] font-bold">AI Stylist</h3><p className="mt-1 text-xs text-[#a0a1a6]">Theo dõi outfit và hoạt động gợi ý AI.</p></div></div>{ai ? <><div className="mt-5 grid grid-cols-2 gap-3"><Stat label="Tổng outfit" value={ai.totals.outfits} icon={Shirt} /><Stat label="Outfit do AI tạo" value={ai.totals.aiOutfits} icon={Sparkles} /><Stat label="Được yêu thích" value={ai.totals.favorites} icon={CheckCircle2} /><Stat label="Kiểm tra mua sắm" value={ai.totals.shoppingChecks} icon={Activity} /></div><div className="mt-5 divide-y divide-[#f0eee9]">{ai.recent.slice(0, 5).map((outfit) => <div key={outfit.id} className="flex items-center justify-between gap-3 py-3 text-xs"><div><p className="font-semibold text-[#292a2e]">{outfit.title}</p><p className="mt-1 text-[11px] text-[#9a9a9a]">{outfit.occasion || 'Không phân loại'} · {outfit.ai_generated ? 'AI' : 'Thủ công'}</p></div><span className="text-[10px] font-bold text-[#927039]">{outfit.elegance_score ? `${outfit.elegance_score}/10` : '—'}</span></div>)}</div></> : <p className="mt-6 text-xs text-[#a0a1a6]">Đang tải dữ liệu...</p>}</section>
  </div>;
}
