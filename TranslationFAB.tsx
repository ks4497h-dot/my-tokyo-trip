import React, { useState } from 'react';
import { Camera, Mic, X, Plus } from 'lucide-react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

export const TranslationFAB = () => {
  const [isOpen, setIsOpen] = useState(false);

  const containerVariants: Variants = {
    hidden: { opacity: 0, y: 14, scale: 0.98 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { delay: i * 0.06, type: "spring", stiffness: 260, damping: 22 }
    }),
    exit: { opacity: 0, y: 14, scale: 0.98 }
  };

  const itemBase =
    "flex items-center gap-3 bg-white px-5 py-3.5 rounded-full border border-slate-100 " +
    "shadow-[0_15px_35px_rgba(0,0,0,0.12)] text-slate-800 text-sm font-black tracking-tight " +
    "hover:bg-slate-50 active:scale-[0.98] transition";

  return (
    <div
      className="
        fixed right-6
        bottom-[calc(env(safe-area-inset-bottom)+100px)]
        z-[60]
        flex flex-col items-end gap-4 font-sans
      "
    >
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.a
              href="https://lens.google.com/"
              target="_blank"
              rel="noreferrer"
              custom={1}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={itemBase}
            >
              <span className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                <Camera size={16} className="text-slate-600" />
              </span>
              <span>메뉴판 찍기</span>
              <span className="ml-1 text-[10px] text-slate-300 font-bold uppercase tracking-widest">Lens</span>
            </motion.a>

            <motion.a
              href="https://papago.naver.com/"
              target="_blank"
              rel="noreferrer"
              custom={0}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={itemBase}
            >
              <span className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
                <Mic size={16} className="text-slate-600" />
              </span>
              <span>음성 번역</span>
              <span className="ml-1 text-[10px] text-slate-300 font-bold uppercase tracking-widest">Papago</span>
            </motion.a>
          </>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full shadow-[0_15px_45px_rgba(0,0,0,0.22)] flex items-center justify-center transition-all duration-300 ${
          isOpen ? 'bg-slate-900 rotate-[135deg]' : 'bg-slate-900 hover:scale-105 active:scale-95'
        }`}
        aria-label="Quick tools"
      >
        {isOpen ? <X size={24} className="text-white" /> : <Plus size={24} className="text-white" />}
      </button>
    </div>
  );
};