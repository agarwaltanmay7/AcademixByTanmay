import React from 'react';
import { motion } from 'motion/react';
import { Utensils, Coffee, Sun, Sunset, Moon, Clock, Sparkles } from 'lucide-react';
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
          bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/60',
          subtext: 'Fresh hot breakfast at the hostel dining hall'
        };
      case 'lunch':
        return {
          icon: Sun,
          color: 'text-orange-600 dark:text-orange-400',
          bg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200/60 dark:border-orange-900/60',
          subtext: 'Recharge with today\'s nutritious afternoon lunch'
        };
      case 'snacks':
        return {
          icon: Sunset,
          color: 'text-rose-600 dark:text-rose-400',
          bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-900/60',
          subtext: 'Hot chai, coffee & evening refreshments'
        };
      case 'dinner':
      default:
        return {
          icon: Moon,
          color: 'text-indigo-600 dark:text-indigo-400',
          bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-900/60',
          subtext: 'Wholesome dinner buffet with desserts'
        };
    }
  };

  const meta = getMealMeta();
  const Icon = meta.icon;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className="bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-2xs hover:shadow-xs transition-shadow"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl border ${meta.bg} ${meta.color}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold tracking-tight text-neutral-950 dark:text-neutral-50">
                {title}
              </h3>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                Mess A & B
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {meta.subtext}
            </p>
          </div>
        </div>

        {onViewFullMenu && (
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onViewFullMenu}
            className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 transition-colors cursor-pointer shrink-0"
          >
            Weekly Menu →
          </motion.button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2.5 py-2 px-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800/60 text-xs sm:text-sm font-medium text-neutral-800 dark:text-neutral-200"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
            <span className="truncate">{item}</span>
          </div>
        ))}
      </div>

      {nextMealNotice && (
        <div className="mt-4 pt-3.5 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-neutral-400" />
            <span className="font-medium text-neutral-700 dark:text-neutral-300">
              {nextMealNotice}
            </span>
          </div>
          <span className="text-[11px] text-neutral-400">Dining Hall Ground Floor</span>
        </div>
      )}
    </motion.div>
  );
};
