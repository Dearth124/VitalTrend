import { ALERT_ORDER, alertContent, parseAlertTypes } from '../src/content/alertText';
import { LANGUAGES, setLanguage } from '../src/i18n';
import { setUnits } from '../src/logic/units';

afterEach(() => {
  setLanguage('en');
  setUnits({ glucose: 'mgdl' });
});

describe('safety alert content', () => {
  test('every alert tells the user to call emergency services', () => {
    for (const type of ALERT_ORDER) {
      expect(alertContent(type).urgent).toMatch(/call emergency services/i);
    }
  });

  test('no specific emergency phone number appears, in any language', () => {
    for (const { code } of LANGUAGES) {
      setLanguage(code);
      for (const type of ALERT_ORDER) {
        const c = alertContent(type);
        const all = [c.title, c.urgent, ...c.steps].join(' ');
        expect(all).not.toMatch(/\b(911|999|112|000|111|120)\b/);
      }
    }
  });

  test('severe BP message matches the agreed wording', () => {
    const c = alertContent('bpSevere');
    expect(c.steps).toContain('Wait 5 minutes and check again.');
    expect(c.urgent).toMatch(/chest pain, shortness of breath, back pain, numbness, weakness, trouble seeing or trouble speaking/);
  });

  test('low sugar message uses the chosen unit', () => {
    expect(alertContent('lowSugar').steps[0]).toContain('70 mg/dL');
    setUnits({ glucose: 'mmol' });
    expect(alertContent('lowSugar').steps[0]).toContain('3.9 mmol/L');
  });

  test('parseAlertTypes keeps known types, most urgent first, and ignores junk', () => {
    expect(parseAlertTypes('veryHighSugar,bpSevere,hacker')).toEqual(['bpSevere', 'veryHighSugar']);
    expect(parseAlertTypes(undefined)).toEqual([]);
    expect(parseAlertTypes('')).toEqual([]);
  });
});
