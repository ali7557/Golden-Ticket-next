import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';
import withLayoutBasic from '../../../libs/components/layout/LayoutBasic';
import { completeTelegramSignUp, logInWithTelegram } from '../../../libs/auth';
import { sweetMixinErrorAlert } from '../../../libs/sweetAlert';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const telegramStorageKeys = {
	codeVerifier: 'telegram_oidc_code_verifier',
	state: 'telegram_oidc_state',
	referrer: 'telegram_oidc_referrer',
};

const getSafeRedirectTarget = (referrer: string | null): string =>
	referrer && referrer.startsWith('/') && !referrer.startsWith('//') ? referrer : '/';

const TelegramCallback: NextPage = () => {
	const router = useRouter();
	const handledCallback = useRef(false);
	const [telegramBusy, setTelegramBusy] = useState(true);
	const [telegramSignupTicket, setTelegramSignupTicket] = useState('');
	const [telegramNickname, setTelegramNickname] = useState('');

	const redirectAfterAuth = useCallback(async () => {
		const storedReferrer = sessionStorage.getItem(telegramStorageKeys.referrer);
		sessionStorage.removeItem(telegramStorageKeys.referrer);
		await router.push(getSafeRedirectTarget(storedReferrer));
	}, [router]);

	useEffect(() => {
		if (!router.isReady || handledCallback.current) return;

		const processTelegramCallback = async () => {
			handledCallback.current = true;
			console.info('[Telegram OAuth callback] callback reached');
			const authorizationCode = typeof router.query.code === 'string' ? router.query.code : '';
			const returnedState = typeof router.query.state === 'string' ? router.query.state : '';
			const authError = typeof router.query.error === 'string' ? router.query.error : '';
			const storedState = sessionStorage.getItem(telegramStorageKeys.state) ?? '';
			const codeVerifier = sessionStorage.getItem(telegramStorageKeys.codeVerifier) ?? '';

			console.info('[Telegram OAuth callback] authorizationCode exists:', Boolean(authorizationCode));
			console.info('[Telegram OAuth callback] returnedState exists:', Boolean(returnedState));
			console.info('[Telegram OAuth callback] storedState exists:', Boolean(storedState));
			console.info(
				'[Telegram OAuth callback] state matches:',
				Boolean(returnedState && storedState && returnedState === storedState),
			);
			console.info('[Telegram OAuth callback] codeVerifier exists:', Boolean(codeVerifier));

			sessionStorage.removeItem(telegramStorageKeys.state);
			sessionStorage.removeItem(telegramStorageKeys.codeVerifier);

			try {
				if (authError) throw new Error(`Telegram sign-in was cancelled or failed: ${authError}`);
				if (!authorizationCode) throw new Error('Telegram did not return an authorization code.');
				if (!returnedState || !storedState || returnedState !== storedState) {
					throw new Error('Telegram sign-in state is invalid or expired.');
				}
				if (!codeVerifier) throw new Error('Telegram sign-in session is missing or expired.');

				console.info('[Telegram OAuth callback] calling logInWithTelegram');
				const result = await logInWithTelegram(authorizationCode, codeVerifier);
				if (result.requiresNickname) {
					setTelegramNickname('');
					setTelegramSignupTicket(result.signupTicket);
					return;
				}

				await redirectAfterAuth();
			} catch (err: any) {
				console.error('[Telegram OAuth callback] caught error:', err?.message ?? 'Unknown error');
				sessionStorage.removeItem(telegramStorageKeys.referrer);
				await sweetMixinErrorAlert(err.message ?? 'Telegram authentication failed.');
				await router.push('/account/join');
			} finally {
				setTelegramBusy(false);
			}
		};

		void processTelegramCallback();
	}, [redirectAfterAuth, router]);

	const closeTelegramNicknameDialog = () => {
		if (telegramBusy) return;
		setTelegramSignupTicket('');
		setTelegramNickname('');
		void router.push('/account/join');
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
		<Stack className={'join-page telegram-callback-page'}>
			<Stack className={'auth-shell'}>
				<Box component="div" className={'auth-card telegram-callback-card'}>
					<Box component="div" className={'form-panel sign-in-panel is-active'}>
						<Box component="div">
							<h1>Completing Telegram sign-in</h1>
							<p className={'auth-subtitle'}>
								{telegramBusy ? 'Please wait while we verify your Telegram account.' : 'Telegram sign-in needs your attention.'}
							</p>
						</Box>
					</Box>
					<Box component="div" className={'auth-overlay'}>
						<Box component="div" className={'overlay-content'}>
							<img className={'overlay-logo'} src="/img/logo/logo1.png" alt="Golden Ticket" />
							<span className={'overlay-eyebrow'}>Find. Apply. Achieve.</span>
							<h2>Securing your Golden Ticket account.</h2>
							<p>Telegram is verifying your account before we continue your scholarship journey.</p>
						</Box>
					</Box>
				</Box>
			</Stack>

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
						<Button type="button" onClick={closeTelegramNicknameDialog} disabled={telegramBusy}>Cancel</Button>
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

export default withLayoutBasic(TelegramCallback);
