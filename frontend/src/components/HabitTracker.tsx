import React, { useState, useEffect } from 'react';
import { Plus, Calendar, BarChart3, Target, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HabitForm } from './HabitForm';
import { HabitCard } from './HabitCard';
import { StreakCounter } from './StreakCounter';
import { HabitCalendar } from './HabitCalendar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { fetchHabits, createHabit, toggleHabit as toggleHabitApi, deleteHabit as deleteHabitApi } from '@/services/habitService';

export interface Habit {
  _id?: string;
  id: string;
  name: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'anytime';
  completedDates: string[];
  createdAt: string;
  streak: number;
  bestStreak: number;
  user?: string;
}

export function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState<'daily' | 'calendar' | 'stats'>('daily');
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  // Load habits from API on component mount
  useEffect(() => {
    const loadHabits = async () => {
      if (!user) return;
      
      try {
        setIsLoading(true);
        const data = await fetchHabits(user.token);
        // Transform the data to match our frontend structure
        const transformedHabits = data.map(habit => ({
          ...habit,
          id: habit._id || habit.id, // Ensure we have an id property
        }));
        setHabits(transformedHabits);
      } catch (error) {
        console.error('Error fetching habits:', error);
        toast({
          title: 'Error',
          description: 'Failed to load habits. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadHabits();
  }, [user, toast]);

  const addHabit = async (name: string, timeOfDay: Habit['timeOfDay']) => {
    if (!user) return;
    
    try {
      const newHabit = await createHabit(user.token, { name, timeOfDay });
      setHabits([...habits, { ...newHabit, id: newHabit._id || newHabit.id }]);
      setShowForm(false);
      toast({
        title: 'Success',
        description: 'Habit created successfully!',
      });
    } catch (error) {
      console.error('Error creating habit:', error);
      toast({
        title: 'Error',
        description: 'Failed to create habit. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const toggleHabit = async (habitId: string) => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    
    try {
      const updatedHabit = await toggleHabitApi(user.token, habitId, today);
      setHabits(habits.map(habit => 
        habit.id === habitId ? { ...updatedHabit, id: updatedHabit._id || updatedHabit.id } : habit
      ));
    } catch (error) {
      console.error('Error toggling habit:', error);
      toast({
        title: 'Error',
        description: 'Failed to update habit. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const deleteHabit = async (habitId: string) => {
    if (!user) return;
    
    try {
      await deleteHabitApi(user.token, habitId);
      setHabits(habits.filter(habit => habit.id !== habitId));
      toast({
        title: 'Success',
        description: 'Habit deleted successfully!',
      });
    } catch (error) {
      console.error('Error deleting habit:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete habit. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const getTodaysCompletedCount = () => {
    const today = new Date().toISOString().split('T')[0];
    return habits.filter(habit => habit.completedDates.includes(today)).length;
  };

  const getTotalStreaks = () => {
    return habits.reduce((total, habit) => total + habit.streak, 0);
  };

  const getAverageStreak = () => {
    if (habits.length === 0) return 0;
    return Math.round(habits.reduce((total, habit) => total + habit.streak, 0) / habits.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 animate-fade-in-up">
            Habit Tracker
          </h1>
          <p className="text-muted-foreground text-lg animate-fade-in-up">
            Build better habits, one day at a time
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Today's Progress</p>
                  <p className="text-2xl font-bold text-foreground">
                    {getTodaysCompletedCount()}/{habits.length}
                  </p>
                </div>
                <Target className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Habits</p>
                  <p className="text-2xl font-bold text-foreground">{habits.length}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Streaks</p>
                  <p className="text-2xl font-bold text-foreground">{getTotalStreaks()}</p>
                </div>
                <Zap className="h-8 w-8 text-success animate-streak-pulse" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Average Streak</p>
                  <p className="text-2xl font-bold text-foreground">{getAverageStreak()}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* View Toggle */}
        <div className="flex justify-center mb-8">
          <div className="flex bg-card rounded-lg p-1 shadow-soft">
            <Button
              variant={view === 'daily' ? 'gradient-primary' : 'ghost'}
              onClick={() => setView('daily')}
              className="rounded-md"
            >
              <Target className="h-4 w-4 mr-2" />
              Daily View
            </Button>
            <Button
              variant={view === 'calendar' ? 'gradient-primary' : 'ghost'}
              onClick={() => setView('calendar')}
              className="rounded-md"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Calendar
            </Button>
            <Button
              variant={view === 'stats' ? 'gradient-primary' : 'ghost'}
              onClick={() => setView('stats')}
              className="rounded-md"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Stats
            </Button>
          </div>
        </div>

        {/* Main Content */}
        {view === 'daily' && (
          <div className="space-y-6">
            {/* Add Habit Button */}
            <div className="flex justify-center">
              <Button
                onClick={() => setShowForm(true)}
                variant="gradient-primary"
                className="shadow-glow"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add New Habit
              </Button>
            </div>

            {/* Habit Form */}
            {showForm && (
              <HabitForm
                onAddHabit={addHabit}
                onCancel={() => setShowForm(false)}
              />
            )}

            {/* Habits List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {habits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onToggle={toggleHabit}
                  onDelete={deleteHabit}
                />
              ))}
            </div>

            {habits.length === 0 && !showForm && (
              <div className="text-center py-12">
                <Target className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  No habits yet
                </h3>
                <p className="text-muted-foreground">
                  Start building better habits by adding your first one!
                </p>
              </div>
            )}
          </div>
        )}

        {view === 'calendar' && (
          <HabitCalendar habits={habits} onToggleHabit={toggleHabit} />
        )}

        {view === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {habits.map((habit) => (
              <StreakCounter key={habit.id} habit={habit} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}