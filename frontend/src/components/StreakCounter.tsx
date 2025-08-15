import React from 'react';
import { Flame, Calendar, Target, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Habit } from './HabitTracker';

interface StreakCounterProps {
  habit: Habit;
}

export function StreakCounter({ habit }: StreakCounterProps) {
  const getCompletionRate = () => {
    const daysSinceCreation = Math.floor((Date.now() - new Date(habit.createdAt).getTime()) / (24 * 60 * 60 * 1000));
    if (daysSinceCreation === 0) return 0;
    return Math.round((habit.completedDates.length / daysSinceCreation) * 100);
  };

  const getWeeklyCompletion = () => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weeklyCompletions = habit.completedDates.filter(date => {
      const completedDate = new Date(date);
      return completedDate >= weekAgo;
    });
    return weeklyCompletions.length;
  };

  const getMonthlyCompletion = () => {
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const monthlyCompletions = habit.completedDates.filter(date => {
      const completedDate = new Date(date);
      return completedDate >= monthAgo;
    });
    return monthlyCompletions.length;
  };

  const getTimeOfDayEmoji = (timeOfDay: string) => {
    switch (timeOfDay) {
      case 'morning':
        return '🌅';
      case 'afternoon':
        return '☀️';
      case 'evening':
        return '🌙';
      default:
        return '⏰';
    }
  };

  const completionRate = getCompletionRate();
  const weeklyCompletion = getWeeklyCompletion();
  const monthlyCompletion = getMonthlyCompletion();

  return (
    <Card className="shadow-soft animate-fade-in-up">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            {getTimeOfDayEmoji(habit.timeOfDay)} {habit.name}
          </CardTitle>
          <Badge variant="outline" className="bg-gradient-success text-success-foreground">
            <Flame className="h-3 w-3 mr-1" />
            {habit.streak} days
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current & Best Streak */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-gradient-success/10 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Flame className="h-6 w-6 text-success mr-2" />
              <span className="text-2xl font-bold text-success">{habit.streak}</span>
            </div>
            <p className="text-sm text-muted-foreground">Current Streak</p>
          </div>
          <div className="text-center p-4 bg-primary/10 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Target className="h-6 w-6 text-primary mr-2" />
              <span className="text-2xl font-bold text-primary">{habit.bestStreak}</span>
            </div>
            <p className="text-sm text-muted-foreground">Best Streak</p>
          </div>
        </div>

        {/* Completion Rate */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-foreground">Overall Completion Rate</span>
            <span className="text-sm text-muted-foreground">{completionRate}%</span>
          </div>
          <Progress value={completionRate} className="h-2" />
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="space-y-1">
            <div className="flex items-center justify-center">
              <Calendar className="h-4 w-4 text-muted-foreground mr-1" />
              <span className="text-lg font-semibold text-foreground">{weeklyCompletion}</span>
            </div>
            <p className="text-xs text-muted-foreground">This Week</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-muted-foreground mr-1" />
              <span className="text-lg font-semibold text-foreground">{monthlyCompletion}</span>
            </div>
            <p className="text-xs text-muted-foreground">This Month</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-center">
              <Target className="h-4 w-4 text-muted-foreground mr-1" />
              <span className="text-lg font-semibold text-foreground">{habit.completedDates.length}</span>
            </div>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-foreground">Recent Activity</h4>
          <div className="flex gap-1">
            {Array.from({ length: 30 }).map((_, index) => {
              const date = new Date(Date.now() - index * 24 * 60 * 60 * 1000);
              const dateString = date.toISOString().split('T')[0];
              const isCompleted = habit.completedDates.includes(dateString);
              const isToday = index === 0;
              
              return (
                <div
                  key={index}
                  className={`w-3 h-3 rounded-sm ${
                    isCompleted
                      ? 'bg-success'
                      : isToday
                      ? 'bg-muted border-2 border-primary'
                      : 'bg-muted'
                  }`}
                  title={`${date.toLocaleDateString()} - ${isCompleted ? 'Completed' : 'Not completed'}`}
                />
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">Last 30 days</p>
        </div>
      </CardContent>
    </Card>
  );
}