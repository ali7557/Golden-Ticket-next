export const telegramTraceStorageKeys = {
	traceId: 'telegram_oidc_trace_id',
	startFingerprint: 'telegram_oidc_start_fingerprint',
};

export type TelegramAuthorizationFingerprint = {
	traceId: string;
	clientIdLength: number;
	clientIdSha256: string;
	redirectUriLength: number;
	redirectUriSha256: string;
	verifierLength: number;
	verifierSha256: string;
	codeChallengeLength: number;
	codeChallengeSha256: string;
	scope: string;
	codeChallengeMethod: string;
};

export const sha256Hex = async (value: string): Promise<string> => {
	const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

export const readTelegramStartFingerprint = (): TelegramAuthorizationFingerprint | null => {
	const stored = sessionStorage.getItem(telegramTraceStorageKeys.startFingerprint);
	if (!stored) return null;
	try {
		return JSON.parse(stored) as TelegramAuthorizationFingerprint;
	} catch {
		return null;
	}
};
