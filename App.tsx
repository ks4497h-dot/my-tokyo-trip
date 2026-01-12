
import React, { useState, useEffect } from 'react';
import { 
  Plane, Calendar, Wallet, CheckSquare, CloudSun, MapPin, X, 
  Copy, Download, Upload, Check, Settings2, CalendarDays, Sparkles
} from 'lucide-react';
import { ScheduleTab } from './components/ScheduleTab';
import { BudgetTab } from './components/BudgetTab';
import { ChecklistTab } from './components/ChecklistTab';
import { RestaurantTab } from './components/RestaurantTab';
import { TranslationFAB } from './components/ui/TranslationFAB';
import { 
  ItineraryItem, Accommodation, FlightInfo, Expense, CheckItem, Restaurant, BudgetCategory 
} from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'schedule' | 'budget' | 'checklist' | 'restaurant'>('schedule');
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [exchangeRate, setExchangeRate] = useState<number>(9.12);
  const [budgetGoal, setBudgetGoal] = useState<number>(120000);
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  
  const [travelInfo, setTravelInfo] = useState(() => {
    const saved = localStorage.getItem('travelInfo');
    return saved ? JSON.parse(saved) : { city: "TOKYO", startDate: "2026-01-25", duration: 4, temp: "8°C", weather: "Clear", dDay: "D-Day" };
  });

  const [itinerary, setItinerary] = useState<Record<number, ItineraryItem[]>>(() => {
    const saved = localStorage.getItem('itinerary');
    return saved ? JSON.parse(saved) : { 1: [] };
  });

  const [accommodations, setAccommodations] = useState<Accommodation[]>(() => {
    const saved = localStorage.getItem('accommodations');
    return saved ? JSON.parse(saved) : [];
  });

  const [flights, setFlights] = useState<Record<string, FlightInfo>>(() => {
    const saved = localStorage.getItem('flights');
    return saved ? JSON.parse(saved) : { departure: {}, return: {} };
  });

  const [checklist, setChecklist] = useState<CheckItem[]>(() => {
    const saved = localStorage.getItem('checklist');
    return saved ? JSON.parse(saved) : [];
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    const saved = localStorage.getItem('restaurants');
    return saved ? JSON.parse(saved) : [];
  });

  const [customCategories, setCustomCategories] = useState<BudgetCategory[]>(() => {
    const saved = localStorage.getItem('customCategories');
    const defaults: BudgetCategory[] = [
      { id: 'food', label: '식비', icon: '🍜', color: 'orange' },
      { id: 'transport', label: '교통', icon: '🚃', color: 'blue' },
      { id: 'shopping', label: '쇼핑', icon: '🛍️', color: 'pink' },
      { id: 'landmark', label: '관광', icon: '🗼', color: 'emerald' },
      { id: 'lodging', label: '숙소', icon: '🏨', color: 'purple' },
      { id: 'etc', label: '기타', icon: '💸', color: 'slate' },
    ];
    return saved ? JSON.parse(saved) : defaults;
  });

  useEffect(() => {
    localStorage.setItem('itinerary', JSON.stringify(itinerary));
    localStorage.setItem('accommodations', JSON.stringify(accommodations));
    localStorage.setItem('flights', JSON.stringify(flights));
    localStorage.setItem('checklist', JSON.stringify(checklist));
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('restaurants', JSON.stringify(restaurants));
    localStorage.setItem('travelInfo', JSON.stringify(travelInfo));
    localStorage.setItem('customCategories', JSON.stringify(customCategories));
  }, [itinerary, accommodations, flights, checklist, expenses, restaurants, travelInfo, customCategories]);

  const loadSampleData = () => {
    if (!confirm('현재 작성된 모든 데이터가 사라지고 도쿄 3박 4일 샘플 데이터로 대체됩니다. 계속할까요?')) return;

    const sampleItinerary: Record<number, ItineraryItem[]> = {
      1: [
        { id: 101, time: "17:00", title: "나리타 공항 도착", type: "transport", note: "입국 심사 후 스카이라이너 탑승", cost: 2570, currency: "JPY", subSteps: [] },
        { id: 102, time: "19:00", title: "신주쿠 숙소 체크인", type: "lodging", note: "짐 맡기고 가부키초 구경", cost: 0, currency: "JPY", subSteps: [] },
        { id: 103, time: "20:30", title: "이치란 라멘 신주쿠", type: "food", note: "늦은 저녁 식사", cost: 1100, currency: "JPY", subSteps: [{ id: "s1", title: "차슈 추가", amount: 250, currency: "JPY" }] }
      ],
      2: [
        { id: 201, time: "10:00", title: "시부야 스카이", type: "landmark", note: "QR 코드 미리 준비 (예약 필수)", cost: 2200, currency: "JPY", subSteps: [] },
        { id: 202, time: "13:00", title: "하라주쿠 다케시타 거리", type: "shopping", note: "크레페 먹기 & 쇼핑", cost: 0, currency: "JPY", subSteps: [
          { id: "s2", title: "마리온 크레페", amount: 650, currency: "JPY" },
          { id: "s3", title: "코스메틱 쇼핑", amount: 4500, currency: "JPY" }
        ] },
        { id: 203, time: "18:00", title: "오모테산도 힐즈", type: "landmark", note: "야경 산책", cost: 0, currency: "JPY", subSteps: [] }
      ],
      3: [
        { id: 301, time: "09:30", title: "아사쿠사 센소지", type: "landmark", note: "오미쿠지 운세 뽑기", cost: 100, currency: "JPY", subSteps: [] },
        { id: 302, time: "12:00", title: "아키하바라 전자상가", type: "shopping", note: "피규어 및 가전 구경", cost: 0, currency: "JPY", subSteps: [
          { id: "s4", title: "가챠 5회", amount: 1500, currency: "JPY" }
        ] },
        { id: 303, time: "19:00", title: "도쿄 타워", type: "landmark", note: "근처 조죠지에서 사진 촬영", cost: 1200, currency: "JPY", subSteps: [] }
      ],
      4: [
        { id: 401, time: "09:00", title: "츠키지 장외 시장", type: "food", note: "계란말이 & 카이센동", cost: 3500, currency: "JPY", subSteps: [] },
        { id: 402, time: "13:00", title: "긴자 쇼핑", type: "shopping", note: "이토야 문구점 & 유니클로", cost: 8000, currency: "JPY", subSteps: [] },
        { id: 403, time: "16:30", title: "나리타 공항 이동", type: "transport", note: "19:30 비행기 탑행 전 면세 쇼핑", cost: 2570, currency: "JPY", subSteps: [
          { id: "s5", title: "로이스 초콜릿", amount: 800, currency: "JPY" }
        ] }
      ]
    };

    const sampleAcc: Accommodation[] = [
      { id: 1, name: "호텔 그레이스리 신주쿠", address: "1-19-1 Kabukicho, Shinjuku, Tokyo", checkIn: "14:00", checkOut: "11:00", bookingId: "TK-9988", cost: 65000, voucherImages: [] }
    ];

    const sampleFlights: Record<string, FlightInfo> = {
      departure: { airport: "ICN", time: "14:30", airline: "Korean Air", flightNum: "KE703", date: "2026-01-25" },
      return: { airport: "NRT", time: "19:30", airline: "Korean Air", flightNum: "KE704", date: "2026-01-28" }
    };

    const sampleChecklist: CheckItem[] = [
      { id: 1, text: "여권 및 신분증", checked: true },
      { id: 2, text: "Visit Japan Web 등록", checked: true },
      { id: 3, text: "일본 e-SIM 활성화", checked: false },
      { id: 4, text: "돼지코 (110V 어댑터)", checked: false },
      { id: 5, text: "트래블로그 카드/엔화", checked: true, memo: "비상용 현금 3만엔" }
    ];

    const sampleRestaurants: Restaurant[] = [
      { id: 1, name: "우동신 (신주쿠)", category: "restaurant", address: "Shinjuku" },
      { id: 2, name: "츠지한 (니혼바시)", category: "restaurant", address: "Chuo-ku", reservationUrl: "https://www.tsujihan.jp" },
      { id: 3, name: "카페 레이슈 (하라주쿠)", category: "cafe", address: "Harajuku", reservationUrl: "https://reissue.jp" },
      { id: 4, name: "푸글렌 도쿄 (시부야)", category: "cafe", address: "Yoyogi Park" }
    ];

    setTravelInfo({ city: "TOKYO", startDate: "2026-01-25", duration: 4, temp: "8°C", weather: "Clear", dDay: "D-Day" });
    setItinerary(sampleItinerary);
    setAccommodations(sampleAcc);
    setFlights(sampleFlights);
    setChecklist(sampleChecklist);
    setRestaurants(sampleRestaurants);
    setBudgetGoal(120000);
    setExchangeRate(9.12);
    setExpenses([]);
    
    setIsEditingInfo(false);
    setSelectedDay(1);
    alert('도쿄 3박 4일 일정이 로드되었습니다! (입국 17:00 / 출국 19:30 비행기 기준)');
  };

  const copyToClipboard = () => {
    let text = `✈️ [${travelInfo.city}] 여행 일정 요약\n`;
    text += `📅 기간: ${travelInfo.startDate} (${travelInfo.duration}일간)\n`;
    text += `💰 설정 환율: 100¥ = ${exchangeRate}원\n`;
    text += `--------------------------\n\n`;

    Object.keys(itinerary).sort().forEach((day) => {
      const items = itinerary[Number(day)];
      if (items && items.length > 0) {
        text += `📍 Day ${day}\n`;
        items.forEach((item) => {
          const totalCost = Number(item.cost || 0) + (item.subSteps || []).reduce((acc: number, sub: any) => acc + Number(sub.amount || 0), 0);
          const currencySign = item.currency === 'JPY' ? '¥' : '₩';
          
          text += `[${item.time}] ${item.title}\n`;
          if (totalCost > 0) text += `   └ 비용: ${currencySign}${totalCost.toLocaleString()}\n`;
          if (item.note) text += `   └ 메모: ${item.note}\n`;
          
          if (item.subSteps && item.subSteps.length > 0) {
            item.subSteps.forEach((sub: any) => {
              if (sub.title) text += `     • ${sub.title}: ${currencySign}${Number(sub.amount).toLocaleString()}\n`;
            });
          }
        });
        text += `\n`;
      }
    });

    navigator.clipboard.writeText(text);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const exportData = () => {
    const fullData = { travelInfo, itinerary, accommodations, flights, checklist, expenses, restaurants, exchangeRate, budgetGoal, customCategories };
    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `travel_backup_${travelInfo.city}.json`;
    link.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (confirm('데이터를 불러오시겠습니까? 현재 데이터는 초기화됩니다.')) {
          setTravelInfo(data.travelInfo); setItinerary(data.itinerary);
          setAccommodations(data.accommodations); setFlights(data.flights);
          setChecklist(data.checklist); setExpenses(data.expenses);
          setRestaurants(data.restaurants); setExchangeRate(data.exchangeRate);
          setBudgetGoal(data.budgetGoal);
          if (data.customCategories) setCustomCategories(data.customCategories);
          window.location.reload();
        }
      } catch (err) { alert('파일이 올바르지 않습니다.'); }
    };
    reader.readAsText(file);
  };

  const dayButtons = Array.from({ length: Math.max(1, travelInfo.duration) }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans relative">
      {/* 설정 모달 */}
      {isEditingInfo && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] p-8 space-y-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-black text-slate-900">여행 정보 및 관리</h2>
              <button onClick={() => setIsEditingInfo(false)} className="p-2 bg-slate-100 rounded-full"><X size={20}/></button>
            </div>
            
            <div className="space-y-4">
              <button 
                onClick={loadSampleData}
                className="w-full flex items-center justify-center gap-2 py-4 bg-red-50 text-red-500 rounded-2xl font-black text-sm hover:bg-red-100 transition border border-red-100 shadow-sm active:scale-[0.98]"
              >
                <Sparkles size={18}/> 도쿄 3박 4일 샘플 로드
              </button>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">City</label>
                  <input value={travelInfo.city} onChange={e => setTravelInfo({...travelInfo, city: e.target.value.toUpperCase()})} className="w-full p-4 bg-slate-50 rounded-2xl font-bold mt-1 outline-none focus:ring-2 focus:ring-slate-200 transition" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Days</label>
                  <input type="number" value={travelInfo.duration} onChange={e => setTravelInfo({...travelInfo, duration: Number(e.target.value)})} className="w-full p-4 bg-slate-50 rounded-2xl font-bold mt-1 outline-none focus:ring-2 focus:ring-slate-200 transition" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Start Date</label>
                <input type="date" value={travelInfo.startDate} onChange={e => setTravelInfo({...travelInfo, startDate: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl font-bold mt-1 outline-none focus:ring-2 focus:ring-slate-200 transition" />
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase ml-1">Data Management</p>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={exportData} className="flex items-center justify-center gap-2 py-4 bg-slate-50 rounded-2xl text-[12px] font-bold text-slate-700 hover:bg-slate-100 transition"><Download size={16}/> 백업하기</button>
                  <label className="flex items-center justify-center gap-2 py-4 bg-slate-50 rounded-2xl text-[12px] font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"><Upload size={16}/> 복원하기 <input type="file" className="hidden" accept=".json" onChange={importData} /></label>
                </div>
              </div>
            </div>
            <button onClick={() => setIsEditingInfo(false)} className="w-full py-5 bg-slate-900 text-white rounded-[2rem] font-black shadow-xl active:scale-[0.98] transition">저장 및 닫기</button>
          </div>
        </div>
      )}

      {/* 헤더 */}
      <header className="bg-white px-6 pt-10 pb-4 rounded-b-[2.5rem] shadow-sm border-b border-slate-100 sticky top-0 z-40">
        <div className="flex justify-between items-center mb-4">
          <div onClick={() => setIsEditingInfo(true)} className="cursor-pointer flex items-center gap-3">
            <div>
              <div className="flex items-center gap-1.5 mb-0.5"><MapPin size={12} className="text-red-500 fill-red-500" /><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{travelInfo.city}</span></div>
              <h1 className="text-[24px] font-black tracking-tighter text-slate-900 leading-none">{travelInfo.city}<span className="text-red-500">.</span></h1>
            </div>
            <Settings2 size={16} className="text-slate-200 mt-4" />
          </div>
          <div className="flex items-center gap-2">
            <button onClick={copyToClipboard} className={`p-2.5 rounded-xl transition-all ${copyFeedback ? 'bg-emerald-50 text-emerald-500 scale-110' : 'bg-slate-50 text-slate-400'}`}>
              {copyFeedback ? <Check size={18}/> : <Copy size={18}/>}
            </button>
            <span className="bg-slate-900 text-white px-2.5 py-1.5 rounded-lg text-[10px] font-black shadow-sm">{travelInfo.dDay}</span>
            <div className="flex items-center gap-1 text-slate-500 font-bold text-[12px] ml-1"><CloudSun size={16} className="text-orange-400" />{travelInfo.temp}</div>
          </div>
        </div>
        <div className="flex gap-2 mb-4">
          <div 
            onClick={() => setIsEditingInfo(true)}
            className="flex-1 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-100/50 flex flex-col justify-center cursor-pointer hover:bg-slate-100 transition"
          >
            <div className="flex justify-between items-center">
              <p className="text-[8px] font-black text-slate-300 uppercase mb-0.5">Period</p>
              <CalendarDays size={10} className="text-slate-200" />
            </div>
            <p className="text-[11px] font-black text-slate-700">{travelInfo.startDate} <span className="text-[10px] text-slate-400">({travelInfo.duration}d)</span></p>
          </div>
          <div className="flex-1 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-100/50 flex flex-col justify-center">
            <p className="text-[8px] font-black text-slate-300 uppercase mb-0.5">Exchange (100¥)</p>
            <div className="flex items-center gap-1"><input type="number" value={exchangeRate} onChange={(e) => setExchangeRate(Number(e.target.value))} className="w-10 bg-transparent font-black text-slate-900 outline-none border-b border-slate-200 text-[11px] text-center" /><span className="text-[11px] font-black text-slate-700">₩</span></div>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
          {dayButtons.map((day) => (<button key={day} onClick={() => setSelectedDay(day)} className={`shrink-0 px-5 py-2 rounded-xl text-[11px] font-black transition-all ${selectedDay === day ? 'bg-slate-900 text-white shadow-md scale-105' : 'bg-white border border-slate-100 text-slate-400'}`}>{day}일차</button>))}
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 pt-6 pb-[140px]">
        {activeTab === 'schedule' && <ScheduleTab itinerary={itinerary} setItinerary={setItinerary} accommodations={accommodations} setAccommodations={setAccommodations} flights={flights} setFlights={setFlights} selectedDay={selectedDay} exchangeRate={exchangeRate} categories={customCategories} />}
        {activeTab === 'budget' && (
          <BudgetTab 
            expenses={expenses} 
            setExpenses={setExpenses} 
            itinerary={itinerary} 
            accommodations={accommodations} 
            exchangeRate={exchangeRate} 
            budgetGoal={budgetGoal} 
            setBudgetGoal={setBudgetGoal} 
            categories={customCategories}
            setCategories={setCustomCategories}
          />
        )}
        {activeTab === 'checklist' && <ChecklistTab checklist={checklist} setChecklist={setChecklist} />}
        {activeTab === 'restaurant' && <RestaurantTab restaurants={restaurants} setRestaurants={setRestaurants} regionName={travelInfo.city} />}
      </main>

      <TranslationFAB />

      {/* 내비게이션 바 */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-100 px-8 flex justify-between items-center max-w-md mx-auto rounded-t-[2.5rem] shadow-2xl pt-5 pb-[calc(env(safe-area-inset-bottom)+20px)]">
        <button onClick={() => setActiveTab('schedule')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'schedule' ? 'text-slate-900' : 'text-slate-300'}`}><Calendar size={22} /><span className="text-[10px] font-black uppercase">Plan</span></button>
        <button onClick={() => setActiveTab('restaurant')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'restaurant' ? 'text-slate-900' : 'text-slate-300'}`}><MapPin size={22} /><span className="text-[10px] font-black uppercase">Eats</span></button>
        <button onClick={() => setActiveTab('budget')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'budget' ? 'text-slate-900' : 'text-slate-300'}`}><Wallet size={22} /><span className="text-[10px] font-black uppercase">Money</span></button>
        <button onClick={() => setActiveTab('checklist')} className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'checklist' ? 'text-slate-900' : 'text-slate-300'}`}><CheckSquare size={22} /><span className="text-[10px] font-black uppercase">Pack</span></button>
      </nav>
    </div>
  );
};

export default App;
