import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { getJwtToken, updateUserInfo } from '../auth';

export const useRequireAuth = (): boolean => {
	const router = useRouter();
	const [authReady, setAuthReady] = useState(false);

	useEffect(() => {
		if (!router.isReady) return;

		const token = getJwtToken();
		if (!token) {
			const referrer = router.asPath.startsWith('/') ? router.asPath : '/mypage';
			router.replace({ pathname: '/account/join', query: { referrer } }).then();
			return;
		}

		try {
			updateUserInfo(token);
			setAuthReady(true);
		} catch {
			localStorage.removeItem('accessToken');
			const referrer = router.asPath.startsWith('/') ? router.asPath : '/mypage';
			router.replace({ pathname: '/account/join', query: { referrer } }).then();
		}
	}, [router.isReady, router.asPath]);

	return authReady;
};
