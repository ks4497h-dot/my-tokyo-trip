import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, FileText, Trash2, Plus, Camera, X } from 'lucide-react';
import { BubbleCard, InputField, MotionListItem } from './ui/BubbleComponents';
import { AnimatePresence, motion } from 'framer-motion';
import { saveImageToDB, getImageFromDB, dataURLtoBlob } from '../lib/db';

export const ChecklistTab: React.FC<any> = ({ checklist, setChecklist }) => {
  const [newItem, setNewItem] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageMap, setImageMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const photoIds = (checklist || []).flatMap((item: any) => item.photos || []);
    photoIds.forEach(async (id: string) => {
      if (!imageMap[id]) {
        const blob = await getImageFromDB(id);
        if (blob) setImageMap(p => ({ ...p, [id]: URL.createObjectURL(blob) }));
      }
    });
  }, [checklist]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, itemId: number) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async (ev) => {
      const id = `chk_img_${Date.now()}`;
      const blob = dataURLtoBlob(ev.target?.result as string);
      await saveImageToDB(id, blob);
      setImageMap(p => ({ ...p, [id]: URL.createObjectURL(blob) }));
      setChecklist((p: any) => p.map((c: any) => c.id === itemId ? { ...c, photos: [...(c.photos || []), id] } : c));
    };
  };

  const removePhoto = (itemId: number, photoId: string) => {
    setChecklist((p: any) => p.map((c: any) => c.id === itemId ? { ...c, photos: (c.photos || []).filter((pid: string) => pid !== photoId) } : c));
  };

  const addItem = () => {
    if (!newItem.trim()) return;
    setChecklist((p: any) => [...p, { id: Date.now(), text: newItem, checked: false, memo: '', photos: [] }]);
    setNewItem('');
  };

  return (
    <div className="space-y-4 pb-36 px-1">
      <AnimatePresence>{previewImage && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl" alt="Preview" />
        </motion.div>
      )}</AnimatePresence>

      <BubbleCard className="p-6">
        <div className="flex gap-2">
          <InputField value={newItem} onChange={(e: any) => setNewItem(e.target.value)} placeholder="준비물 추가..." onKeyPress={(e: any) => e.key === 'Enter' && addItem()} />
          <button onClick={addItem} className="bg-slate-900 text-white px-6 rounded-2xl font-black flex items-center gap-2 shrink-0"><Plus size={18} /> 추가</button>
        </div>
      </BubbleCard>

      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {(checklist || []).map((item: any, idx: number) => (
            <MotionListItem key={item.id} index={idx}>
              <div className={`p-5 rounded-[2.5rem] border transition-all ${item.checked ? 'bg-slate-50 opacity-60' : 'bg-white border-slate-100 shadow-sm'}`}>
                <div className="flex items-start gap-4">
                  <button className="mt-1" onClick={() => setChecklist((p: any) => p.map((c: any) => c.id === item.id ? { ...c, checked: !c.checked } : c))}>
                    {item.checked ? <CheckCircle2 size={24} className="text-slate-900" /> : <Circle size={24} className="text-slate-200" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`font-black text-sm ${item.checked ? 'line-through text-slate-400' : 'text-slate-800'}`}>{item.text}</p>
                    <div className="mt-2 flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100"><FileText size={10} className="text-slate-300" /><input value={item.memo || ''} onChange={(e) => setChecklist((p: any) => p.map((c: any) => c.id === item.id ? { ...c, memo: e.target.value } : c))} className="w-full bg-transparent text-[11px] font-bold text-slate-500 outline-none" placeholder="수량/메모..." /></div>
                    <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide">
                      <label className="shrink-0 w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-300 cursor-pointer hover:bg-slate-100 transition"><Camera size={16} /><input type="file" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, item.id)} /></label>
                      {(item.photos || []).map((id: string) => (
                        <div key={id} className="relative shrink-0 group">
                          <img src={imageMap[id]} className="w-12 h-12 object-cover rounded-xl border border-slate-100 cursor-pointer" onClick={() => setPreviewImage(imageMap[id])} alt="Checklist Photo" />
                          <button onClick={(e) => { e.stopPropagation(); removePhoto(item.id, id); }} className="absolute -top-1 -right-1 bg-slate-900 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition shadow-md"><X size={10} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => setChecklist((p: any) => p.filter((c: any) => c.id !== item.id))} className="mt-1 text-slate-200 hover:text-red-500 transition-colors shrink-0"><Trash2 size={18} /></button>
                </div>
              </div>
            </MotionListItem>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};