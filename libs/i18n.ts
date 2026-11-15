export type SupportedLocale = 'en' | 'kr' | 'uz' | 'ru' | 'tr';

const intlLocales: Record<SupportedLocale, string> = {
	en: 'en-US',
	kr: 'ko-KR',
	uz: 'uz-UZ',
	ru: 'ru-RU',
	tr: 'tr-TR',
};

export const getIntlLocale = (locale?: string): string =>
	intlLocales[locale as SupportedLocale] ?? intlLocales.en;

export const formatLocalizedDate = (
	value: string | number | Date,
	locale?: string,
	options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
): string => {
	// Date-only values are calendar dates (for example scholarship deadlines),
	// not UTC instants. Parse them in local time so western time zones do not
	// display the previous day. Timestamp strings retain their supplied offset.
	const date = value instanceof Date
		? value
		: typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
			? (() => {
				const [year, month, day] = value.split('-').map(Number);
				return new Date(year, month - 1, day);
			})()
			: new Date(value);
	return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(getIntlLocale(locale), options).format(date);
};

export const formatLocalizedNumber = (value: number, locale?: string): string =>
	new Intl.NumberFormat(getIntlLocale(locale)).format(value);
