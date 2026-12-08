import { fireEvent, render } from '@testing-library/react-native';
import type { DayBlock, LifeArea } from '../../domain/types';
import { DayColorCanvas, findHourAtPoint, resolveDropAreaId } from './DayColorCanvas';
import { WeekGlanceView } from './WeekGlanceView';

const AREAS: LifeArea[] = [
  { id: 'work', name: 'Work', color: '#2563EB', sortOrder: 0, createdAt: '2026-12-08', updatedAt: '2026-12-08' },
  { id: 'health', name: 'Health', color: '#16A34A', sortOrder: 1, createdAt: '2026-12-08', updatedAt: '2026-12-08' },
];

describe('DayColorCanvas', () => {
  it('paints an empty hour with the selected area and toggles it off when tapped again', async () => {
    const onPaintHour = jest.fn(async () => undefined);
    const onClearDay = jest.fn(async () => undefined);
    const onSelectDate = jest.fn();

    const blocksByDate: Record<string, DayBlock[]> = {
      '2026-12-08': [
        { dateKey: '2026-12-08', hour: 9, areaId: 'work', updatedAt: '2026-12-08' },
      ],
    };

    const screen = await render(
      <DayColorCanvas
        dateKey="2026-12-08"
        onSelectDate={onSelectDate}
        areas={AREAS}
        blocksByDate={blocksByDate}
        onPaintHour={onPaintHour}
        onClearDay={onClearDay}
      />,
    );

    // Default brush is Work: tapping empty 8 AM paints Work
    await fireEvent.press(screen.getByLabelText('8 AM, empty. Tap to color.'));
    expect(onPaintHour).toHaveBeenCalledWith('2026-12-08', 8, 'work');

    // Tapping 9 AM (already Work) clears it
    await fireEvent.press(screen.getByLabelText('9 AM, colored Work. Tap to change or clear.'));
    expect(onPaintHour).toHaveBeenCalledWith('2026-12-08', 9, null);

    // Switch brush to Health and paint 9 AM
    await fireEvent.press(screen.getByLabelText('Select Health brush'));
    await fireEvent.press(screen.getByLabelText('9 AM, colored Work. Tap to change or clear.'));
    expect(onPaintHour).toHaveBeenCalledWith('2026-12-08', 9, 'health');
  });

  it('hit-tests dropped category coordinates and resolves brush drops', () => {
    const rects = [
      { hour: 8, x: 64, y: 200, width: 280, height: 48 },
      { hour: 9, x: 64, y: 254, width: 280, height: 48 },
    ];

    expect(findHourAtPoint(rects, 120, 220)).toBe(8);
    expect(findHourAtPoint(rects, 120, 275)).toBe(9);
    expect(findHourAtPoint(rects, 120, 100)).toBeNull();
    expect(findHourAtPoint(rects, 20, 220)).toBeNull();

    expect(resolveDropAreaId('health')).toBe('health');
    expect(resolveDropAreaId('__erase__')).toBeNull();
  });
});

describe('WeekGlanceView', () => {
  it('highlights missing life areas and opens a tapped day', async () => {
    const onOpenDay = jest.fn();
    const onChangeAnchorDate = jest.fn();
    const blocksByDate: Record<string, DayBlock[]> = {
      '2026-12-08': [
        { dateKey: '2026-12-08', hour: 9, areaId: 'work', updatedAt: '2026-12-08' },
      ],
    };

    const screen = await render(
      <WeekGlanceView
        anchorDateKey="2026-12-08"
        onChangeAnchorDate={onChangeAnchorDate}
        onOpenDay={onOpenDay}
        areas={AREAS}
        blocksByDate={blocksByDate}
      />,
    );

    expect(screen.getByText('Not on your week yet')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Color Tue, Dec 8'));
    expect(onOpenDay).toHaveBeenCalledWith('2026-12-08');
  });
});
