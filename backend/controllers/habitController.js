const asyncHandler = require('../utils/asyncHandler');
const Habit = require('../models/habitModel');

// @desc    Get all habits for a user
// @route   GET /api/habits
// @access  Private
const getHabits = asyncHandler(async (req, res) => {
  const habits = await Habit.find({ user: req.user._id });
  res.json(habits);
});

// @desc    Create a new habit
// @route   POST /api/habits
// @access  Private
const createHabit = asyncHandler(async (req, res) => {
  const { name, timeOfDay } = req.body;

  const habit = await Habit.create({
    user: req.user._id,
    name,
    timeOfDay,
    completedDates: [],
    streak: 0,
    bestStreak: 0,
  });

  res.status(201).json(habit);
});

// @desc    Get a single habit
// @route   GET /api/habits/:id
// @access  Private
const getHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }

  // Check if habit belongs to user
  if (habit.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  res.json(habit);
});

// @desc    Update a habit
// @route   PUT /api/habits/:id
// @access  Private
const updateHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }

  // Check if habit belongs to user
  if (habit.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  const updatedHabit = await Habit.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json(updatedHabit);
});

// @desc    Delete a habit
// @route   DELETE /api/habits/:id
// @access  Private
const deleteHabit = asyncHandler(async (req, res) => {
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }

  // Check if habit belongs to user
  if (habit.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  await habit.deleteOne();

  res.json({ message: 'Habit removed' });
});

// @desc    Toggle habit completion for a specific date
// @route   PUT /api/habits/:id/toggle
// @access  Private
const toggleHabit = asyncHandler(async (req, res) => {
  const { date } = req.body;
  const habit = await Habit.findById(req.params.id);

  if (!habit) {
    res.status(404);
    throw new Error('Habit not found');
  }

  // Check if habit belongs to user
  if (habit.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized');
  }

  // Toggle the date in completedDates array
  const dateIndex = habit.completedDates.indexOf(date);
  if (dateIndex === -1) {
    habit.completedDates.push(date);
  } else {
    habit.completedDates.splice(dateIndex, 1);
  }

  // Calculate streak
  const calculateStreak = (completedDates) => {
    if (completedDates.length === 0) return 0;

    const sortedDates = [...completedDates].sort(
      (a, b) => new Date(b) - new Date(a)
    );
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    let streak = 0;
    let currentDate = today;

    // Check if today is completed
    if (sortedDates.includes(today)) {
      streak = 1;
      currentDate = yesterday;
    } else if (sortedDates.includes(yesterday)) {
      streak = 1;
      currentDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];
    } else {
      return 0;
    }

    // Count consecutive days
    while (sortedDates.includes(currentDate)) {
      streak++;
      const prevDate = new Date(new Date(currentDate).getTime() - 24 * 60 * 60 * 1000);
      currentDate = prevDate.toISOString().split('T')[0];
    }

    return streak;
  };

  const newStreak = calculateStreak(habit.completedDates);
  habit.streak = newStreak;
  habit.bestStreak = Math.max(habit.bestStreak, newStreak);

  await habit.save();

  res.json(habit);
});

module.exports = {
  getHabits,
  createHabit,
  getHabit,
  updateHabit,
  deleteHabit,
  toggleHabit,
};