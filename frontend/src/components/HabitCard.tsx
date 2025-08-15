import React from 'react';
import { Check, Trash2, Flame } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Habit } from './HabitTracker';

interface HabitCardProps {
  habit: Habit;
  onToggle: (habitId: string) => void;
  onDelete: (habitId: string) => void;
}

export function HabitCard({ habit, onToggle, onDelete }: HabitCardProps) {
  const today = new Date().toISOString().split('T')[0];
  const isCompletedToday = habit.completedDates.includes(today);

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

  const getTimeOfDayLabel = (timeOfDay: string) => {
    switch (timeOfDay) {
      case 'morning':
        return 'Morning';
      case 'afternoon':
        return 'Afternoon';
      case 'evening':
        return 'Evening';
      default:
        return 'Anytime';
    }
  };

  return (
    <Card className={`shadow-soft transition-all duration-300 hover:shadow-lg ${
      isCompletedToday ? 'ring-2 ring-success/20 bg-success/5' : ''
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-foreground mb-1">
              {habit.name}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {getTimeOfDayEmoji(habit.timeOfDay)} {getTimeOfDayLabel(habit.timeOfDay)}
              </Badge>
              {habit.streak > 0 && (
                <Badge variant="outline" className="text-xs bg-gradient-success text-success-foreground">
                  <Flame className="h-3 w-3 mr-1" />
                  {habit.streak} days
                </Badge>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(habit.id)}
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            <p>Current streak: <span className="font-semibold text-foreground">{habit.streak} days</span></p>
            <p>Best streak: <span className="font-semibold text-foreground">{habit.bestStreak} days</span></p>
          </div>
          <Button
            variant={isCompletedToday ? 'habit-complete' : 'habit-pending'}
            onClick={() => onToggle(habit.id)}
            className="h-12 w-12 rounded-full"
          >
            {isCompletedToday ? (
              <Check className="h-6 w-6" />
            ) : (
              <div className="h-6 w-6 rounded-full border-2 border-current" />
            )}
          </Button>
        </div>

        {/* Progress indicator */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Weekly Progress</span>
            <span>
              {habit.completedDates.filter(date => {
                const completedDate = new Date(date);
                const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                return completedDate >= weekAgo;
              }).length}/7
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-gradient-success h-2 rounded-full transition-all duration-300"
              style={{
                width: `${(habit.completedDates.filter(date => {
                  const completedDate = new Date(date);
                  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
                  return completedDate >= weekAgo;
                }).length / 7) * 100}%`
              }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}