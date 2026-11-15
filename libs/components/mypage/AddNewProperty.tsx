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
import { DegreeLevel, FundingCoverage, ScholarshipStatus, ScholarshipSubmissionAction, ScholarshipType } from '../../enums/property.enum';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';
import { PropertyInput } from '../../types/property/property.input';
import { useTranslation } from 'next-i18next';

type FormErrors = Partial<Record<keyof PropertyInput | 'form', string>>;
type CountryOption = { code: string; name: string };

const EMPTY_FORM: PropertyInput = {
	scholarshipTitle: '', providerName: '', hostCountry: '', degreeLevels: [], scholarshipType: '' as ScholarshipType,
	fundingCoverage: '' as FundingCoverage, fieldOfStudy: [], applicationDeadline: '', languageRequirement: '',
	eligibleNationalities: [], officialApplicationUrl: '', description: '', scholarshipLogo: '', scholarshipCoverImage: '', scholarshipImages: [],
	submissionAction: ScholarshipSubmissionAction.SAVE_DRAFT,
};

const labels: Record<string, string> = {
	UNDERGRADUATE: 'Undergraduate', MASTERS: "Master's", PHD: 'PhD', RESEARCH: 'Research', EXCHANGE: 'Exchange', FELLOWSHIP: 'Fellowship', OTHER: 'Other',
	GOVERNMENT: 'Government', UNIVERSITY: 'University', PRIVATE: 'Private', FULLY_FUNDED: 'Fully funded',
	PARTIALLY_FUNDED: 'Partially funded', TUITION_ONLY: 'Tuition only', STIPEND: 'Stipend', TRAVEL_SUPPORT: 'Travel support',
};

const STUDY_FIELDS = ['Engineering', 'Computer Science', 'Medicine', 'Business', 'Law', 'Economics', 'Architecture', 'Arts', 'Education', 'Public Health', 'Social Sciences'];
const LANGUAGE_OPTIONS = ['IELTS 6.5', 'IELTS 7.0', 'TOEFL 90', 'TOPIK 4', 'No Requirement'];
const FORM_SECTIONS = [
	{ id: 'scholarship-basic', label: 'Basic' },
	{ id: 'scholarship-academic', label: 'Academic' },
	{ id: 'scholarship-eligibility', label: 'Eligibility' },
	{ id: 'scholarship-details', label: 'Details' },
	{ id: 'scholarship-media', label: 'Media' },
] as const;
type FormSectionId = typeof FORM_SECTIONS[number]['id'];
const ERROR_ORDER: (keyof PropertyInput)[] = ['scholarshipTitle', 'providerName', 'hostCountry', 'officialApplicationUrl', 'degreeLevels', 'scholarshipType', 'fundingCoverage', 'fieldOfStudy', 'applicationDeadline', 'languageRequirement', 'eligibleNationalities', 'description', 'scholarshipCoverImage'];
const graphqlEndpoint = process.env.NEXT_PUBLIC_API_GRAPHQL_URL?.trim();
const backendOrigin = graphqlEndpoint?.replace(/\/graphql\/?$/, '').replace(/\/$/, '') ?? '';

const getImagePreviewUrl = (imagePath: string): string | null => {
	if (!backendOrigin || !imagePath.trim()) return null;
	return `${backendOrigin}/${imagePath.replace(/^\/+/, '')}`;
};

const AddProperty = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const logoInputRef = useRef<HTMLInputElement>(null);
	const coverInputRef = useRef<HTMLInputElement>(null);
	const user = useReactiveVar(userVar);
	const [form, setForm] = useState<PropertyInput>(EMPTY_FORM);
	const [errors, setErrors] = useState<FormErrors>({});
	const [uploading, setUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	const [uploadTarget, setUploadTarget] = useState<'scholarshipLogo' | 'scholarshipCoverImage' | null>(null);
	const [dragTarget, setDragTarget] = useState<'scholarshipLogo' | 'scholarshipCoverImage' | null>(null);
	const [activeSection, setActiveSection] = useState<FormSectionId>(FORM_SECTIONS[0].id);
	const [createProperty, { loading: creating }] = useMutation(CREATE_PROPERTY);
	const [updateProperty, { loading: updating }] = useMutation(UPDATE_PROPERTY);
	const propertyId = typeof router.query.propertyId === 'string' ? router.query.propertyId : '';

	const { data, loading: loadingProperty, error: loadError } = useQuery(GET_PROPERTY, {
		fetchPolicy: 'network-only', variables: { input: propertyId }, skip: !propertyId,
	});
	const propertyStatus = data?.getProperty?.publicationStatus as ScholarshipStatus | undefined;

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
			officialApplicationUrl: property.officialApplicationUrl ?? '', description: property.description ?? '',
			scholarshipLogo: property.scholarshipLogo ?? '', scholarshipCoverImage: property.scholarshipCoverImage ?? '', scholarshipImages: property.scholarshipImages ?? [],
			submissionAction: ScholarshipSubmissionAction.SAVE_DRAFT,
		});
	}, [data]);

	useEffect(() => {
		const updateActiveSection = () => {
			const current = FORM_SECTIONS.reduce<FormSectionId>((active, section) => {
				const element = document.getElementById(section.id);
				return element && element.getBoundingClientRect().top <= 190 ? section.id : active;
			}, FORM_SECTIONS[0].id);
			setActiveSection(current);
		};
		updateActiveSection();
		window.addEventListener('scroll', updateActiveSection, { passive: true });
		return () => window.removeEventListener('scroll', updateActiveSection);
	}, []);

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
		if (!value.scholarshipCoverImage && !value.scholarshipImages.length) next.scholarshipCoverImage = 'Upload a cover image.';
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
		requestAnimationFrame(() => document.getElementById(first === 'scholarshipCoverImage' ? 'scholarshipCoverImage-zone' : String(first))?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
	};

	const uploadFile = async (file: File | undefined, field: 'scholarshipLogo' | 'scholarshipCoverImage') => {
		if (!file) return;
		if (!['image/jpeg', 'image/png'].includes(file.type)) return setErrors((current) => ({ ...current, [field]: 'Only JPEG and PNG images are accepted.' }));
		if (file.size > 5 * 1024 * 1024) return setErrors((current) => ({ ...current, [field]: 'The image must be 5 MB or smaller.' }));
		setUploading(true); setUploadTarget(field); setUploadProgress(0);
		try {
			const payload = new FormData();
			payload.append('operations', JSON.stringify({ query: 'mutation ImagesUploader($files: [Upload!]!, $target: String!) { imagesUploader(files: $files, target: $target) }', variables: { files: [null], target: 'property' } }));
			payload.append('map', JSON.stringify({ 0: ['variables.files.0'] }));
			payload.append('0', file);
			const uploadEndpoint = process.env.NEXT_PUBLIC_API_GRAPHQL_URL;
			if (!uploadEndpoint) throw new Error('Scholarship image upload endpoint is not configured.');
			const response = await axios.post(uploadEndpoint, payload, {
				headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${getJwtToken()}` },
				onUploadProgress: ({ loaded, total }) => setUploadProgress(total ? Math.round((loaded * 100) / total) : 0),
			});
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message);
			setField(field, response.data.data.imagesUploader[0]);
			setUploadProgress(100);
		} catch (error: any) {
			setErrors((current) => ({ ...current, [field]: error.message || 'Image upload failed.' }));
		} finally { setUploading(false); setUploadTarget(null); }
	};

	const uploadImage = async (event: React.ChangeEvent<HTMLInputElement>, field: 'scholarshipLogo' | 'scholarshipCoverImage') => {
		await uploadFile(event.target.files?.[0], field);
		event.target.value = '';
	};

	const submit = async (submissionAction: ScholarshipSubmissionAction) => {
		const validation = submissionAction === ScholarshipSubmissionAction.PUBLISH ? validate(form) : validateDraftTransport(form);
		setErrors(validation);
		if (Object.keys(validation).length) return scrollToFirstError(validation);
		const next = {
			...form,
			submissionAction,
			applicationDeadline: new Date(`${form.applicationDeadline}T23:59:59.000Z`).toISOString(),
			scholarshipLogo: form.scholarshipLogo.replace(/^\/+/, ''),
			scholarshipCoverImage: form.scholarshipCoverImage.replace(/^\/+/, ''),
			scholarshipImages: form.scholarshipImages.map((image) => image.replace(/^\/+/, '')),
		};
		try {
			if (propertyId) await updateProperty({ variables: { input: { ...next, _id: propertyId } } });
			else await createProperty({ variables: { input: next } });
			await sweetMixinSuccessAlert(submissionAction === ScholarshipSubmissionAction.SAVE_DRAFT ? 'Scholarship draft saved.' : 'Scholarship published.');
			await router.push({ pathname: '/mypage', query: { category: 'myProperties', status: submissionAction === ScholarshipSubmissionAction.SAVE_DRAFT ? 'DRAFT' : 'PUBLISHED' } });
		} catch (error: any) {
			setErrors((current) => ({ ...current, form: error.message || 'Unable to save the scholarship.' }));
			sweetErrorHandling(error).then();
		}
	};

	const field = (label: string, key: keyof PropertyInput, input: React.ReactNode, helper?: string) => (
		<Stack className="scholarship-field" data-invalid={Boolean(errors[key])}>
			<label htmlFor={String(key)}>{t(label)}<span aria-hidden="true"> *</span></label>
			{input}
			{helper && !errors[key] && <Typography className="field-helper">{helper}</Typography>}
			{errors[key] && <Typography id={`${String(key)}-error`} className="field-error" role="alert">{t(errors[key]!)}</Typography>}
		</Stack>
	);

	if (user?.memberType !== 'AGENT') return null;
	if (loadingProperty) return <Stack alignItems="center" p={6}><CircularProgress /></Stack>;
	const busy = creating || updating || uploading;
	const coverPreview = form.scholarshipCoverImage || form.scholarshipImages[0];

	return (
		<div id="add-property-page">
			<Stack className="main-title-box"><Typography className="main-title">{t('Create a Scholarship')}</Typography><Typography className="sub-title">{t('Share an official scholarship opportunity with students.')}</Typography></Stack>
			<nav className="scholarship-section-nav" aria-label={t('Scholarship form sections')}>{FORM_SECTIONS.map((section) => <button key={section.id} type="button" className={activeSection === section.id ? 'is-active' : ''} aria-current={activeSection === section.id ? 'step' : undefined} onClick={() => document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{t(section.label)}</button>)}</nav>
			{(loadError || errors.form) && <Alert severity="error">{loadError?.message || errors.form}</Alert>}
			<Stack className="config scholarship-form">
				<section id="scholarship-basic" className="form-section"><div className="section-heading"><span>01</span><div><Typography className="section-title">{t('Basic Information')}</Typography><Typography>{t('Introduce the opportunity and its official source.')}</Typography></div></div><div className="field-grid">
					{field('Scholarship Title', 'scholarshipTitle', <input id="scholarshipTitle" aria-invalid={Boolean(errors.scholarshipTitle)} aria-describedby={errors.scholarshipTitle ? 'scholarshipTitle-error' : undefined} value={form.scholarshipTitle} placeholder="e.g. Global Excellence Scholarship" onChange={(e) => setField('scholarshipTitle', e.target.value)} />)}
					{field('University / Provider', 'providerName', <input id="providerName" aria-invalid={Boolean(errors.providerName)} value={form.providerName} placeholder="University or funding organization" onChange={(e) => setField('providerName', e.target.value)} />)}
					{field('Country', 'hostCountry', <Autocomplete id="hostCountry" options={countryOptions} value={countryOptions.find((option) => option.code === form.hostCountry) ?? null} getOptionLabel={(option) => option.name} isOptionEqualToValue={(option, value) => option.code === value.code} onChange={(_, option) => setField('hostCountry', option?.code ?? '')} renderInput={(params) => <TextField {...params} placeholder="Search countries" error={Boolean(errors.hostCountry)} />} />)}
					{field('Official Application URL', 'officialApplicationUrl', <input id="officialApplicationUrl" type="url" aria-invalid={Boolean(errors.officialApplicationUrl)} value={form.officialApplicationUrl} placeholder="https://example.edu/scholarships" onChange={(e) => setField('officialApplicationUrl', e.target.value)} />)}
				</div></section>

				<section id="scholarship-academic" className="form-section"><div className="section-heading"><span>02</span><div><Typography className="section-title">{t('Academic Information')}</Typography><Typography>{t('Define the study level, discipline, and award type.')}</Typography></div></div><div className="field-grid">
					{field('Degree Level', 'degreeLevels', <select id="degreeLevels" value={form.degreeLevels[0] ?? ''} onChange={(e) => setField('degreeLevels', e.target.value ? [e.target.value] : [])}><option value="">Select level</option>{Object.values(DegreeLevel).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Scholarship Type', 'scholarshipType', <select id="scholarshipType" value={form.scholarshipType} onChange={(e) => setField('scholarshipType', e.target.value)}><option value="">Select type</option>{Object.values(ScholarshipType).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Funding Coverage', 'fundingCoverage', <select id="fundingCoverage" value={form.fundingCoverage} onChange={(e) => setField('fundingCoverage', e.target.value)}><option value="">Select coverage</option>{Object.values(FundingCoverage).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>, 'Choose the closest available funding model.')}
					{field('Field(s) of Study', 'fieldOfStudy', <Autocomplete multiple freeSolo id="fieldOfStudy" options={STUDY_FIELDS} value={form.fieldOfStudy} onChange={(_, value) => setField('fieldOfStudy', value.map((item) => item.trim()).filter(Boolean))} renderInput={(params) => <TextField {...params} placeholder={form.fieldOfStudy.length ? '' : 'Search or add fields'} error={Boolean(errors.fieldOfStudy)} />} />)}
				</div></section>

				<section id="scholarship-eligibility" className="form-section"><div className="section-heading"><span>03</span><div><Typography className="section-title">{t('Eligibility')}</Typography><Typography>{t('Clarify timing, language, and nationality requirements.')}</Typography></div></div><div className="field-grid">
					{field('Application Deadline', 'applicationDeadline', <input id="applicationDeadline" type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} value={String(form.applicationDeadline)} onChange={(e) => setField('applicationDeadline', e.target.value)} />)}
					{field('Language Requirement', 'languageRequirement', <Autocomplete freeSolo id="languageRequirement" options={LANGUAGE_OPTIONS} value={form.languageRequirement || null} onInputChange={(_, value) => setField('languageRequirement', value)} onChange={(_, value) => setField('languageRequirement', value ?? '')} renderInput={(params) => <TextField {...params} placeholder="Select or enter a requirement" error={Boolean(errors.languageRequirement)} />} />)}
					<div className="field-span-two">{field('Eligible Nationalities', 'eligibleNationalities', <Autocomplete multiple id="eligibleNationalities" options={nationalityOptions} value={nationalityOptions.filter((option) => form.eligibleNationalities.includes(option.code))} getOptionLabel={(option) => option.name} isOptionEqualToValue={(option, value) => option.code === value.code} onChange={(_, options) => setField('eligibleNationalities', options.some((option) => option.code === 'ALL') ? ['ALL'] : options.map((option) => option.code))} renderInput={(params) => <TextField {...params} placeholder={form.eligibleNationalities.length ? '' : 'Search nationalities'} error={Boolean(errors.eligibleNationalities)} />} />, 'Choose All Nationalities or one or more specific countries.')}</div>
				</div></section>

				<section id="scholarship-details" className="form-section"><div className="section-heading"><span>04</span><div><Typography className="section-title">Scholarship Details</Typography><Typography>Help applicants understand the complete opportunity.</Typography></div></div>
					{field('Scholarship Overview', 'description', <div className="description-control"><textarea id="description" rows={8} maxLength={5000} value={form.description} placeholder="Describe benefits, eligibility, important notes, and the application process." onChange={(e) => setField('description', e.target.value)} /><span>{form.description.length} / 5,000</span></div>, 'Include benefits, eligibility, important notes, and the application process.')}
				</section>

				<section id="scholarship-media" className="form-section"><div className="section-heading"><span>05</span><div><Typography className="section-title">Media</Typography><Typography>Add clear imagery that represents the scholarship.</Typography></div></div>
					<div className="media-upload-grid">
						<div className="media-upload"><Typography component="h3">Scholarship Logo</Typography><Typography>Used only in the compact logo tile beside the scholarship title.</Typography><div id="scholarshipLogo-zone" className={`upload-zone${dragTarget === 'scholarshipLogo' ? ' is-dragging' : ''}`} role="button" tabIndex={0} aria-label="Upload scholarship logo" onClick={() => logoInputRef.current?.click()} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') logoInputRef.current?.click(); }} onDragEnter={(event) => { event.preventDefault(); setDragTarget('scholarshipLogo'); }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => setDragTarget(null)} onDrop={(event) => { event.preventDefault(); setDragTarget(null); void uploadFile(event.dataTransfer.files[0], 'scholarshipLogo'); }}><CloudUploadOutlinedIcon /><strong>{uploadTarget === 'scholarshipLogo' ? 'Uploading logo…' : 'Drag & drop or click to upload'}</strong><span>Square PNG or JPEG · up to 5 MB</span>{uploadTarget === 'scholarshipLogo' && <LinearProgress variant="determinate" value={uploadProgress} aria-label={`Logo upload ${uploadProgress}% complete`} />}</div><input ref={logoInputRef} hidden type="file" accept="image/jpeg,image/png" onChange={(event) => uploadImage(event, 'scholarshipLogo')} />{errors.scholarshipLogo && <Typography className="field-error" role="alert">{errors.scholarshipLogo}</Typography>}{form.scholarshipLogo && <div className="image-preview logo-preview">{getImagePreviewUrl(form.scholarshipLogo) && <img src={getImagePreviewUrl(form.scholarshipLogo)!} alt="Scholarship logo preview" />}<button type="button" aria-label="Remove scholarship logo" onClick={() => setField('scholarshipLogo', '')}>×</button></div>}</div>
						<div className="media-upload"><Typography component="h3">Cover Image</Typography><Typography>Used as the large scholarship card and detail image.</Typography><div id="scholarshipCoverImage-zone" className={`upload-zone${dragTarget === 'scholarshipCoverImage' ? ' is-dragging' : ''}`} role="button" tabIndex={0} aria-label="Upload scholarship cover image" onClick={() => coverInputRef.current?.click()} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') coverInputRef.current?.click(); }} onDragEnter={(event) => { event.preventDefault(); setDragTarget('scholarshipCoverImage'); }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => setDragTarget(null)} onDrop={(event) => { event.preventDefault(); setDragTarget(null); void uploadFile(event.dataTransfer.files[0], 'scholarshipCoverImage'); }}><CloudUploadOutlinedIcon /><strong>{uploadTarget === 'scholarshipCoverImage' ? 'Uploading cover…' : 'Drag & drop or click to upload'}</strong><span>Landscape PNG or JPEG · up to 5 MB</span>{uploadTarget === 'scholarshipCoverImage' && <LinearProgress variant="determinate" value={uploadProgress} aria-label={`Cover upload ${uploadProgress}% complete`} />}</div><input ref={coverInputRef} hidden type="file" accept="image/jpeg,image/png" onChange={(event) => uploadImage(event, 'scholarshipCoverImage')} />{errors.scholarshipCoverImage && <Typography className="field-error" role="alert">{errors.scholarshipCoverImage}</Typography>}{coverPreview && <div className="image-preview cover-preview">{getImagePreviewUrl(coverPreview) && <img src={getImagePreviewUrl(coverPreview)!} alt="Scholarship cover preview" />}{form.scholarshipCoverImage && <button type="button" aria-label="Remove scholarship cover image" onClick={() => setField('scholarshipCoverImage', '')}>×</button>}</div>}</div>
					</div>
				</section>

				<div className="submission-actions"><div className="draft-note"><span /><div><strong>Drafts can be completed later</strong><small>Publishing requires every mandatory field.</small></div></div><div className="action-buttons">{(!propertyStatus || propertyStatus === ScholarshipStatus.DRAFT) && <Button variant="outlined" disabled={busy} onClick={() => submit(ScholarshipSubmissionAction.SAVE_DRAFT)}>Save Draft</Button>}<Button variant="contained" disabled={busy} onClick={() => submit(ScholarshipSubmissionAction.PUBLISH)}>{creating || updating ? 'Saving…' : propertyStatus === ScholarshipStatus.ARCHIVED ? 'Republish' : propertyStatus === ScholarshipStatus.PUBLISHED ? 'Save Changes' : 'Publish'}</Button></div></div>
			</Stack>
		</div>
	);
};

export default AddProperty;
