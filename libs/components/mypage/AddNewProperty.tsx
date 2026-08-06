import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Autocomplete, Button, CircularProgress, LinearProgress, Stack, TextField, Typography } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import axios from 'axios';
import { COUNTRY_CODES, isCountryCode } from '../../constants/countries';
import { useRouter } from 'next/router';
import { CREATE_PROPERTY, UPDATE_PROPERTY } from '../../../apollo/user/mutation';
import { GET_PROPERTY } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { getJwtToken } from '../../auth';
import { DegreeLevel, FundingCoverage, ScholarshipSubmissionAction, ScholarshipType } from '../../enums/property.enum';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';
import { PropertyInput } from '../../types/property/property.input';

type FormErrors = Partial<Record<keyof PropertyInput | 'form', string>>;
type CountryOption = { code: string; name: string };

const EMPTY_FORM: PropertyInput = {
	scholarshipTitle: '', providerName: '', hostCountry: '', degreeLevels: [], scholarshipType: '' as ScholarshipType,
	fundingCoverage: '' as FundingCoverage, fieldOfStudy: [], applicationDeadline: '', languageRequirement: '',
	eligibleNationalities: [], officialApplicationUrl: '', description: '', scholarshipImages: [],
	submissionAction: ScholarshipSubmissionAction.SAVE_DRAFT,
};

const labels: Record<string, string> = {
	UNDERGRADUATE: 'Undergraduate', MASTERS: "Master's", PHD: 'PhD', RESEARCH: 'Research', EXCHANGE: 'Exchange', FELLOWSHIP: 'Fellowship', OTHER: 'Other',
	GOVERNMENT: 'Government', UNIVERSITY: 'University', PRIVATE: 'Private', FULLY_FUNDED: 'Fully funded',
	PARTIALLY_FUNDED: 'Partially funded', TUITION_ONLY: 'Tuition only', STIPEND: 'Stipend', TRAVEL_SUPPORT: 'Travel support',
};

const STUDY_FIELDS = ['Engineering', 'Computer Science', 'Medicine', 'Business', 'Law', 'Economics', 'Architecture', 'Arts', 'Education', 'Public Health', 'Social Sciences'];
const LANGUAGE_OPTIONS = ['IELTS 6.5', 'IELTS 7.0', 'TOEFL 90', 'TOPIK 4', 'No Requirement'];
const ERROR_ORDER: (keyof PropertyInput)[] = ['scholarshipTitle', 'providerName', 'hostCountry', 'officialApplicationUrl', 'degreeLevels', 'scholarshipType', 'fundingCoverage', 'fieldOfStudy', 'applicationDeadline', 'languageRequirement', 'eligibleNationalities', 'description', 'scholarshipImages'];
const graphqlEndpoint = process.env.NEXT_PUBLIC_API_GRAPHQL_URL?.trim();
const backendOrigin = graphqlEndpoint?.replace(/\/graphql\/?$/, '').replace(/\/$/, '') ?? '';

const getImagePreviewUrl = (imagePath: string): string | null => {
	if (!backendOrigin || !imagePath.trim()) return null;
	return `${backendOrigin}/${imagePath.replace(/^\/+/, '')}`;
};

const AddProperty = () => {
	const router = useRouter();
	const inputRef = useRef<HTMLInputElement>(null);
	const user = useReactiveVar(userVar);
	const [form, setForm] = useState<PropertyInput>(EMPTY_FORM);
	const [errors, setErrors] = useState<FormErrors>({});
	const [uploading, setUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	const [dragActive, setDragActive] = useState(false);
	const [createProperty, { loading: creating }] = useMutation(CREATE_PROPERTY);
	const [updateProperty, { loading: updating }] = useMutation(UPDATE_PROPERTY);
	const propertyId = typeof router.query.propertyId === 'string' ? router.query.propertyId : '';

	const { data, loading: loadingProperty, error: loadError } = useQuery(GET_PROPERTY, {
		fetchPolicy: 'network-only', variables: { input: propertyId }, skip: !propertyId,
	});

	useEffect(() => {
		if (router.isReady && user?.memberType !== 'AGENT') router.replace('/mypage?category=myProfile').then();
	}, [router.isReady, user?.memberType]);

	useEffect(() => {
		const property = data?.getProperty;
		if (!property) return;
		setForm({
			scholarshipTitle: property.scholarshipTitle ?? '', providerName: property.providerName ?? '', hostCountry: property.hostCountry ?? '',
			degreeLevels: property.degreeLevels ?? [], scholarshipType: property.scholarshipType ?? '', fundingCoverage: property.fundingCoverage ?? '',
			fieldOfStudy: property.fieldOfStudy ?? [], applicationDeadline: property.applicationDeadline ? new Date(property.applicationDeadline).toISOString().slice(0, 10) : '',
			languageRequirement: property.languageRequirement ?? '', eligibleNationalities: property.eligibleNationalities ?? [],
			officialApplicationUrl: property.officialApplicationUrl ?? '', description: property.description ?? '', scholarshipImages: property.scholarshipImages ?? [],
			submissionAction: ScholarshipSubmissionAction.SAVE_DRAFT,
		});
	}, [data]);

	const countryOptions = useMemo<CountryOption[]>(() => {
		const displayNames = typeof Intl.DisplayNames !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
		return COUNTRY_CODES.map((code) => ({ code, name: displayNames?.of(code) ?? code })).sort((a, b) => a.name.localeCompare(b.name));
	}, []);
	const nationalityOptions = useMemo<CountryOption[]>(() => [{ code: 'ALL', name: 'All Nationalities' }, ...countryOptions], [countryOptions]);

	const validate = useCallback((value: PropertyInput): FormErrors => {
		const next: FormErrors = {};
		if (value.scholarshipTitle.trim().length < 3) next.scholarshipTitle = 'Enter at least 3 characters.';
		if (value.providerName.trim().length < 2) next.providerName = 'Enter the university or provider.';
		if (!value.hostCountry) next.hostCountry = 'Select a country.';
		else if (!isCountryCode(value.hostCountry)) next.hostCountry = 'Select a valid country.';
		if (!value.degreeLevels.length) next.degreeLevels = 'Select a degree level.';
		if (!value.scholarshipType) next.scholarshipType = 'Select a scholarship type.';
		if (!value.fundingCoverage) next.fundingCoverage = 'Select funding coverage.';
		if (!value.fieldOfStudy.length) next.fieldOfStudy = 'Select at least one field of study.';
		if (!value.applicationDeadline || new Date(`${value.applicationDeadline}T23:59:59`).getTime() <= Date.now()) next.applicationDeadline = 'Select a future deadline.';
		if (value.languageRequirement.trim().length < 2) next.languageRequirement = 'Enter the language requirement.';
		if (!value.eligibleNationalities.length || value.eligibleNationalities.some((code) => code !== 'ALL' && !isCountryCode(code))) next.eligibleNationalities = 'Select eligible nationalities.';
		try { const url = new URL(value.officialApplicationUrl); if (url.protocol !== 'https:') throw new Error(); } catch { next.officialApplicationUrl = 'Enter a valid HTTPS URL.'; }
		if (value.description.trim().length < 20) next.description = 'Enter at least 20 characters.';
		if (!value.scholarshipImages.length) next.scholarshipImages = 'Upload at least one image.';
		return next;
	}, []);

	const validateDraftTransport = (value: PropertyInput): FormErrors => {
		const next: FormErrors = {};
		if (!value.scholarshipType) next.scholarshipType = 'Select a scholarship type to save this draft.';
		if (!value.fundingCoverage) next.fundingCoverage = 'Select funding coverage to save this draft.';
		if (!value.applicationDeadline) next.applicationDeadline = 'Select a deadline to save this draft.';
		return next;
	};

	const setField = (field: keyof PropertyInput, value: unknown) => {
		setForm((current) => ({ ...current, [field]: value }));
		setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
	};

	const scrollToFirstError = (validation: FormErrors) => {
		const first = ERROR_ORDER.find((key) => validation[key]);
		if (!first) return;
		requestAnimationFrame(() => document.getElementById(first === 'scholarshipImages' ? 'scholarshipImages-zone' : String(first))?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
	};

	const uploadFiles = async (files: File[]) => {
		if (!files.length) return;
		if (form.scholarshipImages.length + files.length > 5) return setErrors((current) => ({ ...current, scholarshipImages: 'A maximum of 5 images is allowed.' }));
		if (files.some((file) => !['image/jpeg', 'image/png'].includes(file.type))) return setErrors((current) => ({ ...current, scholarshipImages: 'Only JPEG and PNG images are accepted.' }));
		if (files.some((file) => file.size > 5 * 1024 * 1024)) return setErrors((current) => ({ ...current, scholarshipImages: 'Each image must be 5 MB or smaller.' }));
		setUploading(true); setUploadProgress(0);
		try {
			const payload = new FormData();
			payload.append('operations', JSON.stringify({ query: 'mutation ImagesUploader($files: [Upload!]!, $target: String!) { imagesUploader(files: $files, target: $target) }', variables: { files: files.map(() => null), target: 'property' } }));
			payload.append('map', JSON.stringify(Object.fromEntries(files.map((_, index) => [String(index), [`variables.files.${index}`]]))));
			files.forEach((file, index) => payload.append(String(index), file));
			const uploadEndpoint = process.env.NEXT_PUBLIC_API_GRAPHQL_URL;
			if (!uploadEndpoint) throw new Error('Scholarship image upload endpoint is not configured.');
			const response = await axios.post(uploadEndpoint, payload, {
				headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${getJwtToken()}` },
				onUploadProgress: ({ loaded, total }) => setUploadProgress(total ? Math.round((loaded * 100) / total) : 0),
			});
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message);
			setField('scholarshipImages', [...form.scholarshipImages, ...response.data.data.imagesUploader]);
			setUploadProgress(100);
		} catch (error: any) {
			setErrors((current) => ({ ...current, scholarshipImages: error.message || 'Image upload failed.' }));
		} finally { setUploading(false); }
	};

	const uploadImages = async (event: React.ChangeEvent<HTMLInputElement>) => {
		await uploadFiles(Array.from(event.target.files ?? []));
		event.target.value = '';
	};

	const submit = async (submissionAction: ScholarshipSubmissionAction) => {
		const validation = submissionAction === ScholarshipSubmissionAction.SUBMIT_FOR_REVIEW ? validate(form) : validateDraftTransport(form);
		setErrors(validation);
		if (Object.keys(validation).length) return scrollToFirstError(validation);
		const next = {
			...form,
			submissionAction,
			applicationDeadline: new Date(`${form.applicationDeadline}T23:59:59.000Z`).toISOString(),
			scholarshipImages: form.scholarshipImages.map((image) => image.replace(/^\/+/, '')),
		};
		try {
			if (propertyId) await updateProperty({ variables: { input: { ...next, _id: propertyId } } });
			else await createProperty({ variables: { input: next } });
			await sweetMixinSuccessAlert(submissionAction === ScholarshipSubmissionAction.SAVE_DRAFT ? 'Scholarship draft saved.' : 'Scholarship submitted for review.');
			await router.push({ pathname: '/mypage', query: { category: 'myProperties', status: submissionAction === ScholarshipSubmissionAction.SAVE_DRAFT ? 'DRAFT' : 'PENDING_REVIEW' } });
		} catch (error: any) {
			setErrors((current) => ({ ...current, form: error.message || 'Unable to save the scholarship.' }));
			sweetErrorHandling(error).then();
		}
	};

	const field = (label: string, key: keyof PropertyInput, input: React.ReactNode, helper?: string) => (
		<Stack className="scholarship-field" data-invalid={Boolean(errors[key])}>
			<label htmlFor={String(key)}>{label}<span aria-hidden="true"> *</span></label>
			{input}
			{helper && !errors[key] && <Typography className="field-helper">{helper}</Typography>}
			{errors[key] && <Typography id={`${String(key)}-error`} className="field-error" role="alert">{errors[key]}</Typography>}
		</Stack>
	);

	if (user?.memberType !== 'AGENT') return null;
	if (loadingProperty) return <Stack alignItems="center" p={6}><CircularProgress /></Stack>;
	const busy = creating || updating || uploading;

	return (
		<div id="add-property-page">
			<Stack className="main-title-box"><Typography className="main-title">Create a Scholarship</Typography><Typography className="sub-title">Share an official scholarship opportunity with students.</Typography></Stack>
			{(loadError || errors.form) && <Alert severity="error">{loadError?.message || errors.form}</Alert>}
			<Stack className="config scholarship-form">
				<section className="form-section"><div className="section-heading"><span>01</span><div><Typography className="section-title">Basic Information</Typography><Typography>Introduce the opportunity and its official source.</Typography></div></div><div className="field-grid">
					{field('Scholarship Title', 'scholarshipTitle', <input id="scholarshipTitle" aria-invalid={Boolean(errors.scholarshipTitle)} aria-describedby={errors.scholarshipTitle ? 'scholarshipTitle-error' : undefined} value={form.scholarshipTitle} placeholder="e.g. Global Excellence Scholarship" onChange={(e) => setField('scholarshipTitle', e.target.value)} />)}
					{field('University / Provider', 'providerName', <input id="providerName" aria-invalid={Boolean(errors.providerName)} value={form.providerName} placeholder="University or funding organization" onChange={(e) => setField('providerName', e.target.value)} />)}
					{field('Country', 'hostCountry', <Autocomplete id="hostCountry" options={countryOptions} value={countryOptions.find((option) => option.code === form.hostCountry) ?? null} getOptionLabel={(option) => option.name} isOptionEqualToValue={(option, value) => option.code === value.code} onChange={(_, option) => setField('hostCountry', option?.code ?? '')} renderInput={(params) => <TextField {...params} placeholder="Search countries" error={Boolean(errors.hostCountry)} />} />)}
					{field('Official Application URL', 'officialApplicationUrl', <input id="officialApplicationUrl" type="url" aria-invalid={Boolean(errors.officialApplicationUrl)} value={form.officialApplicationUrl} placeholder="https://example.edu/scholarships" onChange={(e) => setField('officialApplicationUrl', e.target.value)} />)}
				</div></section>

				<section className="form-section"><div className="section-heading"><span>02</span><div><Typography className="section-title">Academic Information</Typography><Typography>Define the study level, discipline, and award type.</Typography></div></div><div className="field-grid">
					{field('Degree Level', 'degreeLevels', <select id="degreeLevels" value={form.degreeLevels[0] ?? ''} onChange={(e) => setField('degreeLevels', e.target.value ? [e.target.value] : [])}><option value="">Select level</option>{Object.values(DegreeLevel).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Scholarship Type', 'scholarshipType', <select id="scholarshipType" value={form.scholarshipType} onChange={(e) => setField('scholarshipType', e.target.value)}><option value="">Select type</option>{Object.values(ScholarshipType).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Funding Coverage', 'fundingCoverage', <select id="fundingCoverage" value={form.fundingCoverage} onChange={(e) => setField('fundingCoverage', e.target.value)}><option value="">Select coverage</option>{Object.values(FundingCoverage).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>, 'Choose the closest available funding model.')}
					{field('Field(s) of Study', 'fieldOfStudy', <Autocomplete multiple freeSolo id="fieldOfStudy" options={STUDY_FIELDS} value={form.fieldOfStudy} onChange={(_, value) => setField('fieldOfStudy', value.map((item) => item.trim()).filter(Boolean))} renderInput={(params) => <TextField {...params} placeholder={form.fieldOfStudy.length ? '' : 'Search or add fields'} error={Boolean(errors.fieldOfStudy)} />} />)}
				</div></section>

				<section className="form-section"><div className="section-heading"><span>03</span><div><Typography className="section-title">Eligibility</Typography><Typography>Clarify timing, language, and nationality requirements.</Typography></div></div><div className="field-grid">
					{field('Application Deadline', 'applicationDeadline', <input id="applicationDeadline" type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} value={String(form.applicationDeadline)} onChange={(e) => setField('applicationDeadline', e.target.value)} />)}
					{field('Language Requirement', 'languageRequirement', <Autocomplete freeSolo id="languageRequirement" options={LANGUAGE_OPTIONS} value={form.languageRequirement || null} onInputChange={(_, value) => setField('languageRequirement', value)} onChange={(_, value) => setField('languageRequirement', value ?? '')} renderInput={(params) => <TextField {...params} placeholder="Select or enter a requirement" error={Boolean(errors.languageRequirement)} />} />)}
					<div className="field-span-two">{field('Eligible Nationalities', 'eligibleNationalities', <Autocomplete multiple id="eligibleNationalities" options={nationalityOptions} value={nationalityOptions.filter((option) => form.eligibleNationalities.includes(option.code))} getOptionLabel={(option) => option.name} isOptionEqualToValue={(option, value) => option.code === value.code} onChange={(_, options) => setField('eligibleNationalities', options.some((option) => option.code === 'ALL') ? ['ALL'] : options.map((option) => option.code))} renderInput={(params) => <TextField {...params} placeholder={form.eligibleNationalities.length ? '' : 'Search nationalities'} error={Boolean(errors.eligibleNationalities)} />} />, 'Choose All Nationalities or one or more specific countries.')}</div>
				</div></section>

				<section className="form-section"><div className="section-heading"><span>04</span><div><Typography className="section-title">Scholarship Details</Typography><Typography>Help applicants understand the complete opportunity.</Typography></div></div>
					{field('Scholarship Overview', 'description', <div className="description-control"><textarea id="description" rows={8} maxLength={5000} value={form.description} placeholder="Describe benefits, eligibility, important notes, and the application process." onChange={(e) => setField('description', e.target.value)} /><span>{form.description.length} / 5,000</span></div>, 'Include benefits, eligibility, important notes, and the application process.')}
				</section>

				<section className="form-section"><div className="section-heading"><span>05</span><div><Typography className="section-title">Media</Typography><Typography>Add clear imagery that represents the scholarship.</Typography></div></div>
					<div id="scholarshipImages-zone" className={`upload-zone${dragActive ? ' is-dragging' : ''}`} role="button" tabIndex={0} aria-label="Upload scholarship images" onClick={() => inputRef.current?.click()} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click(); }} onDragEnter={(event) => { event.preventDefault(); setDragActive(true); }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => setDragActive(false)} onDrop={(event) => { event.preventDefault(); setDragActive(false); uploadFiles(Array.from(event.dataTransfer.files)); }}>
						<CloudUploadOutlinedIcon /><strong>{uploading ? 'Uploading images…' : 'Drag & drop or click to upload'}</strong><span>JPEG or PNG · up to 5 MB each · {form.scholarshipImages.length}/5 images</span>
						{uploading && <LinearProgress variant="determinate" value={uploadProgress} aria-label={`Upload ${uploadProgress}% complete`} />}
					</div>
					<input ref={inputRef} hidden type="file" multiple accept="image/jpeg,image/png" onChange={uploadImages} />
					{errors.scholarshipImages && <Typography className="field-error" role="alert">{errors.scholarshipImages}</Typography>}
					<div className="image-previews">{form.scholarshipImages.map((image, index) => {
						const previewUrl = getImagePreviewUrl(image);
						return <div key={image} className="image-preview">{previewUrl && <img src={previewUrl} alt={`Scholarship preview ${index + 1}`} />}<button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setField('scholarshipImages', form.scholarshipImages.filter((_, itemIndex) => itemIndex !== index))}>×</button></div>;
					})}</div>
				</section>

				<div className="submission-actions"><div className="draft-note"><span /><div><strong>Drafts can be completed later</strong><small>Review submission requires every mandatory field.</small></div></div><div className="action-buttons"><Button variant="outlined" disabled={busy} onClick={() => submit(ScholarshipSubmissionAction.SAVE_DRAFT)}>Save Draft</Button><Button variant="contained" disabled={busy} onClick={() => submit(ScholarshipSubmissionAction.SUBMIT_FOR_REVIEW)}>{creating || updating ? 'Saving…' : 'Submit for Review'}</Button></div></div>
			</Stack>
		</div>
	);
};

export default AddProperty;
