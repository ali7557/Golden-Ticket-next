import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import {
	Alert,
	Button,
	FormControl,
	InputLabel,
	MenuItem,
	Select,
	Stack,
	TablePagination,
	TextField,
	Typography,
} from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { PropertyPanelList } from '../../../libs/components/admin/properties/PropertyList';
import { AllPropertiesInquiry } from '../../../libs/types/property/property.input';
import { Property } from '../../../libs/types/property/property';
import { PropertyUpdate } from '../../../libs/types/property/property.update';
import { ScholarshipStatus } from '../../../libs/enums/property.enum';
import { sweetErrorHandling } from '../../../libs/sweetAlert';
import { UPDATE_PROPERTY_BY_ADMIN } from '../../../apollo/admin/mutation';
import { GET_ALL_PROPERTIES_BY_ADMIN } from '../../../apollo/admin/query';
import { isNoDataFoundError } from '../../../libs/utils';

const statuses = Object.values(ScholarshipStatus);

const AdminProperties: NextPage = ({ initialInquiry }: any) => {
	const [inquiry, setInquiry] = useState<AllPropertiesInquiry>(initialInquiry);
	const [filters, setFilters] = useState({
		text: '',
		providerName: '',
		hostCountry: '',
		memberId: '',
		featured: 'ALL',
	});
	const [advancedFiltersOpen, setAdvancedFiltersOpen] = useState(false);
	const [updatePropertyByAdmin] = useMutation(UPDATE_PROPERTY_BY_ADMIN);
	const { data, loading, error, refetch } = useQuery(GET_ALL_PROPERTIES_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: inquiry },
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
	});
	const queryError = isNoDataFoundError(error) ? undefined : error;
	const properties: Property[] = data?.getAllPropertiesByAdmin?.list ?? [];
	const total = data?.getAllPropertiesByAdmin?.metaCounter?.[0]?.total ?? 0;

	const setStatus = (status: ScholarshipStatus | 'ALL') => {
		const search = { ...inquiry.search };
		if (status === 'ALL') delete search.publicationStatus;
		else search.publicationStatus = status;
		setInquiry({ ...inquiry, page: 1, search });
	};
	const applyFilters = () => {
		const search = { ...inquiry.search };
		for (const key of ['text', 'providerName', 'memberId'] as const)
			filters[key].trim() ? (search[key] = filters[key].trim()) : delete search[key];
		filters.hostCountry.trim()
			? (search.hostCountries = [filters.hostCountry.trim().toUpperCase()])
			: delete search.hostCountries;
		filters.featured === 'ALL' ? delete search.featured : (search.featured = filters.featured === 'YES');
		setInquiry({ ...inquiry, page: 1, search });
	};
	const clearFilters = () => {
		setFilters({ text: '', providerName: '', hostCountry: '', memberId: '', featured: 'ALL' });
		setInquiry({
			...inquiry,
			page: 1,
			search: inquiry.search.publicationStatus ? { publicationStatus: inquiry.search.publicationStatus } : {},
		});
	};
	const update = async (input: PropertyUpdate) => {
		try {
			await updatePropertyByAdmin({ variables: { input } });
			await refetch({ input: inquiry });
		} catch (err: any) {
			sweetErrorHandling(err).then();
			throw err;
		}
	};
	return (
		<div className="content scholarship-admin-page">
			<Stack className="scholarship-admin-heading">
				<Typography variant="h2" className="tit">
					Scholarship Review
				</Typography>
				<Typography>Review scholarship submissions and manage their publication lifecycle.</Typography>
			</Stack>
			<div className="table-wrap">
				<Stack className="scholarship-status-tabs" direction="row">
					{(['ALL', ...statuses] as const).map((status) => (
						<Button
							key={status}
							className={(inquiry.search.publicationStatus ?? 'ALL') === status ? 'on' : ''}
							onClick={() => setStatus(status)}
						>
							{status === 'ALL' ? 'All' : status.toLowerCase().replace(/_/g, ' ')}
						</Button>
					))}
				</Stack>
				<Stack className="scholarship-admin-filters" direction="row">
					<TextField
						size="small"
						label="Title or provider"
						value={filters.text}
						onChange={(event) => setFilters({ ...filters, text: event.target.value })}
					/>
					<Button
						className={`mobile-filter-toggle${advancedFiltersOpen ? ' is-open' : ''}`}
						onClick={() => setAdvancedFiltersOpen((open) => !open)}
						aria-expanded={advancedFiltersOpen}
					>
						Filters
					</Button>
					<div className={`admin-advanced-filters${advancedFiltersOpen ? ' is-open' : ''}`}>
						<TextField
							size="small"
							label="Provider"
							value={filters.providerName}
							onChange={(event) => setFilters({ ...filters, providerName: event.target.value })}
						/>
						<TextField
							size="small"
							label="Country code"
							inputProps={{ maxLength: 2 }}
							value={filters.hostCountry}
							onChange={(event) => setFilters({ ...filters, hostCountry: event.target.value })}
						/>
						<TextField
							size="small"
							label="Submitted-by member ID"
							value={filters.memberId}
							onChange={(event) => setFilters({ ...filters, memberId: event.target.value })}
						/>
						<FormControl size="small">
							<InputLabel>Featured</InputLabel>
							<Select
								label="Featured"
								value={filters.featured}
								onChange={(event) => setFilters({ ...filters, featured: event.target.value })}
							>
								<MenuItem value="ALL">All</MenuItem>
								<MenuItem value="YES">Featured</MenuItem>
								<MenuItem value="NO">Not featured</MenuItem>
							</Select>
						</FormControl>
						<Button variant="contained" onClick={applyFilters}>
							Apply
						</Button>
						<Button onClick={clearFilters}>Clear</Button>
					</div>
				</Stack>
				{queryError && <Alert severity="error">{queryError.message}</Alert>}
				{loading && !properties.length ? (
					<Typography className="scholarship-loading">Loading scholarship submissions…</Typography>
				) : (
					<PropertyPanelList properties={properties} onUpdate={update} />
				)}
				<TablePagination
					rowsPerPageOptions={[10, 20, 40, 60]}
					component="div"
					count={total}
					rowsPerPage={inquiry.limit}
					page={inquiry.page - 1}
					onPageChange={(_, page) => setInquiry({ ...inquiry, page: page + 1 })}
					onRowsPerPageChange={(event) => setInquiry({ ...inquiry, page: 1, limit: parseInt(event.target.value, 10) })}
				/>
			</div>
		</div>
	);
};

AdminProperties.defaultProps = {
	initialInquiry: { page: 1, limit: 10, sort: 'createdAt', direction: 'DESC', search: {} },
};
export default withAdminLayout(AdminProperties);

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});
