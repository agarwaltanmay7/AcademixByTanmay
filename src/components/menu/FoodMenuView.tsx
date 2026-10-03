import React, { useState } from 'react';
import { Utensils, Coffee, Sun, Sunset, Moon, Info } from 'lucide-react';
import { DailyMenu } from '../../types';

interface FoodMenuViewProps {
  menus: DailyMenu[];
  currentDay: string;
}

export const FoodMenuView: React.FC<FoodMenuViewProps> = ({ menus, currentDay }) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [selectedDay, setSelectedDay] = useState<string>(
    days.includes(currentDay) ? currentDay : 'Monday'
  );

  const activeMenu =
    menus.find((m) => m.dayName.toLowerCase() === selectedDay.toLowerCase()) || menus[0];

  return (
    <div className="space-y-6 pb-16">
      {/* Header and Day Selector */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4 sm:p-8 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 sm:mb-6">
          <div>
            <div className="text-[11px] sm:text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-1">
              Hostel Dining Hall · Mess A & B
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white">
              Dining Hall Weekly Menu
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <Info className="w-4 h-4 shrink-0 text-amber-500" />
            <span>Centralized menu for all students</span>
          </div>
        </div>

        {/* Day pills */}
        <div className="flex space-x-1.5 overflow-x-auto no-scrollbar pt-2">
          {days.map((day) => {
            const isSelected = selectedDay === day;
            const isToday = currentDay.toLowerCase() === day.toLowerCase();

            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer min-h-[36px] flex items-center ${
                  isSelected
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs font-semibold'
                    : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span>{day}</span>
                  {isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 MEAL SLOTS FOR SELECTED DAY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Breakfast */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                <Coffee className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Breakfast
                </h3>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono">
                  08:00 AM – 09:30 AM
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {activeMenu?.breakfast.map((item, idx) => (
              <div
                key={idx}
                className="py-2 px-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600 shrink-0"></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lunch */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Lunch
                </h3>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono">
                  12:30 PM – 02:30 PM
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {activeMenu?.lunch.map((item, idx) => (
              <div
                key={idx}
                className="py-2 px-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600 shrink-0"></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Snacks */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                <Sunset className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Evening Snacks
                </h3>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono">
                  05:30 PM – 06:30 PM
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {activeMenu?.snacks.map((item, idx) => (
              <div
                key={idx}
                className="py-2 px-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600 shrink-0"></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Dinner */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Dinner
                </h3>
                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono">
                  08:00 PM – 09:30 PM
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            {activeMenu?.dinner.map((item, idx) => (
              <div
                key={idx}
                className="py-2 px-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600 shrink-0"></span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
