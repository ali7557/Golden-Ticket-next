import React, { useCallback, useEffect } from 'react';
import { useState } from 'react';
import { useRouter, withRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { getJwtToken, logOut, updateUserInfo } from '../auth';
import { Stack, Box, Drawer, IconButton, useMediaQuery } from '@mui/material';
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
import { AddCircleOutline, AdminPanelSettings, Check, CloseRounded, FavoriteBorder, Language, ListAlt, Logout, MenuRounded, Person } from '@mui/icons-material';
import MemberAvatar from './common/MemberAvatar';
import ThemeToggle from './common/ThemeToggle';

const languages = [
	{ locale: 'en', label: 'English', flag: 'fi-us' },
	{ locale: 'kr', label: '한국어', flag: 'fi-kr' },
	{ locale: 'uz', label: 'Oʻzbekcha', flag: 'fi-uz' },
	{ locale: 'ru', label: 'Русский', flag: 'fi-ru' },
	{ locale: 'tr', label: 'Türkçe', flag: 'fi-tr' },
] as const;

type SupportedLocale = typeof languages[number]['locale'];

const isSupportedLocale = (locale: string | null): locale is SupportedLocale =>
	languages.some((language) => language.locale === locale);

const GoldenTicketLogo = () => {
	return (
		<Link href={'/'} className={'golden-ticket-logo-link'} aria-label={'Golden Ticket home'}>
			<img
				className="golden-ticket-logo golden-ticket-logo-light"
				src="/img/logo/logo1.png"
				alt="Golden Ticket"
				width={300}
				height={72}
			/>
			<img
				className="golden-ticket-logo golden-ticket-logo-dark"
				src="/img/logo/logo1-dark.png"
				alt=""
				aria-hidden="true"
				width={300}
				height={72}
			/>
		</Link>
	);
};

const Top = () => {
	const device = useDeviceDetect();
	const compactNavigation = useMediaQuery('(max-width:1279px)', { defaultMatches: false });
	const phoneNavigation = useMediaQuery('(max-width:767px)', { defaultMatches: false });
	const user = useReactiveVar(userVar);
	const { t } = useTranslation('common');
	const router = useRouter();
	const [anchorEl2, setAnchorEl2] = useState<null | HTMLElement>(null);
	const lang: SupportedLocale = router.locale && isSupportedLocale(router.locale) ? router.locale : 'en';
	const drop = Boolean(anchorEl2);
	const [colorChange, setColorChange] = useState(false);
	const [anchorEl, setAnchorEl] = React.useState<any | HTMLElement>(null);
	let open = Boolean(anchorEl);
	const [bgColor, setBgColor] = useState<boolean>(false);
	const [logoutAnchor, setLogoutAnchor] = React.useState<null | HTMLElement>(null);
	const logoutOpen = Boolean(logoutAnchor);
	const [authInitialized, setAuthInitialized] = useState(false);
	const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);

	/** LIFECYCLES **/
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
		try {
			if (jwt) updateUserInfo(jwt);
		} catch {
			localStorage.removeItem('accessToken');
		} finally {
			setAuthInitialized(true);
		}
	}, []);

	useEffect(() => {
		const closePhoneMenu = () => setPhoneMenuOpen(false);
		router.events.on('routeChangeStart', closePhoneMenu);
		return () => router.events.off('routeChangeStart', closePhoneMenu);
	}, [router.events]);

	useEffect(() => {
		if (!phoneNavigation) setPhoneMenuOpen(false);
	}, [phoneNavigation]);

	/** HANDLERS **/
	const langClick = (e: any) => {
		setAnchorEl2(e.currentTarget);
	};

	const langClose = () => {
		setAnchorEl2(null);
	};

	const langChoice = useCallback(
		async (locale: SupportedLocale) => {
			localStorage.setItem('locale', locale);
			setAnchorEl2(null);
			setPhoneMenuOpen(false);
			await router.push(router.asPath, undefined, { locale, scroll: false });
		},
		[router],
	);

	useEffect(() => {
		const changeNavbarColor = () => {
			if (window.scrollY >= 50) {
				setColorChange(true);
			} else {
				setColorChange(false);
			}
		};

		window.addEventListener('scroll', changeNavbarColor);
		return () => window.removeEventListener('scroll', changeNavbarColor);
	}, []);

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
			border: '1px solid #e2e5e9',
			borderRadius: 10,
			marginTop: theme.spacing(1),
			minWidth: 210,
			overflow: 'hidden',
			color: '#111827',
			background: '#ffffff',
			boxShadow: '0 10px 28px rgba(11, 37, 84, 0.10)',
			'& .MuiMenu-list': {
				padding: '7px',
			},
			'& .MuiMenuItem-root': {
				minHeight: 44,
				padding: '8px 10px',
				borderRadius: 10,
				gap: 11,
				transition: 'color 180ms ease, background-color 180ms ease',
				'&:hover, &:focus-visible': { color: '#111827', backgroundColor: '#f8fafc' },
				'&.Mui-selected, &.Mui-selected:hover': { color: '#0b2554', backgroundColor: '#f1f5fa' },
			},
		},
	}));

	const currentLanguage = languages.find((language) => language.locale === lang) ?? languages[0];
	const isHomePage = router.pathname === '/';
	const isScholarshipsPage = router.pathname === '/property';
	const isActiveRoute = (pathname: string) => router.pathname === pathname;
	const isPhoneActiveRoute = (pathname: string) =>
		pathname === '/' ? router.pathname === '/' : router.pathname === pathname || router.pathname.startsWith(`${pathname}/`);
	const navigationItems = [
		{ href: '/', pathname: '/', label: 'Home' },
		{ href: '/property', pathname: '/property', label: 'Scholarships' },
		{ href: '/agent', pathname: '/agent', label: 'Mentors' },
		{ href: '/community', pathname: '/community', label: 'Student Stories' },
		{ href: '/cs', pathname: '/cs', label: 'Help Center' },
	];
	const languageSelector = (
		<div className={'lan-box'}>
			<Button
				disableRipple
				className="btn-lang"
				onClick={langClick}
			aria-label={`${t('Language')}: ${currentLanguage.label}`}
				aria-haspopup="menu"
				aria-expanded={drop}
				aria-controls={drop ? 'language-menu' : undefined}
			>
				<Language className="language-globe" aria-hidden="true" />
				<span className={`language-flag fi ${currentLanguage.flag}`} aria-hidden="true" />
				<span className="language-name">{currentLanguage.label}</span>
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
							<span className="language-item-name">{language.label}</span>
							{selected && <Check className="language-check" fontSize="small" aria-hidden="true" />}
						</MenuItem>
					);
				})}
			</StyledMenu>
			<ThemeToggle />
		</div>
	);
	const closeAccountMenu = () => setLogoutAnchor(null);
	const navigateFromAccountMenu = async (href: string) => {
		closeAccountMenu();
		await router.push(href);
	};
	const accountControls = !authInitialized ? (
		<span className="account-loading" aria-hidden="true" />
	) : user?._id ? (
		<>
			<button
				type="button"
				className="login-user"
				onClick={(event) => setLogoutAnchor(event.currentTarget)}
				aria-label={t('Open account menu')}
				aria-haspopup="menu"
				aria-expanded={logoutOpen}
				aria-controls={logoutOpen ? 'account-menu' : undefined}
			>
				<MemberAvatar className="header-member-avatar" memberImage={user.memberImage} name={user.memberFullName || user.memberNick} />
			</button>
			<Menu id="account-menu" anchorEl={logoutAnchor} open={logoutOpen} onClose={closeAccountMenu} sx={{ mt: '5px', '& .MuiMenuItem-root:hover, & .MuiMenuItem-root:focus-visible': { color: '#0b2554', backgroundColor: '#f1f5fa' } }}>
				<MenuItem onClick={() => void navigateFromAccountMenu('/mypage')}>
					<Person fontSize="small" style={{ color: '#0b2554', marginRight: '10px' }} />
					{t('My Page')}
				</MenuItem>
				{user.memberType === 'ADMIN' && (
					<MenuItem onClick={() => void navigateFromAccountMenu('/_admin/users')}>
						<AdminPanelSettings fontSize="small" style={{ color: '#0b2554', marginRight: '10px' }} />
						{t('Admin Dashboard')}
					</MenuItem>
				)}
				{user.memberType === 'AGENT' && (
					<>
						<MenuItem onClick={() => void navigateFromAccountMenu('/mypage?category=addProperty')}>
							<AddCircleOutline fontSize="small" style={{ color: '#0b2554', marginRight: '10px' }} />
							{t('Add Scholarship')}
						</MenuItem>
						<MenuItem onClick={() => void navigateFromAccountMenu('/mypage?category=myProperties')}>
							<ListAlt fontSize="small" style={{ color: '#0b2554', marginRight: '10px' }} />
							{t('My Scholarships')}
						</MenuItem>
					</>
				)}
				{user.memberType === 'USER' && (
					<MenuItem onClick={() => void navigateFromAccountMenu('/mypage?category=myFavorites')}>
						<FavoriteBorder fontSize="small" style={{ color: '#0b2554', marginRight: '10px' }} />
						{t('Saved Scholarships')}
					</MenuItem>
				)}
				<MenuItem onClick={() => { closeAccountMenu(); logOut(); }}>
					<Logout fontSize="small" style={{ color: '#0b2554', marginRight: '10px' }} />
					{t('Logout')}
				</MenuItem>
			</Menu>
		</>
	) : phoneNavigation ? (
		<Link
			href="/account/join?view=signup"
			className="mobile-account-trigger"
			aria-label={t('Sign Up')}
		>
			<Person aria-hidden="true" />
		</Link>
	) : (
		<Stack className="auth-links">
			<Link href="/account/join"><span className="login-link">{t('Sign In')}</span></Link>
			<Link href="/account/join?view=signup"><span className="get-started-link">{t('Sign Up')}</span></Link>
		</Stack>
	);

	const closePhoneMenu = () => setPhoneMenuOpen(false);


	if (phoneNavigation) {
		return (
			<Stack className={`top phone-top ${isHomePage && colorChange ? 'is-scrolled' : ''} ${isScholarshipsPage ? 'scholarships-top' : ''}`}>
				<div className="phone-header-row">
					<IconButton
						className="phone-menu-trigger"
						onClick={() => setPhoneMenuOpen(true)}
						aria-label={t('Open navigation menu')}
						aria-haspopup="dialog"
						aria-expanded={phoneMenuOpen}
						aria-controls="phone-navigation-drawer"
					>
						<MenuRounded aria-hidden="true" />
					</IconButton>
					<GoldenTicketLogo />
					<div className="phone-header-actions">
						{accountControls}
						{languageSelector}
					</div>
				</div>
				<Drawer
					anchor="left"
					open={phoneMenuOpen}
					onClose={closePhoneMenu}
					className="phone-navigation-drawer"
					ModalProps={{ keepMounted: true, disableScrollLock: false }}
					PaperProps={{ id: 'phone-navigation-drawer', role: 'dialog', 'aria-modal': true, 'aria-label': t('Navigation menu') }}
				>
					<div className="phone-navigation-panel">
						<div className="phone-navigation-heading">
							<strong>{t('Menu')}</strong>
							<IconButton onClick={closePhoneMenu} aria-label={t('Close navigation menu')}><CloseRounded aria-hidden="true" /></IconButton>
						</div>
						<nav className="phone-navigation-links" aria-label={t('Primary navigation')}>
							{navigationItems.map((item) => (
								<Link
									href={item.href}
									key={item.label}
									className={isPhoneActiveRoute(item.pathname) ? 'is-active' : undefined}
									aria-current={isPhoneActiveRoute(item.pathname) ? 'page' : undefined}
									onClick={closePhoneMenu}
								>
									{t(item.label)}
								</Link>
							))}
						</nav>
						{authInitialized && !user?._id ? (
							<div className="phone-navigation-account">
								<div className="phone-menu-auth-actions">
									<Link href="/account/join" onClick={closePhoneMenu}>{t('Sign In')}</Link>
									<Link href="/account/join?view=signup" className="phone-menu-sign-up" onClick={closePhoneMenu}>{t('Sign Up')}</Link>
								</div>
							</div>
						) : null}
					</div>
				</Drawer>
			</Stack>
		);
	}

	if (device == 'mobile' || compactNavigation) {
		return (
			<Stack className={`top compact-top ${isScholarshipsPage ? 'scholarships-top' : ''}`}>
				<div className="mobile-top-row">
					<GoldenTicketLogo />
					<div className="mobile-account-box">{languageSelector}{accountControls}</div>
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
				<Stack
					className={`navbar-main ${colorChange ? 'transparent' : ''} ${bgColor ? 'transparent' : ''} ${
						isScholarshipsPage ? 'scholarships-navbar' : ''
					}`}
				>
					<Stack className={'container'}>
						<Box component={'div'} className={'logo-box'}>
							<GoldenTicketLogo />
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
							{authInitialized && user?._id && <Link href={'/mypage?category=myFavorites'} className={'favorite-anchor'} aria-label={t('Favorites')}>
								<Box component={'span'} className={'favorite-link'} aria-hidden="true">
									<FavoriteBorderOutlinedIcon />
								</Box>
							</Link>}
							{accountControls}

							{languageSelector}
						</Box>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

export default withRouter(Top);
