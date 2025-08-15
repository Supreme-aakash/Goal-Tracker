import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Habit } from './HabitTracker';

interface HabitCalendarProps {
  habits: Habit[];
  onToggleHabit: (habitId: string) => void;
}

export function HabitCalendar({ habits, onToggleHabit }: HabitCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getHabitsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return habits.filter(habit => habit.completedDates.includes(dateString));
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days = getDaysInMonth(currentDate);

  return (
    <Card className="shadow-soft animate-fade-in-up">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            Habit Calendar
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-lg font-semibold min-w-[180px] text-center">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {weekDays.map(day => (
            <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {days.map((date, index) => {
            if (!date) {
              return <div key={index} className="h-20" />;
            }

            const completedHabits = getHabitsForDate(date);
            const completionRate = habits.length > 0 ? (completedHabits.length / habits.length) * 100 : 0;
            const isPastDate = date < new Date(new Date().setHours(0, 0, 0, 0));

            return (
              <div
                key={date.toISOString()}
                className={`h-20 p-2 border rounded-lg transition-all duration-200 hover:shadow-md ${
                  isToday(date)
                    ? 'border-primary bg-primary/5'
                    : completedHabits.length > 0
                    ? 'border-success/30 bg-success/10'
                    : 'border-border bg-card'
                }`}
              >
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-sm font-medium ${
                      isToday(date) ? 'text-primary' : 'text-foreground'
                    }`}>
                      {date.getDate()}
                    </span>
                    {completedHabits.length > 0 && (
                      <Badge variant="secondary" className="text-xs px-1 py-0 h-4">
                        {completedHabits.length}
                      </Badge>
                    )}
                  </div>
                  
                  {/* Progress bar */}
                  <div className="flex-1 flex flex-col justify-end">
                    <div className="w-full bg-muted rounded-full h-1">
                      <div
                        className="bg-gradient-success h-1 rounded-full transition-all duration-300"
                        style={{ width: `${completionRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-primary bg-primary/5 rounded"></div>
            <span className="text-muted-foreground">Today</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border border-success/30 bg-success/10 rounded"></div>
            <span className="text-muted-foreground">Completed habits</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border border-border bg-card rounded"></div>
            <span className="text-muted-foreground">No habits completed</span>
          </div>
        </div>

        {/* Habit List for Quick Access */}
        <div className="mt-6 space-y-2">
          <h4 className="text-sm font-medium text-foreground">Today's Habits</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {habits.map(habit => {
              const today = new Date().toISOString().split('T')[0];
              const isCompleted = habit.completedDates.includes(today);
              
              return (
                <Button
                  key={habit.id}
                  variant={isCompleted ? 'success' : 'outline'}
                  size="sm"
                  className="justify-start"
                  onClick={() => onToggleHabit(habit.id)}
                >
                  <div className={`w-3 h-3 rounded-full mr-2 ${
                    isCompleted ? 'bg-success-foreground' : 'border-2 border-current'
                  }`} />
                  {habit.name}
                </Button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}