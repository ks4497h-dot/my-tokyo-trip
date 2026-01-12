
import React, { useState } from 'react';
import { BubbleCard, InputField, BubbleButton } from './ui/BubbleComponents';
import { 
  ArrowRightLeft, Plus, Settings2, TrendingUp, Trash2, 
  ChevronDown, ChevronUp, CheckCircle2, DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BudgetCategory, Expense } from '../types';

interface BudgetTabProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  itinerary: any;
  accommodations: any;
  exchangeRate: number;
  budgetGoal: number;
  setBudgetGoal: (val: number) => void;
  categories: BudgetCategory[];
  setCategories: React.Dispatch<React.SetStateAction<BudgetCategory[]>>;
}

export const BudgetTab: React.FC<BudgetTabProps> = ({ 
  expenses, setExpenses, itinerary, accommodations, exchangeRate, 
  budgetGoal, setBudgetGoal, categories, setCategories 
}) => {
  const [viewCurrency, setViewCurrency] = useState<'JPY' | 'KRW'>('JPY');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [showCatManager, setShowCatManager] = useState(false);
  const [newCatLabel, setNewCatLabel] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('💰');
  
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpAmount, setNewExpAmount] = useState<string>('');
  const [newExpCat, setNewExpCat] = useState<string>('etc');

  const getCategoryDetails = (catId: string) => {
    const found = categories.find(c => c.id === catId);
    if (found) {
      const colorMap: Record<string, string> = {
        orange: 'bg-orange-100 text-orange-500',
        blue: 'bg-blue-100 text-blue-500',
        pink: 'bg-pink-100 text-pink-500',
        emerald: 'bg-emerald-100 text-emerald-500',
        purple: 'bg-purple-100 text-purple-500',
        slate: 'bg-slate-100 text-slate-500'
      };
      return { 
        icon: <span>{found.icon}</span>, 
        color: colorMap[found.color] || 'bg-slate-100 text-slate-500', 
        label: found.label 
      };
    }
    return { icon: <span>💸</span>, color: 'bg-slate-100 text-slate-500', label: '기타' };
  };

  // Aggregate Auto Expenses
  const autoExpenses: any[] = [];
  let totalAutoJPY = 0;

  if (itinerary) {
    Object.entries(itinerary).forEach(([day, items]: [string, any]) => {
      items.forEach((item: any) => {
        const itemTotalOriginal = Number(item.cost || 0) + (item.subSteps || []).reduce((acc: number, sub: any) => acc + Number(sub.amount || 0), 0);
        const itemTotalInJPY = item.currency === 'KRW' ? itemTotalOriginal / (exchangeRate / 100) : itemTotalOriginal;

        if (itemTotalOriginal > 0) {
          totalAutoJPY += itemTotalInJPY;
          autoExpenses.push({
            id: `auto-${item.id}`,
            day, 
            title: item.title, 
            type: item.type,
            displayAmount: itemTotalOriginal,
            displayCurrency: item.currency || 'KRW',
            amountInJPY: itemTotalInJPY,
            source: 'itinerary'
          });
        }
      });
    });
  }

  const accSpentJPY = (accommodations || []).reduce((a: any, c: any) => a + Number(c.cost || 0), 0);
  const manualSpentJPY = (expenses || []).reduce((a: any, c: any) => {
    const amt = c.currency === 'KRW' ? c.amount / (exchangeRate / 100) : c.amount;
    return a + amt;
  }, 0);

  const totalSpentJPY = totalAutoJPY + accSpentJPY + manualSpentJPY;
  const progress = Math.min((totalSpentJPY / budgetGoal) * 100, 100);

  const addManualExpense = () => {
    if (!newExpTitle.trim() || !newExpAmount) return;
    const newExp: Expense = {
      id: Date.now(),
      title: newExpTitle,
      amount: Number(newExpAmount),
      currency: 'JPY',
      category: newExpCat,
      date: new Date().toISOString()
    };
    setExpenses(prev => [...prev, newExp]);
    setNewExpTitle('');
    setNewExpAmount('');
  };

  const addCategory = () => {
    if (!newCatLabel.trim()) return;
    const newCat: BudgetCategory = {
      id: `custom-${Date.now()}`,
      label: newCatLabel,
      icon: newCatEmoji,
      color: 'slate'
    };
    setCategories(prev => [...prev, newCat]);
    setNewCatLabel('');
    setNewCatEmoji('💰');
  };

  return (
    <div className="space-y-6 pb-36 px-1">
      {/* 1. Summary Card */}
      <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-[10px] font-black text-slate-300 uppercase flex items-center gap-1"><TrendingUp size={12} /> 누적 지출 합계</p>
            <h3 className="text-[28px] font-black text-slate-900 tracking-tighter">
              {viewCurrency === 'JPY' ? '¥' : '₩'}
              {(viewCurrency === 'JPY' ? totalSpentJPY : totalSpentJPY * (exchangeRate / 100)).toLocaleString(undefined, {maximumFractionDigits:0})}
            </h3>
          </div>
          <button onClick={() => setViewCurrency(v => v === 'JPY' ? 'KRW' : 'JPY')} className="p-3 bg-slate-50 rounded-2xl text-slate-400 shadow-sm active:scale-95 transition-transform"><ArrowRightLeft size={18}/></button>
        </div>
        
        <div className="bg-slate-50/50 p-5 rounded-[2rem] border border-slate-100/50 mb-6">
          <div className="flex justify-between items-center mb-4"><span className="text-[11px] font-black text-slate-400">목표 예산(¥)</span><button onClick={() => setIsEditingGoal(!isEditingGoal)} className="text-[11px] font-black text-red-500 bg-white px-3 py-1 rounded-full shadow-sm">{isEditingGoal ? '완료' : '목표 수정'}</button></div>
          {isEditingGoal ? <InputField type="number" value={budgetGoal} onChange={(e: any) => setBudgetGoal(Number(e.target.value))} className="bg-white" /> : <div className="text-[20px] font-black text-slate-800">¥{budgetGoal.toLocaleString()}</div>}
        </div>

        <div className="relative h-4 bg-slate-100 rounded-full overflow-hidden">
          <motion.div animate={{ width: `${progress}%` }} className={`h-full ${progress >= 90 ? 'bg-red-500' : progress >= 75 ? 'bg-orange-400' : 'bg-slate-900'} transition-all duration-1000`} />
        </div>
        <div className="flex justify-between mt-2"><span className="text-[10px] font-bold text-slate-300">0%</span><span className="text-[10px] font-bold text-slate-400">{progress.toFixed(1)}% 달성</span><span className="text-[10px] font-bold text-slate-300">100%</span></div>
      </motion.div>

      {/* 2. Manual Expense Input */}
      <BubbleCard className="p-6">
        <h4 className="text-[11px] font-black text-slate-400 uppercase mb-4 flex items-center gap-2">
          <Plus size={14} className="text-slate-300"/> 현장 지출 추가 (수동)
        </h4>
        <div className="space-y-4">
          <div className="flex gap-2">
            <InputField placeholder="항목명 (예: 자판기 콜라)" value={newExpTitle} onChange={(e:any) => setNewExpTitle(e.target.value)} className="flex-1" />
            <div className="flex items-center gap-1 bg-slate-50 px-3 rounded-2xl border border-slate-200">
              <span className="text-xs font-black text-slate-400">¥</span>
              <input type="number" placeholder="0" value={newExpAmount} onChange={(e) => setNewExpAmount(e.target.value)} className="w-16 bg-transparent font-black text-sm outline-none" />
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
            {categories.map(cat => (
              <button 
                key={cat.id} 
                onClick={() => setNewExpCat(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${newExpCat === cat.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-400 border-slate-100'}`}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
          <BubbleButton onClick={addManualExpense} variant="secondary" className="w-full py-4 text-xs">지출 기록하기</BubbleButton>
        </div>
      </BubbleCard>

      {/* 3. Category Manager */}
      <BubbleCard className="p-0 overflow-hidden">
        <button onClick={() => setShowCatManager(!showCatManager)} className="w-full flex items-center justify-between p-6 text-[11px] font-black text-slate-400 uppercase tracking-widest bg-white">
          <div className="flex items-center gap-2"><Settings2 size={14} /> 카테고리 관리</div>
          {showCatManager ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <AnimatePresence>
          {showCatManager && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="px-6 pb-6 overflow-hidden space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {categories.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{cat.icon}</span>
                      <span className="text-[11px] font-bold text-slate-700">{cat.label}</span>
                    </div>
                    {/* Only allow deleting non-default categories if you want protection */}
                    {!['food', 'transport', 'shopping', 'landmark', 'lodging', 'etc'].includes(cat.id) && (
                      <button onClick={() => setCategories(prev => prev.filter(c => c.id !== cat.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={12}/></button>
                    )}
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex gap-2">
                  <input value={newCatEmoji} onChange={(e) => setNewCatEmoji(e.target.value)} className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl text-center text-xl outline-none focus:ring-2 focus:ring-red-100 transition" />
                  <InputField placeholder="카테고리명" value={newCatLabel} onChange={(e:any) => setNewCatLabel(e.target.value)} className="flex-1" />
                  <button onClick={addCategory} className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center shrink-0"><Plus size={20}/></button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </BubbleCard>

      {/* 4. Combined List */}
      <div className="space-y-3">
        <h4 className="px-2 text-[11px] font-black text-slate-400 uppercase tracking-wider">전체 지출 내역</h4>
        
        {/* Manual Expenses First */}
        {expenses.map((ex) => {
          const details = getCategoryDetails(ex.category);
          return (
            <div key={ex.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 flex justify-between items-center shadow-sm relative overflow-hidden">
               <div className="absolute top-0 left-0 w-1 h-full bg-slate-900/10"></div>
               <div className="flex items-center gap-4">
                <div className={`w-10 h-10 ${details.color} rounded-2xl flex items-center justify-center shrink-0 text-xl`}>{details.icon}</div>
                <div>
                  <p className="text-[13px] font-black text-slate-800 line-clamp-1">{ex.title}</p>
                  <p className="text-[10px] font-bold text-red-500">Manual • {details.label}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right shrink-0">
                  <p className="text-[14px] font-black text-slate-900">{viewCurrency === 'JPY' ? '¥' : '₩'}{(viewCurrency === 'JPY' ? ex.amount : ex.amount * (exchangeRate/100)).toLocaleString(undefined, {maximumFractionDigits:0})}</p>
                </div>
                <button onClick={() => setExpenses(prev => prev.filter(e => e.id !== ex.id))} className="text-slate-200 hover:text-red-500 transition-colors"><Trash2 size={14}/></button>
              </div>
            </div>
          );
        })}

        {/* Accommodations */}
        {(accommodations || []).map((acc: any) => {
          const details = getCategoryDetails('lodging');
          if (!acc.cost) return null;
          return (
            <div key={acc.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 ${details.color} rounded-2xl flex items-center justify-center shrink-0 text-xl`}>{details.icon}</div>
                <div><p className="text-[13px] font-black text-slate-800 line-clamp-1">{acc.name}</p><p className="text-[10px] font-bold text-slate-400">Lodging • {acc.checkIn} ~</p></div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[14px] font-black text-slate-900">{viewCurrency === 'JPY' ? '¥' : '₩'}{(viewCurrency === 'JPY' ? acc.cost : acc.cost * (exchangeRate/100)).toLocaleString(undefined, {maximumFractionDigits:0})}</p>
              </div>
            </div>
          );
        })}

        {/* Auto Expenses from Itinerary */}
        {autoExpenses.map((ex) => {
          const details = getCategoryDetails(ex.type);
          return (
            <div key={ex.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 flex justify-between items-center shadow-sm">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 ${details.color} rounded-2xl flex items-center justify-center shrink-0 text-xl`}>{details.icon}</div>
                <div><p className="text-[13px] font-black text-slate-800 line-clamp-1">{ex.title}</p><p className="text-[10px] font-bold text-slate-400">Day {ex.day} • {details.label}</p></div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[14px] font-black text-slate-900">{viewCurrency === 'JPY' ? '¥' : '₩'}{(viewCurrency === 'JPY' ? ex.amountInJPY : ex.amountInJPY * (exchangeRate/100)).toLocaleString(undefined, {maximumFractionDigits:0})}</p>
                <p className="text-[9px] font-bold text-slate-300">원본: {ex.displayCurrency === 'JPY' ? '¥' : '₩'}{ex.displayAmount.toLocaleString()}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
