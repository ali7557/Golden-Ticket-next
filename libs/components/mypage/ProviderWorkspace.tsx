import React, { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Alert, Autocomplete, Button, Chip, CircularProgress, MenuItem, Stack, TextField } from '@mui/material';
import { BusinessOutlined, CloudUploadOutlined } from '@mui/icons-material';
import axios from 'axios';
import { APPLY_FOR_PROVIDER, UPDATE_MY_PROVIDER_APPLICATION } from '../../../apollo/user/mutation';
import { GET_MY_PROVIDER_APPLICATION } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { getJwtToken } from '../../auth';
import { BACKEND_STATIC_BASE_URL } from '../../config';
import { COUNTRY_CODES, isCountryCode } from '../../constants/countries';
import { MemberType } from '../../enums/member.enum';
import { ProviderOrganizationType, ProviderVerificationStatus } from '../../enums/provider-profile.enum';
import { ProviderApplicationInput, ProviderProfile } from '../../types/provider/provider';
import { isNoDataFoundError } from '../../utils';

type FormState = Omit<ProviderApplicationInput, 'organizationType' | 'verificationDocuments'> & {
	organizationType: ProviderOrganizationType | '';
	verificationDocuments: string[];
};
type UploadedDocument = { name: string; path: string };

const emptyForm: FormState = {
	organizationName: '', organizationType: '', officialWebsite: '', country: '', officialEmail: '',
	organizationDescription: '', contactPersonName: '', contactPersonTitle: '', contactPhone: '',
	organizationLogo: '', verificationDocuments: [],
};
const organizationLabels: Record<ProviderOrganizationType, string> = {
	GOVERNMENT: 'Government', UNIVERSITY: 'University', FOUNDATION: 'Foundation', NONPROFIT: 'Nonprofit',
	PRIVATE_ORGANIZATION: 'Private Organization', OTHER: 'Other',
};
const statusLabels: Record<ProviderVerificationStatus, string> = {
	PENDING: 'Pending Review', VERIFIED: 'Verified', REJECTED: 'Rejected', SUSPENDED: 'Suspended',
};
const regionNames = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
const countryLabel = (code: string) => `${regionNames?.of(code) ?? code} (${code})`;
const mediaUrl = (path: string) => /^https?:\/\//i.test(path) ? path : `${BACKEND_STATIC_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const validateFile = (file: File, logo = false) => {
	if (file.size > MAX_FILE_SIZE) return `${file.name} exceeds the 5 MB limit.`;
	const extension = file.name.toLowerCase().match(/\.([^.]+)$/)?.[1];
	const allowed = logo
		? { png: ['image/png'], jpg: ['image/jpeg', 'image/jpg'], jpeg: ['image/jpeg', 'image/jpg'] }
		: { pdf: ['application/pdf'], png: ['image/png'], jpg: ['image/jpeg', 'image/jpg'], jpeg: ['image/jpeg', 'image/jpg'] };
	if (!extension || !(extension in allowed) || !(allowed[extension as keyof typeof allowed] as string[]).includes(file.type)) {
		return `${file.name} has an unsupported or mismatched file type.`;
	}
	return '';
};

const ProviderWorkspace = () => {
	const user = useReactiveVar(userVar);
	const [form, setForm] = useState<FormState>(emptyForm);
	const [documents, setDocuments] = useState<UploadedDocument[]>([]);
	const [editing, setEditing] = useState(false);
	const [message, setMessage] = useState<{ severity: 'success' | 'error'; text: string } | null>(null);
	const [uploadingDocuments, setUploadingDocuments] = useState(false);
	const [uploadingLogo, setUploadingLogo] = useState(false);
	const documentInput = useRef<HTMLInputElement>(null);
	const logoInput = useRef<HTMLInputElement>(null);
	const query = useQuery<{ getMyProviderApplication: ProviderProfile }>(GET_MY_PROVIDER_APPLICATION, {
		skip: !user._id, fetchPolicy: 'network-only', errorPolicy: 'all', context: { allowNoDataFound: true },
	});
	const profile = query.data?.getMyProviderApplication;
	const profileMissing = !profile && isNoDataFoundError(query.error);
	const [apply, applyState] = useMutation(APPLY_FOR_PROVIDER);
	const [update, updateState] = useMutation(UPDATE_MY_PROVIDER_APPLICATION);

	useEffect(() => {
		if (!profile) return;
		setForm({
			organizationName: profile.organizationName, organizationType: profile.organizationType,
			officialWebsite: profile.officialWebsite, country: profile.country, officialEmail: profile.officialEmail,
			organizationDescription: profile.organizationDescription ?? '', contactPersonName: profile.contactPersonName ?? '',
			contactPersonTitle: profile.contactPersonTitle ?? '', contactPhone: profile.contactPhone ?? '',
			organizationLogo: profile.organizationLogo ?? '', verificationDocuments: [],
		});
		setDocuments([]);
	}, [profile?._id, profile?.updatedAt]);

	const upload = async (files: File[], target: 'provider-logo' | 'provider-verification') => {
		const logo = target === 'provider-logo';
		if (!files.length) return;
		if (logo && files.length !== 1) return setMessage({ severity: 'error', text: 'Choose one logo file.' });
		if (!logo && documents.length + files.length > 10) return setMessage({ severity: 'error', text: 'Upload no more than 10 verification documents.' });
		const error = files.map((file) => validateFile(file, logo)).find(Boolean);
		if (error) return setMessage({ severity: 'error', text: error });
		logo ? setUploadingLogo(true) : setUploadingDocuments(true);
		setMessage(null);
		try {
			const body = new FormData();
			body.append('operations', JSON.stringify(logo
				? { query: 'mutation ImageUploader($file: Upload!, $target: String!) { imageUploader(file: $file, target: $target) }', variables: { file: null, target } }
				: { query: 'mutation ImagesUploader($files: [Upload!]!, $target: String!) { imagesUploader(files: $files, target: $target) }', variables: { files: files.map(() => null), target } }));
			body.append('map', JSON.stringify(logo ? { 0: ['variables.file'] } : Object.fromEntries(files.map((_, index) => [index, [`variables.files.${index}`]]))));
			files.forEach((file, index) => body.append(String(index), file));
			const response = await axios.post(process.env.NEXT_PUBLIC_API_GRAPHQL_URL!, body, { headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${getJwtToken()}` } });
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message);
			if (logo) setForm((current) => ({ ...current, organizationLogo: response.data.data.imageUploader }));
			else {
				const paths: string[] = response.data.data.imagesUploader;
				setDocuments((current) => [...current, ...paths.map((path, index) => ({ path, name: files[index].name }))]);
				setForm((current) => ({ ...current, verificationDocuments: [...current.verificationDocuments, ...paths] }));
			}
		} catch (error: any) { setMessage({ severity: 'error', text: error.message ?? 'Upload failed.' }); }
		finally { logo ? setUploadingLogo(false) : setUploadingDocuments(false); }
	};

	const chooseDocuments = (event: ChangeEvent<HTMLInputElement>) => { void upload(Array.from(event.target.files ?? []), 'provider-verification'); event.target.value = ''; };
	const chooseLogo = (event: ChangeEvent<HTMLInputElement>) => { void upload(Array.from(event.target.files ?? []), 'provider-logo'); event.target.value = ''; };
	const removeDocument = (path: string) => {
		setDocuments((current) => current.filter((document) => document.path !== path));
		setForm((current) => ({ ...current, verificationDocuments: current.verificationDocuments.filter((value) => value !== path) }));
	};
	const submit = async () => {
		setMessage(null);
		const input = {
			...form, organizationName: form.organizationName.trim(), officialWebsite: form.officialWebsite.trim(),
			country: form.country.trim().toUpperCase(), officialEmail: form.officialEmail.trim(),
			organizationDescription: form.organizationDescription?.trim() || undefined,
			contactPersonName: form.contactPersonName?.trim() || undefined, contactPersonTitle: form.contactPersonTitle?.trim() || undefined,
			contactPhone: form.contactPhone?.trim() || undefined, organizationLogo: form.organizationLogo || undefined,
		};
		const validation = !input.organizationName ? 'Organization name is required.'
			: !input.organizationType ? 'Organization type is required.'
			: !/^https:\/\/[^\s]+$/i.test(input.officialWebsite) ? 'Official website must be a valid HTTPS URL.'
			: !isCountryCode(input.country) ? 'Select a valid country.'
			: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.officialEmail) ? 'Enter a valid official email.'
			: input.verificationDocuments.length < 1 || input.verificationDocuments.length > 10 ? 'Upload 1–10 verification documents.'
			: (input.organizationDescription?.length ?? 0) > 2000 ? 'Description cannot exceed 2,000 characters.'
			: (input.contactPersonName?.length ?? 0) > 160 ? 'Contact name cannot exceed 160 characters.'
			: (input.contactPersonTitle?.length ?? 0) > 160 ? 'Contact title cannot exceed 160 characters.'
			: (input.contactPhone?.length ?? 0) > 50 ? 'Contact phone cannot exceed 50 characters.' : '';
		if (validation) return setMessage({ severity: 'error', text: validation });
		try {
			if (profile) await update({ variables: { input } }); else await apply({ variables: { input } });
			await query.refetch();
			setEditing(false);
			setDocuments([]);
			setMessage({ severity: 'success', text: 'Your provider application is pending review.' });
		} catch (error: any) { setMessage({ severity: 'error', text: error.message }); }
	};

	if (query.loading) return <div className="mentor-loading"><CircularProgress size={28} /><span>Loading provider application…</span></div>;
	if (!profile && query.error && !profileMissing) return <Alert severity="error" action={<Button onClick={() => query.refetch()}>Retry</Button>}>{query.error.message}</Alert>;
	if (!profile && user.memberType === MemberType.AGENT) return <Alert severity="info">Publishing access is already enabled for this account. A provider application will not be created automatically.</Alert>;
	if (!profile && user.memberType === MemberType.ADMIN) return <Alert severity="info">Provider applications are unavailable for administrator accounts.</Alert>;
	if (!profile && !editing) return <section className="mentor-onboarding-empty provider-introduction">
		<div className="mentor-empty-icon"><BusinessOutlined /></div><span className="mentor-kicker">ORGANIZATION / PROVIDER</span>
		<h2>Represent an Organization</h2><p>Apply on behalf of a university, foundation, government body, nonprofit, or other scholarship provider.</p>
		<Button variant="contained" onClick={() => setEditing(true)}>Apply as an Organization</Button>
	</section>;

	const canEdit = profile?.verificationStatus === ProviderVerificationStatus.PENDING || profile?.verificationStatus === ProviderVerificationStatus.REJECTED;
	if (profile && !editing) return <section className="mentor-editor-card provider-workspace provider-summary">
		<header><div><span><BusinessOutlined /></span><div><h3>{profile.organizationName}</h3><p>{organizationLabels[profile.organizationType]} · {countryLabel(profile.country)}</p></div></div><Chip className={`provider-status provider-status-${profile.verificationStatus.toLowerCase()}`} label={statusLabels[profile.verificationStatus]} /></header>
		{profile.organizationLogo && <img className="provider-logo-preview" src={mediaUrl(profile.organizationLogo)} alt={`${profile.organizationName} logo`} />}
		<div className="provider-summary-grid"><span><strong>Official website</strong><a href={profile.officialWebsite} target="_blank" rel="noreferrer">{profile.officialWebsite}</a></span><span><strong>Official email</strong>{profile.officialEmail}</span>{profile.organizationDescription && <span className="provider-summary-wide"><strong>About</strong>{profile.organizationDescription}</span>}</div>
		{profile.verificationStatus === ProviderVerificationStatus.PENDING && <Alert severity="info">Your application is awaiting review.</Alert>}
		{profile.verificationStatus === ProviderVerificationStatus.VERIFIED && <Alert severity="success">Your organization has been approved. Sign out and sign back in to activate scholarship publishing access.</Alert>}
		{profile.verificationStatus === ProviderVerificationStatus.REJECTED && <Alert severity="error">{profile.rejectionReason || 'The application was not approved. Review the details and resubmit.'}</Alert>}
		{profile.verificationStatus === ProviderVerificationStatus.SUSPENDED && <Alert severity="warning">Your organization’s publishing access has been suspended. Sign out and sign back in to refresh your account permissions.</Alert>}
		{canEdit && <Button variant="outlined" onClick={() => setEditing(true)}>{profile.verificationStatus === ProviderVerificationStatus.REJECTED ? 'Edit & Resubmit' : 'Edit Application'}</Button>}
	</section>;

	return <section className="mentor-editor-card provider-workspace provider-form">
		<header><div><span><BusinessOutlined /></span><div><h3>{profile ? 'Update Provider Application' : 'Apply as an Organization'}</h3><p>Submit your organization details for verification.</p></div></div></header>
		{profile && <Alert severity="info">Previously submitted documents are not available here. Upload at least one new verification document whenever you resubmit.</Alert>}
		{message && <Alert severity={message.severity}>{message.text}</Alert>}
		<div className="mentor-form-grid">
			<TextField required label="Organization Name" value={form.organizationName} onChange={(e) => setForm({ ...form, organizationName: e.target.value })} />
			<TextField select required label="Organization Type" value={form.organizationType} onChange={(e) => setForm({ ...form, organizationType: e.target.value as ProviderOrganizationType })}>{Object.values(ProviderOrganizationType).map((value) => <MenuItem key={value} value={value}>{organizationLabels[value]}</MenuItem>)}</TextField>
			<TextField required label="HTTPS Official Website" value={form.officialWebsite} onChange={(e) => setForm({ ...form, officialWebsite: e.target.value })} />
			<TextField required type="email" label="Official Email" value={form.officialEmail} onChange={(e) => setForm({ ...form, officialEmail: e.target.value })} />
			<Autocomplete options={Array.from(COUNTRY_CODES)} value={form.country || null} onChange={(_, value) => setForm({ ...form, country: value ?? '' })} getOptionLabel={countryLabel} renderInput={(params) => <TextField {...params} required label="Country" />} />
			<TextField label="Contact Phone" value={form.contactPhone} inputProps={{ maxLength: 50 }} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
			<TextField label="Contact Person Name" value={form.contactPersonName} inputProps={{ maxLength: 160 }} onChange={(e) => setForm({ ...form, contactPersonName: e.target.value })} />
			<TextField label="Contact Person Title" value={form.contactPersonTitle} inputProps={{ maxLength: 160 }} onChange={(e) => setForm({ ...form, contactPersonTitle: e.target.value })} />
			<TextField className="mentor-full-field" multiline minRows={4} label="Organization Description" value={form.organizationDescription} helperText={`${form.organizationDescription?.length ?? 0}/2000 characters`} inputProps={{ maxLength: 2000 }} onChange={(e) => setForm({ ...form, organizationDescription: e.target.value })} />
		</div>
		<div className="provider-upload-grid">
			<div><strong>Organization logo (optional)</strong><span>One PNG, JPG, or JPEG file, up to 5 MB.</span><input ref={logoInput} hidden type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" onChange={chooseLogo} /><Button variant="outlined" startIcon={<CloudUploadOutlined />} disabled={uploadingLogo} onClick={() => logoInput.current?.click()}>{uploadingLogo ? 'Uploading…' : 'Upload Logo'}</Button>{form.organizationLogo && <div className="provider-logo-control"><img src={mediaUrl(form.organizationLogo)} alt="Organization logo preview" /><Button size="small" onClick={() => setForm({ ...form, organizationLogo: '' })}>Remove</Button></div>}</div>
			<div><strong>Verification documents *</strong><span>Upload 1–10 PDF, PNG, JPG, or JPEG files, up to 5 MB each.</span><input ref={documentInput} hidden multiple type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={chooseDocuments} /><Button variant="outlined" startIcon={<CloudUploadOutlined />} disabled={uploadingDocuments || documents.length >= 10} onClick={() => documentInput.current?.click()}>{uploadingDocuments ? 'Uploading…' : 'Upload Documents'}</Button><div className="provider-document-list">{documents.map((document) => <Chip key={document.path} label={document.name} onDelete={() => removeDocument(document.path)} />)}</div></div>
		</div>
		<Stack className="provider-actions" direction="row" gap={1}>{profile && <Button onClick={() => setEditing(false)}>Cancel</Button>}<Button variant="contained" disabled={applyState.loading || updateState.loading || uploadingDocuments || uploadingLogo} onClick={submit}>{applyState.loading || updateState.loading ? 'Submitting…' : profile ? 'Save & Resubmit' : 'Submit Application'}</Button></Stack>
	</section>;
};

export default ProviderWorkspace;
