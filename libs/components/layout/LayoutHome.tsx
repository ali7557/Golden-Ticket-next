import React, { useEffect } from 'react';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import Head from 'next/head';
import Link from 'next/link';
import Top from '../Top';
import Footer from '../Footer';
import { Box, Stack } from '@mui/material';
import HeaderFilter from '../homepage/HeaderFilter';
import { userVar } from '../../../apollo/store';
import { useReactiveVar } from '@apollo/client';
import { getJwtToken, updateUserInfo } from '../../auth';
import PublicFloatingControls from '../PublicFloatingControls';
import { useTranslation } from 'next-i18next';
import PopularStudyDestinations from '../homepage/PopularStudyDestinations';
import HeroCarousel from '../homepage/HeroCarousel';
import LeadingUniversities from '../homepage/LeadingUniversities';

const scholarshipStats = [
	{
		value: '180+',
		label: 'Countries',
		iconSrc: '/img/hero/earth.svg',
		iconAlt: 'Animated globe representing countries',
	},
	{
		value: '12,000+',
		label: 'Scholarships',
		iconSrc: '/img/hero/students.svg',
		iconAlt: 'Animated students representing scholarships',
	},
	{
		value: '3,500+',
		label: 'Universities',
		iconSrc: '/img/hero/university.svg',
		iconAlt: 'Animated university building representing universities',
	},
	{
		value: '40,000+',
		label: 'Successful Students',
		iconSrc: '/img/hero/Graduation.svg',
		iconAlt: 'Animated graduation illustration',
	},
];

const withLayoutMain = (Component: any) => {
	return (props: any) => {
		const device = useDeviceDetect();
		const user = useReactiveVar(userVar);
		const { t } = useTranslation('common');

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
		}, []);

		/** HANDLERS **/
		const heroSection = (
			<Stack className={'header-main golden-ticket-hero'}>
				<Stack className={'hero-content'}>
					<Box component="div" className={'hero-main-grid'}>
						<Box component="div" className={'hero-copy'}>
							<span className={'hero-eyebrow'}>
								<span className="hero-eyebrow-icon" aria-hidden="true">
									✦
								</span>
								{t('FIND. APPLY. ACHIEVE.')}
							</span>
							<h1>
								<span>{t('Find Your')}</span>
								<strong>{t('Golden Ticket')}</strong>
								<span>{t('To Your Future')}</span>
							</h1>
							<p className={'hero-subtitle'}>
								{t('Discover fully funded government scholarships from 180+ countries and top universities.')}
								<br />
								{t('Your dream to study abroad starts here.')}
							</p>
							<Box component="div" className={'hero-actions'}>
								<Link href="/property" className="hero-cta hero-cta-primary">
									{t('Explore scholarships')}
								</Link>
								<Link href="/agent" className="hero-cta hero-cta-secondary">
									{t('Meet our mentors')}
								</Link>
							</Box>
							<Box component="div" className={'hero-trust-row'}>
								<span className="hero-trust-stars" aria-label={t('5 out of 5 stars')}>
									★★★★★
								</span>
								<span>{t('Trusted by 40,000+ successful students')}</span>
							</Box>
						</Box>

						<Box component="div" className={'hero-visual'}>
							<HeroCarousel />
						</Box>
					</Box>

					<Stack className={'hero-search'}>
						<HeaderFilter />
					</Stack>

					<Stack className={'hero-stats'}>
						{scholarshipStats.map(({ value, label, iconSrc, iconAlt }) => (
							<Box component="div" className={'stat-card'} key={label}>
								<span className={'stat-icon'}>
									<img src={iconSrc} alt={iconAlt} tabIndex={-1} />
								</span>
								<span className={'stat-copy'}>
									<strong>{value}</strong>
									<span>{t(label)}</span>
								</span>
							</Box>
						))}
					</Stack>
				</Stack>
			</Stack>
		);

		if (device == 'mobile') {
			return (
				<>
					<Head>
						<title>Golden Ticket</title>
						<meta name={'title'} content={`Golden Ticket`} />
						<link rel="preload" as="image" href="/img/hero/main1.webp" type="image/webp" />
					</Head>
					<Stack id="mobile-wrap">
						<Stack id={'top'}>
							<Top />
						</Stack>

						{heroSection}
						<Stack className={'home-page'}>
							<LeadingUniversities />
						</Stack>
						<PopularStudyDestinations />

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<PublicFloatingControls />

						<Stack id={'footer'} className="home-footer-shell">
							<Footer />
						</Stack>
					</Stack>
				</>
			);
		} else {
			return (
				<>
					<Head>
						<title>Golden Ticket</title>
						<meta name={'title'} content={`Golden Ticket`} />
						<link rel="preload" as="image" href="/img/hero/main1.webp" type="image/webp" />
					</Head>
					<Stack id="pc-wrap">
						<Stack id={'top'}>
							<Top />
						</Stack>

						{heroSection}
						<Stack className={'home-page'}>
							<LeadingUniversities />
						</Stack>
						<PopularStudyDestinations />

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<PublicFloatingControls />

						<Stack id={'footer'} className="home-footer-shell">
							<Footer />
						</Stack>
					</Stack>
				</>
			);
		}
	};
};

export default withLayoutMain;
