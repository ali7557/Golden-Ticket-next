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
import Chat from '../Chat';
import { useTranslation } from 'next-i18next';
import {
	AT,
	AU,
	BE,
	CA,
	CH,
	CN,
	DE,
	ES,
	FI,
	FR,
	GB,
	IE,
	IT,
	JP,
	KR,
	MY,
	NL,
	NO,
	NZ,
	SE,
	SG,
	US,
} from 'country-flag-icons/react/3x2';
import PublicIcon from '@mui/icons-material/Public';
import SchoolIcon from '@mui/icons-material/School';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import GroupsIcon from '@mui/icons-material/Groups';

const featuredCountries = [
	{ Flag: KR, name: 'Korea' },
	{ Flag: JP, name: 'Japan' },
	{ Flag: DE, name: 'Germany' },
	{ Flag: GB, name: 'UK' },
	{ Flag: US, name: 'USA' },
	{ Flag: CA, name: 'Canada' },
	{ Flag: AU, name: 'Australia' },
	{ Flag: FR, name: 'France' },
	{ Flag: SG, name: 'Singapore' },
	{ Flag: CN, name: 'China' },
	{ Flag: IT, name: 'Italy' },
	{ Flag: ES, name: 'Spain' },
	{ Flag: NL, name: 'Netherlands' },
	{ Flag: SE, name: 'Sweden' },
	{ Flag: NO, name: 'Norway' },
	{ Flag: FI, name: 'Finland' },
	{ Flag: CH, name: 'Switzerland' },
	{ Flag: AT, name: 'Austria' },
	{ Flag: BE, name: 'Belgium' },
	{ Flag: IE, name: 'Ireland' },
	{ Flag: NZ, name: 'New Zealand' },
	{ Flag: MY, name: 'Malaysia' },
];

const scholarshipStats = [
	{ value: '180+', label: 'Countries', Icon: PublicIcon },
	{ value: '12,000+', label: 'Scholarships', Icon: SchoolIcon },
	{ value: '3,500+', label: 'Universities', Icon: AccountBalanceIcon },
	{ value: '40,000+', label: 'Successful Students', Icon: GroupsIcon },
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
							<span className={'hero-eyebrow'}>{t('FIND. APPLY. ACHIEVE.')}</span>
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
						</Box>

						<Box component="div" className={'hero-visual'} aria-hidden="true">
							<Box component="div" className={'hero-collage-wrap'}>
								<img className="hero-collage" src="/img/hero/earth1.webp" alt="" width="768" height="751" />
							</Box>
						</Box>
					</Box>

					<Stack className={'hero-search'}>
						<HeaderFilter />
					</Stack>

					<Stack className={'hero-stats'}>
						{scholarshipStats.map(({ value, label, Icon }) => (
							<Box component="div" className={'stat-card'} key={label}>
								<span className={'stat-icon'} aria-hidden="true">
									<Icon />
								</span>
								<span className={'stat-copy'}>
									<strong>{value}</strong>
									<span>{t(label)}</span>
								</span>
							</Box>
						))}
					</Stack>

					<Stack className={'country-row'}>
						<span className={'country-row-label'}>{t('Explore by country')}</span>
						<Stack className={'country-list'} tabIndex={0} role="region" aria-label={t('Explore by country')}>
							<Box component="div" className={'country-track'}>
								{[false, true].map((isDuplicate) => (
									<Box
										component="div"
										className={'country-group'}
										key={isDuplicate ? 'duplicate' : 'primary'}
										aria-hidden={isDuplicate || undefined}
									>
										{featuredCountries.map(({ Flag, name }) => (
											<Box className={'country-chip'} key={name}>
												<Box className={'country-flag-wrap'}>
													<Flag className={'country-flag'} title={name} />
												</Box>
												<span>{t(name)}</span>
											</Box>
										))}
									</Box>
								))}
							</Box>
						</Stack>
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
					</Head>
					<Stack id="mobile-wrap">
						<Stack id={'top'}>
							<Top />
						</Stack>

						{heroSection}

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<Chat />

						<Stack id={'footer'} className="home-footer-shell">
							<Footer variant="home" />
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
					</Head>
					<Stack id="pc-wrap">
						<Stack id={'top'}>
							<Top />
						</Stack>

						{heroSection}

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<Chat />

						<Stack id={'footer'} className="home-footer-shell">
							<Footer variant="home" />
						</Stack>
					</Stack>
				</>
			);
		}
	};
};

export default withLayoutMain;
