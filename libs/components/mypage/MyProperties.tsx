import React, { useEffect, useState } from 'react';
import { Alert, CircularProgress, Pagination, Stack, Typography } from '@mui/material';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useRouter } from 'next/router';
import { UPDATE_PROPERTY } from '../../../apollo/user/mutation';
import { GET_AGENT_PROPERTIES } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { ScholarshipStatus, ScholarshipSubmissionAction } from '../../enums/property.enum';
import { sweetConfirmAlert, sweetErrorHandling } from '../../sweetAlert';
import { Property } from '../../types/property/property';
import { PropertyCard } from './PropertyCard';
import { isNoDataFoundError } from '../../utils';

const tabs: { status: ScholarshipStatus; label: string }[] = [
	{ status: ScholarshipStatus.PUBLISHED, label: 'Published' },
	{ status: ScholarshipStatus.DRAFT, label: 'Drafts' },
	{ status: ScholarshipStatus.ARCHIVED, label: 'Archived' },
];

const legacyPendingTab = { status: ScholarshipStatus.PENDING_REVIEW, label: 'Legacy Pending' };
const supportedStatuses: ScholarshipStatus[] = [...tabs.map((tab) => tab.status), ScholarshipStatus.PENDING_REVIEW];

const MyProperties = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const requestedStatus = supportedStatuses.includes(router.query.status as ScholarshipStatus) ? router.query.status as ScholarshipStatus : ScholarshipStatus.PUBLISHED;
	const [status, setStatus] = useState<ScholarshipStatus>(requestedStatus);
	const [page, setPage] = useState(1);
	const [actionError, setActionError] = useState('');
	const [updateProperty, { loading: updating }] = useMutation(UPDATE_PROPERTY);
	const input = { page, limit: 5, sort: 'updatedAt', search: { publicationStatus: status } };
	const { data, loading, error, refetch } = useQuery(GET_AGENT_PROPERTIES, { fetchPolicy: 'network-only', variables: { input }, context: { allowNoDataFound: true }, notifyOnNetworkStatusChange: true });
	const queryError = isNoDataFoundError(error) ? undefined : error;
	const scholarships: Property[] = data?.getAgentProperties?.list ?? [];
	const total = data?.getAgentProperties?.metaCounter?.[0]?.total ?? 0;
	const visibleTabs = status === ScholarshipStatus.PENDING_REVIEW ? [...tabs, legacyPendingTab] : tabs;
	const statusLabel = visibleTabs.find((tab) => tab.status === status)?.label ?? 'matching';

	useEffect(() => {
		if (router.isReady && user?.memberType !== 'AGENT') router.replace('/mypage?category=myProfile').then();
	}, [router.isReady, user?.memberType]);

	useEffect(() => {
		if (!router.isReady) return;
		const nextStatus = supportedStatuses.includes(router.query.status as ScholarshipStatus)
			? router.query.status as ScholarshipStatus
			: ScholarshipStatus.PUBLISHED;
		setStatus(nextStatus);
		setPage(1);
		setActionError('');
	}, [router.isReady, router.query.status]);

	const selectStatus = (next: ScholarshipStatus) => {
		setStatus(next);
		setPage(1);
		setActionError('');
		router.replace({ pathname: '/mypage', query: { category: 'myProperties', status: next } }, undefined, { shallow: true }).then();
	};

	const changeStatus = async (id: string, next: ScholarshipSubmissionAction) => {
		const action = next === ScholarshipSubmissionAction.ARCHIVE ? 'archive' : 'publish';
		if (!(await sweetConfirmAlert(`Are you sure you want to ${action} this scholarship?`))) return;
		try {
			setActionError('');
			await updateProperty({ variables: { input: { _id: id, submissionAction: next } } });
			if (next === ScholarshipSubmissionAction.PUBLISH) {
				selectStatus(ScholarshipStatus.PUBLISHED);
			} else {
				await refetch({ input });
			}
		} catch (err: any) {
			setActionError(err.message || 'The scholarship could not be updated.');
			await sweetErrorHandling(err);
		}
	};

	if (user?.memberType !== 'AGENT') return null;
	return <div id="my-property-page">
		<Stack className="main-title-box"><Stack className="right-box"><Typography className="main-title">My Scholarships</Typography><Typography className="sub-title">Manage drafts and published opportunities.</Typography></Stack></Stack>
		{(queryError || actionError) && <Alert severity="error">{queryError?.message || actionError}</Alert>}
		<Stack className="property-list-box">
			<Stack className="tab-name-box" role="tablist" aria-label="Scholarship status">{visibleTabs.map((tab) => <button key={tab.status} type="button" role="tab" aria-selected={status === tab.status} className={status === tab.status ? 'active-tab-name' : 'tab-name'} onClick={() => selectStatus(tab.status)}>{tab.label}</button>)}</Stack>
			<Stack className="list-box">
				{loading ? <Stack className="state-box"><CircularProgress /><Typography>Loading scholarships…</Typography></Stack> : scholarships.length === 0 ? <div className="no-data"><img src="/img/icons/icoAlert.svg" alt="" /><p>No {statusLabel.toLowerCase()} scholarships found.</p></div> : scholarships.map((scholarship) => <PropertyCard key={scholarship._id} property={scholarship} updatePropertyHandler={changeStatus} disabled={updating} />)}
				{total > 0 && <Stack className="pagination-config"><Pagination count={Math.ceil(total / 5)} page={page} color="primary" onChange={(_, value) => setPage(value)} /><Typography>{total} scholarship{total === 1 ? '' : 's'}</Typography></Stack>}
			</Stack>
		</Stack>
	</div>;
};

export default MyProperties;
