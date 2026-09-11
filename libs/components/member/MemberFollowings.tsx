import React, { ChangeEvent, useEffect, useState } from 'react';
import { Alert, Button, CircularProgress, Pagination, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { FollowInquiry } from '../../types/follow/follow.input';
import { Following } from '../../types/follow/follow';
import { userVar } from '../../../apollo/store';
import { T } from '../../types/common';
import { GET_MEMBER_FOLLOWINGS } from '../../../apollo/user/query';
import { getMemberImageSrc, isNoDataFoundError } from '../../utils';

interface MemberFollowingsProps {
	initialInput: FollowInquiry;
	subscribeHandler: any;
	unsubscribeHandler: any;
	likeMemberHandler: any;
	redirectToMemberPageHandler: any;
}

const MemberFollowings = ({ initialInput, subscribeHandler, unsubscribeHandler, redirectToMemberPageHandler }: MemberFollowingsProps) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [total, setTotal] = useState(0);
	const [followInquiry, setFollowInquiry] = useState<FollowInquiry>(initialInput);
	const [memberFollowings, setMemberFollowings] = useState<Following[]>([]);
	const { loading, error, refetch } = useQuery(GET_MEMBER_FOLLOWINGS, {
		fetchPolicy: 'network-only',
		variables: { input: followInquiry },
		skip: !followInquiry?.search?.followerId,
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMemberFollowings(data?.getMemberFollowings?.list ?? []);
			setTotal(data?.getMemberFollowings?.metaCounter?.[0]?.total ?? 0);
		},
	});

	useEffect(() => {
		const followerId = typeof router.query.memberId === 'string' ? router.query.memberId : user?._id;
		setFollowInquiry((current) => ({ ...current, page: 1, search: { followerId } }));
	}, [router.query.memberId, user?._id]);

	const queryError = isNoDataFoundError(error) ? undefined : error;

	const paginationHandler = (_event: ChangeEvent<unknown>, page: number) =>
		setFollowInquiry((current) => ({ ...current, page }));

	return (
		<div id="member-follows-page">
			<Stack className="main-title-box"><Typography className="main-title">Following</Typography></Stack>
			<Stack className="follows-list-box">
				{loading && memberFollowings.length === 0 && <div className="network-state"><CircularProgress size={28} /></div>}
				{queryError && <Alert severity="error">Following could not be loaded.</Alert>}
				{!loading && !queryError && memberFollowings.length === 0 && (
					<div className="network-state no-data">
						<strong>You're not following anyone yet</strong>
						<p>Explore mentors and connect with people whose experience can help you.</p>
						<Button className="network-explore" onClick={() => void router.push('/agent')}>Explore Mentors</Button>
					</div>
				)}
				{memberFollowings.map((following) => {
					const member = following.followingData;
					const isFollowing = Boolean(following.meFollowed?.[0]?.myFollowing);
					return (
						<Stack className="follows-card-box" key={following._id}>
							<Stack className="info" onClick={() => redirectToMemberPageHandler(member?._id)}>
								<span className="image-box"><img src={getMemberImageSrc(member?.memberImage)} alt={member?.memberFullName || member?.memberNick || 'Member'} /></span>
								<Stack className="information-box">
									<Typography className="name">{member?.memberFullName?.trim() || member?.memberNick}</Typography>
									{member?.memberAddress && <Typography className="member-meta">{member.memberAddress}</Typography>}
								</Stack>
							</Stack>
							{user?._id !== following.followingId && (
								<Stack className="action-box">
									{isFollowing ? (
										<Button className="network-action is-following" variant="outlined" onClick={() => unsubscribeHandler(member?._id, refetch, followInquiry)}>Following &#10003;</Button>
									) : (
										<Button className="network-action" variant="contained" onClick={() => subscribeHandler(member?._id, refetch, followInquiry)}>+ Follow</Button>
									)}
								</Stack>
							)}
						</Stack>
					);
				})}
			</Stack>
			{memberFollowings.length !== 0 && (
				<Stack className="pagination-config">
					<Pagination page={followInquiry.page} count={Math.ceil(total / followInquiry.limit)} onChange={paginationHandler} shape="circular" color="primary" />
					<Typography>{total} following</Typography>
				</Stack>
			)}
		</div>
	);
};

MemberFollowings.defaultProps = { initialInput: { page: 1, limit: 5, search: { followerId: '' } } };
export default MemberFollowings;
