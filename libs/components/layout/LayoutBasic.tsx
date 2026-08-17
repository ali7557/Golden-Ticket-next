import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import Head from 'next/head';
import Top from '../Top';
import Footer from '../Footer';
import { Stack } from '@mui/material';
import { getJwtToken, updateUserInfo } from '../../auth';
import PublicFloatingControls from '../PublicFloatingControls';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { useTranslation } from 'next-i18next';

const withLayoutBasic = (Component: any) => {
	return (props: any) => {
		const router = useRouter();
		const { t, i18n } = useTranslation('common');
		const device = useDeviceDetect();
		const [authHeader, setAuthHeader] = useState<boolean>(false);
		const user = useReactiveVar(userVar);
		const minimalFooter =
			router.pathname === '/account' ||
			router.pathname.startsWith('/account/') ||
			router.pathname === '/mypage' ||
			router.pathname.startsWith('/mypage/') ||
			router.pathname === '/member' ||
			router.pathname.startsWith('/member/');

		const memoizedValues = useMemo(() => {
			let title = '',
				desc = '',
				bgImage = '';

			switch (router.pathname) {
				case '/property':
					title = 'Scholarships';
					desc = 'Find the opportunity that shapes your future.';
					bgImage = '/img/schoolarship/rasm2.png';
					break;
				case '/agent':
					title = 'Agents';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/agents.webp';
					break;
				case '/agent/detail':
					title = 'Agent Page';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/header2.svg';
					break;
				case '/mypage':
					title = 'my page';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/header1.svg';
					break;
				case '/community':
					title = 'Community';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/header2.svg';
					break;
				case '/community/detail':
					title = 'Community Detail';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/header2.svg';
					break;
				case '/cs':
					title = 'CS';
					desc = 'We are glad to see you again!';
					bgImage = '/img/banner/header2.svg';
					break;
				case '/account/join':
					title = 'Login/Signup';
					desc = 'Authentication Process';
					bgImage = '/img/banner/header2.svg';
					setAuthHeader(true);
					break;
				case '/member':
					title = 'Member Page';
					desc = 'Home / For Rent';
					bgImage = '/img/banner/header1.svg';
					break;
				default:
					break;
			}

			return { title, desc, bgImage };
		}, [router.pathname]);

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
		}, []);

		/** HANDLERS **/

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

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<PublicFloatingControls />

						<Stack id={'footer'} className="home-footer-shell">
							<Footer variant={minimalFooter ? 'minimal' : 'marketing'} />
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

						{!router.pathname.startsWith('/mypage') &&
							router.pathname !== '/property' &&
							router.pathname !== '/agent' &&
							router.pathname !== '/agent/detail' &&
							router.pathname !== '/community' &&
							router.pathname !== '/community/detail' &&
							router.pathname !== '/about' &&
							router.pathname !== '/cs' && (
								<Stack
									className={`header-basic ${authHeader && 'auth'}`}
									style={{
										backgroundImage: `url(${memoizedValues.bgImage})`,
										backgroundSize: 'cover',
										boxShadow: 'inset 10px 40px 150px 40px rgb(24 22 36)',
									}}
								>
									<Stack className={'container'}>
										<strong>{t(memoizedValues.title)}</strong>
										<span>{t(memoizedValues.desc)}</span>
									</Stack>
								</Stack>
							)}

						<Stack id={'main'}>
							<Component {...props} />
						</Stack>

						<PublicFloatingControls />

						<Stack id={'footer'} className="home-footer-shell">
							<Footer variant={minimalFooter ? 'minimal' : 'marketing'} />
						</Stack>
					</Stack>
				</>
			);
		}
	};
};

export default withLayoutBasic;
