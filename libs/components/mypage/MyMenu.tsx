import React from 'react';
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
	PendingActionsOutlined,
	PersonOutline,
	SchoolOutlined,
} from '@mui/icons-material';
import { useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next';
import { userVar } from '../../../apollo/store';
import { ScholarshipStatus } from '../../enums/property.enum';
import { logOut } from '../../auth';
import { sweetConfirmAlert } from '../../sweetAlert';
import { getMemberImageSrc } from '../../utils';

type MenuLink = {
	label: string;
	href: string;
	category?: string;
	status?: ScholarshipStatus;
	icon: React.ReactNode;
	indent?: boolean;
	external?: boolean;
};

const MyMenu = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const category = typeof router.query.category === 'string' ? router.query.category : 'overview';
	const status = typeof router.query.status === 'string' ? router.query.status : undefined;

	const logoutHandler = async () => {
		try {
			if (await sweetConfirmAlert('Do you want to logout?')) logOut();
		} catch (err: any) {
			console.log('ERROR, logoutHandler:', err.message);
		}
	};

	const isActive = (item: MenuLink) => item.category === category && (!item.status || item.status === status);
	const renderLink = (item: MenuLink) => (
		<Link href={item.href} className={`mypage-menu-row${isActive(item) ? ' is-active' : ''}${item.indent ? ' is-indented' : ''}`} scroll={false} key={`${item.label}-${item.status ?? ''}`}>
			<span className="mypage-menu-icon">{item.icon}</span>
			<span>{item.label}</span>
		</Link>
	);

	const scholarshipLinks: MenuLink[] = [
		...(user.memberType === 'AGENT' ? [
			{ label: 'Add Scholarship', href: '/mypage?category=addProperty', category: 'addProperty', icon: <AddCircleOutline /> },
			{ label: 'My Scholarships', href: '/mypage?category=myProperties', category: 'myProperties', icon: <SchoolOutlined /> },
			{ label: 'Drafts', href: `/mypage?category=myProperties&status=${ScholarshipStatus.DRAFT}`, category: 'myProperties', status: ScholarshipStatus.DRAFT, icon: <DescriptionOutlined />, indent: true },
			{ label: 'Pending Review', href: `/mypage?category=myProperties&status=${ScholarshipStatus.PENDING_REVIEW}`, category: 'myProperties', status: ScholarshipStatus.PENDING_REVIEW, icon: <PendingActionsOutlined />, indent: true },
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
		<Stack className="mypage-sidebar">
			<Link href="/mypage" className="mypage-sidebar-brand" aria-label="Golden Ticket dashboard">
				<img src="/img/logo/golden-ticket-logo-dark.svg" alt="Golden Ticket" />
				<span>Scholarship Platform</span>
			</Link>

			<nav className="mypage-sidebar-nav" aria-label="My Page navigation">
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">Primary</span>
					{renderLink({ label: 'Overview', href: '/mypage', category: 'overview', icon: <DashboardOutlined /> })}
				</div>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">Scholarships</span>
					{scholarshipLinks.map(renderLink)}
				</div>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">Community</span>
					{communityLinks.map(renderLink)}
				</div>
				<div className="mypage-menu-section">
					<span className="mypage-menu-label">Account</span>
					{renderLink({ label: 'My Profile', href: '/mypage?category=myProfile', category: 'myProfile', icon: <PersonOutline /> })}
					{user.memberType === 'ADMIN' && <Link href="/_admin" className="mypage-menu-row"><span className="mypage-menu-icon"><AdminPanelSettingsOutlined /></span><span>Admin Dashboard</span></Link>}
					<button type="button" className="mypage-menu-row mypage-logout" onClick={logoutHandler}><span className="mypage-menu-icon"><LogoutOutlined /></span><span>{t('Logout')}</span></button>
				</div>
			</nav>

			<div className="mypage-sidebar-profile">
				<img src={getMemberImageSrc(user.memberImage)} alt="" />
				<div><strong>{user.memberFullName || user.memberNick}</strong><span>{user.memberType}</span></div>
			</div>
		</Stack>
	);
};

export default MyMenu;
