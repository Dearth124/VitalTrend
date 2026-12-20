import { bmiFromImperial, totalInches } from '../src/logic/bmi';

describe('BMI', () => {
  test('5 ft 6 in → 66 inches', () => {
    expect(totalInches(5, 6)).toBe(66);
  });

  test.each([
    [66, 150, 24.2],
    [70, 200, 28.7],
    [64, 180, 30.9],
  ])('%i in, %i lb → BMI %d', (h, w, expected) => {
    expect(bmiFromImperial(h, w)).toBe(expected);
  });

  test('impossible height or weight → null', () => {
    expect(bmiFromImperial(0, 150)).toBeNull();
    expect(bmiFromImperial(66, 10)).toBeNull();
    expect(bmiFromImperial(NaN, 150)).toBeNull();
  });
});
