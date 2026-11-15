import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';
import { formatLocalizedDate, getIntlLocale } from '../../../i18n';
import {
	Alert,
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
import { MentorReviewAction, MentorStatus, MentorVerificationStatus } from '../../../enums/mentor.enum';
import { MentorApplicationReviewInput } from '../../../types/mentor/mentor.input';
import { MentorProfileAdmin } from '../../../types/mentor/mentor';

const statusLabels: Record<MentorVerificationStatus, string> = {
	[MentorVerificationStatus.DRAFT]: 'Draft',
	[MentorVerificationStatus.PENDING]: 'Pending',
	[MentorVerificationStatus.VERIFIED]: 'Verified',
	[MentorVerificationStatus.REJECTED]: 'Rejected',
	[MentorVerificationStatus.SUSPENDED]: 'Suspended',
};

const mentorStatusLabels: Record<MentorStatus, string> = {
	[MentorStatus.INACTIVE]: 'Inactive',
	[MentorStatus.ACTIVE]: 'Active',
};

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
	applications: MentorProfileAdmin[];
	onReview: (input: MentorApplicationReviewInput) => Promise<void>;
}

export const MentorApplicationsList = ({ applications, onReview }: Props) => {
	const { t } = useTranslation('common');
	const { locale } = useRouter();
	const dateLabel = (value?: Date) => value ? formatLocalizedDate(value, locale) : '—';
	const [preview, setPreview] = useState<MentorProfileAdmin | null>(null);
	const [rejecting, setRejecting] = useState<MentorProfileAdmin | null>(null);
	const [suspending, setSuspending] = useState<MentorProfileAdmin | null>(null);
	const [reason, setReason] = useState('');
	const [reasonError, setReasonError] = useState('');
	const [actionError, setActionError] = useState('');
	const [busy, setBusy] = useState(false);

	const runReview = async (application: MentorProfileAdmin, action: MentorReviewAction, rejectionReason?: string) => {
		setBusy(true);
		setActionError('');
		try {
			await onReview({ profileId: application._id, action, ...(rejectionReason ? { reason: rejectionReason } : {}) });
			setPreview(null);
			setRejecting(null);
			setSuspending(null);
		} catch (error: any) {
			setActionError(error.message || 'The mentor application could not be reviewed.');
		} finally {
			setBusy(false);
		}
	};

	const openReject = (application: MentorProfileAdmin) => {
		setPreview(null);
		setRejecting(application);
		setReason('');
		setReasonError('');
		setActionError('');
	};

	const reject = async () => {
		if (!rejecting) return;
		const trimmedReason = reason.trim();
		if (!trimmedReason) {
			setReasonError(t('A rejection reason is required.'));
			return;
		}
		await runReview(rejecting, MentorReviewAction.REJECT, trimmedReason);
	};

	const openSuspend = (application: MentorProfileAdmin) => {
		setPreview(null);
		setSuspending(application);
		setActionError('');
	};

	const actions = (application: MentorProfileAdmin, showPreview = true) => (
		<Stack className="scholarship-row-actions" direction="row">
			{showPreview && <Button size="small" onClick={() => { setActionError(''); setPreview(application); }}>{t('Preview')}</Button>}
			{application.verificationStatus === MentorVerificationStatus.PENDING && (
				<Button size="small" variant="contained" disabled={busy} onClick={() => void runReview(application, MentorReviewAction.APPROVE)}>{t('Approve')}</Button>
			)}
			{application.verificationStatus === MentorVerificationStatus.PENDING && (
				<Button size="small" color="error" disabled={busy} onClick={() => openReject(application)}>{t('Reject')}</Button>
			)}
			{application.verificationStatus === MentorVerificationStatus.VERIFIED && (
				<Button size="small" color="warning" disabled={busy} onClick={() => openSuspend(application)}>{t('Suspend')}</Button>
			)}
		</Stack>
	);

	return (
		<>
			{actionError && !preview && !rejecting && !suspending && <Alert severity="error">{actionError}</Alert>}
			<TableContainer className="scholarship-review-table mentor-applications-table">
				<Table size="small" sx={{ minWidth: 1100 }}>
					<TableHead><TableRow>
						{['Mentor', 'Home Country', 'Expertise', 'Availability', 'Status', 'Submitted', 'Actions'].map((label) => <TableCell key={label}>{t(label)}</TableCell>)}
					</TableRow></TableHead>
					<TableBody>
						{!applications.length && <TableRow><TableCell colSpan={7} align="center"><span className="no-data">{t('No mentor applications found.')}</span></TableCell></TableRow>}
						{applications.map((application) => (
							<TableRow hover key={application._id}>
								<TableCell><strong>Member {application.memberId.slice(-8)}</strong><Typography className="record-id">Profile {application._id.slice(-8)}</Typography></TableCell>
			<TableCell>{countryLabel(application.homeCountry, locale)}</TableCell>
								<TableCell>{application.expertise?.join(', ') || '—'}</TableCell>
								<TableCell>{application.availableForMentoring ? 'Available' : 'Unavailable'}</TableCell>
								<TableCell><Chip className={`status-pill status-${application.verificationStatus.toLowerCase()}`} size="small" label={t(statusLabels[application.verificationStatus])} /></TableCell>
								<TableCell>{dateLabel(application.createdAt)}</TableCell>
								<TableCell>{actions(application)}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>

			<Dialog open={Boolean(preview)} onClose={() => !busy && setPreview(null)} fullWidth maxWidth="md" className="scholarship-review-dialog mentor-applications-dialog">
				{preview && <>
					<DialogTitle>{t('Mentor Applications')}</DialogTitle>
					<DialogContent dividers><Stack gap={2.25}>
						{actionError && <Alert severity="error">{actionError}</Alert>}
						<div className="review-grid">
							{reviewField('Member ID', preview.memberId)}
							{reviewField('Profile ID', preview._id)}
							{reviewField('Home country', countryLabel(preview.homeCountry, locale))}
							{reviewField('Availability', preview.availableForMentoring ? t('Available for mentoring') : t('Currently unavailable'))}
							{reviewField('Verification status', statusLabels[preview.verificationStatus])}
							{reviewField('Mentor status', mentorStatusLabels[preview.mentorStatus])}
							{reviewField('Submitted', dateLabel(preview.createdAt))}
							{reviewField('Reviewed', dateLabel(preview.reviewedAt))}
							{reviewField('Reviewed by', preview.reviewedByMemberId)}
							{reviewField('Rejection reason', preview.rejectionReason)}
						</div>
						<Divider />
						<div><Typography variant="subtitle2">Expertise</Typography><Typography>{preview.expertise?.join(', ') || t('No expertise provided.')}</Typography></div>
						<div><Typography variant="subtitle2">Languages</Typography><Typography>{preview.languages?.join(', ') || t('No languages provided.')}</Typography></div>
						<div><Typography variant="subtitle2">Biography</Typography><Typography sx={{ whiteSpace: 'pre-wrap' }}>{preview.biography || t('No biography provided.')}</Typography></div>
					</Stack></DialogContent>
					<DialogActions><Button disabled={busy} onClick={() => setPreview(null)}>{t('Close')}</Button>{actions(preview, false)}</DialogActions>
				</>}
			</Dialog>

			<Dialog open={Boolean(rejecting)} onClose={() => !busy && setRejecting(null)} fullWidth maxWidth="sm">
				<DialogTitle>{t('Reject mentor application')}</DialogTitle>
				<DialogContent><Typography mb={2}>{t('Give the mentor applicant a clear reason for rejection.')}</Typography>{actionError && <Alert severity="error">{actionError}</Alert>}<TextField autoFocus multiline minRows={4} fullWidth value={reason} error={Boolean(reasonError)} helperText={reasonError} onChange={(event) => { setReason(event.target.value); setReasonError(''); }} /></DialogContent>
				<DialogActions><Button disabled={busy} onClick={() => setRejecting(null)}>{t('Cancel')}</Button><Button disabled={busy} color="error" variant="contained" onClick={() => void reject()}>Reject</Button></DialogActions>
			</Dialog>

			<Dialog open={Boolean(suspending)} onClose={() => !busy && setSuspending(null)} fullWidth maxWidth="sm">
				<DialogTitle>{t('Suspend mentor')}</DialogTitle>
				<DialogContent><Typography>Suspending this verified mentor makes the profile inactive and locks scholarship experience management. The member account role remains unchanged.</Typography>{actionError && <Alert severity="error" sx={{ mt: 2 }}>{actionError}</Alert>}</DialogContent>
				<DialogActions><Button disabled={busy} onClick={() => setSuspending(null)}>Cancel</Button><Button disabled={busy} color="warning" variant="contained" onClick={() => suspending && void runReview(suspending, MentorReviewAction.SUSPEND)}>Suspend</Button></DialogActions>
			</Dialog>
		</>
	);
};
