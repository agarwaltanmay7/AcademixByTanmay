import React, { useState, useMemo } from 'react';
import { Coffee, Sun, Sunset, Moon, ChevronDown, ChevronUp, ThumbsUp, Meh, Users } from 'lucide-react';
import { DailyMenu, TimePeriod, MealType } from '../../types';
import { sharedDataService } from '../../services/dataService';
import { triggerHaptic } from '../../utils/haptics';

interface FoodMenuViewProps {
  menus: DailyMenu[];
  currentDay: string;
  activePeriod?: TimePeriod;
}

const MEAL_PULSE_STORAGE_KEY = 'academix_user_meal_pulse_votes_v1';

function getStoredMealVotes(): Record<string, 'great' | 'average' | 'queue'> {
  try {
    const raw = localStorage.getItem(MEAL_PULSE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveStoredMealVote(key: string, vote: 'great' | 'average' | 'queue'): void {
  try {
    const current = getStoredMealVotes();
    current[key] = vote;
    localStorage.setItem(MEAL_PULSE_STORAGE_KEY, JSON.stringify(current));
  } catch {}
}

export const FoodMenuView: React.FC<FoodMenuViewProps> = ({
  menus,
  currentDay,
  activePeriod = 'morning'
}) => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [selectedDay, setSelectedDay] = useState<string>(
    days.includes(currentDay) ? currentDay : 'Monday'
  );
  const [userVotes, setUserVotes] = useState<Record<string, 'great' | 'average' | 'queue'>>(() =>
    getStoredMealVotes()
  );

  // Determine active/next meal slot based on current time period
  const activeMealType: MealType = useMemo(() => {
    switch (activePeriod) {
      case 'morning':
        return 'breakfast';
      case 'noon':
        return 'lunch';
      case 'transition_1':
      case 'evening':
        return 'snacks';
      case 'transition_2':
      case 'night':
      default:
        return 'dinner';
    }
  }, [activePeriod]);

  // On mobile, allow collapsing non-current meals when viewing today
  const [expandedMeals, setExpandedMeals] = useState<Record<MealType, boolean>>({
    breakfast: true,
    lunch: true,
    snacks: true,
    dinner: true
  });

  const toggleMealExpand = (meal: MealType) => {
    setExpandedMeals((prev) => ({ ...prev, [meal]: !prev[meal] }));
  };

  const activeMenu =
    menus.find((m) => m.dayName.toLowerCase() === selectedDay.toLowerCase()) || menus[0];

  const isViewingToday = selectedDay.toLowerCase() === currentDay.toLowerCase();
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleVotePulse = async (
    mealId: MealType,
    reaction: 'great' | 'average' | 'queue'
  ) => {
    if (!activeMenu) return;
    const voteKey = `${todayIso}_${activeMenu.dayName.toLowerCase()}_${mealId}`;
    const prevVote = userVotes[voteKey] || null;
    if (prevVote === reaction) return;

    triggerHaptic('medium');
    saveStoredMealVote(voteKey, reaction);
    setUserVotes((prev) => ({ ...prev, [voteKey]: reaction }));
    await sharedDataService.recordMealPulse(activeMenu.dayName, mealId, reaction, prevVote);
  };

  const mealSlots: {
    id: MealType;
    title: string;
    timing: string;
    icon: React.ComponentType<{ className?: string }>;
    items: string[];
  }[] = [
    {
      id: 'breakfast',
      title: 'Breakfast',
      timing: '08:00 AM – 09:30 AM',
      icon: Coffee,
      items: activeMenu?.breakfast || []
    },
    {
      id: 'lunch',
      title: 'Lunch',
      timing: '12:30 PM – 02:30 PM',
      icon: Sun,
      items: activeMenu?.lunch || []
    },
    {
      id: 'snacks',
      title: 'Evening Snacks',
      timing: '05:30 PM – 06:30 PM',
      icon: Sunset,
      items: activeMenu?.snacks || []
    },
    {
      id: 'dinner',
      title: 'Dinner',
      timing: '08:00 PM – 09:30 PM',
      icon: Moon,
      items: activeMenu?.dinner || []
    }
  ];

  // Put active/upcoming meal first when viewing today
  const orderedSlots = useMemo(() => {
    if (!isViewingToday) return mealSlots;
    const activeIdx = mealSlots.findIndex((m) => m.id === activeMealType);
    if (activeIdx <= 0) return mealSlots;
    return [
      mealSlots[activeIdx],
      ...mealSlots.slice(activeIdx + 1),
      ...mealSlots.slice(0, activeIdx)
    ];
  }, [isViewingToday, activeMealType, activeMenu]);

  return (
    <div className="space-y-6 pb-16">
      {/* Header and Day Selector */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
              Hostel Dining Hall · Mess A &amp; B · Live Student Crowd &amp; Quality Pulse
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-950 dark:text-white font-display">
              Dining Hall Menu
            </h2>
          </div>

          {isViewingToday && (
            <button
              type="button"
              onClick={() => {
                const onlyCurrent =
                  expandedMeals[activeMealType] &&
                  Object.entries(expandedMeals).some(([k, v]) => k !== activeMealType && !v);
                if (onlyCurrent) {
                  setExpandedMeals({ breakfast: true, lunch: true, snacks: true, dinner: true });
                } else {
                  setExpandedMeals({
                    breakfast: activeMealType === 'breakfast',
                    lunch: activeMealType === 'lunch',
                    snacks: activeMealType === 'snacks',
                    dinner: activeMealType === 'dinner'
                  });
                }
              }}
              className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white underline underline-offset-2 cursor-pointer self-start sm:self-auto"
            >
              Toggle Compact View
            </button>
          )}
        </div>

        {/* Day Selector (7-column 1-tap grid on mobile, flex row on desktop) */}
        <div className="grid grid-cols-7 gap-1 sm:flex sm:space-x-1.5 sm:overflow-x-auto no-scrollbar pt-3 border-t border-neutral-100 dark:border-neutral-800">
          {days.map((day) => {
            const isSelected = selectedDay === day;
            const isToday = currentDay.toLowerCase() === day.toLowerCase();

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`px-1 sm:px-3.5 py-2 min-h-[38px] rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                  isSelected
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 shadow-2xs'
                    : 'bg-neutral-50 dark:bg-neutral-800/40 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                <span className="sm:hidden">{day.slice(0, 3)}</span>
                <span className="hidden sm:inline">{day}</span>
                {isToday && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 MEAL SLOTS FOR SELECTED DAY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {orderedSlots.map((slot) => {
          const Icon = slot.icon;
          const isCurrentSlot = isViewingToday && slot.id === activeMealType;
          const isExpanded = expandedMeals[slot.id] ?? true;

          const rawPulse = activeMenu?.mealPulse?.[slot.id];
          const isFreshPulse = rawPulse?.updatedDate === todayIso;
          const pulseCounts = isFreshPulse && rawPulse
            ? rawPulse
            : { great: 0, average: 0, queue: 0 };

          const voteKey = `${todayIso}_${(activeMenu?.dayName || selectedDay).toLowerCase()}_${slot.id}`;
          const myVote = userVotes[voteKey];

          return (
            <div
              key={slot.id}
              className={`bg-white dark:bg-neutral-900 border rounded-2xl p-5 transition-colors flex flex-col justify-between ${
                isCurrentSlot
                  ? 'border-neutral-900 dark:border-neutral-200 ring-1 ring-neutral-900/10 dark:ring-white/15'
                  : 'border-neutral-200/80 dark:border-neutral-800'
              }`}
            >
              <div>
                <button
                  type="button"
                  onClick={() => toggleMealExpand(slot.id)}
                  className="w-full flex items-center justify-between text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-xl ${
                        isCurrentSlot
                          ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-neutral-950 dark:text-white font-display">
                          {slot.title}
                        </h3>
                        {isCurrentSlot && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            ACTIVE / UP NEXT
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono tabular-nums">
                        {slot.timing} · {slot.items.length} items
                      </span>
                    </div>
                  </div>

                  <div className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 p-1">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-4 pt-3.5 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {slot.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-1.5 px-2.5 rounded-lg bg-neutral-50/80 dark:bg-neutral-800/40 text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 flex items-center gap-2"
                      >
                        <span className="w-1 h-1 rounded-full bg-neutral-400 dark:bg-neutral-500 shrink-0" />
                        <span className="truncate">{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* LIVE DINING HALL PULSE & QUEUE SIGNAL */}
              {isExpanded && isViewingToday && (
                <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    Worth going today? Live Mess Pulse:
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleVotePulse(slot.id, 'great')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        myVote === 'great'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-neutral-50 dark:bg-neutral-800/60 text-neutral-700 dark:text-neutral-300 border-neutral-200/70 dark:border-neutral-700 hover:border-emerald-500/50'
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span>Great</span>
                      <span className="font-mono tabular-nums opacity-80">
                        ({pulseCounts.great})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVotePulse(slot.id, 'average')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        myVote === 'average'
                          ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 border-transparent'
                          : 'bg-neutral-50 dark:bg-neutral-800/60 text-neutral-700 dark:text-neutral-300 border-neutral-200/70 dark:border-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      <Meh className="w-3 h-3" />
                      <span>Okay</span>
                      <span className="font-mono tabular-nums opacity-80">
                        ({pulseCounts.average})
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVotePulse(slot.id, 'queue')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                        myVote === 'queue'
                          ? 'bg-amber-500 text-neutral-950 border-amber-500'
                          : 'bg-neutral-50 dark:bg-neutral-800/60 text-neutral-700 dark:text-neutral-300 border-neutral-200/70 dark:border-neutral-700 hover:border-amber-500/50'
                      }`}
                    >
                      <Users className="w-3 h-3" />
                      <span>Queue</span>
                      <span className="font-mono tabular-nums opacity-80">
                        ({pulseCounts.queue})
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

