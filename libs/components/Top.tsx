import React, { useCallback, useEffect } from 'react';
import { useState } from 'react';
import { useRouter, withRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { getJwtToken, logOut, updateUserInfo } from '../auth';
import { Stack, Box, useMediaQuery } from '@mui/material';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Menu, { MenuProps } from '@mui/material/Menu';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import { CaretDown } from 'phosphor-react';
import useDeviceDetect from '../hooks/useDeviceDetect';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { Check, Language, Logout } from '@mui/icons-material';
import { getMemberImageSrc } from '../utils';

const languages = [
	{ locale: 'en', label: 'English', flag: 'fi-us' },
	{ locale: 'kr', label: 'Korean', flag: 'fi-kr' },
	{ locale: 'uz', label: 'Uzbek', flag: 'fi-uz' },
	{ locale: 'ru', label: 'Russian', flag: 'fi-ru' },
	{ locale: 'tr', label: 'Turkish', flag: 'fi-tr' },
] as const;

type SupportedLocale = typeof languages[number]['locale'];

const isSupportedLocale = (locale: string | null): locale is SupportedLocale =>
	languages.some((language) => language.locale === locale);

interface GoldenTicketLogoProps {
	variant: 'light' | 'dark';
}

const GoldenTicketLogo = ({ variant }: GoldenTicketLogoProps) => {
	return (
		<Link href={'/'} className={'golden-ticket-logo-link'} aria-label={'Golden Ticket home'}>
			<img
				className={'golden-ticket-logo'}
				src={`/img/logo/golden-ticket-logo-${variant}.svg`}
				alt="Golden Ticket"
				width={300}
				height={72}
			/>
		</Link>
	);
};

const Top = () => {
	const device = useDeviceDetect();
	const compactNavigation = useMediaQuery('(max-width:1279px)', { noSsr: true });
	const user = useReactiveVar(userVar);
	const { t } = useTranslation('common');
	const router = useRouter();
	const [anchorEl2, setAnchorEl2] = useState<null | HTMLElement>(null);
	const [lang, setLang] = useState<SupportedLocale>('en');
	const drop = Boolean(anchorEl2);
	const [colorChange, setColorChange] = useState(false);
	const [anchorEl, setAnchorEl] = React.useState<any | HTMLElement>(null);
	let open = Boolean(anchorEl);
	const [bgColor, setBgColor] = useState<boolean>(false);
	const [logoutAnchor, setLogoutAnchor] = React.useState<null | HTMLElement>(null);
	const logoutOpen = Boolean(logoutAnchor);

	/** LIFECYCLES **/
	useEffect(() => {
		const savedLocale = localStorage.getItem('locale');
		if (!isSupportedLocale(savedLocale)) {
			localStorage.setItem('locale', 'en');
			setLang('en');
		} else {
			setLang(savedLocale);
		}
	}, [router]);

	useEffect(() => {
		switch (router.pathname) {
			case '/property/detail':
				setBgColor(true);
				break;
			default:
				break;
		}
	}, [router]);

	useEffect(() => {
		const jwt = getJwtToken();
		if (jwt) updateUserInfo(jwt);
	}, []);

	/** HANDLERS **/
	const langClick = (e: any) => {
		setAnchorEl2(e.currentTarget);
	};

	const langClose = () => {
		setAnchorEl2(null);
	};

	const langChoice = useCallback(
		async (locale: SupportedLocale) => {
			setLang(locale);
			localStorage.setItem('locale', locale);
			setAnchorEl2(null);
			await router.push(router.asPath, router.asPath, { locale });
		},
		[router],
	);

	const changeNavbarColor = () => {
		if (window.scrollY >= 50) {
			setColorChange(true);
		} else {
			setColorChange(false);
		}
	};

	const handleClose = () => {
		setAnchorEl(null);
	};

	const handleHover = (event: any) => {
		if (anchorEl !== event.currentTarget) {
			setAnchorEl(event.currentTarget);
		} else {
			setAnchorEl(null);
		}
	};

	const StyledMenu = styled((props: MenuProps) => (
		<Menu
			elevation={0}
			anchorOrigin={{
				vertical: 'bottom',
				horizontal: 'right',
			}}
			transformOrigin={{
				vertical: 'top',
				horizontal: 'right',
			}}
			{...props}
		/>
	))(({ theme }) => ({
		'& .MuiPaper-root': {
			border: '1px solid rgba(79, 45, 147, 0.22)',
			borderRadius: 16,
			marginTop: theme.spacing(1),
			minWidth: 210,
			overflow: 'hidden',
			color: '#33215f',
			background: 'linear-gradient(145deg, #ffffff 0%, #faf8ff 100%)',
			boxShadow: '0 18px 42px rgba(43, 25, 84, 0.16), 0 5px 14px rgba(79, 45, 147, 0.1)',
			'& .MuiMenu-list': {
				padding: '7px',
			},
			'& .MuiMenuItem-root': {
				minHeight: 44,
				padding: '8px 10px',
				borderRadius: 10,
				gap: 11,
				transition: 'color 180ms ease, background-color 180ms ease',
				'&:hover, &:focus-visible': { color: '#4f2d93', backgroundColor: '#f1ebff' },
				'&.Mui-selected, &.Mui-selected:hover': { color: '#4f2d93', backgroundColor: '#ece3ff' },
			},
		},
	}));

	const currentLanguage = languages.find((language) => language.locale === lang) ?? languages[0];
	const isScholarshipsPage = router.pathname === '/property';
	const logoVariant: GoldenTicketLogoProps['variant'] =
		isScholarshipsPage ? 'dark' : device === 'mobile' || compactNavigation || router.pathname === '/' ? 'light' : 'dark';
	const isActiveRoute = (pathname: string) => router.pathname === pathname;
	const navigationItems = isScholarshipsPage
		? [
				{ href: '/property', pathname: '/property', label: 'Scholarships' },
				{ href: '/', pathname: '/', label: 'Universities' },
				{ href: '/agent', pathname: '/agent', label: 'Mentors' },
				{ href: '/cs', pathname: '/cs', label: 'Resources' },
				{ href: '/community?articleCategory=FREE', pathname: '/community', label: 'Success Stories' },
		  ]
		: [
				{ href: '/', pathname: '/', label: 'Home' },
				{ href: '/property', pathname: '/property', label: 'Scholarships' },
				{ href: '/agent', pathname: '/agent', label: 'Mentors' },
				{ href: '/community?articleCategory=FREE', pathname: '/community', label: 'Student Stories' },
				{ href: '/cs', pathname: '/cs', label: 'Resources' },
		  ];
	const languageSelector = (
		<div className={'lan-box'}>
			<Button
				disableRipple
				className="btn-lang"
				onClick={langClick}
				aria-label={`${t('Language')}: ${t(currentLanguage.label)}`}
				aria-haspopup="menu"
				aria-expanded={drop}
				aria-controls={drop ? 'language-menu' : undefined}
			>
				<Language className="language-globe" aria-hidden="true" />
				<span className={`language-flag fi ${currentLanguage.flag}`} aria-hidden="true" />
				<span className="language-name">{t(currentLanguage.label)}</span>
				<CaretDown className="language-chevron" size={14} color="currentColor" weight="fill" aria-hidden="true" />
			</Button>

			<StyledMenu
				id="language-menu"
				anchorEl={anchorEl2}
				open={drop}
				onClose={langClose}
				transitionDuration={180}
				MenuListProps={{ 'aria-label': t('Select language') }}
			>
				{languages.map((language) => {
					const selected = language.locale === lang;
					return (
						<MenuItem
							key={language.locale}
							selected={selected}
							onClick={() => void langChoice(language.locale)}
							aria-current={selected ? 'true' : undefined}
						>
							<span className={`language-flag fi ${language.flag}`} aria-hidden="true" />
							<span className="language-item-name">{t(language.label)}</span>
							{selected && <Check className="language-check" fontSize="small" aria-hidden="true" />}
						</MenuItem>
					);
				})}
			</StyledMenu>
		</div>
	);

	if (typeof window !== 'undefined') {
		window.addEventListener('scroll', changeNavbarColor);
	}

	if (device == 'mobile' || compactNavigation) {
		return (
			<Stack className={`top compact-top ${isScholarshipsPage ? 'scholarships-top' : ''}`}>
				<div className="mobile-top-row">
					<GoldenTicketLogo variant={logoVariant} />
					{languageSelector}
				</div>
				<Stack className={'mobile-router'}>
					{navigationItems.map((item) => (
						<Link href={item.href} key={item.label}>
							<div
								className={isActiveRoute(item.pathname) ? 'is-active' : undefined}
								aria-current={isActiveRoute(item.pathname) ? 'page' : undefined}
							>
								{t(item.label)}
							</div>
						</Link>
					))}
				</Stack>
			</Stack>
		);
	} else {
		return (
			<Stack className={'navbar'}>
				<Stack className={`navbar-main ${colorChange ? 'transparent' : ''} ${bgColor ? 'transparent' : ''} ${isScholarshipsPage ? 'scholarships-navbar' : ''}`}>
					<Stack className={'container'}>
						<Box component={'div'} className={'logo-box'}>
							<GoldenTicketLogo variant={logoVariant} />
						</Box>
						<Box component={'div'} className={'router-box'}>
							{navigationItems.map((item) => (
								<Link href={item.href} key={item.label}>
									<div
										className={isActiveRoute(item.pathname) ? 'is-active' : undefined}
										aria-current={isActiveRoute(item.pathname) ? 'page' : undefined}
									>
										{t(item.label)}
									</div>
								</Link>
							))}
						</Box>
						<Box component={'div'} className={'user-box'}>
							<Link href={'/mypage'} className={'favorite-anchor'} aria-label={t('Favorites')}>
								<Box component={'span'} className={'favorite-link'} aria-hidden="true">
									<FavoriteBorderOutlinedIcon />
								</Box>
							</Link>
							{user?._id ? (
								<>
									<div className={'login-user'} onClick={(event: any) => setLogoutAnchor(event.currentTarget)}>
										<img src={getMemberImageSrc(user?.memberImage)} alt="" />
									</div>

									<Menu
										id="basic-menu"
										anchorEl={logoutAnchor}
										open={logoutOpen}
										onClose={() => {
											setLogoutAnchor(null);
										}}
										sx={{ mt: '5px' }}
									>
										<MenuItem onClick={() => logOut()}>
											<Logout fontSize="small" style={{ color: 'blue', marginRight: '10px' }} />
											{t('Logout')}
										</MenuItem>
									</Menu>
								</>
							) : (
								<Stack className={'auth-links'}>
									{isScholarshipsPage && (
										<Link href={'/account/join'}>
											<span className={'login-link'}>{t('Log in')}</span>
										</Link>
									)}
									<Link href={'/account/join'}>
										<span className={'get-started-link'}>
											{t(isScholarshipsPage ? 'Sign up' : 'Get Started')}{' '}
											{!isScholarshipsPage && <span className="get-started-arrow" aria-hidden="true">→</span>}
										</span>
									</Link>
								</Stack>
							)}

							{languageSelector}
						</Box>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

export default withRouter(Top);
