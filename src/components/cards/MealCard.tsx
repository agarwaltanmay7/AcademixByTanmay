import React from 'react';
import { motion } from 'motion/react';
import { Coffee, Sun, Sunset, Moon, Clock } from 'lucide-react';
import { MealType } from '../../types';

interface MealCardProps {
  title: string;
  mealType: MealType;
  items: string[];
  nextMealNotice?: string;
  onViewFullMenu?: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  title,
  mealType,
  items,
  nextMealNotice,
  onViewFullMenu
}) => {
  const getMealMeta = () => {
    switch (mealType) {
      case 'breakfast':
        return {
          icon: Coffee,
          color: 'text-amber-600 dark:text-amber-400',
          bg: 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/20',
          subtext: 'Fresh hot breakfast at the hostel dining hall · Mess A & B'
        };
      case 'lunch':
        return {
          icon: Sun,
          color: 'text-orange-600 dark:text-orange-400',
          bg: 'bg-orange-500/10 dark:bg-orange-500/15 border-orange-500/20',
          subtext: 'Nutritious afternoon lunch buffet · Mess A & B'
        };
      case 'snacks':
        return {
          icon: Sunset,
          color: 'text-rose-600 dark:text-rose-400',
          bg: 'bg-rose-500/10 dark:bg-rose-500/15 border-rose-500/20',
          subtext: 'Hot chai, coffee & evening refreshments · Mess A & B'
        };
      case 'dinner':
      default:
        return {
          icon: Moon,
          color: 'text-indigo-600 dark:text-indigo-400',
          bg: 'bg-indigo-500/10 dark:bg-indigo-500/15 border-indigo-500/20',
          subtext: 'Wholesome dinner buffet with desserts · Mess A & B'
        };
    }
  };

  const meta = getMealMeta();
  const Icon = meta.icon;

  return (
    <motion.div
      whileHover={{ y: -1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
      className="apple-card rounded-[24px] p-5 sm:p-6 transition-all"
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`p-2.5 rounded-[14px] border shrink-0 ${meta.bg} ${meta.color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-[17px] font-bold tracking-[-0.022em] text-[#1D1D1F] dark:text-[#F5F5F7] font-display truncate">
              {title}
            </h3>
            <p className="text-xs text-[#86868B] dark:text-[#98989D] mt-0.5 truncate">
              {meta.subtext}
            </p>
          </div>
        </div>

        {onViewFullMenu && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onViewFullMenu}
            className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] px-3.5 py-1.5 rounded-full bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            Weekly Menu →
          </motion.button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-[14px] bg-[#F5F5F7]/85 dark:bg-white/[0.05] border border-black/[0.04] dark:border-white/[0.06] text-xs sm:text-sm font-medium text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            <span className="truncate">{item}</span>
          </div>
        ))}
      </div>

      {nextMealNotice && (
        <div className="mt-4 pt-3.5 border-t border-black/[0.05] dark:border-white/[0.06] flex items-center justify-between text-xs text-[#86868B] dark:text-[#98989D]">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#86868B]" />
            <span className="font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              {nextMealNotice}
            </span>
          </div>
          <span className="text-[11px] text-[#86868B] dark:text-[#98989D]">Dining Hall Ground Floor</span>
        </div>
      )}
    </motion.div>
  );
};
