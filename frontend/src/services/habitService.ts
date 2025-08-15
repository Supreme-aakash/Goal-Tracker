import { Habit } from '@/components/HabitTracker';

const API_URL = 'http://localhost:5000/api/habits';

export const fetchHabits = async (token: string): Promise<Habit[]> => {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to fetch habits');
  }

  return response.json();
};

export const createHabit = async (
  token: string,
  habitData: { name: string; timeOfDay: string }
): Promise<Habit> => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(habitData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to create habit');
  }

  return response.json();
};

export const toggleHabit = async (
  token: string,
  habitId: string,
  date: string
): Promise<Habit> => {
  const response = await fetch(`${API_URL}/${habitId}/toggle`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ date }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to toggle habit');
  }

  return response.json();
};

export const deleteHabit = async (token: string, habitId: string): Promise<void> => {
  const response = await fetch(`${API_URL}/${habitId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to delete habit');
  }
};