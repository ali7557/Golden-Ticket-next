import React from 'react';
import { useRouter } from 'next/router';
import { NextPage } from 'next';
import { CircularProgress, Stack, Typography } from '@mui/material';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import MyProperties from '../../libs/components/mypage/MyProperties';
import MyFavorites from '../../libs/components/mypage/MyFavorites';
import RecentlyVisited from '../../libs/components/mypage/RecentlyVisited';
import AddProperty from '../../libs/components/mypage/AddNewProperty';
import MyProfile from '../../libs/components/mypage/MyProfile';
import MyPageOverview from '../../libs/components/mypage/MyPageOverview';
import MyArticles from '../../libs/components/mypage/MyArticles';
import { useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../apollo/store';
import MyMenu from '../../libs/components/mypage/MyMenu';
import WriteArticle from '../../libs/components/mypage/WriteArticle';
import MemberFollowers from '../../libs/components/member/MemberFollowers';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import MemberFollowings from '../../libs/components/member/MemberFollowings';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { LIKE_TARGET_MEMBER, SUBSCRIBE, UNSUBSCRIBE } from '../../apollo/user/mutation';
import { Messages } from '../../libs/config';
import { useRequireAuth } from '../../libs/hooks/useRequireAuth';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const MyPage: NextPage = () => {
	const user = useReactiveVar(userVar);
	const router = useRouter();
	const category: any = router.query?.category ?? 'overview';
	const authReady = useRequireAuth();
	const categoryHeaders: Record<string, { title: string; subtitle: string }> = {
		myFavorites: { title: 'Saved Scholarships', subtitle: 'Review the scholarship opportunities you saved.' },
		recentlyVisited: { title: 'Recently Visited', subtitle: 'Continue exploring scholarships you viewed recently.' },
		followers: { title: 'Followers', subtitle: 'People following your activity.' },
		followings: { title: 'Following', subtitle: 'People and contributors you follow.' },
		myArticles: { title: 'Articles', subtitle: 'Manage your student stories and articles.' },
		writeArticle: { title: 'Write Article', subtitle: 'Share your experience with the community.' },
		myProfile: { title: 'My Profile', subtitle: 'Manage your personal details and profile image.' },
		addProperty: { title: 'Add Scholarship', subtitle: 'Share an official scholarship opportunity with students.' },
		myProperties: { title: 'My Scholarships', subtitle: 'Manage drafts, reviews, and published opportunities.' },
	};
	const categoryHeader = categoryHeaders[category];

	/** APOLLO REQUESTS **/
	const [subscribe] = useMutation(SUBSCRIBE);
	const [unsubscribe] = useMutation(UNSUBSCRIBE);
	const [likeTargetMember] = useMutation(LIKE_TARGET_MEMBER);

	/** HANDLERS **/
	const subscribeHandler = async (id: string, refetch: any, query: any) => {
		try {
			if (!id) throw new Error(Messages.error1);
			if (!user._id) throw new Error(Messages.error2);

			await subscribe({
				variables: {
					input: id,
				},
			});
			await sweetTopSmallSuccessAlert('Subscribed!', 800);
			await refetch({ input: query });
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	};

	const unsubscribeHandler = async (id: string, refetch: any, query: any) => {
		try {
			if (!id) throw new Error(Messages.error1);
			if (!user._id) throw new Error(Messages.error2);

			await unsubscribe({
				variables: {
					input: id,
				},
			});
			await sweetTopSmallSuccessAlert('Unsubscribed!', 800);
			await refetch({ input: query });
		} catch (err: any) {
			sweetErrorHandling(err).then();
		}
	};

	const likeMemberHandler = async (id: string, refetch: any, query: any) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Messages.error2);

			await likeTargetMember({
				variables: {
					input: id,
				},
			});
			await sweetTopSmallSuccessAlert('Success!', 800);
			await refetch({ input: query });
		} catch (err: any) {
			console.log('ERROR, likeMemberHandler:', err.message);
			sweetErrorHandling(err).then();
		}
	};

	const redirectToMemberPageHandler = async (memberId: string) => {
		try {
			if (memberId === user?._id) await router.push(`/mypage?memberId=${memberId}`);
			else await router.push(`/member?memberId=${memberId}`);
		} catch (error) {
			await sweetErrorHandling(error);
		}
	};

	if (!authReady || !user._id) return <div className="mypage-auth-loading"><CircularProgress size={28} /><Typography>Loading your workspace…</Typography></div>;

	return (
		<div id="my-page">
			<div className="mypage-shell">
				<Stack className="back-frame">
					<Stack className="left-config">
						<MyMenu />
					</Stack>
					<main className="main-config">
						<div className="list-config">
							{category === 'overview' && <MyPageOverview />}
							{category !== 'overview' && categoryHeader && <section className="mypage-category mypage-panel">
								<header className="mypage-category-header mypage-panel-header">
									<h1>{categoryHeader.title}</h1>
									<p>{categoryHeader.subtitle}</p>
								</header>
								<div className="mypage-category-content mypage-panel-body">
									{category === 'addProperty' && <AddProperty />}
									{category === 'myProperties' && <MyProperties />}
									{category === 'myFavorites' && <MyFavorites />}
									{category === 'recentlyVisited' && <RecentlyVisited />}
									{category === 'myArticles' && <MyArticles />}
									{category === 'writeArticle' && <WriteArticle />}
									{category === 'myProfile' && <MyProfile />}
									{category === 'followers' && (
										<MemberFollowers
											subscribeHandler={subscribeHandler}
											unsubscribeHandler={unsubscribeHandler}
											likeMemberHandler={likeMemberHandler}
											redirectToMemberPageHandler={redirectToMemberPageHandler}
										/>
									)}
									{category === 'followings' && (
										<MemberFollowings
											subscribeHandler={subscribeHandler}
											unsubscribeHandler={unsubscribeHandler}
											likeMemberHandler={likeMemberHandler}
											redirectToMemberPageHandler={redirectToMemberPageHandler}
										/>
									)}
								</div>
							</section>}
						</div>
					</main>
				</Stack>
			</div>
		</div>
	);
};

export default withLayoutBasic(MyPage);
