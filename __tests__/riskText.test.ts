import { diabetesCardText, heartCardText, notEnoughText } from '../src/content/riskText';
import { LANGUAGES, setLanguage } from '../src/i18n';
import { setUnits } from '../src/logic/units';
import { assessDiabetesRisk, assessHeartRisk } from '../src/logic/risk';
import type { Reading } from '../src/types';
import { bp, NOW, profile, sugar } from '../test/helpers';

const threeSugar = (v: number, ctx: 'fasting' | 'afterMeal') => [sugar(v, ctx, 1), sugar(v, ctx, 2), sugar(v, ctx, 3)];
const threeBp = (s: number, d: number) => [bp(s, d, 1), bp(s, d, 2), bp(s, d, 3)];

const scenarios: Reading[][] = [
  [],
  threeSugar(90, 'fasting'),
  threeSugar(110, 'fasting'),
  threeSugar(140, 'fasting'),
  threeSugar(170, 'afterMeal'),
  threeSugar(250, 'afterMeal'),
  threeBp(115, 75),
  threeBp(125, 78),
  threeBp(135, 85),
  threeBp(165, 100),
];
const profiles = [profile(), profile({ age: 72, bmi: 31, smoker: true, familyHistory: true })];

describe('risk card wording is always cautious', () => {
  for (const readings of scenarios) {
    for (const p of profiles) {
      const texts = [
        diabetesCardText(assessDiabetesRisk(readings, p, NOW)),
        heartCardText(assessHeartRisk(readings, p, NOW)),
      ];
      for (const t of texts) {
        const all = [t.body, t.reasons, t.levelWord ?? ''].join(' ');
        test(`${t.title}: "${t.body.slice(0, 60)}…"`, () => {
          expect(all).not.toMatch(/you have/i);
          expect(all).not.toMatch(/%/);
          expect(all).not.toMatch(/diagnos/i);
        });
      }
    }
  }
});

describe('card text details', () => {
  test('not-enough message matches the spec', () => {
    expect(heartCardText(assessHeartRisk([], profile(), NOW)).body).toBe(notEnoughText());
  });

  test('raised card explains why', () => {
    const t = heartCardText(assessHeartRisk(threeBp(135, 85), profile({ smoker: true, age: 70 }), NOW));
    expect(t.levelWord).toBe('High');
    expect(t.icon).toBe('❗');
    expect(t.reasons).toBe('This was raised one level because of smoking and being 55 or older.');
  });

  test('low card lists things that add to risk', () => {
    const t = diabetesCardText(assessDiabetesRisk(threeSugar(90, 'fasting'), profile({ age: 70 }), NOW));
    expect(t.levelWord).toBe('Low');
    expect(t.reasons).toBe('Things that add to your risk: being 45 or older.');
  });

  test('after-meal results use softer "may be linked" wording', () => {
    const t = diabetesCardText(assessDiabetesRisk(threeSugar(170, 'afterMeal'), profile(), NOW));
    expect(t.body).toMatch(/may be linked/);
  });

  test('English not-enough text is exactly the agreed wording', () => {
    expect(notEnoughText()).toBe('Not enough readings yet. Log at least 3 to see your trend.');
  });
});

describe('other languages and units', () => {
  afterEach(() => {
    setLanguage('en');
    setUnits({ glucose: 'mgdl' });
  });

  test('average is shown in mmol/L when chosen', () => {
    setUnits({ glucose: 'mmol' });
    const t = diabetesCardText(assessDiabetesRisk(threeSugar(126, 'fasting'), profile(), NOW));
    expect(t.body).toContain('was 7.0.');
  });

  test('Spanish card', () => {
    setLanguage('es');
    const t = heartCardText(assessHeartRisk(threeBp(135, 85), profile({ smoker: true }), NOW));
    expect(t.title).toBe('Riesgo del corazón');
    expect(t.levelWord).toBe('Alto');
    expect(t.reasons).toBe('Se subió un nivel por fumar.');
  });

  test('Chinese list uses Chinese separators', () => {
    setLanguage('zh');
    const t = heartCardText(assessHeartRisk(threeBp(135, 85), profile({ smoker: true, age: 70, familyHistory: true }), NOW));
    expect(t.reasons).toBe('因为吸烟、年龄 55 岁或以上和家族中有糖尿病或心脏病，等级提高了一级。');
  });

  test('every language: card text is filled in and never shows a % chance', () => {
    for (const { code } of LANGUAGES) {
      setLanguage(code);
      for (const readings of scenarios) {
        for (const p of profiles) {
          for (const t of [
            diabetesCardText(assessDiabetesRisk(readings, p, NOW)),
            heartCardText(assessHeartRisk(readings, p, NOW)),
          ]) {
            expect(t.title.length).toBeGreaterThan(0);
            expect(t.body.length).toBeGreaterThan(0);
            expect([t.body, t.reasons].join(' ')).not.toMatch(/%/);
          }
        }
      }
    }
  });
});
