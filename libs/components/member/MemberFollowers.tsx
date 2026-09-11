import React, { ChangeEvent, useEffect, useState } from 'react';
import { Alert, Button, CircularProgress, Pagination, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { FollowInquiry } from '../../types/follow/follow.input';
import { Follower } from '../../types/follow/follow';
import { userVar } from '../../../apollo/store';
import { T } from '../../types/common';
import { GET_MEMBER_FOLLOWERS } from '../../../apollo/user/query';
import { getMemberImageSrc, isNoDataFoundError } from '../../utils';

interface MemberFollowsProps {
	initialInput: FollowInquiry;
	subscribeHandler: any;
	unsubscribeHandler: any;
	likeMemberHandler: any;
	redirectToMemberPageHandler: any;
}

const MemberFollowers = ({ initialInput, subscribeHandler, unsubscribeHandler, redirectToMemberPageHandler }: MemberFollowsProps) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [total, setTotal] = useState(0);
	const [followInquiry, setFollowInquiry] = useState<FollowInquiry>(initialInput);
	const [memberFollowers, setMemberFollowers] = useState<Follower[]>([]);
	const { loading, error, refetch } = useQuery(GET_MEMBER_FOLLOWERS, {
		fetchPolicy: 'network-only',
		variables: { input: followInquiry },
		skip: !followInquiry?.search?.followingId,
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMemberFollowers(data?.getMemberFollowers?.list ?? []);
			setTotal(data?.getMemberFollowers?.metaCounter?.[0]?.total ?? 0);
		},
	});

	useEffect(() => {
		const followingId = typeof router.query.memberId === 'string' ? router.query.memberId : user?._id;
		setFollowInquiry((current) => ({ ...current, page: 1, search: { followingId } }));
	}, [router.query.memberId, user?._id]);

	const queryError = isNoDataFoundError(error) ? undefined : error;

	const paginationHandler = (_event: ChangeEvent<unknown>, page: number) =>
		setFollowInquiry((current) => ({ ...current, page }));

	return (
		<div id="member-follows-page">
			<Stack className="main-title-box"><Typography className="main-title">Followers</Typography></Stack>
			<Stack className="follows-list-box">
				{loading && memberFollowers.length === 0 && <div className="network-state"><CircularProgress size={28} /></div>}
				{queryError && <Alert severity="error">Followers could not be loaded.</Alert>}
				{!loading && !queryError && memberFollowers.length === 0 && (
					<div className="network-state no-data"><strong>No followers yet</strong><p>When people follow your profile, they'll appear here.</p></div>
				)}
				{memberFollowers.map((follower) => {
					const member = follower.followerData;
					const isFollowing = Boolean(follower.meFollowed?.[0]?.myFollowing);
					return (
						<Stack className="follows-card-box" key={follower._id}>
							<Stack className="info" onClick={() => redirectToMemberPageHandler(member?._id)}>
								<span className="image-box"><img src={getMemberImageSrc(member?.memberImage)} alt={member?.memberFullName || member?.memberNick || 'Member'} /></span>
								<Stack className="information-box">
									<Typography className="name">{member?.memberFullName?.trim() || member?.memberNick}</Typography>
									{member?.memberAddress && <Typography className="member-meta">{member.memberAddress}</Typography>}
								</Stack>
							</Stack>
							{user?._id !== follower.followerId && (
								<Stack className="action-box">
									{isFollowing ? (
										<Button className="network-action is-following" variant="outlined" onClick={() => unsubscribeHandler(member?._id, refetch, followInquiry)}>Following &#10003;</Button>
									) : (
										<Button className="network-action" variant="contained" onClick={() => subscribeHandler(member?._id, refetch, followInquiry)}>+ Follow Back</Button>
									)}
								</Stack>
							)}
						</Stack>
					);
				})}
			</Stack>
			{memberFollowers.length !== 0 && (
				<Stack className="pagination-config">
					<Pagination page={followInquiry.page} count={Math.ceil(total / followInquiry.limit)} onChange={paginationHandler} shape="circular" color="primary" />
					<Typography>{total} {total === 1 ? 'follower' : 'followers'}</Typography>
				</Stack>
			)}
		</div>
	);
};

MemberFollowers.defaultProps = { initialInput: { page: 1, limit: 5, search: { followingId: '' } } };
export default MemberFollowers;
