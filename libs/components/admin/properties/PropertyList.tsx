import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { formatLocalizedDate, getIntlLocale } from '../../../i18n';
import {
	Avatar,
	Box,
	Button,
	Chip,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	Divider,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TextField,
	Typography,
} from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Property } from '../../../types/property/property';
import { ScholarshipStatus } from '../../../enums/property.enum';

const apiOrigin = process.env.NEXT_PUBLIC_API_GRAPHQL_URL?.replace(/\/graphql\/?$/, '').replace(/\/$/, '') ?? '';
const imageUrl = (path?: string) => (path && apiOrigin ? `${apiOrigin}/${path.replace(/^\/+/, '')}` : undefined);
const titleCase = (value?: string) =>
	value
		? value
				.toLowerCase()
				.replace(/_/g, ' ')
				.replace(/\b\w/g, (letter) => letter.toUpperCase())
		: '—';
const countryName = (code?: string, locale?: string) => {
	if (!code) return '—';
	try {
		const flag = String.fromCodePoint(...code.toUpperCase().split('').map((letter) => 127397 + letter.charCodeAt(0)));
		return `${flag} ${new Intl.DisplayNames([getIntlLocale(locale)], { type: 'region' }).of(code) ?? code} / ${code}`;
	} catch {
		return code;
	}
};
const reviewField = (label: string, value?: string) => (
	<div>
		<b>{label}</b>
		<span>{value || '—'}</span>
	</div>
);

interface Props {
	properties: Property[];
	onUpdate: (input: {
		_id: string;
		publicationStatus?: ScholarshipStatus;
		adminReviewNote?: string;
		featured?: boolean;
		applicationDeadline?: Date | string;
	}) => Promise<void>;
}

export const PropertyPanelList = ({ properties, onUpdate }: Props) => {
	const { t } = useTranslation('common');
	const { locale } = useRouter();
	const dateLabel = (value?: Date | string) => value ? formatLocalizedDate(value, locale) : '—';
	const [review, setReview] = useState<Property | null>(null);
	const [rejecting, setRejecting] = useState<Property | null>(null);
	const [reason, setReason] = useState('');
	const [reasonError, setReasonError] = useState('');
	const [busy, setBusy] = useState(false);
	const reviewImages = useMemo(
		() => (review?.scholarshipImages?.map(imageUrl).filter(Boolean) as string[]) ?? [],
		[review],
	);

	const update = async (property: Property, publicationStatus?: ScholarshipStatus, extra = {}) => {
		setBusy(true);
		try {
			await onUpdate({ _id: property._id, publicationStatus, ...extra });
			setReview(null);
		} finally {
			setBusy(false);
		}
	};
	const reject = async () => {
		if (!rejecting) return;
		if (!reason.trim()) return setReasonError('A review reason is required.');
		await update(rejecting, ScholarshipStatus.REJECTED, { adminReviewNote: reason.trim() });
		setRejecting(null);
		setReason('');
		setReasonError('');
	};

	const actions = (property: Property, showPreview = true) => {
		const status = property.publicationStatus;
		return (
			<Stack className="scholarship-row-actions" direction="row">
				{showPreview && (
					<Button size="small" onClick={() => setReview(property)}>
						Preview
					</Button>
				)}
				{status === ScholarshipStatus.PENDING_REVIEW && (
					<Button size="small" variant="contained" onClick={() => update(property, ScholarshipStatus.PUBLISHED)}>
						Publish
					</Button>
				)}
				{status === ScholarshipStatus.PENDING_REVIEW && (
					<Button
						size="small"
						color="error"
						onClick={() => {
							setRejecting(property);
							setReason('');
							setReasonError('');
						}}
					>
						Reject
					</Button>
				)}
				{status === ScholarshipStatus.PUBLISHED && (
					<Button size="small" onClick={() => update(property, ScholarshipStatus.ARCHIVED)}>
						Archive
					</Button>
				)}
			</Stack>
		);
	};

	return (
		<>
			<TableContainer className="scholarship-review-table">
				<Table size="small" sx={{ minWidth: 1320 }}>
					<TableHead>
						<TableRow>
							{[
								'ID',
								'Scholarship',
								'Provider',
								'Country',
								'Degree Level',
								'Funding',
								'Submitted By',
								'Deadline',
								'Status',
								'Updated',
								'Actions',
							].map((label) => (
								<TableCell key={label}>{label}</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{!properties.length && (
							<TableRow>
								<TableCell colSpan={11} align="center">
									<span className="no-data">No scholarship submissions found.</span>
								</TableCell>
							</TableRow>
						)}
						{properties.map((property) => (
							<TableRow hover key={property._id}>
								<TableCell>
									<Typography className="record-id">{property._id.slice(-8)}</Typography>
								</TableCell>
								<TableCell>
									<Stack direction="row" alignItems="center" gap={1.25}>
										<Avatar variant="rounded" src={imageUrl(property.scholarshipImages?.[0])} />
										<div>
											<strong>{property.scholarshipTitle ?? '—'}</strong>
											{property.featured && <Chip size="small" label="Featured" />}
										</div>
									</Stack>
								</TableCell>
								<TableCell>{property.providerName ?? '—'}</TableCell>
				<TableCell>{countryName(property.hostCountry, locale)}</TableCell>
								<TableCell>{property.degreeLevels?.map(titleCase).join(', ') || '—'}</TableCell>
								<TableCell>{titleCase(property.fundingCoverage)}</TableCell>
								<TableCell>{property.memberData?.memberNick || property.memberData?.memberFullName || '—'}</TableCell>
								<TableCell>{dateLabel(property.applicationDeadline)}</TableCell>
								<TableCell>
									<Chip
										className={`status-pill status-${property.publicationStatus?.toLowerCase()}`}
										size="small"
										label={titleCase(property.publicationStatus)}
									/>
								</TableCell>
								<TableCell>{dateLabel(property.updatedAt)}</TableCell>
								<TableCell>{actions(property)}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>

			<Dialog
				open={Boolean(review)}
				onClose={() => setReview(null)}
				fullWidth
				maxWidth="md"
				className="scholarship-review-dialog"
			>
				{review && (
					<>
						<DialogTitle>{review.scholarshipTitle ?? 'Scholarship Review'}</DialogTitle>
						<DialogContent dividers>
							<Stack gap={2}>
								<Stack direction="row" flexWrap="wrap" gap={1}>
									{reviewImages.map((src, index) => (
										<Box
											component="img"
											key={src}
											src={src}
											alt={`Scholarship ${index + 1}`}
											className="review-image"
										/>
									))}
								</Stack>
								<div className="review-grid">
									{reviewField('Provider', review.providerName)}
							{reviewField('Country', countryName(review.hostCountry, locale))}
									{reviewField('Degree levels', review.degreeLevels?.map(titleCase).join(', '))}
									{reviewField('Type', titleCase(review.scholarshipType))}
									{reviewField('Funding', titleCase(review.fundingCoverage))}
									{reviewField('Deadline', dateLabel(review.applicationDeadline))}
									{reviewField('Fields of study', review.fieldOfStudy?.join(', '))}
									{reviewField('Language', review.languageRequirement)}
									{reviewField('Eligible nationalities', review.eligibleNationalities?.join(', '))}
									{reviewField('Submitted by', review.memberData?.memberNick || review.memberData?.memberFullName)}
									{reviewField('Status', titleCase(review.publicationStatus))}
									{reviewField('Review note', review.adminReviewNote)}
								</div>
								<Divider />
								<Typography sx={{ whiteSpace: 'pre-wrap' }}>{review.description ?? '—'}</Typography>
								{review.officialApplicationUrl && (
									<Button
										component="a"
										href={review.officialApplicationUrl}
										target="_blank"
										rel="noopener noreferrer"
										endIcon={<OpenInNewIcon />}
									>
										Official application page
									</Button>
								)}
							</Stack>
						</DialogContent>
						<DialogActions>
							<Button onClick={() => setReview(null)}>Close</Button>
							{actions(review, false)}
						</DialogActions>
					</>
				)}
			</Dialog>

			<Dialog open={Boolean(rejecting)} onClose={() => !busy && setRejecting(null)} fullWidth maxWidth="sm">
				<DialogTitle>Reject scholarship</DialogTitle>
				<DialogContent>
					<Typography mb={2}>Give the scholarship submitter a clear reason for rejection.</Typography>
					<TextField
						autoFocus
						multiline
						minRows={4}
						fullWidth
						value={reason}
						error={Boolean(reasonError)}
						helperText={reasonError}
						onChange={(event) => {
							setReason(event.target.value);
							setReasonError('');
						}}
					/>
				</DialogContent>
				<DialogActions>
					<Button disabled={busy} onClick={() => setRejecting(null)}>
						Cancel
					</Button>
					<Button disabled={busy} color="error" variant="contained" onClick={reject}>
						Reject
					</Button>
				</DialogActions>
			</Dialog>
		</>
	);
};
