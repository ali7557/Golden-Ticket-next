import LocalizedDate from '../common/LocalizedDate';
import LocalizedNumber from '../common/LocalizedNumber';
import { useTranslation } from 'next-i18next';
import React from 'react';
import { CircularProgress } from '@mui/material';
import { useQuery, useReactiveVar } from '@apollo/client';
import { useRouter } from 'next/router';
import {
	ArticleOutlined,
	BookmarkBorderOutlined,
	CheckCircleOutline,
	DescriptionOutlined,
	FavoriteBorderOutlined,
	GroupOutlined,
	HistoryOutlined,
	RemoveRedEyeOutlined,
	SchoolOutlined,
} from '@mui/icons-material';
import { GET_AGENT_PROPERTIES, GET_FAVORITES, GET_VISITED } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { ScholarshipStatus } from '../../enums/property.enum';
import { Member } from '../../types/member/member';
import { Property } from '../../types/property/property';
import { isNoDataFoundError } from '../../utils';

type Metric = { label: string; value: number | string; icon: React.ReactNode; tone: string };

const countInput = (publicationStatus: ScholarshipStatus) => ({ page: 1, limit: 1, search: { publicationStatus } });
const formatEnum = (value?: string) => value ? value.toLowerCase().replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase()) : '—';
const queryTotal = (data: any, key: string, loading: boolean, error?: Error) => loading || (error && !isNoDataFoundError(error)) ? '—' : data?.[key]?.metaCounter?.[0]?.total ?? 0;

const MyPageOverview = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const isAgent = user.memberType === 'AGENT';
	const memberCounters = user as typeof user & Pick<Member, 'memberFollowers' | 'memberFollowings'>;
	const published = useQuery(GET_AGENT_PROPERTIES, { variables: { input: countInput(ScholarshipStatus.PUBLISHED) }, skip: !isAgent, context: { allowNoDataFound: true } });
	const drafts = useQuery(GET_AGENT_PROPERTIES, { variables: { input: countInput(ScholarshipStatus.DRAFT) }, skip: !isAgent, context: { allowNoDataFound: true } });
	const recent = useQuery(GET_AGENT_PROPERTIES, { variables: { input: { page: 1, limit: 4, sort: 'updatedAt', search: {} } }, fetchPolicy: 'network-only', skip: !isAgent, context: { allowNoDataFound: true } });
	const favorites = useQuery(GET_FAVORITES, { variables: { input: { page: 1, limit: 1 } }, fetchPolicy: 'network-only', skip: user.memberType === 'ADMIN', context: { allowNoDataFound: true } });
	const visited = useQuery(GET_VISITED, { variables: { input: { page: 1, limit: 1 } }, fetchPolicy: 'network-only', skip: user.memberType !== 'USER', context: { allowNoDataFound: true } });
	const publishedTotal = queryTotal(published.data, 'getAgentProperties', published.loading, published.error);
	const draftTotal = queryTotal(drafts.data, 'getAgentProperties', drafts.loading, drafts.error);
	const savedTotal = queryTotal(favorites.data, 'getFavorites', favorites.loading, favorites.error);
	const visitedTotal = queryTotal(visited.data, 'getVisited', visited.loading, visited.error);
	const realNumber = (value?: number) => typeof value === 'number' ? value : '—';
	let metrics: Metric[];
	if (isAgent) metrics = [
		{ label: 'Published', value: publishedTotal, icon: <CheckCircleOutline />, tone: 'green' },
		{ label: 'Drafts', value: draftTotal, icon: <DescriptionOutlined />, tone: 'blue' },
		{ label: 'Saved', value: savedTotal, icon: <FavoriteBorderOutlined />, tone: 'rose' },
		{ label: 'Profile Views', value: realNumber(user.memberViews), icon: <RemoveRedEyeOutlined />, tone: 'violet' },
	];
	else if (user.memberType === 'ADMIN') metrics = [
		{ label: 'Scholarships', value: realNumber(user.memberProperties), icon: <SchoolOutlined />, tone: 'violet' },
		{ label: 'Student Stories', value: realNumber(user.memberArticles), icon: <ArticleOutlined />, tone: 'blue' },
		{ label: 'Account Points', value: realNumber(user.memberPoints), icon: <GroupOutlined />, tone: 'green' },
		{ label: 'Likes', value: realNumber(user.memberLikes), icon: <BookmarkBorderOutlined />, tone: 'amber' },
		{ label: 'Profile Views', value: realNumber(user.memberViews), icon: <RemoveRedEyeOutlined />, tone: 'rose' },
	];
	else metrics = [
		{ label: 'Saved', value: savedTotal, icon: <FavoriteBorderOutlined />, tone: 'rose' },
		{ label: 'Recently Viewed', value: visitedTotal, icon: <HistoryOutlined />, tone: 'amber' },
		{ label: 'Student Stories', value: realNumber(user.memberArticles), icon: <ArticleOutlined />, tone: 'blue' },
		{ label: 'Account Points', value: realNumber(user.memberPoints), icon: <GroupOutlined />, tone: 'green' },
		{ label: 'Profile Views', value: realNumber(user.memberViews), icon: <RemoveRedEyeOutlined />, tone: 'violet' },
	];
	const scholarships: Property[] = recent.data?.getAgentProperties?.list ?? [];
	const displayName = user.memberFullName?.trim() || user.memberNick?.trim() || 'there';
	const activity = [
		['Followers', realNumber(memberCounters.memberFollowers)],
		['Following', realNumber(memberCounters.memberFollowings)],
		['Likes', realNumber(user.memberLikes)],
		['Profile views', realNumber(user.memberViews)],
	];

	return (
		<div className="dashboard-overview">
			<section className="dashboard-welcome" aria-labelledby="dashboard-welcome-title">
				<div className="dashboard-welcome-copy">
					<span className="dashboard-eyebrow">{t('Golden Ticket workspace')}</span>
					<h1 id="dashboard-welcome-title">{t('Welcome back, {{name}}', { name: displayName })}</h1>
					<p>{t('Your global scholarship journey starts here.')}</p>
					{isAgent && <button type="button" onClick={() => router.push('/mypage?category=addProperty')}>{t('Add Scholarship')}</button>}
				</div>
				<div className="dashboard-academic-art" aria-hidden="true">
					<div className="academic-orbit" />
					<div className="academic-book"><span /><span /></div>
					<div className="academic-cap"><span /></div>
				</div>
			</section>

			<section className="dashboard-metrics" aria-label={t('Key account metrics')}>
				{metrics.map((metric) => <article className="dashboard-metric" key={metric.label}>
					<span className={`metric-icon metric-icon-${metric.tone}`}>{metric.icon}</span>
					<span className="metric-copy"><strong>{metric.value}</strong><small>{t(metric.label)}</small></span>
				</article>)}
			</section>

			<div className="dashboard-panels">
				<section className="dashboard-panel recent-scholarships-panel">
					<header><div><span className="panel-kicker">{t('Workspace')}</span><h2>{t('Recent Scholarships')}</h2></div>{isAgent && <button type="button" onClick={() => router.push('/mypage?category=myProperties')}>{t('View all')}</button>}</header>
					{isAgent && recent.loading ? <div className="dashboard-state"><CircularProgress size={24} /><span>{t('Loading scholarships…')}</span></div> : isAgent && recent.error && !isNoDataFoundError(recent.error) ? <div className="dashboard-state">{t('Scholarships are unavailable right now.')}</div> : isAgent && scholarships.length ? <div className="recent-scholarship-list">
						{scholarships.map((scholarship) => <article className="recent-scholarship-row" key={scholarship._id}>
							<button className="recent-scholarship-image" type="button" onClick={() => router.push({ pathname: '/property/detail', query: { id: scholarship._id } })}>
								{(scholarship.scholarshipCoverImage || scholarship.scholarshipImages?.[0]) ? <img src={`${process.env.REACT_APP_API_URL}/${(scholarship.scholarshipCoverImage || scholarship.scholarshipImages![0]).replace(/^\/+/, '')}`} alt="" /> : <SchoolOutlined />}
							</button>
							<div className="recent-scholarship-copy"><strong>{scholarship.scholarshipTitle || t('Untitled scholarship')}</strong><span>{[scholarship.providerName, scholarship.hostCountry].filter(Boolean).join(' · ') || t('Details unavailable')}</span><small>{scholarship.degreeLevels?.map(formatEnum).join(', ') || t('Degree level unavailable')}</small></div>
							<div className="recent-scholarship-meta"><span className={`scholarship-status status-${scholarship.publicationStatus?.toLowerCase()}`}>{formatEnum(scholarship.publicationStatus)}</span><small>{t('Updated')} <LocalizedDate value={scholarship.updatedAt} format="short" /></small><small><LocalizedNumber value={scholarship.propertyViews ?? 0} /> {t('views')}</small></div>
							<div className="recent-scholarship-actions"><button type="button" onClick={() => router.push({ pathname: '/property/detail', query: { id: scholarship._id } })}>{t('View')}</button><button type="button" onClick={() => router.push({ pathname: '/mypage', query: { category: 'addProperty', propertyId: scholarship._id } })}>{t('Edit')}</button></div>
						</article>)}
					</div> : <div className="dashboard-state dashboard-empty"><SchoolOutlined /><strong>{isAgent ? t('No scholarships yet') : user.memberType === 'USER' ? t('Your scholarship activity will appear here') : t('Use the admin dashboard to manage scholarships')}</strong><span>{isAgent ? t('Create your first scholarship opportunity.') : user.memberType === 'USER' ? t('Explore your saved and recently visited scholarships.') : t('This overview only displays data already available to your account.')}</span>{isAgent ? <button type="button" onClick={() => router.push('/mypage?category=addProperty')}>{t('Add Scholarship')}</button> : user.memberType === 'USER' ? <button type="button" onClick={() => router.push('/mypage?category=myFavorites')}>{t('View Saved')}</button> : <button type="button" onClick={() => router.push('/_admin')}>{t('Admin Dashboard')}</button>}</div>}
				</section>

				<section className="dashboard-panel activity-panel">
					<header><div><span className="panel-kicker">{t('Real account data')}</span><h2>{t('Activity Overview')}</h2></div></header>
					<div className="activity-list">{activity.map(([label, value], index) => <div className="activity-row" key={String(label)}><span className={`activity-mark activity-mark-${index + 1}`}><span /></span><span>{t(String(label))}</span><strong>{value}</strong></div>)}</div>
				</section>
			</div>
		</div>
	);
};

export default MyPageOverview;
