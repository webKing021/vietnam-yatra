import type { DayPlan, PlanItem } from '../lib/plan';

/*
 * The day plans of the example trip: a gentle route through Da Nang, Sapa and Hanoi, one list
 * for each day. Ideas to look at and change, not bookings.
 */

type Extra = Partial<Omit<PlanItem, 'time' | 'what'>>;

function item(time: string, what: string, extra: Extra = {}): PlanItem {
  return {
    time,
    what,
    where: '',
    kind: 'place',
    comfort: '',
    steps: false,
    toilets: false,
    which: 'both',
    ...extra,
  };
}

function day(...items: PlanItem[]): DayPlan {
  return { items, weather: 'clear' };
}

export const EXAMPLE_DAYS: readonly DayPlan[] = [
  day(
    item('06:30', 'Land in Hanoi, immigration and bags', { kind: 'ride', toilets: true }),
    item('11:00', 'Flight to Da Nang', { kind: 'ride' }),
    item('14:00', 'Check in and rest', { kind: 'rest' }),
    item('17:00', 'Walk on the beach', { where: 'Mỹ Khê', comfort: 'easy', which: 'clear' }),
    item('17:30', 'Dragon Bridge from a café', { where: 'Cầu Rồng', which: 'rain' }),
    item('19:30', 'Dinner', { kind: 'food' }),
  ),
  day(
    item('08:00', 'Cable car to Ba Na Hills', {
      where: 'Bà Nà Hills',
      kind: 'tour',
      comfort: 'medium',
      steps: true,
      toilets: true,
      which: 'clear',
    }),
    item('10:00', 'Cham Museum', { comfort: 'easy', toilets: true, which: 'rain' }),
    item('17:00', 'Rest at the hotel', { kind: 'rest' }),
    item('19:30', 'Dinner', { kind: 'food' }),
  ),
  day(
    item('09:00', 'Marble Mountains', {
      where: 'Ngũ Hành Sơn',
      comfort: 'hard',
      steps: true,
      which: 'clear',
    }),
    item('13:00', 'Lunch', { kind: 'food' }),
    item('16:00', 'Hoi An old town and lanterns', {
      where: 'Hội An',
      comfort: 'easy',
      toilets: true,
    }),
    item('20:30', 'Car back to the hotel', { kind: 'ride' }),
  ),
  day(
    item('07:30', 'Flight to Hanoi', { kind: 'ride' }),
    item('10:30', 'Car to Sapa, with stops', { kind: 'ride', toilets: true }),
    item('17:00', 'Check in and warm up', { kind: 'rest' }),
    item('19:00', 'Dinner', { kind: 'food' }),
  ),
  day(
    item('09:30', 'Cat Cat village', {
      where: 'Bản Cát Cát',
      comfort: 'hard',
      steps: true,
      which: 'clear',
    }),
    item('10:00', 'Sapa museum and market', { comfort: 'easy', which: 'rain' }),
    item('13:00', 'Lunch', { kind: 'food' }),
    item('16:00', 'Stone church and the square', { comfort: 'easy' }),
  ),
  day(
    item('09:00', 'Cable car up Fansipan', {
      where: 'Sun World Fansipan',
      kind: 'tour',
      comfort: 'medium',
      steps: true,
      toilets: true,
      which: 'clear',
    }),
    item('10:00', 'Slow morning in a café', { kind: 'rest', which: 'rain' }),
    item('15:00', 'Rest at the hotel', { kind: 'rest' }),
  ),
  day(
    item('10:00', 'Rice terraces by car', { where: 'Mường Hoa', comfort: 'easy' }),
    item('13:00', 'Lunch', { kind: 'food' }),
    item('16:00', 'Pack for Hanoi', { kind: 'rest' }),
  ),
  day(
    item('09:00', 'Car to Hanoi', { kind: 'ride', toilets: true }),
    item('15:30', 'Check in and rest', { kind: 'rest' }),
    item('18:30', 'Old Quarter by foot', { where: 'Phố cổ', comfort: 'easy' }),
  ),
  day(
    item('09:00', 'Temple of Literature', {
      where: 'Văn Miếu',
      comfort: 'easy',
      toilets: true,
    }),
    item('12:30', 'Lunch', { kind: 'food' }),
    item('16:30', 'Hoan Kiem Lake', { where: 'Hồ Hoàn Kiếm', comfort: 'easy' }),
  ),
  day(
    item('08:00', 'Ha Long Bay day trip', {
      where: 'Hạ Long',
      kind: 'tour',
      comfort: 'medium',
      toilets: true,
      which: 'clear',
    }),
    item('10:00', 'Museum of Ethnology', { comfort: 'easy', toilets: true, which: 'rain' }),
    item('20:30', 'Dinner', { kind: 'food' }),
  ),
  day(
    item('08:30', 'Ninh Binh by boat', {
      where: 'Tràng An',
      kind: 'tour',
      comfort: 'medium',
      which: 'clear',
    }),
    item('10:30', 'Water puppets and cafés', { comfort: 'easy', which: 'rain' }),
    item('19:00', 'Dinner', { kind: 'food' }),
  ),
  day(
    item('10:00', 'Shopping in the Old Quarter', { where: 'Hàng Gai', comfort: 'easy' }),
    item('16:00', 'Pack the bags', { kind: 'rest' }),
  ),
  day(
    item('11:00', 'Check out', { kind: 'rest' }),
    item('15:30', 'Car to the airport', { kind: 'ride' }),
    item('19:00', 'Flight home', { kind: 'ride' }),
  ),
];
