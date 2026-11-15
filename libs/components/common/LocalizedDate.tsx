import React from 'react';
import { useRouter } from 'next/router';
import { formatLocalizedDate } from '../../i18n';

interface LocalizedDateProps {
	value?: string | number | Date | null;
	format?: 'short' | 'long' | 'dateTime';
}

const LocalizedDate = ({ value, format = 'short' }: LocalizedDateProps) => {
	const { locale } = useRouter();
	if (value == null) return null;
	const options: Intl.DateTimeFormatOptions = format === 'long'
		? { day: 'numeric', month: 'long', year: 'numeric' }
		: format === 'dateTime'
			? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
			: { day: 'numeric', month: 'short', year: 'numeric' };
	return <>{formatLocalizedDate(value, locale, options)}</>;
};

export default LocalizedDate;
