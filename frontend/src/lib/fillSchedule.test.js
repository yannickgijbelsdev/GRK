import { FILLER_NAME, fillSchedule } from './fillSchedule';

const show = (start_time, end_time, show_name = 'Show') => ({ start_time, end_time, show_name });
const slots = (list) => list.map((s) => `${s.start_time.slice(0, 5)}-${s.end_time.slice(0, 5)}${s.filler ? '*' : ''}`);

test('fills the hours between, before and after shows', () => {
  const out = fillSchedule([show('08:00', '09:00'), show('15:00', '16:00')]);
  expect(slots(out)).toEqual(['00:00-08:00*', '08:00-09:00', '09:00-15:00*', '15:00-16:00', '16:00-00:00*']);
  expect(out[0].show_name).toBe(FILLER_NAME);
});

test('ignores the odd minute around midnight and overlapping shows', () => {
  expect(slots(fillSchedule([
    show('00:00', '01:00'), show('00:01', '06:00'), show('06:00:00', '22:00:00'), show('22:00', '23:59'),
  ]))).toEqual(['00:00-01:00', '00:01-06:00', '06:00-22:00', '22:00-23:59']);
});

test('a show until or past midnight leaves nothing to fill after it', () => {
  expect(slots(fillSchedule([show('00:01', '18:00'), show('18:00', '00:00')]))).toEqual(['00:01-18:00', '18:00-00:00']);
  expect(slots(fillSchedule([show('00:00', '22:00'), show('22:00', '02:00')]))).toEqual(['00:00-22:00', '22:00-02:00']);
});

test('a day without shows is one block', () => {
  expect(slots(fillSchedule([]))).toEqual(['00:00-00:00*']);
});
