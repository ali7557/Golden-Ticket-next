import Link from 'next/link';
import { Stack } from '@mui/material';
import moment from 'moment';
import { useTranslation } from 'next-i18next';

const Footer = () => {
	const { t } = useTranslation('common');

	return (
		<Stack className={'footer-container'}>
			<div className="footer-main">
				<div className="footer-brand">
					<Link href="/" aria-label="Golden Ticket home">
						<img src="/img/logo/logoWhite.svg" alt="Golden Ticket" className="logo" />
					</Link>
					<p>
						{t(
							'Helping students discover scholarships, connect with mentors, and take the next step toward studying abroad.',
						)}
					</p>
				</div>
				<nav className="footer-links" aria-label="Footer navigation">
					<div>
						<strong>{t('Explore')}</strong>
						<Link href="/">{t('Home')}</Link>
						<Link href="/property">{t('Scholarships')}</Link>
						<Link href="/agent">{t('Mentors')}</Link>
						<Link href="/community?articleCategory=FREE">{t('Community')}</Link>
					</div>
					<div>
						<strong>{t('Resources')}</strong>
						<Link href="/cs">{t('Help & Customer Service')}</Link>
					</div>
					<div>
						<strong>{t('Company')}</strong>
						<Link href="/about">{t('About')}</Link>
					</div>
				</nav>
				<div className="footer-newsletter" aria-label="Newsletter coming soon">
					<strong>{t('Stay in the know')}</strong>
					<p>{t('Scholarship news and student guidance, delivered thoughtfully.')}</p>
					<div className="newsletter-preview">
						<input type="email" placeholder={t('Email address')} aria-label={t('Email address')} disabled />
						<button type="button" disabled>
							{t('Coming soon')}
						</button>
					</div>
				</div>
			</div>
			<div className="footer-legal">
				<span>
					© Golden Ticket - {t('All rights reserved.')} Golden Ticket {moment().year()}
				</span>
				<span>
					{t('Privacy')} · {t('Terms')} · {t('Sitemap')}
				</span>
			</div>
		</Stack>
	);
};

export default Footer;
