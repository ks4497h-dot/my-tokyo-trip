
import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, ChevronUp, Edit2, Trash2, DollarSign, Hotel, 
  Camera, Map as MapIcon, X, Plane, Clock, Plus, Utensils, 
  MapPin, ShoppingBag, MoreHorizontal, Train, FileText, Navigation 
} from 'lucide-react';
import { BubbleCard, BubbleButton, InputField, MotionListItem } from './ui/BubbleComponents';
import { FlightSection } from './FlightSection';
import { ItineraryItem, Accommodation, SubStep, BudgetCategory } from '../types';
import { AnimatePresence, motion } from 'framer-motion';
import { saveImageToDB, getImageFromDB, dataURLtoBlob } from '../lib/db';

interface ScheduleTabProps {
  flights: any;
  setFlights: any;
  accommodations: any;
  setAccommodations: any;
  itinerary: any;
  setItinerary: any;
  selectedDay: number;
  exchangeRate: number;
  categories: BudgetCategory[];
}

export const ScheduleTab: React.FC<ScheduleTabProps> = ({ 
  flights, setFlights, accommodations, setAccommodations, 
  itinerary, setItinerary, selectedDay, exchangeRate, categories 
}) => {
  const [showFlights, setShowFlights] = useState(false);
  const [showLodging, setShowLodging] = useState(false);
  const [editingItem, setEditingItem] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<ItineraryItem | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageMap, setImageMap] = useState<Record<string, string>>({});

  const currentDayList = (itinerary && itinerary[selectedDay]) || [];

  useEffect(() => {
    const allItems = Object.values(itinerary || {}).flat();
    const photoIds = [
      ...allItems.flatMap((i: any) => i.photos || []), 
      ...(accommodations || []).flatMap((a: any) => a.voucherImages || [])
    ];
    photoIds.forEach(async id => {
      if (!imageMap[id]) {
        const blob = await getImageFromDB(id);
        if (blob) setImageMap(p => ({ ...p, [id]: URL.createObjectURL(blob) }));
      }
    });
  }, [itinerary, accommodations]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, cb: (id: string) => void) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const id = `img_${Date.now()}`;
      const blob = dataURLtoBlob(ev.target?.result as string);
      await saveImageToDB(id, blob);
      setImageMap(p => ({ ...p, [id]: URL.createObjectURL(blob) }));
      cb(id);
    };
    reader.readAsDataURL(file);
  };

  const saveEdit = () => {
    if (!editForm) return;
    setItinerary((p: any) => ({ 
      ...p, 
      [selectedDay]: (p[selectedDay] || []).map((i: any) => i.id === editForm.id ? editForm : i) 
    }));
    setEditingItem(null); setEditForm(null);
  };

  const openDirections = (destination: string) => {
    if (!destination) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
    window.open(url, '_blank');
  };

  const getTypeIcon = (type: string) => {
    const cat = categories.find(c => c.id === type);
    if (cat) return <span className="text-xl">{cat.icon}</span>;
    return <MoreHorizontal size={18} className="text-slate-400" />;
  };

  return (
    <div className="space-y-6 pb-36 px-1">
      <AnimatePresence>{previewImage && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" alt="Preview" />
        </motion.div>
      )}</AnimatePresence>

      <BubbleCard className="p-0 overflow-hidden shadow-sm">
        <button onClick={() => setShowFlights(!showFlights)} className="w-full flex items-center justify-between p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-2"><Plane size={14} /> 항공권 정보</div>
          {showFlights ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <AnimatePresence>{showFlights && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="px-6 pb-6 overflow-hidden">
            <FlightSection flights={flights || {}} updateFlight={(t:any, f:any, v:any) => setFlights((p:any) => ({...p, [t]: {...(p[t] || {}), [f]: v}}))} showFlights={true} toggleShowFlights={()=>{}}/>
          </motion.div>
        )}</AnimatePresence>
      </BubbleCard>

      <BubbleCard className="p-0 overflow-hidden shadow-sm">
        <button onClick={() => setShowLodging(!showLodging)} className="w-full flex items-center justify-between p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest">
          <div className="flex items-center gap-2"><Hotel size={14} /> 숙소 상세 정보</div>
          {showLodging ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <AnimatePresence>{showLodging && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="px-6 pb-6 space-y-6 overflow-hidden">
            {(accommodations || []).map((acc: any) => (
              <div key={acc.id} className="p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 space-y-4 relative">
                <button onClick={() => setAccommodations((p:any) => p.filter((a:any) => a.id !== acc.id))} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                <InputField value={acc.name} onChange={(e:any) => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, name: e.target.value} : a))} placeholder="숙소 이름" className="bg-white font-bold" />
                <div className="flex gap-2">
                  <InputField value={acc.address} onChange={(e:any) => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, address: e.target.value} : a))} placeholder="숙소 주소" className="flex-1 bg-white text-xs" />
                  <button onClick={() => openDirections(acc.address || acc.name)} className="p-3 bg-white rounded-2xl border border-slate-100 text-red-500 shadow-sm shrink-0 active:scale-95 transition-transform"><Navigation size={16}/></button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-100">
                    <Clock size={12} className="text-slate-300"/><InputField value={acc.checkIn} onChange={(e:any) => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, checkIn: e.target.value} : a))} placeholder="체크인" className="text-xs border-none p-0" />
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-2xl border border-slate-100">
                    <Clock size={12} className="text-slate-300"/><InputField value={acc.checkOut} onChange={(e:any) => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, checkOut: e.target.value} : a))} placeholder="체크아웃" className="text-xs border-none p-0" />
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-white p-3 rounded-2xl border border-slate-100">
                  <DollarSign size={14} className="text-slate-300"/><input type="number" value={acc.cost || ''} onChange={(e) => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, cost: Number(e.target.value)} : a))} className="w-full text-right font-black outline-none bg-transparent" placeholder="숙박비(¥)" />
                </div>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                  <label className="shrink-0 w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-300 cursor-pointer hover:bg-slate-50 transition shadow-sm">
                    <Plus size={20}/><input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, (id) => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, voucherImages: [...(a.voucherImages || []), id]} : a)))} />
                  </label>
                  {(acc.voucherImages || []).map((id:string) => (
                    <div key={id} className="relative shrink-0 group">
                      <img src={imageMap[id]} className="w-16 h-16 object-cover rounded-2xl cursor-pointer border border-slate-100 shadow-sm" onClick={() => setPreviewImage(imageMap[id])} alt="Voucher" />
                      <button onClick={() => setAccommodations((p:any) => p.map((a:any) => a.id === acc.id ? {...a, voucherImages: a.voucherImages.filter((x:any)=>x!==id)} : a))} className="absolute -top-1 -right-1 bg-slate-900 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-lg"><X size={10}/></button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={() => setAccommodations([...(accommodations || []), {id: Date.now(), name:'', address:'', checkIn:'', checkOut:'', cost:0, voucherImages:[]}])} className="w-full py-4 border-2 border-dashed border-slate-200 rounded-3xl text-slate-300 font-black hover:bg-white hover:border-slate-300 transition-all">+ 숙소 추가</button>
          </motion.div>
        )}</AnimatePresence>
      </BubbleCard>

      <div className="space-y-4">
        {currentDayList.map((item: any, idx: number) => (
          <MotionListItem key={item.id} index={idx}>
            <div className="p-6 rounded-[2.5rem] bg-white border border-slate-100 shadow-sm transition-all active:scale-[0.99]">
              {editingItem === item.id && editForm ? (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <InputField value={editForm.time} onChange={(e:any) => setEditForm({...editForm, time: e.target.value})} className="w-24 text-center font-black shrink-0" type="time"/>
                    <InputField value={editForm.title} onChange={(e:any) => setEditForm({...editForm, title: e.target.value})} className="flex-1 font-black" placeholder="일정 제목" />
                  </div>
                  
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                    {categories.map(cat => (
                      <button 
                        key={cat.id} 
                        onClick={() => setEditForm({...editForm, type: cat.id})}
                        className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${editForm.type === cat.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-100'}`}
                      >
                        {cat.icon} {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <FileText size={14} className="absolute left-4 top-4 text-slate-300" />
                    <textarea 
                      value={editForm.note || ''} 
                      onChange={(e) => setEditForm({...editForm, note: e.target.value})} 
                      className="w-full p-4 pl-10 bg-slate-50 rounded-2xl text-xs font-bold outline-none border border-transparent focus:border-slate-200 resize-none h-20" 
                      placeholder="메모를 입력하세요"
                    />
                  </div>

                  <div className="p-4 bg-slate-50 rounded-3xl space-y-3">
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase">비용 및 통화</span><button onClick={() => setEditForm({...editForm, currency: editForm.currency === 'JPY' ? 'KRW' : 'JPY'})} className="px-3 py-1 bg-white rounded-full text-[10px] font-black shadow-sm">{editForm.currency || 'KRW'}</button></div>
                    <InputField type="number" value={editForm.cost || ''} onChange={(e) => setEditForm({...editForm, cost: Number(e.target.value)})} className="w-full text-right font-black" placeholder="0" />
                    <div className="space-y-2 pt-2 border-t border-slate-200/50">
                      <button onClick={() => setEditForm({...editForm, subSteps: [...(editForm.subSteps || []), {id: `s_${Date.now()}`, title: '', amount: '', currency: 'KRW'}]})} className="text-[10px] font-bold text-red-500">+ 세부 항목 추가</button>
                      {(editForm.subSteps || []).map((s:any) => (
                        <div key={s.id} className="flex gap-2 p-2 bg-white rounded-xl border border-slate-100 items-center">
                          <input value={s.title} onChange={(e) => setEditForm({...editForm, subSteps: editForm.subSteps?.map((x:any) => x.id === s.id ? {...x, title: e.target.value} : x)})} className="flex-1 text-xs font-bold bg-transparent outline-none" placeholder="세부 항목명" />
                          <input type="number" value={s.amount} onChange={(e) => setEditForm({...editForm, subSteps: editForm.subSteps?.map((x:any) => x.id === s.id ? {...x, amount: e.target.value} : x)})} className="w-16 text-right text-xs font-black bg-transparent outline-none" placeholder="0" />
                          <button onClick={() => setEditForm({...editForm, subSteps: editForm.subSteps?.filter((x:any)=>x.id!==s.id)})} className="text-slate-200 shrink-0"><X size={14}/></button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setItinerary((p:any) => ({...p, [selectedDay]: p[selectedDay].filter((x:any) => x.id !== item.id)}))} className="p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-colors"><Trash2 size={20}/></button>
                    <BubbleButton onClick={saveEdit} className="flex-1 bg-slate-900 text-white font-black shadow-lg">저장 완료</BubbleButton>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">{getTypeIcon(item.type)}</div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-300">{item.time}</span>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[17px] font-black text-slate-900 leading-tight">{item.title}</h3>
                          <button onClick={() => openDirections(item.title)} className="p-1.5 bg-slate-50 text-red-500 rounded-lg hover:bg-slate-100 transition-colors shadow-sm"><Navigation size={12}/></button>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => { setEditingItem(item.id); setEditForm({...item, currency: item.currency || 'KRW'}); }} className="p-2 text-slate-300 hover:text-slate-600 transition-colors"><Edit2 size={16}/></button>
                  </div>
                  {item.note && (
                    <div className="bg-slate-50/50 p-3 rounded-xl flex gap-2 items-start border border-slate-100/30">
                      <FileText size={12} className="text-slate-300 mt-0.5 shrink-0" />
                      <p className="text-[11px] font-bold text-slate-500 whitespace-pre-wrap">{item.note}</p>
                    </div>
                  )}
                  {item.subSteps && item.subSteps.length > 0 && (
                    <div className="space-y-1.5 pl-1.5 border-l-2 border-slate-50">
                      {item.subSteps.map((s: SubStep) => (
                        <div key={s.id} className="flex items-center justify-between group">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">• {s.title}</span>
                            <button onClick={() => openDirections(s.title)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-slate-50 text-red-400 rounded-md"><Navigation size={10}/></button>
                          </div>
                          {s.amount && <span className="text-[10px] font-black text-slate-300">{Number(s.amount).toLocaleString()}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="text-right text-[14px] font-black text-red-500">
                    {item.currency === 'JPY' ? '¥' : '₩'}
                    {(Number(item.cost || 0) + (item.subSteps || []).reduce((a:any,c:any)=>a+Number(c.amount||0),0)).toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          </MotionListItem>
        ))}
        <button onClick={() => setItinerary((p:any) => ({...p, [selectedDay]: [...(p[selectedDay] || []), { id: Date.now(), title: '새로운 일정', time: '12:00', type: 'etc', cost: 0, currency: 'JPY', subSteps: [], note: '' }]}))} className="w-full py-6 border-2 border-dashed border-slate-200 rounded-[2.5rem] text-slate-300 font-black hover:bg-white hover:border-slate-300 transition-all">+ Add Plan</button>
      </div>
    </div>
  );
};
