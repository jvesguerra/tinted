import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import HomeScreen from '../app/index';
import { ColorYourDayProvider, useColorYourDay } from '../data/ColorYourDayProvider';
import { initializeDatabase } from '../data/database';
import { createColorYourDayRepository } from '../data/repository';
import { getDayParts, getTodayDateKey } from '../domain/dates';
import { AreasManager } from '../features/areas/AreasManager';
import { evaluateColorYourDay, formatEvalReport } from './evaluateApp';
import { createInMemorySQLiteDatabase } from './inMemorySqlite';

jest.mock('expo-router', () => ({
  Link: ({ children }: { children: ReactNode }) => children,
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));

function AreasScreenHarness() {
  const { areas, addArea, editArea, removeArea } = useColorYourDay();
  return (
    <AreasManager
      areas={areas}
      onAddArea={addArea}
      onEditArea={editArea}
      onRemoveArea={removeArea}
      onReplayOnboarding={jest.fn()}
    />
  );
}

describe('Color Your Day — App Functional Eval', () => {
  it('passes all headless domain & persistence eval checks', async () => {
    const report = await evaluateColorYourDay();
    if (process.env.EVAL_REPORT === '1') {
      console.log(`\n${formatEvalReport(report)}\n`);
    }
    if (!report.passed) {
      throw new Error(formatEvalReport(report));
    }
    expect(report.passed).toBe(true);
    expect(report.failedCount).toBe(0);
    expect(report.total).toBeGreaterThanOrEqual(7);
  });

  it('completes onboarding, paints a day, inspects week balance, and persists across app restart', async () => {
    const db = createInMemorySQLiteDatabase();
    await initializeDatabase(db);
    const repo = createColorYourDayRepository(db);

    const screen = await render(
      <ColorYourDayProvider initialRepository={repo}>
        <HomeScreen />
      </ColorYourDayProvider>,
    );

    // 1. Fresh install opens on Onboarding Welcome
    await waitFor(() => {
      expect(screen.getByText(/Color your day\./)).toBeTruthy();
    });

    // 2. Complete 3-step onboarding with custom area + custom color
    await fireEvent.press(screen.getByLabelText('Set up my life areas'));
    await fireEvent.changeText(screen.getByLabelText('New life area name'), 'Focus');
    await fireEvent.press(screen.getByLabelText('Add life area'));
    await fireEvent.press(screen.getByLabelText('Next: pick colors'));
    await fireEvent.press(screen.getByLabelText('Set Work color to Teal'));
    await fireEvent.press(screen.getByLabelText('Start coloring my day'));

    // 3. Lands on Day View and paints / toggles hours
    await waitFor(() => {
      expect(screen.getByLabelText('Select Focus brush')).toBeTruthy();
    });

    await fireEvent.press(screen.getByLabelText('8 AM, empty. Tap to color.'));
    await fireEvent.press(screen.getByLabelText('9 AM, empty. Tap to color.'));
    await waitFor(() => {
      expect(screen.getByText('2h colored')).toBeTruthy();
    });

    // Tap 9 AM again with same brush -> toggles off
    await fireEvent.press(screen.getByLabelText('9 AM, colored Work. Tap to change or clear.'));
    await waitFor(() => {
      expect(screen.getByText('1h colored')).toBeTruthy();
    });

    // Switch brush to Health and paint 10 AM
    await fireEvent.press(screen.getByLabelText('Select Health brush'));
    await fireEvent.press(screen.getByLabelText('10 AM, empty. Tap to color.'));
    await waitFor(() => {
      expect(screen.getByText('2h colored')).toBeTruthy();
    });

    // 4. Switch to Week Glance View -> verifies total + missing color insight
    await fireEvent.press(screen.getByText('Week'));
    await waitFor(() => {
      expect(screen.getByText('2h total')).toBeTruthy();
      expect(screen.getByText('Not on your week yet')).toBeTruthy();
    });

    // Tap today's column in Week view -> jumps back to Day view
    const todayParts = getDayParts(getTodayDateKey());
    await fireEvent.press(screen.getByLabelText(`Color ${todayParts.fullLabel}`));
    await waitFor(() => {
      expect(screen.getByText('2h colored')).toBeTruthy();
    });

    // 5. Simulate full app restart with the same database
    await screen.unmount();

    const restarted = await render(
      <ColorYourDayProvider initialRepository={repo}>
        <HomeScreen />
      </ColorYourDayProvider>,
    );

    await waitFor(() => {
      expect(restarted.getByText('2h colored')).toBeTruthy();
    });
    expect(restarted.queryByText(/Color your day\./)).toBeNull();
    expect(restarted.getByLabelText('8 AM, colored Work. Tap to change or clear.')).toBeTruthy();
    expect(restarted.getByLabelText('10 AM, colored Health. Tap to change or clear.')).toBeTruthy();
    expect(restarted.getByLabelText('Select Focus brush')).toBeTruthy();
  });

  it('supports adding and editing life areas through AreasManager', async () => {
    const db = createInMemorySQLiteDatabase();
    await initializeDatabase(db);
    const repo = createColorYourDayRepository(db);
    await repo.saveOnboardingSetup([
      { id: 'area-work', name: 'Work', color: '#2563EB' },
      { id: 'area-health', name: 'Health', color: '#16A34A' },
    ]);

    const screen = await render(
      <ColorYourDayProvider initialRepository={repo}>
        <AreasScreenHarness />
      </ColorYourDayProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Work')).toBeTruthy();
    });

    // Add a new life area
    await fireEvent.changeText(screen.getByLabelText('New life area name'), 'Creative');
    await fireEvent.press(screen.getByLabelText('Add life area'));
    await waitFor(() => {
      expect(screen.getByText('Creative')).toBeTruthy();
    });

    // Edit Health -> Fitness
    await fireEvent.press(screen.getByLabelText('Edit Health'));
    await fireEvent.changeText(screen.getByLabelText('Edit life area name'), 'Fitness');
    await fireEvent.press(screen.getByLabelText('Save'));
    await waitFor(() => {
      expect(screen.getByText('Fitness')).toBeTruthy();
    });

    const stored = await repo.listAreas();
    expect(stored.map((area) => area.name)).toEqual(['Work', 'Fitness', 'Creative']);
  });

  it('surfaces a storage error state and recovers cleanly on Retry', async () => {
    const db = createInMemorySQLiteDatabase({ failNextCall: true });
    const repo = createColorYourDayRepository(db);

    const screen = await render(
      <ColorYourDayProvider initialRepository={repo}>
        <HomeScreen />
      </ColorYourDayProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Storage unavailable')).toBeTruthy();
    });

    // Restore storage health and press Retry
    db.setFailureMode(false);
    await initializeDatabase(db);
    await fireEvent.press(screen.getByLabelText('Retry'));

    await waitFor(() => {
      expect(screen.getByText(/Color your day\./)).toBeTruthy();
    });
  });
});
