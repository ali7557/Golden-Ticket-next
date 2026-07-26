import React, { useCallback, useEffect, useRef } from 'react';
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
import { useAnimate, useReducedMotion } from 'motion/react';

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

interface AnimatedGoldenTicketLogoProps {
	mobile?: boolean;
}

const AnimatedGoldenTicketLogo = ({ mobile = false }: AnimatedGoldenTicketLogoProps) => {
	const [scope, animate] = useAnimate();
	const prefersReducedMotion = useReducedMotion();
	const animationControlsRef = useRef<{ stop: () => void } | null>(null);
	const isAnimatingRef = useRef(false);
	const hasPlayedRef = useRef(false);

	const playLogoAnimation = useCallback(
		async (withEntranceDelay = false) => {
			if (!scope.current || prefersReducedMotion || isAnimatingRef.current) return;

			isAnimatingRef.current = true;
			scope.current.classList.add('is-logo-animating');

			const entranceY = mobile ? -36 : -60;
			const sequence: any[] = mobile
				? [
						[
							scope.current,
							{ y: [entranceY, 0], opacity: [0, 1], scale: [0.97, 1] },
							{ duration: 0.62, ease: [0.22, 1, 0.36, 1], at: 0 },
						],
						[
							'.golden-ticket-logo-icon',
							{ rotate: [-16, 0], scale: [0.8, 1] },
							{ type: 'spring', stiffness: 175, damping: 20, mass: 0.7, at: 0.06 },
						],
						[
							'.golden-ticket-logo-accent',
							{ scale: [0, 1], rotate: [-10, 0], opacity: [0, 1] },
							{ duration: 0.44, ease: [0.22, 1, 0.36, 1], at: 0.22 },
						],
						[
							'.golden-ticket-logo-title',
							{ x: ['-100%', '0%'], opacity: [0, 1] },
							{ duration: 0.62, ease: [0.22, 1, 0.36, 1], at: 0.28 },
						],
						[
							'.golden-ticket-logo-slogan',
							{ y: [6, 0], opacity: [0, 1] },
							{ duration: 0.4, ease: 'easeOut', at: 0.72 },
						],
				  ]
				: [
						[
							scope.current,
							{ y: [entranceY, 0], opacity: [0, 1], scale: [0.96, 1] },
							{ duration: 0.78, ease: [0.22, 1, 0.36, 1], at: 0 },
						],
						[
							'.golden-ticket-logo-icon',
							{ rotate: [-20, 0], scale: [0.75, 1] },
							{ type: 'spring', stiffness: 160, damping: 19, mass: 0.75, at: 0.08 },
						],
						[
							'.golden-ticket-logo-accent',
							{ scale: [0, 1], rotate: [-12, 0], opacity: [0, 1] },
							{ duration: 0.52, ease: [0.22, 1, 0.36, 1], at: 0.28 },
						],
						[
							'.golden-ticket-logo-title',
							{ x: ['-100%', '0%'], opacity: [0, 1] },
							{ duration: 0.76, ease: [0.22, 1, 0.36, 1], at: 0.38 },
						],
						[
							'.golden-ticket-logo-slogan',
							{ y: [6, 0], opacity: [0, 1] },
							{ duration: 0.46, ease: 'easeOut', at: 0.9 },
						],
				  ];

			try {
				const controls = animate(sequence, { delay: withEntranceDelay ? 0.2 : 0 });
				animationControlsRef.current = controls;
				await controls;
			} finally {
				animationControlsRef.current = null;
				isAnimatingRef.current = false;
				scope.current?.classList.remove('is-logo-animating');
			}
		},
		[animate, mobile, prefersReducedMotion, scope],
	);

	useEffect(() => {
		if (prefersReducedMotion || hasPlayedRef.current) return;

		const entranceTimer = window.setTimeout(() => {
			if (hasPlayedRef.current) return;
			hasPlayedRef.current = true;
			void playLogoAnimation(true);
		}, 0);

		return () => window.clearTimeout(entranceTimer);
	}, [playLogoAnimation, prefersReducedMotion]);

	useEffect(
		() => () => {
			animationControlsRef.current?.stop();
			animationControlsRef.current = null;
			isAnimatingRef.current = false;
		},
		[],
	);

	return (
		<Link
			href={'/'}
			ref={scope}
			className={'golden-ticket-logo-link'}
			aria-label={'Golden Ticket home'}
			onClick={() => void playLogoAnimation(false)}
		>
			<span className={'golden-ticket-logo-composition'} aria-hidden="true">
				<span className={'golden-ticket-logo-artboard'}>
					<img
						className={'golden-ticket-logo-layer golden-ticket-logo-icon'}
						src={'/img/logo/golden-ticket-cap.svg'}
						alt={''}
					/>
					<span className={'golden-ticket-logo-text-reveal'}>
						<span className={'golden-ticket-logo-layer golden-ticket-logo-title'}>
							<span className={'golden-ticket-word-golden'}>GOLDEN</span>
							<span className={'golden-ticket-word-ticket'}>TICKET</span>
						</span>
						<span className={'golden-ticket-logo-layer golden-ticket-logo-slogan'}>
							Your Gateway to Global Scholarships
						</span>
					</span>
					<span className={'golden-ticket-logo-accent-position'} aria-hidden="true">
						<span className={'golden-ticket-logo-accent'}>
							<span className={'logo-accent-halo'} />
							<span className={'logo-accent-orbit'} />
							<span className={'logo-accent-highlight'} />
						</span>
					</span>
				</span>
			</span>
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
	const isActiveRoute = (pathname: string) => router.pathname === pathname;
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
			<Stack className={'top compact-top'}>
				<div className="mobile-top-row">
					<AnimatedGoldenTicketLogo mobile />
					{languageSelector}
				</div>
				<Stack className={'mobile-router'}>
					<Link href={'/'}>
						<div
							className={isActiveRoute('/') ? 'is-active' : undefined}
							aria-current={isActiveRoute('/') ? 'page' : undefined}
						>
							{t('Home')}
						</div>
					</Link>
					<Link href={'/property'}>
						<div
							className={isActiveRoute('/property') ? 'is-active' : undefined}
							aria-current={isActiveRoute('/property') ? 'page' : undefined}
						>
							{t('Scholarships')}
						</div>
					</Link>
					<Link href={'/agent'}>
						<div
							className={isActiveRoute('/agent') ? 'is-active' : undefined}
							aria-current={isActiveRoute('/agent') ? 'page' : undefined}
						>
							{t('Mentors')}
						</div>
					</Link>
					<Link href={'/community?articleCategory=FREE'}>
						<div
							className={isActiveRoute('/community') ? 'is-active' : undefined}
							aria-current={isActiveRoute('/community') ? 'page' : undefined}
						>
							{t('Student Stories')}
						</div>
					</Link>
					<Link href={'/cs'}>
						<div
							className={isActiveRoute('/cs') ? 'is-active' : undefined}
							aria-current={isActiveRoute('/cs') ? 'page' : undefined}
						>
							{t('Resources')}
						</div>
					</Link>
				</Stack>
			</Stack>
		);
	} else {
		return (
			<Stack className={'navbar'}>
				<Stack className={`navbar-main ${colorChange ? 'transparent' : ''} ${bgColor ? 'transparent' : ''}`}>
					<Stack className={'container'}>
						<Box component={'div'} className={'logo-box'}>
							<AnimatedGoldenTicketLogo />
						</Box>
						<Box component={'div'} className={'router-box'}>
							<Link href={'/'}>
								<div
									className={isActiveRoute('/') ? 'is-active' : undefined}
									aria-current={isActiveRoute('/') ? 'page' : undefined}
								>
									{t('Home')}
								</div>
							</Link>
							<Link href={'/property'}>
								<div
									className={isActiveRoute('/property') ? 'is-active' : undefined}
									aria-current={isActiveRoute('/property') ? 'page' : undefined}
								>
									{t('Scholarships')}
								</div>
							</Link>
							<Link href={'/agent'}>
								<div
									className={isActiveRoute('/agent') ? 'is-active' : undefined}
									aria-current={isActiveRoute('/agent') ? 'page' : undefined}
								>
									{t('Mentors')}
								</div>
							</Link>
							<Link href={'/community?articleCategory=FREE'}>
								<div
									className={isActiveRoute('/community') ? 'is-active' : undefined}
									aria-current={isActiveRoute('/community') ? 'page' : undefined}
								>
									{t('Student Stories')}
								</div>
							</Link>
							<Link href={'/cs'}>
								<div
									className={isActiveRoute('/cs') ? 'is-active' : undefined}
									aria-current={isActiveRoute('/cs') ? 'page' : undefined}
								>
									{t('Resources')}
								</div>
							</Link>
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
									<Link href={'/account/join'}>
										<span className={'get-started-link'}>
											{t('Get Started')} <span className="get-started-arrow" aria-hidden="true">→</span>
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
