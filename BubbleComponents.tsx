import React from "react";
import { motion } from "framer-motion";

export const BubbleButton = ({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
  type = 'button'
}: any) => {
  const baseStyle =
    "px-4 py-2 rounded-[1.1rem] font-semibold transition-all flex items-center justify-center " +
    "disabled:opacity-50 disabled:cursor-not-allowed select-none " +
    "active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 " +
    "tracking-tight";

  // ✅ 애플톤: 버튼은 깔끔하게, 색은 역할이 있을 때만
  const variants: any = {
    primary:
      "bg-red-600 text-white shadow-sm hover:bg-red-700 " +
      "focus-visible:ring-red-300",

    secondary:
      "bg-gray-900 text-white shadow-sm hover:bg-gray-800 " +
      "focus-visible:ring-gray-300",

    success:
      "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 " +
      "focus-visible:ring-emerald-300",

    outline:
      "bg-white text-gray-700 border border-gray-200 shadow-sm hover:bg-gray-50 " +
      "focus-visible:ring-gray-200",

    ghost:
      "bg-transparent text-gray-600 hover:bg-gray-50 " +
      "focus-visible:ring-gray-200"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export const BubbleCard = ({ children, className = "" }: any) => (
  <div
    className={
      "bg-white rounded-3xl p-5 border border-slate-200/70 " +
      "shadow-[0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden " +
      className
    }
  >
    {children}
  </div>
);

export const InputField = ({ onClick, ...props }: any) => (
  <input
    {...props}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.(e);
    }}
    className={
      "w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold " +
      "text-slate-800 placeholder:text-slate-400 leading-tight tabular-nums " +
      "border border-slate-200/70 " +
      "focus:outline-none focus:ring-4 focus:ring-red-100 " +
      "transition " +
      (props.className || "")
    }
  />
);

export const TextAreaField = ({ onClick, ...props }: any) => (
  <textarea
    {...props}
    onClick={(e) => {
      e.stopPropagation();
      onClick?.(e);
    }}
    className={
      "w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm font-semibold " +
      "text-slate-800 placeholder:text-slate-400 resize-none " +
      "border border-slate-200/70 " +
      "focus:outline-none focus:ring-4 focus:ring-red-100 " +
      "transition " +
      (props.className || "")
    }
  />
);

export const MotionListItem: React.FC<{
  children: React.ReactNode;
  index: number;
  className?: string;
}> = ({ children, index, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 6 }}
    transition={{ delay: index * 0.03, duration: 0.18 }}
    className={className}
  >
    {children}
  </motion.div>
);
