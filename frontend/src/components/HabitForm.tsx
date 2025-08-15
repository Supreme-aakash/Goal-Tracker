import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus } from 'lucide-react';

interface HabitFormProps {
  onAddHabit: (name: string, timeOfDay: 'morning' | 'afternoon' | 'evening' | 'anytime') => void;
  onCancel: () => void;
}

export function HabitForm({ onAddHabit, onCancel }: HabitFormProps) {
  const [name, setName] = useState('');
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening' | 'anytime'>('anytime');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAddHabit(name.trim(), timeOfDay);
      setName('');
      setTimeOfDay('anytime');
    }
  };

  const timeOptions = [
    { value: 'morning', label: '🌅 Morning', desc: 'Best for early routines' },
    { value: 'afternoon', label: '☀️ Afternoon', desc: 'Midday activities' },
    { value: 'evening', label: '🌙 Evening', desc: 'Wind down habits' },
    { value: 'anytime', label: '⏰ Anytime', desc: 'Flexible timing' },
  ];

  return (
    <Card className="max-w-md mx-auto shadow-soft animate-fade-in-up">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-semibold">Add New Habit</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="habit-name" className="text-sm font-medium">
              Habit Name
            </Label>
            <Input
              id="habit-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Drink water, Exercise, Read..."
              className="mt-1"
              required
            />
          </div>

          <div>
            <Label htmlFor="time-of-day" className="text-sm font-medium">
              Preferred Time
            </Label>
            <Select value={timeOfDay} onValueChange={(value: any) => setTimeOfDay(value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select time of day" />
              </SelectTrigger>
              <SelectContent>
                {timeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex flex-col">
                      <span className="font-medium">{option.label}</span>
                      <span className="text-xs text-muted-foreground">{option.desc}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" variant="gradient-primary" className="flex-1">
              <Plus className="h-4 w-4 mr-2" />
              Add Habit
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}