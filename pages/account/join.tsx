import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { NextPage } from 'next';
import Script from 'next/script';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import {
	Box,
	Button,
	Checkbox,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControlLabel,
	Stack,
} from '@mui/material';
import { useRouter } from 'next/router';
import {
	completeGoogleSignUp,
	completeTelegramSignUp,
	getJwtToken,
	logIn,
	logInWithGoogle,
	logInWithTelegram,
	logInWithTelegramMiniApp,
	signUp,
} from '../../libs/auth';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

type AuthEditorialMediaConfig = { kind: 'image'; src: string } | { kind: 'video'; src: string; poster?: string };

const AUTH_EDITORIAL_MEDIA: AuthEditorialMediaConfig = {
	kind: 'image',
	src: '/img/hero/auth-student-community-panel.png',
};
const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '';
const telegramClientId = process.env.NEXT_PUBLIC_TELEGRAM_CLIENT_ID ?? '';
const DESKTOP_AUTH_TRANSITION_MS = 560;
const MOBILE_AUTH_TRANSITION_MS = 560;

type InertPanelProps = React.HTMLAttributes<HTMLDivElement> & { inert?: '' };

const getPanelAccessibilityProps = (active: boolean): InertPanelProps => ({
	'aria-hidden': !active,
	...(active ? {} : { inert: '' }),
});

const EditorialMedia = ({ media }: { media: AuthEditorialMediaConfig }) =>
	media.kind === 'video' ? (
		<video
			className="auth-editorial-media"
			src={media.src}
			poster={media.poster}
			autoPlay
			muted
			loop
			playsInline
			aria-hidden="true"
		/>
	) : (
		<img className="auth-editorial-media" src={media.src} alt="" aria-hidden="true" draggable={false} />
	);

const AuthEditorialPanel = ({
	variant,
	active,
	transitioning,
	onSwitch,
}: {
	variant: 'login' | 'register';
	active: boolean;
	transitioning: boolean;
	onSwitch: () => void;
}) => {
	const isLogin = variant === 'login';

	return (
		<div
			className={`editorial-panel editorial-${variant} ${active ? 'is-active' : ''}`}
			{...getPanelAccessibilityProps(active && !transitioning)}
		>
			<EditorialMedia media={AUTH_EDITORIAL_MEDIA} />
			<div className={'overlay-content'}>
				<img className={'overlay-logo'} src="/img/logo/logo1.png" alt="Golden Ticket" />
				<span className={'overlay-eyebrow'}>Find. Apply. Achieve.</span>
				<h2>{isLogin ? 'Your next opportunity starts here.' : 'Build your global future.'}</h2>
				<p>
					{isLogin
						? 'Discover scholarships, connect with mentors, and make your study abroad plans real.'
						: 'Sign in to continue building your path to a global education.'}
				</p>
				<Button className={'overlay-switch-button'} type="button" onClick={onSwitch} disabled={transitioning}>
					{isLogin ? 'Sign Up' : 'Sign In'}
				</Button>
			</div>
		</div>
	);
};

const getSafeRedirectTarget = (referrer: string | string[] | undefined): string =>
	typeof referrer === 'string' && referrer.startsWith('/') && !referrer.startsWith('//') ? referrer : '/';

type TelegramLoginResponse = { id_token?: string; error?: string };
type TelegramLoginApi = {
	init: (
		options: { client_id: number; scope: Array<'profile'> },
		callback: (response: TelegramLoginResponse) => void,
	) => void;
	open: () => void;
};

const getTelegramLoginApi = (): TelegramLoginApi | undefined =>
	(window as Window & { Telegram?: { Login?: TelegramLoginApi } }).Telegram?.Login;
interface SocialButtonsProps {
	buttonIndex: number;
	googleBusy: boolean;
	googleScriptReady: boolean;
	googleScriptFailed: boolean;
	telegramBusy: boolean;
	telegramScriptReady: boolean;
	telegramScriptFailed: boolean;
	setGoogleButtonRef: (buttonIndex: number, element: HTMLDivElement | null) => void;
	onTelegramClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
	showTelegramLogin: boolean;
}

const SocialButtons = ({
	buttonIndex,
	googleBusy,
	googleScriptReady,
	googleScriptFailed,
	telegramBusy,
	telegramScriptReady,
	telegramScriptFailed,
	setGoogleButtonRef,
	onTelegramClick,
	showTelegramLogin,
}: SocialButtonsProps) => (
	<div className={'social-login-group'}>
		<div
			className={`google-login-slot ${googleBusy ? 'is-busy' : ''}`}
		>
			<div
				className={'google-login-button'}
				ref={(element) => setGoogleButtonRef(buttonIndex, element)}
				aria-label="Continue with Google"
			/>
			{(!googleClientId || googleScriptFailed || !googleScriptReady) && (
				<span className="google-login-loading" aria-hidden="true" />
			)}
		</div>
		{showTelegramLogin && (
			<button
				className="tg-auth-button"
				type="button"
				onClick={onTelegramClick}
				disabled={telegramBusy || !telegramClientId || telegramScriptFailed || !telegramScriptReady}
				aria-label="Sign in with Telegram"
				style={{ width: '100%', height: 40, justifyContent: 'center' }}
			>
				<svg className="tg-auth-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M23.91 3.79 20.3 21.29c-.27 1.25-.98 1.56-1.98.97l-5.47-4.03-2.64 2.54c-.29.29-.53.53-1.08.53l.39-5.57L19.66 6.9c.42-.39-.09-.61-.65-.22L7.87 13.71 2.49 12.03c-1.17-.36-1.19-1.17.24-1.7L21.2 3.2c1.03-.38 1.93.24 1.6 1.59Z" />
				</svg>
				<span>Sign In with Telegram</span>
			</button>
		)}
	</div>
);

const Join: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const device = useDeviceDetect();
	const [input, setInput] = useState({ nick: '', password: '', phone: '' });
	const [loginView, setLoginView] = useState<boolean>(true);
	const [authTransitioning, setAuthTransitioning] = useState(false);
	const [googleScriptReady, setGoogleScriptReady] = useState(false);
	const [googleScriptFailed, setGoogleScriptFailed] = useState(false);
	const [googleBusy, setGoogleBusy] = useState(false);
	const [googleSignupTicket, setGoogleSignupTicket] = useState('');
	const [googleNickname, setGoogleNickname] = useState('');
	const [telegramBusy, setTelegramBusy] = useState(false);
	const [telegramScriptReady, setTelegramScriptReady] = useState(false);
	const [telegramScriptFailed, setTelegramScriptFailed] = useState(false);
	const [telegramMiniAppInitData, setTelegramMiniAppInitData] = useState<string | null>();
	const [telegramSignupTicket, setTelegramSignupTicket] = useState('');
	const [telegramNickname, setTelegramNickname] = useState('');
	const [signupBusy, setSignupBusy] = useState(false);
	const signupRequestInFlight = useRef(false);
	const googleRequestInFlight = useRef(false);
	const googleInitializedRef = useRef(false);
	const googleButtonRefs = useRef<Array<HTMLDivElement | null>>([]);
	const renderedGoogleButtonsRef = useRef(new WeakSet<HTMLDivElement>());
	const telegramRequestInFlight = useRef(false);
	const telegramMiniAppRequestInFlight = useRef(false);
	const loginHeadingRef = useRef<HTMLHeadingElement | null>(null);
	const registerHeadingRef = useRef<HTMLHeadingElement | null>(null);
	const hasChangedView = useRef(false);
	const hasInitializedView = useRef(false);
	const authTransitionTimeoutRef = useRef<number | null>(null);
	const authTransitioningRef = useRef(false);
	const markGoogleScriptReady = useCallback(() => {
		if (!window.google?.accounts?.id) return;
		setGoogleScriptFailed(false);
		setGoogleScriptReady(true);
	}, []);

	useEffect(() => {
		if (window.google?.accounts?.id) {
			markGoogleScriptReady();
			return;
		}

		const readinessInterval = window.setInterval(() => {
			if (!window.google?.accounts?.id) return;
			window.clearInterval(readinessInterval);
			window.clearTimeout(readinessTimeout);
			markGoogleScriptReady();
		}, 100);
		const readinessTimeout = window.setTimeout(() => {
			window.clearInterval(readinessInterval);
			if (!window.google?.accounts?.id) setGoogleScriptFailed(true);
		}, 10000);

		return () => {
			window.clearInterval(readinessInterval);
			window.clearTimeout(readinessTimeout);
		};
	}, [markGoogleScriptReady]);

	useEffect(() => {
		const telegramWebApp = window.Telegram?.WebApp;
		telegramWebApp?.ready();
		const initData = telegramWebApp?.initData?.trim();
		setTelegramMiniAppInitData(initData || null);
	}, []);

	useEffect(() => {
		if (!router.isReady || hasInitializedView.current) return;

		hasInitializedView.current = true;
		setLoginView(router.query.view !== 'signup');
	}, [router.isReady, router.query.view]);

	/** HANDLERS **/
	const viewChangeHandler = (state: boolean) => {
		if (state === loginView || authTransitioningRef.current) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const transitionDuration = device === 'mobile' ? MOBILE_AUTH_TRANSITION_MS : DESKTOP_AUTH_TRANSITION_MS;

		if (authTransitionTimeoutRef.current) window.clearTimeout(authTransitionTimeoutRef.current);
		authTransitioningRef.current = !reducedMotion;
		setAuthTransitioning(!reducedMotion);
		setLoginView(state);

		if (!reducedMotion) {
			authTransitionTimeoutRef.current = window.setTimeout(() => {
				authTransitioningRef.current = false;
				setAuthTransitioning(false);
				authTransitionTimeoutRef.current = null;
			}, transitionDuration);
		}
	};

	const handleInput = useCallback((name: string, value: string) => {
		setInput((prev) => ({ ...prev, [name]: value }));
	}, []);

	const setGoogleButtonRef = useCallback((buttonIndex: number, element: HTMLDivElement | null) => {
		googleButtonRefs.current[buttonIndex] = element;
	}, []);
	const doLogin = useCallback(async () => {
		try {
			await logIn(input.nick, input.password);
			await router.push(getSafeRedirectTarget(router.query.referrer));
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
	}, [input, router]);

	const doSignUp = useCallback(async () => {
		if (signupRequestInFlight.current) return;
		signupRequestInFlight.current = true;
		setSignupBusy(true);
		try {
			await signUp(input.nick, input.password, input.phone, 'USER');
			await router.push(getSafeRedirectTarget(router.query.referrer));
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message ?? 'Signup failed.');
		} finally {
			signupRequestInFlight.current = false;
			setSignupBusy(false);
		}
	}, [input, router]);

	const loginSubmitHandler = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		void doLogin();
	};

	const signUpSubmitHandler = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		void doSignUp();
	};

	const redirectAfterAuth = useCallback(async () => {
		await router.push(getSafeRedirectTarget(router.query.referrer));
	}, [router]);

	const googleCredentialHandler = useCallback(
		async (response: GoogleCredentialResponse) => {
			if (googleRequestInFlight.current) return;
			if (!response.credential) {
				await sweetMixinErrorAlert('Google did not return a valid sign-in credential.');
				return;
			}

			googleRequestInFlight.current = true;
			setGoogleBusy(true);
			try {
				const result = await logInWithGoogle(response.credential);
				if (result.requiresNickname) {
					setGoogleNickname('');
					setGoogleSignupTicket(result.signupTicket);
					return;
				}
				await redirectAfterAuth();
			} catch (err: any) {
				await sweetMixinErrorAlert(err.message ?? 'Google authentication failed.');
			} finally {
				googleRequestInFlight.current = false;
				setGoogleBusy(false);
			}
		},
		[redirectAfterAuth],
	);

	useEffect(() => {
		if (!googleScriptReady || !googleClientId || !window.google?.accounts?.id) return;

		if (!googleInitializedRef.current) {
			window.google.accounts.id.initialize({
				client_id: googleClientId,
				callback: (response) => void googleCredentialHandler(response),
				ux_mode: 'popup',
				auto_select: false,
				button_auto_select: false,
				use_fedcm_for_button: false,
			} as GoogleIdConfiguration & {
				auto_select: false;
				button_auto_select: false;
				use_fedcm_for_button: false;
			});
			googleInitializedRef.current = true;
		}

		googleButtonRefs.current.forEach((container) => {
			if (!container || renderedGoogleButtonsRef.current.has(container)) return;
			const wrapperWidth = container.getBoundingClientRect().width;
			const renderedWidth = Math.min(400, Math.max(0, Math.floor(wrapperWidth - 8)));
			window.google?.accounts.id.renderButton(container, {
				type: 'standard',
				theme: 'outline',
				size: 'large',
				text: 'continue_with',
				shape: 'pill',
				logo_alignment: 'center',
				width: renderedWidth,
			} as GoogleButtonConfiguration & { type: 'standard'; logo_alignment: 'center' });
			renderedGoogleButtonsRef.current.add(container);
		});
	}, [googleCredentialHandler, googleScriptReady]);

	useEffect(
		() => () => {
			if (authTransitionTimeoutRef.current) window.clearTimeout(authTransitionTimeoutRef.current);
			authTransitioningRef.current = false;
		},
		[],
	);

	useEffect(() => {
		if (!hasChangedView.current) {
			hasChangedView.current = true;
			return;
		}

		if (authTransitioning) return;
		(loginView ? loginHeadingRef.current : registerHeadingRef.current)?.focus({ preventScroll: true });
	}, [authTransitioning, loginView]);

	const closeGoogleNicknameDialog = () => {
		if (googleBusy) return;
		setGoogleSignupTicket('');
		setGoogleNickname('');
	};

	const completeGoogleNickname = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedNickname = googleNickname.trim();
		if (trimmedNickname.length < 3 || trimmedNickname.length > 12) {
			await sweetMixinErrorAlert('Nickname must contain between 3 and 12 characters.');
			return;
		}

		setGoogleBusy(true);
		try {
			await completeGoogleSignUp(googleSignupTicket, trimmedNickname);
			setGoogleSignupTicket('');
			setGoogleNickname('');
			await redirectAfterAuth();
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message ?? 'Google signup failed.');
		} finally {
			setGoogleBusy(false);
		}
	};

	const telegramLoginHandler = useCallback(
		async (response: TelegramLoginResponse) => {
			if (telegramRequestInFlight.current) return;
			if (response.error) {
				await sweetMixinErrorAlert(`Telegram sign-in failed: ${response.error}`);
				return;
			}
			if (!response.id_token) {
				await sweetMixinErrorAlert('Telegram did not return a valid ID token.');
				return;
			}
			telegramRequestInFlight.current = true;
			setTelegramBusy(true);
			try {
				const result = await logInWithTelegram(response.id_token);
				if (result.requiresNickname) {
					setTelegramNickname('');
					setTelegramSignupTicket(result.signupTicket);
					return;
				}
				await redirectAfterAuth();
			} catch (err: any) {
				await sweetMixinErrorAlert(err.message ?? 'Telegram authentication failed.');
			} finally {
				telegramRequestInFlight.current = false;
				setTelegramBusy(false);
			}
		},
		[redirectAfterAuth],
	);

	useEffect(() => {
		if (!telegramMiniAppInitData || telegramMiniAppRequestInFlight.current) return;
		if (getJwtToken()) {
			void redirectAfterAuth();
			return;
		}

		telegramMiniAppRequestInFlight.current = true;
		setTelegramBusy(true);
		void logInWithTelegramMiniApp(telegramMiniAppInitData)
			.then((result) => {
				if (result.requiresNickname) {
					setTelegramNickname('');
					setTelegramSignupTicket(result.signupTicket);
					return;
				}
				return redirectAfterAuth();
			})
			.catch((err: Error) => sweetMixinErrorAlert(err.message ?? 'Telegram Mini App authentication failed.'))
			.finally(() => {
				telegramMiniAppRequestInFlight.current = false;
				setTelegramBusy(false);
			});
	}, [redirectAfterAuth, telegramMiniAppInitData]);

	const initializeTelegramLogin = useCallback(() => {
		if (!telegramClientId) return;
		const telegramLogin = getTelegramLoginApi();
		if (!telegramLogin) {
			setTelegramScriptReady(false);
			setTelegramScriptFailed(true);
			return;
		}

		try {
			telegramLogin.init(
				{ client_id: Number(telegramClientId), scope: ['profile'] },
				(response) => void telegramLoginHandler(response),
			);
			setTelegramScriptFailed(false);
			setTelegramScriptReady(true);
		} catch {
			setTelegramScriptReady(false);
			setTelegramScriptFailed(true);
		}
	}, [telegramLoginHandler]);

	const openTelegramLogin = useCallback(
		(event: React.MouseEvent<HTMLButtonElement>) => {
			event.stopPropagation();
			const telegramLogin = getTelegramLoginApi();
			if (!telegramScriptReady || !telegramLogin) return;

			try {
				// Keep this synchronous and directly inside the trusted click handler.
				telegramLogin.open();
			} catch {
				void sweetMixinErrorAlert('Telegram sign-in could not be opened. Please try again.');
			}
		},
		[telegramScriptReady],
	);

	const closeTelegramNicknameDialog = () => {
		if (telegramBusy) return;
		setTelegramSignupTicket('');
		setTelegramNickname('');
	};

	const completeTelegramNickname = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedNickname = telegramNickname.trim();
		if (trimmedNickname.length < 3 || trimmedNickname.length > 12) {
			await sweetMixinErrorAlert('Nickname must contain between 3 and 12 characters.');
			return;
		}

		setTelegramBusy(true);
		try {
			await completeTelegramSignUp(telegramSignupTicket, trimmedNickname);
			setTelegramSignupTicket('');
			setTelegramNickname('');
			await redirectAfterAuth();
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message ?? 'Telegram signup failed.');
		} finally {
			setTelegramBusy(false);
		}
	};

	return (
		<Stack className={`join-page ${device === 'mobile' ? 'is-mobile' : ''}`}>
			<Script
				id="google-identity-services"
				src="https://accounts.google.com/gsi/client"
				strategy="afterInteractive"
				onLoad={markGoogleScriptReady}
				onReady={markGoogleScriptReady}
				onError={() => {
					setGoogleScriptReady(false);
					setGoogleScriptFailed(true);
				}}
			/>
			{telegramMiniAppInitData === null && (
				<Script
					id="telegram-login-library"
					src="https://oauth.telegram.org/js/telegram-login.js?6"
					strategy="afterInteractive"
					onLoad={initializeTelegramLogin}
					onReady={initializeTelegramLogin}
					onError={() => {
						setTelegramScriptReady(false);
						setTelegramScriptFailed(true);
					}}
				/>
			)}
			<div className="auth-page-backdrop" aria-hidden="true">
				<img src="/img/hero/global.jpg" alt="" draggable={false} />
			</div>
			<Stack className={'auth-shell'}>
				<div className={'mobile-auth-toggle'} role="tablist" aria-label="Choose authentication view">
					<button
						type="button"
						className={loginView ? 'active' : ''}
						onClick={() => viewChangeHandler(true)}
						aria-selected={loginView}
						role="tab"
					>
						{t('Login')}
					</button>
					<button
						type="button"
						className={!loginView ? 'active' : ''}
						onClick={() => viewChangeHandler(false)}
						aria-selected={!loginView}
						role="tab"
					>
						{t('Register')}
					</button>
				</div>

				<div
					className={`auth-card ${loginView ? 'is-login' : 'is-signup'} ${authTransitioning ? 'is-transitioning' : ''}`}
				>
					<div
						className={`form-panel sign-in-panel ${loginView ? 'is-active' : ''}`}
						{...getPanelAccessibilityProps(loginView && !authTransitioning)}
					>
						<form onSubmit={loginSubmitHandler}>
							<h1 ref={loginHeadingRef} tabIndex={-1}>
								{t('Login')}
							</h1>
							<p className={'auth-subtitle'}>Continue your scholarship journey.</p>
							<SocialButtons
								buttonIndex={0}
								googleBusy={googleBusy}
								googleScriptReady={googleScriptReady}
								googleScriptFailed={googleScriptFailed}
								telegramBusy={telegramBusy}
								telegramScriptReady={telegramScriptReady}
								telegramScriptFailed={telegramScriptFailed}
								setGoogleButtonRef={setGoogleButtonRef}
								onTelegramClick={openTelegramLogin}
								showTelegramLogin={telegramMiniAppInitData === null}
							/>
							<div className={'auth-divider'}>
								<span>OR</span>
							</div>

							<div className={'auth-fields'}>
								<label className={'auth-field'}>
									<span>Nickname</span>
									<input
										type="text"
										placeholder="Enter your nickname"
										value={input.nick}
										onChange={(event) => handleInput('nick', event.target.value)}
										autoComplete="username"
										required
									/>
								</label>
								<label className={'auth-field'}>
									<span>Password</span>
									<input
										type="password"
										placeholder="Enter your password"
										value={input.password}
										onChange={(event) => handleInput('password', event.target.value)}
										autoComplete="current-password"
										required
									/>
								</label>
							</div>

							<div className={'remember-row'}>
								<FormControlLabel control={<Checkbox defaultChecked size="small" />} label="Remember me" />
							</div>

							<Button className={'auth-submit'} type="submit" disabled={input.nick === '' || input.password === ''}>
								{t('Login')}
							</Button>
							<p className={'auth-switch-link'}>
								Don&apos;t have an account?{' '}
								<button type="button" onClick={() => viewChangeHandler(false)}>
									Sign up
								</button>
							</p>
						</form>
					</div>

					<div
						className={`form-panel sign-up-panel ${!loginView ? 'is-active' : ''}`}
						{...getPanelAccessibilityProps(!loginView && !authTransitioning)}
					>
						<form onSubmit={signUpSubmitHandler}>
							<h1 ref={registerHeadingRef} tabIndex={-1}>
								{t('Register')}
							</h1>
							<p className={'auth-subtitle'}>Start your global scholarship journey.</p>
							<SocialButtons
								buttonIndex={1}
								googleBusy={googleBusy}
								googleScriptReady={googleScriptReady}
								googleScriptFailed={googleScriptFailed}
								telegramBusy={telegramBusy}
								telegramScriptReady={telegramScriptReady}
								telegramScriptFailed={telegramScriptFailed}
								setGoogleButtonRef={setGoogleButtonRef}
								onTelegramClick={openTelegramLogin}
								showTelegramLogin={telegramMiniAppInitData === null}
							/>
							<div className={'auth-divider'}>
								<span>OR</span>
							</div>

							<div className={'auth-fields signup-fields'}>
								<label className={'auth-field'}>
									<span>Nickname</span>
									<input
										type="text"
										placeholder="Choose a nickname"
										value={input.nick}
										onChange={(event) => handleInput('nick', event.target.value)}
										autoComplete="username"
										required
									/>
								</label>
								<label className={'auth-field'}>
									<span>Password</span>
									<input
										type="password"
										placeholder="Create a password"
										value={input.password}
										onChange={(event) => handleInput('password', event.target.value)}
										autoComplete="new-password"
										required
									/>
								</label>
								<label className={'auth-field'}>
									<span>Phone</span>
									<input
										type="tel"
										placeholder="Enter your phone number"
										value={input.phone}
										onChange={(event) => handleInput('phone', event.target.value)}
										autoComplete="tel"
										required
									/>
								</label>
							</div>

							<Button
								className={'auth-submit'}
								type="submit"
								disabled={signupBusy || input.nick === '' || input.password === '' || input.phone === ''}
							>
								{signupBusy ? 'Registering...' : t('Register')}
							</Button>
							<p className={'auth-switch-link'}>
								Already have an account?{' '}
								<button type="button" onClick={() => viewChangeHandler(true)}>
									Login
								</button>
							</p>
						</form>
					</div>

					<div className={'auth-overlay'}>
						<AuthEditorialPanel
							variant="login"
							active={loginView}
							transitioning={authTransitioning}
							onSwitch={() => viewChangeHandler(false)}
						/>
						<AuthEditorialPanel
							variant="register"
							active={!loginView}
							transitioning={authTransitioning}
							onSwitch={() => viewChangeHandler(true)}
						/>
					</div>
				</div>
			</Stack>

			<Dialog
				open={Boolean(googleSignupTicket)}
				onClose={closeGoogleNicknameDialog}
				PaperProps={{ className: 'google-nickname-dialog' }}
				aria-labelledby="google-nickname-title"
			>
				<form onSubmit={completeGoogleNickname}>
					<DialogTitle id="google-nickname-title">Choose your Golden Ticket nickname</DialogTitle>
					<DialogContent className={'google-nickname-content'}>
						<p>Your Google account is verified. Pick a nickname to finish creating your account.</p>
						<label>
							<span>Nickname</span>
							<input
								type="text"
								value={googleNickname}
								onChange={(event) => setGoogleNickname(event.target.value)}
								minLength={3}
								maxLength={12}
								autoComplete="username"
								autoFocus
								required
							/>
							<small>Use 3?12 characters.</small>
						</label>
					</DialogContent>
					<DialogActions className={'google-nickname-actions'}>
						<Button type="button" onClick={closeGoogleNicknameDialog} disabled={googleBusy}>
							Cancel
						</Button>
						<Button
							type="submit"
							variant="contained"
							disabled={googleBusy || googleNickname.trim().length < 3 || googleNickname.trim().length > 12}
						>
							{googleBusy ? 'Creating account...' : 'Continue'}
						</Button>
					</DialogActions>
				</form>
			</Dialog>
			<Dialog
				open={Boolean(telegramSignupTicket)}
				onClose={closeTelegramNicknameDialog}
				PaperProps={{ className: 'google-nickname-dialog' }}
				aria-labelledby="telegram-nickname-title"
			>
				<form onSubmit={completeTelegramNickname}>
					<DialogTitle id="telegram-nickname-title">Choose your Golden Ticket nickname</DialogTitle>
					<DialogContent className={'google-nickname-content'}>
						<p>Your Telegram account is verified. Pick a nickname to finish creating your account.</p>
						<label>
							<span>Nickname</span>
							<input
								type="text"
								value={telegramNickname}
								onChange={(event) => setTelegramNickname(event.target.value)}
								minLength={3}
								maxLength={12}
								autoComplete="username"
								autoFocus
								required
							/>
							<small>Use 3-12 characters.</small>
						</label>
					</DialogContent>
					<DialogActions className={'google-nickname-actions'}>
						<Button type="button" onClick={closeTelegramNicknameDialog} disabled={telegramBusy}>
							Cancel
						</Button>
						<Button
							type="submit"
							variant="contained"
							disabled={telegramBusy || telegramNickname.trim().length < 3 || telegramNickname.trim().length > 12}
						>
							{telegramBusy ? 'Creating account...' : 'Continue'}
						</Button>
					</DialogActions>
				</form>
			</Dialog>
		</Stack>
	);
};

export default withLayoutBasic(Join);
