import LocalizedDate from '../../libs/components/common/LocalizedDate';
import React, { ChangeEvent, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Alert, Box, Button, Chip, CircularProgress, Pagination, Stack, Typography } from '@mui/material';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { CommentInput, CommentsInquiry } from '../../libs/types/comment/comment.input';
import { Comment } from '../../libs/types/comment/comment';
import { CommentGroup } from '../../libs/enums/comment.enum';
import { PublicMentorDetail, PublicMentorExperience } from '../../libs/types/mentor/mentor';
import { BACKEND_STATIC_BASE_URL, Messages } from '../../libs/config';
import { sweetErrorHandling } from '../../libs/sweetAlert';
import { userVar } from '../../apollo/store';
import { CREATE_COMMENT, SUBSCRIBE, UNSUBSCRIBE } from '../../apollo/user/mutation';
import { GET_COMMENTS, GET_MEMBER, GET_MENTOR_DETAIL } from '../../apollo/user/query';
import { T } from '../../libs/types/common';
import { getMemberImageSrc } from '../../libs/utils';
import { useTranslation } from 'next-i18next';

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});

const formatEnum = (value: string) =>
	value.toLowerCase().split('_').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

const yearLabel = (experience: PublicMentorExperience) => {
	if (experience.studyStartYear && experience.studyEndYear) return `${experience.studyStartYear}–${experience.studyEndYear}`;
	if (experience.studyStartYear) return `${experience.studyStartYear}–Present`;
	return `Awarded ${experience.awardYear}`;
};

type PublicMentorExperienceWithImages = PublicMentorExperience & { experienceImages?: string[] };

const experienceImageUrl = (path: string) => /^https?:\/\//i.test(path)
	? path
	: `${BACKEND_STATIC_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;

const regionNames = typeof Intl !== 'undefined' && 'DisplayNames' in Intl
	? new Intl.DisplayNames(['en'], { type: 'region' })
	: null;

const AgentDetail: NextPage = ({ initialComment }: any) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const agentId = router.isReady && typeof router.query.agentId === 'string' ? router.query.agentId.trim() : '';
	const [mentor, setMentor] = useState<PublicMentorDetail | null>(null);
	const [commentInquiry, setCommentInquiry] = useState<CommentsInquiry>(initialComment);
	const [agentComments, setAgentComments] = useState<Comment[]>([]);
	const [commentTotal, setCommentTotal] = useState(0);
	const [insertCommentData, setInsertCommentData] = useState<CommentInput>({
		commentGroup: CommentGroup.MEMBER, commentContent: '', commentRefId: '',
	});

	const [createComment] = useMutation(CREATE_COMMENT);
	const [subscribe, { loading: subscribeLoading }] = useMutation(SUBSCRIBE);
	const [unsubscribe, { loading: unsubscribeLoading }] = useMutation(UNSUBSCRIBE);
	const mentorQuery = useQuery(GET_MENTOR_DETAIL, {
		fetchPolicy: 'network-only', variables: { memberId: agentId }, skip: !agentId,
		onCompleted: (data: T) => {
			const detail = data?.getMentorDetail as PublicMentorDetail | undefined;
			setMentor(detail ?? null);
			if (!detail?.member?._id) return;
			setCommentInquiry((current) => ({ ...current, page: 1, search: { commentRefId: detail.member._id } }));
			setInsertCommentData((current) => ({ ...current, commentRefId: detail.member._id }));
		},
	});

	const commentsQuery = useQuery(GET_COMMENTS, {
		fetchPolicy: 'network-only', variables: { input: commentInquiry },
		skip: !commentInquiry.search.commentRefId, context: { allowNoDataFound: true }, notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setAgentComments(data?.getComments?.list ?? []);
			setCommentTotal(data?.getComments?.metaCounter?.[0]?.total ?? 0);
		},
	});

	const memberQuery = useQuery(GET_MEMBER, {
		fetchPolicy: 'network-only', variables: { input: mentor?.member?._id ?? '' }, skip: !mentor?.member?._id,
	});

	const followHandler = async () => {
		try {
			if (!user?._id) throw new Error(Messages.error2);
			if (!mentor?.member?._id) throw new Error(Messages.error1);
			const mutation = memberQuery.data?.getMember?.meFollowed?.[0]?.myFollowing ? unsubscribe : subscribe;
			await mutation({ variables: { input: mentor.member._id } });
			await memberQuery.refetch({ input: mentor.member._id });
		} catch (error) { await sweetErrorHandling(error); }
	};

	const redirectToMemberPageHandler = async (memberId: string) => {
		try {
			if (memberId === user?._id) await router.push(`/mypage?memberId=${memberId}`);
			else await router.push(`/member?memberId=${memberId}`);
		} catch (error) { await sweetErrorHandling(error); }
	};

	const createCommentHandler = async () => {
		try {
			if (!user._id) throw new Error(Messages.error2);
			if (user._id === agentId) throw new Error('Cannot write a review for yourself');
			await createComment({ variables: { input: insertCommentData } });
			setInsertCommentData((current) => ({ ...current, commentContent: '' }));
			await commentsQuery.refetch({ input: commentInquiry });
		} catch (error) { await sweetErrorHandling(error); }
	};

	if (!router.isReady || mentorQuery.loading) return <Stack className="agent-detail-page mentor-detail-state" alignItems="center" justifyContent="center"><CircularProgress aria-label={t('Loading mentor profile')} /></Stack>;
	if (!agentId || mentorQuery.error || !mentor?.member) return (
		<Stack className="agent-detail-page mentor-detail-state"><Stack className="container"><Alert severity={mentorQuery.error ? 'error' : 'info'}>
			{t(mentorQuery.error ? 'This mentor profile could not be loaded.' : 'Mentor profile not found.')}
		</Alert></Stack></Stack>
	);

	const mentorName = mentor.member.memberFullName?.trim() || mentor.member.memberNick;
	const countryName = mentor.homeCountry ? regionNames?.of(mentor.homeCountry) ?? mentor.homeCountry : '';
	const experiences = (mentor.experiences ?? []) as PublicMentorExperienceWithImages[];
	const isFollowing = Boolean(memberQuery.data?.getMember?.meFollowed?.[0]?.myFollowing);
	const followLoading = subscribeLoading || unsubscribeLoading || memberQuery.loading;
	return (
		<Stack className="agent-detail-page">
			<Box component="section" className="mentor-detail-hero">
				<div className="mentor-detail-hero-overlay" />
				<Stack className="container mentor-detail-hero-content">
					<Typography component="h1">{t('Mentor Profile')}</Typography>
					<Typography className="mentor-hero-breadcrumb">{t('Home')} / {t('Mentors')}</Typography>
				</Stack>
			</Box>

			<Stack className="container mentor-detail-content">
			<Stack className="agent-info mentor-profile-card">
				<Box component="div" className="mentor-profile-identity" onClick={() => void redirectToMemberPageHandler(mentor.member._id)}>
					<img className="mentor-profile-avatar" src={getMemberImageSrc(mentor.member.memberImage)} alt={`${mentorName}'s profile`} />
					<strong>{mentorName}</strong>
					{countryName && <Typography>{countryName}</Typography>}
					<Chip className="mentor-availability-chip" size="small" color={mentor.availableForMentoring ? 'success' : 'default'} label={t(mentor.availableForMentoring ? 'Available for mentoring' : 'Currently unavailable')} />
					{user?._id !== mentor.member._id && <Button
						className={`mentor-follow-button${isFollowing ? ' is-following' : ''}`}
						disabled={followLoading}
						onClick={(event) => { event.stopPropagation(); void followHandler(); }}
					>{isFollowing ? `✓ ${t('Following')}` : `+ ${t('Follow')}`}</Button>}
				</Box>
				<Box component="div" className="mentor-profile-info">
					<Typography component="h2">{t('About this mentor')}</Typography>
					{mentor.biography && <Typography className="mentor-biography">{mentor.biography}</Typography>}
					{Boolean(mentor.expertise?.length) && <Box component="div" className="mentor-profile-field"><Typography component="h3">Expertise</Typography><Stack className="mentor-expertise-list" direction="row" flexWrap="wrap">{mentor.expertise!.map((item) => <Chip key={item} size="small" label={item} />)}</Stack></Box>}
					{Boolean(mentor.languages?.length) && <Box component="div" className="mentor-profile-field"><Typography component="h3">Languages</Typography><Stack className="mentor-language-list" direction="row" flexWrap="wrap">{mentor.languages!.map((item) => <Chip key={item} size="small" label={item} />)}</Stack></Box>}
				</Box>
			</Stack>

			<Stack className="agent-home-list">
				<Box component="div" className="mentor-section-heading"><Typography variant="h5">Scholarship Experience</Typography><Typography variant="body2">Scholarship journeys and advice shared by this mentor.</Typography></Box>
				<Stack className="card-wrap mentor-experience-list">
					{experiences.map((experience) => <Box component="div" className={`mentor-experience-card${experience.experienceImages?.length ? ' has-images' : ''}`} key={experience._id}>
						<Box component="div" className="mentor-experience-content">
							<Box component="div" className="mentor-experience-copy">
								<Stack className="mentor-experience-context" direction="row" justifyContent="space-between"><Typography>{experience.experienceTitle}</Typography><Chip size="small" label={formatEnum(experience.currentStatus)} /></Stack>
								<Box component="div" className="mentor-experience-heading"><Typography variant="h6">{experience.scholarship?.scholarshipTitle || experience.experienceTitle}</Typography><Typography variant="body2">{experience.universityName}{experience.hostCountry ? ` · ${experience.hostCountry}` : ''}</Typography></Box>
								<Stack className="mentor-experience-meta" direction="row" flexWrap="wrap"><span>{formatEnum(experience.degreeLevel)}</span><span>{experience.fieldOfStudy}</span><span>{yearLabel(experience)}</span></Stack>
								<Box component="div" className="mentor-experience-story"><Typography component="h3">My Experience</Typography><Typography className="mentor-experience-summary">{experience.experienceSummary}</Typography></Box>
								{experience.scholarship?.providerName && <Typography className="mentor-experience-provider" variant="caption">Scholarship provided by {experience.scholarship.providerName}</Typography>}
							</Box>
							{Boolean(experience.experienceImages?.length) && <Box component="div" className={`mentor-experience-gallery${experience.experienceImages!.length === 1 ? ' is-single' : ''}`}>{experience.experienceImages!.map((image, index) => <img key={`${image}-${index}`} src={experienceImageUrl(image)} alt={`${experience.experienceTitle} image ${index + 1}`} />)}</Box>}
						</Box>
					</Box>)}
				</Stack>
				{experiences.length === 0 && <Stack className="pagination mentor-experience-empty"><div className="no-data"><img src="/img/icons/icoAlert.svg" alt="" /><p>No verified scholarship experiences have been shared yet.</p></div></Stack>}
			</Stack>

			<Stack className="review-box">
				<Stack className="main-intro"><span>Reviews</span><p>What students say about this mentor</p></Stack>
				{commentTotal !== 0 && <Stack className="review-wrap mentor-review-list">
					<Typography className="mentor-review-count">{commentTotal} review{commentTotal === 1 ? '' : 's'}</Typography>
					{agentComments.map((comment) => <Box component="article" className="mentor-review-card" key={comment._id}><Stack direction="row" alignItems="center"><img src={getMemberImageSrc(comment.memberData?.memberImage)} alt="" /><Box component="div"><Typography component="strong">{comment.memberData?.memberNick}</Typography><Typography component="span"><LocalizedDate value={comment.createdAt} format="long" /></Typography></Box></Stack><Typography>{comment.commentContent}</Typography></Box>)}
					<Box component="div" className="pagination-box"><Pagination page={commentInquiry.page} count={Math.ceil(commentTotal / commentInquiry.limit) || 1} onChange={(_event: ChangeEvent<unknown>, value: number) => setCommentInquiry((current) => ({ ...current, page: value }))} shape="circular" color="primary" /></Box>
				</Stack>}
				<Stack className="leave-review-config">
					<Typography className="main-title">Worked with this mentor?</Typography><Typography className="review-title">Share your experience to help other students.</Typography>
					<textarea aria-label="Review" placeholder="Write a thoughtful review" onChange={({ target: { value } }) => setInsertCommentData((current) => ({ ...current, commentContent: value }))} value={insertCommentData.commentContent}></textarea>
					<Box component="div" className="submit-btn"><Button className="submit-review" disabled={!insertCommentData.commentContent || !user?._id} onClick={() => void createCommentHandler()}><Typography className="title">Submit Review</Typography></Button></Box>
				</Stack>
			</Stack>
		</Stack></Stack>
	);
};

AgentDetail.defaultProps = {
	initialComment: { page: 1, limit: 5, sort: 'createdAt', direction: 'ASC', search: { commentRefId: '' } },
};

export default withLayoutBasic(AgentDetail);
