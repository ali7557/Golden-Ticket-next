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

const GoldenTicketLogo = () => {
	return (
		<Link href={'/'} className={'golden-ticket-logo-link'} aria-label={'Golden Ticket home'}>
			<img
				className={'golden-ticket-logo'}
				src="/img/logo/logo1.png"
				alt="Golden Ticket"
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
	const [lang, setLang] = useState<SupportedLocale>('en');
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
			setLang(locale);
			localStorage.setItem('locale', locale);
			setAnchorEl2(null);
			setPhoneMenuOpen(false);
			await router.push(router.asPath, router.asPath, { locale });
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
				<MemberAvatar memberImage={user.memberImage} name={user.memberFullName || user.memberNick} />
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
		<>
			<button
				type="button"
				className="mobile-account-trigger"
				onClick={(event) => setLogoutAnchor(event.currentTarget)}
				aria-label={t('Open account menu')}
				aria-haspopup="menu"
				aria-expanded={logoutOpen}
				aria-controls={logoutOpen ? 'mobile-auth-menu' : undefined}
			>
				<Person aria-hidden="true" />
			</button>
			<StyledMenu
				id="mobile-auth-menu"
				anchorEl={logoutAnchor}
				open={logoutOpen}
				onClose={closeAccountMenu}
				transitionDuration={180}
				MenuListProps={{ 'aria-label': t('Account') }}
				sx={{
					mt: '4px',
					'& .MuiMenuItem-root.mobile-auth-sign-up': {
						backgroundColor: '#0b2554',
						color: '#ffffff',
						'&:hover, &:focus-visible': { backgroundColor: '#071c41', color: '#ffffff' },
					},
				}}
			>
				<MenuItem onClick={() => void navigateFromAccountMenu('/account/join')}>
					{t('Sign In')}
				</MenuItem>
				<MenuItem
					className="mobile-auth-sign-up"
					onClick={() => void navigateFromAccountMenu('/account/join?view=signup')}
				>
					{t('Sign Up')}
				</MenuItem>
			</StyledMenu>
		</>
	) : (
		<Stack className="auth-links">
			<Link href="/account/join"><span className="login-link">{t('Sign In')}</span></Link>
			<Link href="/account/join?view=signup"><span className="get-started-link">{t('Sign Up')}</span></Link>
		</Stack>
	);

	const closePhoneMenu = () => setPhoneMenuOpen(false);
	const navigateFromPhoneMenu = async (href: string) => {
		closePhoneMenu();
		await router.push(href);
	};
	const phoneAccountActions = !authInitialized ? (
		<span className="phone-menu-loading" aria-label={t('Loading account')} />
	) : user?._id ? (
		<div className="phone-menu-account-actions">
			<button type="button" onClick={() => void navigateFromPhoneMenu('/mypage')}><Person aria-hidden="true" />{t('My Page')}</button>
			{user.memberType === 'ADMIN' && <button type="button" onClick={() => void navigateFromPhoneMenu('/_admin/users')}><AdminPanelSettings aria-hidden="true" />{t('Admin Dashboard')}</button>}
			{user.memberType === 'AGENT' && (
				<>
					<button type="button" onClick={() => void navigateFromPhoneMenu('/mypage?category=addProperty')}><AddCircleOutline aria-hidden="true" />{t('Add Scholarship')}</button>
					<button type="button" onClick={() => void navigateFromPhoneMenu('/mypage?category=myProperties')}><ListAlt aria-hidden="true" />{t('My Scholarships')}</button>
				</>
			)}
			{user.memberType === 'USER' && <button type="button" onClick={() => void navigateFromPhoneMenu('/mypage?category=myFavorites')}><FavoriteBorder aria-hidden="true" />{t('Saved Scholarships')}</button>}
			<button type="button" onClick={() => { closePhoneMenu(); logOut(); }}><Logout aria-hidden="true" />{t('Logout')}</button>
		</div>
	) : (
		<div className="phone-menu-auth-actions">
			<Link href="/account/join" onClick={closePhoneMenu}>{t('Sign In')}</Link>
			<Link href="/account/join?view=signup" className="phone-menu-sign-up" onClick={closePhoneMenu}>{t('Sign Up')}</Link>
		</div>
	);

	if (phoneNavigation) {
		return (
			<Stack className={`top phone-top ${isScholarshipsPage ? 'scholarships-top' : ''}`}>
				<div className="phone-header-row">
					<GoldenTicketLogo />
					<div className="phone-header-actions">
						{authInitialized && user?._id ? accountControls : null}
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
					</div>
				</div>
				<Drawer
					anchor="top"
					open={phoneMenuOpen}
					onClose={closePhoneMenu}
					className="phone-navigation-drawer"
					ModalProps={{ keepMounted: true }}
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
						<div className="phone-navigation-settings">
							<span className="phone-navigation-label">{t('Language')}</span>
							{languageSelector}
						</div>
						<div className="phone-navigation-account">
							<span className="phone-navigation-label">{t('Account')}</span>
							{phoneAccountActions}
						</div>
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
