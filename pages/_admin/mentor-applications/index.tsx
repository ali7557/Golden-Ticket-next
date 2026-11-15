import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Alert, Button, Stack, TablePagination, Typography } from '@mui/material';
import { REVIEW_MENTOR_APPLICATION_BY_ADMIN } from '../../../apollo/admin/mutation';
import { GET_MENTOR_APPLICATIONS_BY_ADMIN } from '../../../apollo/admin/query';
import { MentorApplicationsList } from '../../../libs/components/admin/mentors/MentorApplicationsList';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { MentorVerificationStatus } from '../../../libs/enums/mentor.enum';
import { MentorApplicationReviewInput, MentorApplicationsInquiry } from '../../../libs/types/mentor/mentor.input';
import { MentorProfilesAdmin } from '../../../libs/types/mentor/mentor';
import { isNoDataFoundError } from '../../../libs/utils';

const statuses = [
	MentorVerificationStatus.PENDING,
	MentorVerificationStatus.VERIFIED,
	MentorVerificationStatus.REJECTED,
	MentorVerificationStatus.SUSPENDED,
] as const;

const AdminMentorApplications: NextPage = () => {
	const { t } = useTranslation('common');
	const [inquiry, setInquiry] = useState<MentorApplicationsInquiry>({ page: 1, limit: 10 });
	const { data, loading, error, refetch } = useQuery<{ getMentorApplicationsByAdmin: MentorProfilesAdmin }>(
		GET_MENTOR_APPLICATIONS_BY_ADMIN,
		{ variables: { input: inquiry }, fetchPolicy: 'network-only', context: { allowNoDataFound: true }, notifyOnNetworkStatusChange: true },
	);
	const [reviewMentor] = useMutation(REVIEW_MENTOR_APPLICATION_BY_ADMIN);
	const queryError = isNoDataFoundError(error) ? undefined : error;
	const applications = data?.getMentorApplicationsByAdmin?.list ?? [];
	const total = data?.getMentorApplicationsByAdmin?.metaCounter?.[0]?.total ?? 0;

	const setStatus = (status: typeof statuses[number] | 'ALL') => {
		setInquiry({ page: 1, limit: inquiry.limit, ...(status === 'ALL' ? {} : { verificationStatus: status }) });
	};

	const review = async (input: MentorApplicationReviewInput) => {
		await reviewMentor({ variables: { input } });
		await refetch({ input: inquiry });
	};

	return (
		<div className="content scholarship-admin-page mentor-applications-page">
			<Stack className="scholarship-admin-heading">
				<Typography variant="h2" className="tit">{t('Mentor Applications')}</Typography>
				<Typography>{t('Review people applying to become verified Golden Ticket mentors.')}</Typography>
			</Stack>
			<div className="table-wrap">
				<Stack className="scholarship-status-tabs" direction="row">
					{(['ALL', ...statuses] as const).map((status) => (
						<Button key={status} className={(inquiry.verificationStatus ?? 'ALL') === status ? 'on' : ''} onClick={() => setStatus(status)}>
							{status === 'ALL' ? t('All') : t(status)}
						</Button>
					))}
				</Stack>
				{queryError && <Alert severity="error">{queryError.message}</Alert>}
				{loading && !applications.length ? <Typography className="scholarship-loading">{t('Loading mentor applications…')}</Typography> : <MentorApplicationsList applications={applications} onReview={review} />}
				<TablePagination rowsPerPageOptions={[10, 20, 40, 60]} component="div" count={total} rowsPerPage={inquiry.limit} page={inquiry.page - 1} onPageChange={(_, page) => setInquiry({ ...inquiry, page: page + 1 })} onRowsPerPageChange={(event) => setInquiry({ ...inquiry, page: 1, limit: parseInt(event.target.value, 10) })} />
			</div>
		</div>
	);
};

export default withAdminLayout(AdminMentorApplications);

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});
