import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import React, { useState } from 'react';
import { light } from '../scss/MaterialTheme';
import { ApolloProvider } from '@apollo/client';
import { useApollo } from '../apollo/client';
import { appWithTranslation } from 'next-i18next';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';
import '../scss/theme.scss';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'flag-icons/css/flag-icons.min.css';

const DEFAULT_DESCRIPTION =
	'Discover global scholarships, compare opportunities, connect with experienced mentors, and learn from student stories with Golden Ticket.';

const getRouteTitle = (pathname: string): string => {
	if (pathname === '/') return 'Golden Ticket | Global Scholarships & Mentor Guidance';
	if (pathname === '/property') return 'Scholarships | Golden Ticket';
	if (pathname === '/property/detail') return 'Scholarship Details | Golden Ticket';
	if (pathname === '/agent') return 'Mentors | Golden Ticket';
	if (pathname === '/agent/detail') return 'Mentor Profile | Golden Ticket';
	if (pathname === '/community') return 'Student Stories | Golden Ticket';
	if (pathname === '/community/detail') return 'Student Story | Golden Ticket';
	if (pathname === '/about') return 'About | Golden Ticket';
	if (pathname === '/cs') return 'Help Center | Golden Ticket';
	if (pathname === '/member') return 'Member Profile | Golden Ticket';
	if (pathname.startsWith('/_admin')) return 'Admin | Golden Ticket';
	if (pathname.startsWith('/mypage')) return 'My Page | Golden Ticket';
	if (pathname.startsWith('/account')) return 'Account | Golden Ticket';
	return 'Golden Ticket | Global Scholarships & Mentor Guidance';
};

const isPrivateRoute = (pathname: string): boolean =>
	pathname === '/_admin' ||
	pathname.startsWith('/_admin/') ||
	pathname === '/mypage' ||
	pathname.startsWith('/mypage/') ||
	pathname === '/account' ||
	pathname.startsWith('/account/');

const App = ({ Component, pageProps }: AppProps) => {
	// @ts-ignore
	const [theme, setTheme] = useState(createTheme(light));
	const client = useApollo(pageProps.initialApolloState);
	const router = useRouter();
	const title = getRouteTitle(router.pathname);
	const robots = isPrivateRoute(router.pathname) ? 'noindex,nofollow' : 'index,follow';

	return (
		<>
			<Head>
				<title>{title}</title>
				<meta name="description" content={DEFAULT_DESCRIPTION} />
				<meta name="keywords" content="scholarships, international scholarships, study abroad, scholarship mentors, student stories" />
				<meta name="robots" content={robots} />
				<meta property="og:type" content="website" />
				<meta property="og:site_name" content="Golden Ticket" />
				<meta property="og:title" content={title} />
				<meta property="og:description" content={DEFAULT_DESCRIPTION} />
				<meta name="twitter:card" content="summary" />
				<meta name="twitter:title" content={title} />
				<meta name="twitter:description" content={DEFAULT_DESCRIPTION} />
			</Head>
			<ApolloProvider client={client}>
				<ThemeProvider theme={theme}>
					<CssBaseline />
					<Component {...pageProps} />
				</ThemeProvider>
			</ApolloProvider>
		</>
	);
};

export default appWithTranslation(App);
