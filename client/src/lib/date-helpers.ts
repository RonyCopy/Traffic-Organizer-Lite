import { format, subDays } from "date-fns";

export const formatDateKey = (date: Date) => format(date, "yyyy-MM-dd");

export const getYesterdayKey = () => formatDateKey(subDays(new Date(), 1));
