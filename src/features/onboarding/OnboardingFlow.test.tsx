import { fireEvent, render, waitFor } from '@testing-library/react-native';
import type { SaveOnboardingAreaInput } from '../../data/repository';
import { ok } from '../../domain/result';
import type { LifeArea } from '../../domain/types';
import { OnboardingFlow } from './OnboardingFlow';

describe('OnboardingFlow', () => {
  it('walks through naming life areas and customizing colors before completing', async () => {
    const onComplete = jest.fn(async (drafts: SaveOnboardingAreaInput[]) =>
      ok<LifeArea[]>(
        drafts.map((item, idx) => ({
          id: item.id ?? `id-${idx}`,
          name: item.name,
          color: item.color,
          sortOrder: idx,
          createdAt: '2026-12-08',
          updatedAt: '2026-12-08',
        })),
      ),
    );

    const screen = await render(<OnboardingFlow existingAreas={[]} onComplete={onComplete} />);

    // Step 0: Welcome
    expect(screen.getByText(/Color your day\./)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Set up my life areas'));

    // Step 1: Name Your Life Areas
    expect(screen.getByText('Name your life areas.')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('New life area name'), 'Rest');
    await fireEvent.press(screen.getByLabelText('Add life area'));
    await fireEvent.press(screen.getByLabelText('Next: pick colors'));

    // Step 2: Give Each Area a Color
    expect(screen.getByText('Give each area a color.')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Set Work color to Teal'));
    await fireEvent.press(screen.getByLabelText('Start coloring my day'));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    const submitted = onComplete.mock.calls[0][0];
    expect(submitted.map((area) => area.name)).toContain('Rest');
    const work = submitted.find((area) => area.name === 'Work');
    expect(work?.color).toBe('#0D9488');
  });

  it('allows skipping straight to starter areas from the welcome step', async () => {
    const onComplete = jest.fn(async (_drafts: SaveOnboardingAreaInput[]) => ok<LifeArea[]>([]));
    const screen = await render(<OnboardingFlow existingAreas={[]} onComplete={onComplete} />);

    await fireEvent.press(screen.getByLabelText('Skip with starter areas'));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    });
    expect(onComplete.mock.calls[0][0]).toHaveLength(5);
  });
});
