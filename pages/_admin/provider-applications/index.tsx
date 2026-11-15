import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Alert, Button, Stack, TablePagination, Typography } from '@mui/material';
import { REVIEW_PROVIDER_APPLICATION_BY_ADMIN } from '../../../apollo/admin/mutation';
import { GET_PROVIDER_APPLICATIONS_BY_ADMIN } from '../../../apollo/admin/query';
import { ProviderApplicationsList } from '../../../libs/components/admin/providers/ProviderApplicationsList';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { ProviderVerificationStatus } from '../../../libs/enums/provider-profile.enum';
import {
	ProviderApplicationReviewInput,
	ProviderApplicationsInquiry,
	ProviderProfilesAdmin,
} from '../../../libs/types/provider/provider';
import { isNoDataFoundError } from '../../../libs/utils';

const statuses = Object.values(ProviderVerificationStatus);

const AdminProviderApplications: NextPage = () => {
	const { t } = useTranslation('common');
	const [inquiry, setInquiry] = useState<ProviderApplicationsInquiry>({ page: 1, limit: 10 });
	const { data, loading, error, refetch } = useQuery<{ getProviderApplicationsByAdmin: ProviderProfilesAdmin }>(
		GET_PROVIDER_APPLICATIONS_BY_ADMIN,
		{ variables: { input: inquiry }, fetchPolicy: 'network-only', context: { allowNoDataFound: true }, notifyOnNetworkStatusChange: true },
	);
	const [reviewProvider] = useMutation(REVIEW_PROVIDER_APPLICATION_BY_ADMIN);
	const queryError = isNoDataFoundError(error) ? undefined : error;
	const applications = data?.getProviderApplicationsByAdmin?.list ?? [];
	const total = data?.getProviderApplicationsByAdmin?.metaCounter?.[0]?.total ?? 0;

	const setStatus = (status: ProviderVerificationStatus | 'ALL') => {
		setInquiry({ page: 1, limit: inquiry.limit, ...(status === 'ALL' ? {} : { verificationStatus: status }) });
	};
	const review = async (input: ProviderApplicationReviewInput) => {
		await reviewProvider({ variables: { input } });
		await refetch({ input: inquiry });
	};

	return (
		<div className="content scholarship-admin-page provider-applications-page">
			<Stack className="scholarship-admin-heading">
				<Typography variant="h2" className="tit">{t('Provider Applications')}</Typography>
				<Typography>{t('Review universities and organizations applying to publish scholarships.')}</Typography>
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
				{loading && !applications.length ? <Typography className="scholarship-loading">{t('Loading provider applications…')}</Typography> : <ProviderApplicationsList applications={applications} onReview={review} />}
				<TablePagination rowsPerPageOptions={[10, 20, 40, 60]} component="div" count={total} rowsPerPage={inquiry.limit} page={inquiry.page - 1} onPageChange={(_, page) => setInquiry({ ...inquiry, page: page + 1 })} onRowsPerPageChange={(event) => setInquiry({ ...inquiry, page: 1, limit: parseInt(event.target.value, 10) })} />
			</div>
		</div>
	);
};

export default withAdminLayout(AdminProviderApplications);

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});
