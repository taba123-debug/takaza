import { differenceInCalendarDays, format, parseISO } from "date-fns";

/** Single "today" so mock data stays consistent. Swap to new Date() once real data lands. */
export const today = () => new Date();
export const daysLate = (due: string) => Math.max(0, differenceInCalendarDays(today(), parseISO(due)));
export const fmtDay = (iso: string) => format(parseISO(iso), "EEE d MMM");
