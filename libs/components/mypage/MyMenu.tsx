import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Stack } from '@mui/material';
import {
	AddCircleOutline,
	AdminPanelSettingsOutlined,
	ArticleOutlined,
	BookmarkBorderOutlined,
	DashboardOutlined,
	DescriptionOutlined,
	FavoriteBorderOutlined,
	GroupOutlined,
	HistoryOutlined,
	LogoutOutlined,
	MenuOutlined,
	CloseOutlined,
	PersonOutline,
	SchoolOutlined,
	VerifiedOutlined,
} from '@mui/icons-material';
import { useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { userVar } from '../../../apollo/store';
import { logOut } from '../../auth';
import { sweetConfirmAlert } from '../../sweetAlert';
import MemberAvatar from '../common/MemberAvatar';
import { MentorStatus, MentorVerificationStatus } from '../../enums/mentor.enum';
import { MentorProfile } from '../../types/mentor/mentor';

type MenuLink = {
	label: string;
	href: string;
	category?: string;
	icon: React.ReactNode;
	external?: boolean;
};

const MyMenu = ({ mentorProfile }: { mentorProfile?: MentorProfile }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [menuOpen, setMenuOpen] = useState(false);

	useEffect(() => {
		setMenuOpen(false);
	}, [router.asPath]);
	const category = typeof router.query.category === 'string' ? router.query.category : 'overview';
	const isVerifiedMentor = mentorProfile?.verificationStatus === MentorVerificationStatus.VERIFIED
		&& mentorProfile?.mentorStatus === MentorStatus.ACTIVE;

	const logoutHandler = async () => {
		try {
			if (await sweetConfirmAlert('Do you want to logout?')) logOut();
		} catch (err: any) {
			console.log('ERROR, logoutHandler:', err.message);
		}
	};

	const isActive = (item: MenuLink) => item.category === category;
	const renderLink = (item: MenuLink) => (
		<Link href={item.href} className={`mypage-menu-row${isActive(item) ? ' is-active' : ''}`} scroll={false} key={item.label}>
			<span className="mypage-menu-icon">{item.icon}</span>
			<span>{t(item.label)}</span>
		</Link>
	);

	const scholarshipLinks: MenuLink[] = [
		...(user.memberType === 'AGENT' ? [
			{ label: 'Add Scholarship', href: '/mypage?category=addProperty', category: 'addProperty', icon: <AddCircleOutline /> },
			{ label: 'My Scholarships', href: '/mypage?category=myProperties', category: 'myProperties', icon: <SchoolOutlined /> },
		] as MenuLink[] : []),
		{ label: 'Saved Scholarships', href: '/mypage?category=myFavorites', category: 'myFavorites', icon: <FavoriteBorderOutlined /> },
		{ label: 'Recently Visited', href: '/mypage?category=recentlyVisited', category: 'recentlyVisited', icon: <HistoryOutlined /> },
	];

	const communityLinks: MenuLink[] = [
		{ label: 'Followers', href: '/mypage?category=followers', category: 'followers', icon: <GroupOutlined /> },
		{ label: 'Following', href: '/mypage?category=followings', category: 'followings', icon: <BookmarkBorderOutlined /> },
		{ label: 'Articles', href: '/mypage?category=myArticles', category: 'myArticles', icon: <ArticleOutlined /> },
		{ label: 'Write Article', href: '/mypage?category=writeArticle', category: 'writeArticle', icon: <DescriptionOutlined /> },
	];

	return (
		<>
			<button
				type="button"
				className="mypage-menu-toggle"
				aria-expanded={menuOpen}
				aria-controls="mypage-sidebar-navigation"
				onClick={() => setMenuOpen((open) => !open)}
			>
				<MenuOutlined />
				<span>{t('My Page menu')}</span>
			</button>
		{menuOpen && <button type="button" className="mypage-menu-backdrop" aria-label={t('Close My Page menu')} onClick={() => setMenuOpen(false)} />}
		<Stack id="mypage-sidebar-navigation" className={`mypage-sidebar${menuOpen ? ' is-open' : ''}`}>
			<button type="button" className="mypage-menu-close" aria-label={t('Close My Page menu')} onClick={() => setMenuOpen(false)}><CloseOutlined /></button>
			<nav className="mypage-sidebar-nav" aria-label={t('My Page navigation')}>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">{t('Primary')}</span>
					{renderLink({ label: 'Overview', href: '/mypage', category: 'overview', icon: <DashboardOutlined /> })}
				</div>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">{t('Scholarships')}</span>
					{scholarshipLinks.map(renderLink)}
				</div>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">{t('Community')}</span>
					{communityLinks.map(renderLink)}
				</div>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">{t('Account')}</span>
					{renderLink({ label: 'My Profile', href: '/mypage?category=myProfile', category: 'myProfile', icon: <PersonOutline /> })}
					{user.memberType === 'ADMIN' && <Link href="/_admin" className="mypage-menu-row"><span className="mypage-menu-icon"><AdminPanelSettingsOutlined /></span><span>{t('Admin Dashboard')}</span></Link>}
					<button type="button" className="mypage-menu-row mypage-logout" onClick={logoutHandler}><span className="mypage-menu-icon"><LogoutOutlined /></span><span>{t('Logout')}</span></button>
				</div>
			</nav>

			<div className="mypage-sidebar-profile">
				<MemberAvatar memberImage={user.memberImage} name={user.memberFullName || user.memberNick} />
				<div><strong>{user.memberFullName || user.memberNick}</strong>{isVerifiedMentor && <span><VerifiedOutlined sx={{ fontSize: 12, marginRight: '3px', verticalAlign: 'text-bottom' }} />{t('Verified Mentor')}</span>}</div>
			</div>
		</Stack>
		</>
	);
};

export default MyMenu;
