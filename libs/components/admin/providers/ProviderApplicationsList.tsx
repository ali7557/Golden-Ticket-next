import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { formatLocalizedDate, getIntlLocale } from '../../../i18n';
import {
	Alert,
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
import { BACKEND_STATIC_BASE_URL } from '../../../config';
import {
	ProviderOrganizationType,
	ProviderReviewAction,
	ProviderVerificationStatus,
} from '../../../enums/provider-profile.enum';
import { ProviderApplicationReviewInput, ProviderProfileAdmin } from '../../../types/provider/provider';

const organizationLabels: Record<ProviderOrganizationType, string> = {
	[ProviderOrganizationType.GOVERNMENT]: 'Government',
	[ProviderOrganizationType.UNIVERSITY]: 'University',
	[ProviderOrganizationType.FOUNDATION]: 'Foundation',
	[ProviderOrganizationType.NONPROFIT]: 'Nonprofit',
	[ProviderOrganizationType.PRIVATE_ORGANIZATION]: 'Private Organization',
	[ProviderOrganizationType.OTHER]: 'Other',
};

const statusLabels: Record<ProviderVerificationStatus, string> = {
	[ProviderVerificationStatus.PENDING]: 'Pending',
	[ProviderVerificationStatus.VERIFIED]: 'Verified',
	[ProviderVerificationStatus.REJECTED]: 'Rejected',
	[ProviderVerificationStatus.SUSPENDED]: 'Suspended',
};

const verificationDocumentPath = /^uploads\/provider-verification\/[A-Za-z0-9-]+\.(pdf|png|jpe?g)$/i;
const imageDocumentPath = /\.(png|jpe?g)$/i;
const providerLogoPath = /^uploads\/provider-logo\/[A-Za-z0-9-]+\.(png|jpe?g)$/i;
const mediaUrl = (path?: string) => {
	if (!path) return undefined;
	return `${BACKEND_STATIC_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
};
const logoUrl = (path?: string) => (path && providerLogoPath.test(path) ? mediaUrl(path) : undefined);
const documentUrl = (path: string) => (verificationDocumentPath.test(path) ? mediaUrl(path) : undefined);
const countryLabel = (code?: string, locale?: string) => {
	if (!code) return '—';
	try {
		return `${new Intl.DisplayNames([getIntlLocale(locale)], { type: 'region' }).of(code) ?? code} (${code})`;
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
	applications: ProviderProfileAdmin[];
	onReview: (input: ProviderApplicationReviewInput) => Promise<void>;
}

export const ProviderApplicationsList = ({ applications, onReview }: Props) => {
	const { t } = useTranslation('common');
	const { locale } = useRouter();
	const dateLabel = (value?: Date) => value ? formatLocalizedDate(value, locale) : '—';
	const [preview, setPreview] = useState<ProviderProfileAdmin | null>(null);
	const [rejecting, setRejecting] = useState<ProviderProfileAdmin | null>(null);
	const [suspending, setSuspending] = useState<ProviderProfileAdmin | null>(null);
	const [reason, setReason] = useState('');
	const [reasonError, setReasonError] = useState('');
	const [actionError, setActionError] = useState('');
	const [busy, setBusy] = useState(false);
	const documents = useMemo(
		() =>
			(preview?.verificationDocuments ?? []).map((path, index) => ({
				path,
				index,
				url: documentUrl(path),
				image: imageDocumentPath.test(path),
			})),
		[preview],
	);

	const runReview = async (application: ProviderProfileAdmin, action: ProviderReviewAction, rejectionReason?: string) => {
		setBusy(true);
		setActionError('');
		try {
			await onReview({ profileId: application._id, action, ...(rejectionReason ? { reason: rejectionReason } : {}) });
			setPreview(null);
			setRejecting(null);
			setSuspending(null);
		} catch (error: any) {
			setActionError(error.message ?? t('The provider review could not be completed.'));
		} finally {
			setBusy(false);
		}
	};

	const reject = async () => {
		if (!rejecting) return;
		const trimmedReason = reason.trim();
		if (!trimmedReason) {
			setReasonError(t('A rejection reason is required.'));
			return;
		}
		await runReview(rejecting, ProviderReviewAction.REJECT, trimmedReason);
		setReason('');
		setReasonError('');
	};

	const openReject = (application: ProviderProfileAdmin) => {
		setRejecting(application);
		setReason('');
		setReasonError('');
		setActionError('');
	};

	const actions = (application: ProviderProfileAdmin, showPreview = true) => (
		<Stack className="scholarship-row-actions" direction="row">
			{showPreview && <Button size="small" onClick={() => setPreview(application)}>{t('Preview')}</Button>}
			{[ProviderVerificationStatus.PENDING, ProviderVerificationStatus.REJECTED].includes(application.verificationStatus) && (
				<Button size="small" variant="contained" disabled={busy} onClick={() => void runReview(application, ProviderReviewAction.APPROVE)}>
					Approve
				</Button>
			)}
			{[ProviderVerificationStatus.PENDING, ProviderVerificationStatus.REJECTED].includes(application.verificationStatus) && (
				<Button size="small" color="error" disabled={busy} onClick={() => openReject(application)}>{t('Reject')}</Button>
			)}
			{application.verificationStatus === ProviderVerificationStatus.VERIFIED && (
				<Button size="small" color="warning" disabled={busy} onClick={() => { setSuspending(application); setActionError(''); }}>
					Suspend
				</Button>
			)}
		</Stack>
	);

	return (
		<>
			{actionError && !preview && !rejecting && !suspending && <Alert severity="error">{actionError}</Alert>}
			<TableContainer className="scholarship-review-table provider-applications-table">
				<Table size="small" sx={{ minWidth: 1050 }}>
					<TableHead>
						<TableRow>
							{['Organization', 'Type', 'Country', 'Official Email', 'Status', 'Submitted', 'Actions'].map((label) => (
								<TableCell key={label}>{t(label)}</TableCell>
							))}
						</TableRow>
					</TableHead>
					<TableBody>
						{!applications.length && (
							<TableRow><TableCell colSpan={7} align="center"><span className="no-data">{t('No provider applications found.')}</span></TableCell></TableRow>
						)}
						{applications.map((application) => (
							<TableRow hover key={application._id}>
								<TableCell>
									<Stack className="provider-applications-identity" direction="row" alignItems="center" gap={1.25}>
										<Avatar variant="rounded" src={logoUrl(application.organizationLogo)}>{application.organizationName.slice(0, 1)}</Avatar>
										<div><strong>{application.organizationName}</strong><Typography className="record-id">{application._id.slice(-8)}</Typography></div>
									</Stack>
								</TableCell>
								<TableCell>{organizationLabels[application.organizationType]}</TableCell>
				<TableCell>{countryLabel(application.country, locale)}</TableCell>
								<TableCell>{application.officialEmail}</TableCell>
								<TableCell><Chip className={`status-pill status-${application.verificationStatus.toLowerCase()}`} size="small" label={t(statusLabels[application.verificationStatus])} /></TableCell>
								<TableCell>{dateLabel(application.createdAt)}</TableCell>
								<TableCell>{actions(application)}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>

			<Dialog open={Boolean(preview)} onClose={() => !busy && setPreview(null)} fullWidth maxWidth="md" className="scholarship-review-dialog provider-applications-dialog">
				{preview && <>
					<DialogTitle>{preview.organizationName}</DialogTitle>
					<DialogContent dividers><Stack gap={2.25}>
						{actionError && <Alert severity="error">{actionError}</Alert>}
						<Stack className="provider-applications-dialog-identity" direction="row" alignItems="center" gap={2}>
							<Avatar variant="rounded" src={logoUrl(preview.organizationLogo)}>{preview.organizationName.slice(0, 1)}</Avatar>
							<div><Typography variant="h6">{preview.organizationName}</Typography><Typography>{organizationLabels[preview.organizationType]} · {countryLabel(preview.country, locale)}</Typography></div>
						</Stack>
						<div className="review-grid">
							{reviewField(t('Official email'), preview.officialEmail)}
							{reviewField(t('Status'), t(statusLabels[preview.verificationStatus]))}
							{reviewField(t('Contact person'), preview.contactPersonName)}
							{reviewField(t('Contact title'), preview.contactPersonTitle)}
							{reviewField(t('Contact phone'), preview.contactPhone)}
							{reviewField(t('Member ID'), preview.memberId)}
							{reviewField(t('Submitted'), dateLabel(preview.createdAt))}
							{reviewField(t('Reviewed'), dateLabel(preview.reviewedAt))}
							{reviewField(t('Reviewed by'), preview.reviewedByMemberId)}
							{reviewField(t('Review reason'), preview.rejectionReason)}
						</div>
						<Button component="a" href={preview.officialWebsite} target="_blank" rel="noopener noreferrer" endIcon={<OpenInNewIcon />}>Official website</Button>
						<Divider />
						<div><Typography variant="subtitle2">Organization description</Typography><Typography className="provider-applications-description">{preview.organizationDescription || 'No description provided.'}</Typography></div>
						<div><Typography variant="subtitle2">Verification documents</Typography>
							<div className="provider-applications-documents">
								{documents.map((document) => document.url ? (
									<a href={document.url} target="_blank" rel="noopener noreferrer" key={document.path}>
										{document.image && <Box component="img" src={document.url} alt="" />}
										<span>Document {document.index + 1}<OpenInNewIcon /></span>
									</a>
								) : <span className="provider-applications-invalid-document" key={document.path}>Document {document.index + 1} unavailable</span>)}
								{!documents.length && <Typography>No verification documents were returned.</Typography>}
							</div>
						</div>
					</Stack></DialogContent>
					<DialogActions><Button disabled={busy} onClick={() => setPreview(null)}>{t('Close')}</Button>{actions(preview, false)}</DialogActions>
				</>}
			</Dialog>

			<Dialog open={Boolean(rejecting)} onClose={() => !busy && setRejecting(null)} fullWidth maxWidth="sm">
				<DialogTitle>{t('Reject provider application')}</DialogTitle>
				<DialogContent><Typography mb={2}>{t('Give the organization a clear reason for rejection.')}</Typography>{actionError && <Alert severity="error">{actionError}</Alert>}<TextField autoFocus multiline minRows={4} fullWidth value={reason} error={Boolean(reasonError)} helperText={reasonError} onChange={(event) => { setReason(event.target.value); setReasonError(''); }} /></DialogContent>
				<DialogActions><Button disabled={busy} onClick={() => setRejecting(null)}>{t('Cancel')}</Button><Button disabled={busy} color="error" variant="contained" onClick={() => void reject()}>Reject</Button></DialogActions>
			</Dialog>

			<Dialog open={Boolean(suspending)} onClose={() => !busy && setSuspending(null)} fullWidth maxWidth="sm">
				<DialogTitle>{t('Suspend provider')}</DialogTitle>
				<DialogContent><Typography>Suspending this verified provider removes its publishing role through the backend. Existing scholarship ownership is not changed.</Typography>{actionError && <Alert severity="error" sx={{ mt: 2 }}>{actionError}</Alert>}</DialogContent>
				<DialogActions><Button disabled={busy} onClick={() => setSuspending(null)}>Cancel</Button><Button disabled={busy} color="warning" variant="contained" onClick={() => suspending && void runReview(suspending, ProviderReviewAction.SUSPEND)}>{t('Suspend')}</Button></DialogActions>
			</Dialog>
		</>
	);
};
