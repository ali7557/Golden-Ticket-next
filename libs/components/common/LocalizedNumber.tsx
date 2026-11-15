import React from 'react';
import { useRouter } from 'next/router';
import { formatLocalizedNumber } from '../../i18n';

const LocalizedNumber = ({ value }: { value: number }) => {
	const { locale } = useRouter();
	return <>{formatLocalizedNumber(value, locale)}</>;
};

export default LocalizedNumber;
