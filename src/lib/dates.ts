/** Dates are written on the server in both languages, because browsers and the server do not always shorten months the same way. */
export interface BothDates {
  en: string;
  kn: string;
}

const both = (value: Date | string, options: Intl.DateTimeFormatOptions): BothDates => {
  const write = (locale: string) => new Date(value).toLocaleString(locale, { timeZone: "Asia/Kolkata", ...options });
  return { en: write("en-IN"), kn: write("kn-IN") };
};

export const day = (value: Date | string) => both(value, { dateStyle: "medium" });
export const dayAndTime = (value: Date | string) => both(value, { dateStyle: "medium", timeStyle: "short" });
export const shortDay = (value: Date | string) => both(value, { day: "numeric", month: "short" });
