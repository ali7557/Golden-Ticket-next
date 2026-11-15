import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { NextPage } from 'next';
import { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useRequireAuth } from '../../libs/hooks/useRequireAuth';

const sectionCategories: Record<string, string> = {
	profile: 'myProfile',
	scholarships: 'myProperties',
	articles: 'myArticles',
	mentor: 'myProfile',
};

const MyPageSectionRedirect: NextPage = () => {
	const router = useRouter();
	const authReady = useRequireAuth();

	useEffect(() => {
		if (!authReady || !router.isReady) return;
		const section = typeof router.query.section === 'string' ? router.query.section : '';
		const category = sectionCategories[section];
		if (category) router.replace({ pathname: '/mypage', query: { category } }).then();
		else router.replace('/mypage').then();
	}, [authReady, router.isReady, router.query.section]);

	return null;
};

export default MyPageSectionRedirect;

export const getServerSideProps: GetServerSideProps = async ({ locale }) => ({
	props: { ...(await serverSideTranslations(locale ?? 'en', ['common'])) },
});
