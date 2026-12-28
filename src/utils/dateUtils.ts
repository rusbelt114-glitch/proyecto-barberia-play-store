export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toISODate(dt);
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetweenISO(olderIso: string, newerIso: string = getTodayISO()): number {
  const a = parseISODate(olderIso).getTime();
  const b = parseISODate(newerIso).getTime();
  return Math.max(0, Math.round((b - a) / (1000 * 60 * 60 * 24)));
}

export function timeToMinutes(time: string): number {
  const [hh, mm] = time.split(':').map(Number);
  return hh * 60 + mm;
}

export function minutesToTime(totalMinutes: number): string {
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function doIntervalsOverlap(
  startA: number,
  durationA: number,
  startB: number,
  durationB: number
): boolean {
  const endA = startA + durationA;
  const endB = startB + durationB;
  return startA < endB && startB < endA;
}

export function generateTimeSlots(
  openHour: string,
  closeHour: string,
  intervalMinutes: number = 30
): string[] {
  const start = timeToMinutes(openHour);
  const end = timeToMinutes(closeHour);
  const slots: string[] = [];
  for (let m = start; m < end; m += intervalMinutes) {
    slots.push(minutesToTime(m));
  }
  return slots;
}

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MONTHS_FULL = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function getDayChipInfo(iso: string) {
  const d = parseISODate(iso);
  return {
    iso,
    weekdayShort: WEEKDAYS_SHORT[d.getDay()],
    dayNumber: d.getDate(),
    monthShort: MONTHS_SHORT[d.getMonth()],
    dayOfWeek: d.getDay(),
  };
}

export function formatReadableDate(iso: string): string {
  const today = getTodayISO();
  if (iso === today) return 'Hoy';
  if (iso === addDaysISO(today, 1)) return 'Mañana';
  const d = parseISODate(iso);
  return `${WEEKDAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function formatFullMonthYear(iso: string): string {
  const d = parseISODate(iso);
  return `${MONTHS_FULL[d.getMonth()]} ${d.getFullYear()}`;
}

export function getWeekDaysFrom(iso: string): string[] {
  const d = parseISODate(iso);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = addDaysISO(iso, diffToMonday);
  return Array.from({ length: 7 }, (_, i) => addDaysISO(monday, i));
}

export function getCalendarGridDays(year: number, monthIndex: number): Array<{ iso: string; inCurrentMonth: boolean }> {
  const firstDay = new Date(year, monthIndex, 1);
  const firstWeekday = firstDay.getDay(); // 0=Sun..6=Sat
  const leadingOffset = firstWeekday === 0 ? 6 : firstWeekday - 1; // Monday start
  const start = new Date(year, monthIndex, 1 - leadingOffset);
  const cells: Array<{ iso: string; inCurrentMonth: boolean }> = [];
  for (let i = 0; i < 35; i++) {
    const cellDate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    cells.push({
      iso: toISODate(cellDate),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    });
  }
  return cells;
}
