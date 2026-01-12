import React, { useMemo, useState } from 'react';
import {
  UtensilsCrossed,
  MapPin,
  Trash2,
  Coffee,
  Camera,
  Link as LinkIcon,
  PencilLine,
  CheckCircle2,
  ExternalLink,
  Plus
} from 'lucide-react';
import { BubbleCard, BubbleButton, InputField, MotionListItem } from './ui/BubbleComponents';
import { Restaurant } from '../types';
import { ConversationHelper } from './ConversationHelper';

interface RestaurantTabProps {
  restaurants: Restaurant[];
  setRestaurants: React.Dispatch<React.SetStateAction<Restaurant[]>>;
  regionName: string;
}

const Toast = ({ text }: { text: string }) => (
  <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[999]">
    <div className="bg-slate-900 text-white text-[11px] font-bold px-5 py-2.5 rounded-full shadow-2xl border border-white/5 flex items-center gap-2 animate-in slide-in-from-bottom-2">
      <CheckCircle2 size={14} className="text-emerald-400" />
      {text}
    </div>
  </div>
);

export const RestaurantTab: React.FC<RestaurantTabProps> = ({ restaurants, setRestaurants, regionName }) => {
  const [newName, setNewName] = useState('');
  const [newLink, setNewLink] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'restaurant' | 'cafe'>('restaurant');
  const [isAdding, setIsAdding] = useState(false);
  const [showOrderHelper, setShowOrderHelper] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingLink, setEditingLink] = useState('');

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (t: string) => {
    setToast(t);
    window.setTimeout(() => setToast(null), 1200);
  };

  const filteredRestaurants = useMemo(
    () => restaurants.filter((r) => r.category === selectedCategory),
    [restaurants, selectedCategory]
  );

  const addRestaurant = async () => {
    if (!newName.trim()) return;
    setIsAdding(true);
    window.setTimeout(() => {
      const newPlace: Restaurant = {
        id: Date.now(),
        name: newName.trim(),
        category: selectedCategory,
        address: regionName,
        reservationUrl: newLink.trim() || undefined,
      };
      setRestaurants((prev) => [...prev, newPlace]);
      setNewName('');
      setNewLink('');
      setIsAdding(false);
      showToast('성공적으로 저장되었습니다');
    }, 300);
  };

  const deleteRestaurant = (id: number) => {
    setRestaurants((prev) => prev.filter((item) => item.id !== id));
    showToast('삭제되었습니다');
  };

  const beginEditLink = (id: number) => {
    const target = restaurants.find((r) => r.id === id);
    if (!target) return;
    setEditingId(id);
    setEditingLink(target.reservationUrl || '');
  };

  const saveEditLink = (id: number) => {
    setRestaurants((prev) => prev.map((r) => (r.id === id ? { ...r, reservationUrl: editingLink.trim() || undefined } : r)));
    setEditingId(null);
    setEditingLink('');
    showToast('링크가 수정되었습니다');
  };

  return (
    <div className="pb-24 space-y-4">
      {showOrderHelper && <ConversationHelper context="restaurant" onClose={() => setShowOrderHelper(false)} />}
      {toast && <Toast text={toast} />}

      <div className="flex gap-2 mb-2 p-1 bg-slate-100 rounded-[1.4rem]">
        <button
          onClick={() => setSelectedCategory("restaurant")}
          className={`flex-1 py-2.5 rounded-2xl font-bold transition flex items-center justify-center gap-2 text-sm
            ${selectedCategory === "restaurant" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
        >
          <UtensilsCrossed size={16} /> 맛집
        </button>
        <button
          onClick={() => setSelectedCategory("cafe")}
          className={`flex-1 py-2.5 rounded-2xl font-bold transition flex items-center justify-center gap-2 text-sm
            ${selectedCategory === "cafe" ? "bg-white text-slate-800 shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
        >
          <Coffee size={16} /> 카페
        </button>
      </div>

      <BubbleCard className="p-5 border-slate-100 shadow-sm">
        <div className="space-y-3">
          <div className="flex gap-2">
            <InputField value={newName} onChange={(e: any) => setNewName(e.target.value)} placeholder={selectedCategory === 'restaurant' ? '가보고 싶은 식당' : '분위기 좋은 카페'} className="flex-1" disabled={isAdding} onKeyDown={(e: any) => e.key === 'Enter' && addRestaurant()} />
            <BubbleButton onClick={addRestaurant} disabled={isAdding} className="shrink-0 px-5 bg-slate-800 hover:bg-slate-900"><Plus size={18} /></BubbleButton>
          </div>
          <div className="relative">
            <LinkIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
            <input value={newLink} onChange={(e) => setNewLink(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addRestaurant()} placeholder="예약/리뷰 링크 (선택)" className="w-full h-11 bg-slate-50 rounded-2xl pl-10 pr-4 border border-slate-100 outline-none transition text-sm font-medium text-slate-700 placeholder-slate-300 focus:bg-white focus:border-slate-200" disabled={isAdding} />
          </div>
        </div>
      </BubbleCard>

      <div className="space-y-3">
        {filteredRestaurants.map((rest, idx) => {
          const hasLink = Boolean(rest.reservationUrl && rest.reservationUrl.trim().length > 0);
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rest.name + ' ' + (rest.address || regionName))}`;
          const instaUrl = `https://www.instagram.com/explore/tags/${encodeURIComponent(rest.name.replace(/\s/g, ''))}`;
          const linkUrl = hasLink ? rest.reservationUrl! : `https://tabelog.com/kr/rstLst/?fw=${encodeURIComponent(rest.name)}`;
          const isEditingThis = editingId === rest.id;

          return (
            <MotionListItem key={rest.id} index={idx}>
              <BubbleCard className="p-5 border-slate-100 shadow-sm transition-all hover:border-slate-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 pt-1">
                    <h3 className="text-base font-bold text-slate-800 truncate">{rest.name}</h3>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-slate-300"><MapPin size={12} className="text-slate-200" /><span className="truncate">{rest.address || regionName}</span></div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => beginEditLink(rest.id)} className="h-9 w-9 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 text-slate-400 inline-flex items-center justify-center transition shadow-sm"><PencilLine size={14} /></button>
                    <button onClick={() => deleteRestaurant(rest.id)} className="h-9 w-9 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 text-slate-400 inline-flex items-center justify-center transition shadow-sm"><Trash2 size={14} /></button>
                  </div>
                </div>

                {isEditingThis && (
                  <div className="mt-4 bg-slate-50 border border-slate-100 rounded-2xl p-3 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center gap-2 mb-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest"><LinkIcon size={12} /> 링크 수정</div>
                    <div className="flex gap-2">
                      <input value={editingLink} onChange={(e) => setEditingLink(e.target.value)} placeholder="https://..." className="flex-1 h-10 bg-white rounded-xl px-4 border border-slate-100 outline-none text-sm text-slate-700 shadow-inner" />
                      <BubbleButton className="px-4 h-10 bg-slate-800 hover:bg-slate-900" onClick={() => saveEditLink(rest.id)}>저장</BubbleButton>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 mt-4">
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 bg-white py-2.5 rounded-2xl text-[11px] font-bold text-slate-600 border border-slate-100 hover:bg-slate-50 transition shadow-sm"><MapPin size={14} className="text-slate-300" /> 구글맵</a>
                  <a href={instaUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 bg-white py-2.5 rounded-2xl text-[11px] font-bold text-slate-600 border border-slate-100 hover:bg-slate-50 transition shadow-sm"><Camera size={14} className="text-slate-300" /> 인스타</a>
                  <a href={linkUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-1.5 bg-slate-50 py-3 rounded-2xl text-[11px] font-bold text-slate-800 hover:bg-slate-100 transition col-span-2 border border-slate-100"><LinkIcon size={14} className="text-slate-400" /> {hasLink ? '상세 정보/예약' : '타베로그에서 찾기'}</a>
                  <button onClick={() => setShowOrderHelper(true)} className="h-11 rounded-2xl bg-red-500 hover:bg-red-600 text-white text-[12px] font-bold inline-flex items-center justify-center gap-2 col-span-2 transition shadow-lg shadow-red-100">🗣️ 주문이 어려울 때? (치트키)</button>
                </div>
              </BubbleCard>
            </MotionListItem>
          );
        })}
      </div>
    </div>
  );
};
