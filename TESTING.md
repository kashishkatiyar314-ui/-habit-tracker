# Habit Tracker — Testing Guide

## Manual checks
1. Add a habit with a short name and confirm it appears.
2. Mark it complete and verify today's progress changes.
3. Remove the check-in and verify the progress decreases.
4. Add check-ins on different days and inspect the streak and seven-day summary.
5. Export progress and confirm a CSV file is created.
6. Clear today's check-ins and confirm older history remains.
7. Refresh the page and verify habits are still saved.

## Data note
Habit data is stored in the browser's localStorage and is not synchronized between devices.

## Verify weekly goal tracking

- Change the weekly check-in goal and reload the page; confirm the chosen goal is retained.
- Complete and uncheck a habit, then confirm the weekly progress updates.
- Try a goal below 1 or above 500 and confirm it is constrained to the supported range.
