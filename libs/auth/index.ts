import decodeJWT from 'jwt-decode';
import { initializeApollo } from '../../apollo/client';
import { userVar } from '../../apollo/store';
import { CustomJwtPayload } from '../types/customJwtPayload';
import { sweetMixinErrorAlert } from '../sweetAlert';
import {
	COMPLETE_GOOGLE_SIGNUP,
	COMPLETE_TELEGRAM_SIGNUP,
	GOOGLE_LOGIN,
	LOGIN,
	SIGN_UP,
	TELEGRAM_LOGIN,
	TELEGRAM_MINI_APP_LOGIN,
} from '../../apollo/user/mutation';

export type GoogleLoginResult = { requiresNickname: false } | { requiresNickname: true; signupTicket: string };

export type TelegramLoginResult = { requiresNickname: false } | { requiresNickname: true; signupTicket: string };

export function getJwtToken(): any {
	if (typeof window !== 'undefined') {
		return localStorage.getItem('accessToken') ?? '';
	}
}

export function setJwtToken(token: string) {
	localStorage.setItem('accessToken', token);
}

export const logIn = async (nick: string, password: string): Promise<void> => {
	try {
		const { jwtToken } = await requestJwtToken({ nick, password });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err) {
		logOut();
		// throw new Error('Login Err');
	}
};

const requestJwtToken = async ({
	nick,
	password,
}: {
	nick: string;
	password: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: LOGIN,
			variables: { input: { memberNick: nick, memberPassword: password } },
			fetchPolicy: 'network-only',
		});

		const { accessToken } = result?.data?.login;

		return { jwtToken: accessToken };
	} catch (err: any) {
		switch (err.graphQLErrors[0].message) {
			case 'Definer: login and password do not match':
				await sweetMixinErrorAlert('Please check your password again');
				break;
			case 'Definer: user has been blocked!':
				await sweetMixinErrorAlert('User has been blocked!');
				break;
		}
		throw new Error('token error');
	}
};

export const signUp = async (nick: string, password: string, phone: string, type: string): Promise<true> => {
	try {
		const { jwtToken } = await requestSignUpJwtToken({ nick, password, phone, type });

		if (typeof jwtToken !== 'string' || !jwtToken.trim()) {
			throw new Error('Signup succeeded but did not return an access token. Please sign in with your new account.');
		}

		updateStorage({ jwtToken });
		try {
			updateUserInfo(jwtToken);
		} catch {
			localStorage.removeItem('accessToken');
			throw new Error('Signup succeeded but returned an invalid access token. Please sign in with your new account.');
		}

		return true;
	} catch (err: any) {
		throw new Error(getAuthErrorMessage(err, 'Signup failed.'));
	}
};

const requestSignUpJwtToken = async ({
	nick,
	password,
	phone,
	type,
}: {
	nick: string;
	password: string;
	phone: string;
	type: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: SIGN_UP,
			variables: {
				input: { memberNick: nick, memberPassword: password, memberPhone: phone, memberType: type },
			},
			fetchPolicy: 'network-only',
		});

		const accessToken = result?.data?.signup?.accessToken;

		return { jwtToken: accessToken };
	} catch (err: any) {
		throw err;
	}
};

export const updateStorage = ({ jwtToken }: { jwtToken: any }) => {
	setJwtToken(jwtToken);
	window.localStorage.setItem('login', Date.now().toString());
};

export const updateUserInfo = (jwtToken: any) => {
	if (!jwtToken) return false;

	const claims = decodeJWT<CustomJwtPayload>(jwtToken);
	userVar({
		_id: claims._id ?? '',
		memberType: claims.memberType ?? '',
		memberStatus: claims.memberStatus ?? '',
		memberAuthType: claims.memberAuthType,
		memberPhone: claims.memberPhone ?? '',
		memberNick: claims.memberNick ?? '',
		memberFullName: claims.memberFullName ?? '',
		memberImage:
			claims.memberImage === null || claims.memberImage === undefined ? '/img/icons/user.svg' : `${claims.memberImage}`,
		memberAddress: claims.memberAddress ?? '',
		memberDesc: claims.memberDesc ?? '',
		memberProperties: claims.memberProperties,
		memberRank: claims.memberRank,
		memberArticles: claims.memberArticles,
		memberPoints: claims.memberPoints,
		memberLikes: claims.memberLikes,
		memberViews: claims.memberViews,
		memberWarnings: claims.memberWarnings,
		memberBlocks: claims.memberBlocks,
	});
};

const getAuthErrorMessage = (err: any, fallback = 'Google authentication failed.'): string =>
	err?.graphQLErrors?.[0]?.message ?? err?.networkError?.message ?? err?.message ?? fallback;

const applyAuthenticatedToken = (jwtToken: string, provider = 'Google'): void => {
	if (!jwtToken) throw new Error(`${provider} authentication did not return an access token.`);
	updateStorage({ jwtToken });
	updateUserInfo(jwtToken);
};

export const logInWithGoogle = async (idToken: string): Promise<GoogleLoginResult> => {
	if (!idToken) throw new Error('Google authentication did not return an ID token.');
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: GOOGLE_LOGIN,
			variables: { input: { idToken } },
			fetchPolicy: 'network-only',
			context: { suppressGlobalErrorAlert: true },
		});
		const payload = result?.data?.googleLogin;
		const accessToken = payload?.member?.accessToken;

		if (accessToken) {
			applyAuthenticatedToken(accessToken);
			return { requiresNickname: false };
		}

		if (payload?.requiresNickname === true && payload?.signupTicket) {
			return { requiresNickname: true, signupTicket: payload.signupTicket };
		}

		throw new Error('Google authentication returned an invalid response.');
	} catch (err: any) {
		throw new Error(getAuthErrorMessage(err));
	}
};

export const completeGoogleSignUp = async (signupTicket: string, memberNick: string): Promise<void> => {
	const trimmedNick = memberNick.trim();
	if (!signupTicket) throw new Error('Google signup session is missing or expired.');
	if (trimmedNick.length < 3 || trimmedNick.length > 12) {
		throw new Error('Nickname must contain between 3 and 12 characters.');
	}
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: COMPLETE_GOOGLE_SIGNUP,
			variables: { input: { signupTicket, memberNick: trimmedNick } },
			fetchPolicy: 'network-only',
			context: { suppressGlobalErrorAlert: true },
		});
		applyAuthenticatedToken(result?.data?.completeGoogleSignup?.accessToken);
	} catch (err: any) {
		throw new Error(getAuthErrorMessage(err));
	}
};

export const logInWithTelegram = async (idToken: string): Promise<TelegramLoginResult> => {
	if (!idToken) throw new Error('Telegram authentication did not return an ID token.');
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: TELEGRAM_LOGIN,
			variables: { input: { idToken } },
			fetchPolicy: 'network-only',
			context: { suppressGlobalErrorAlert: true },
		});
		const payload = result?.data?.telegramLogin;
		const accessToken = payload?.member?.accessToken;

		if (accessToken) {
			applyAuthenticatedToken(accessToken, 'Telegram');
			return { requiresNickname: false };
		}

		if (payload?.requiresNickname === true && payload?.signupTicket) {
			return { requiresNickname: true, signupTicket: payload.signupTicket };
		}

		throw new Error('Telegram authentication returned an invalid response.');
	} catch (err: any) {
		throw new Error(getAuthErrorMessage(err, 'Telegram authentication failed.'));
	}
};
export const logInWithTelegramMiniApp = async (initData: string): Promise<TelegramLoginResult> => {
	if (!initData) throw new Error('Telegram Mini App authentication data is missing.');
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: TELEGRAM_MINI_APP_LOGIN,
			variables: { input: { initData } },
			fetchPolicy: 'network-only',
			context: { suppressGlobalErrorAlert: true },
		});
		const payload = result?.data?.telegramMiniAppLogin;
		const accessToken = payload?.member?.accessToken;

		if (accessToken) {
			applyAuthenticatedToken(accessToken, 'Telegram');
			return { requiresNickname: false };
		}

		if (payload?.requiresNickname === true && payload?.signupTicket) {
			return { requiresNickname: true, signupTicket: payload.signupTicket };
		}

		throw new Error('Telegram Mini App authentication returned an invalid response.');
	} catch (err: any) {
		throw new Error(getAuthErrorMessage(err, 'Telegram Mini App authentication failed.'));
	}
};

export const completeTelegramSignUp = async (signupTicket: string, memberNick: string): Promise<void> => {
	const trimmedNick = memberNick.trim();
	if (!signupTicket) throw new Error('Telegram signup session is missing or expired.');
	if (trimmedNick.length < 3 || trimmedNick.length > 12) {
		throw new Error('Nickname must contain between 3 and 12 characters.');
	}
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: COMPLETE_TELEGRAM_SIGNUP,
			variables: { input: { signupTicket, memberNick: trimmedNick } },
			fetchPolicy: 'network-only',
			context: { suppressGlobalErrorAlert: true },
		});
		applyAuthenticatedToken(result?.data?.completeTelegramSignup?.accessToken, 'Telegram');
	} catch (err: any) {
		throw new Error(getAuthErrorMessage(err, 'Telegram signup failed.'));
	}
};

export const logOut = () => {
	// @ts-expect-error The local GIS type omits the runtime disableAutoSelect API.
	window.google?.accounts?.id?.disableAutoSelect();
	deleteStorage();
	deleteUserInfo();
	window.location.reload();
};

const deleteStorage = () => {
	localStorage.removeItem('accessToken');
	window.localStorage.setItem('logout', Date.now().toString());
};

const deleteUserInfo = () => {
	userVar({
		_id: '',
		memberType: '',
		memberStatus: '',
		memberAuthType: '',
		memberPhone: '',
		memberNick: '',
		memberFullName: '',
		memberImage: '',
		memberAddress: '',
		memberDesc: '',
		memberProperties: 0,
		memberRank: 0,
		memberArticles: 0,
		memberPoints: 0,
		memberLikes: 0,
		memberViews: 0,
		memberWarnings: 0,
		memberBlocks: 0,
	});
};
