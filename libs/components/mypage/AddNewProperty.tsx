import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import axios from 'axios';
import { countries } from 'country-flag-icons';
import { useRouter } from 'next/router';
import { CREATE_PROPERTY, UPDATE_PROPERTY } from '../../../apollo/user/mutation';
import { GET_PROPERTY } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { getJwtToken } from '../../auth';
import { DegreeLevel, FundingCoverage, ScholarshipSubmissionAction, ScholarshipType } from '../../enums/property.enum';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';
import { PropertyInput } from '../../types/property/property.input';

type FormErrors = Partial<Record<keyof PropertyInput | 'form', string>>;

const EMPTY_FORM: PropertyInput = {
	scholarshipTitle: '',
	providerName: '',
	hostCountry: '',
	degreeLevels: [],
	scholarshipType: '' as ScholarshipType,
	fundingCoverage: '' as FundingCoverage,
	fieldOfStudy: [],
	applicationDeadline: '',
	languageRequirement: '',
	eligibleNationalities: [],
	officialApplicationUrl: '',
	description: '',
	scholarshipImages: [],
	submissionAction: ScholarshipSubmissionAction.SAVE_DRAFT,
};

const labels: Record<string, string> = {
	UNDERGRADUATE: 'Undergraduate', MASTERS: 'Master’s', PHD: 'PhD', RESEARCH: 'Research', EXCHANGE: 'Exchange', FELLOWSHIP: 'Fellowship', OTHER: 'Other',
	GOVERNMENT: 'Government', UNIVERSITY: 'University', PRIVATE: 'Private',
	FULLY_FUNDED: 'Fully funded', PARTIALLY_FUNDED: 'Partially funded', TUITION_ONLY: 'Tuition only', STIPEND: 'Stipend', TRAVEL_SUPPORT: 'Travel support',
};

const AddProperty = () => {
	const router = useRouter();
	const inputRef = useRef<HTMLInputElement>(null);
	const user = useReactiveVar(userVar);
	const [form, setForm] = useState<PropertyInput>(EMPTY_FORM);
	const [errors, setErrors] = useState<FormErrors>({});
	const [uploading, setUploading] = useState(false);
	const [createProperty, { loading: creating }] = useMutation(CREATE_PROPERTY);
	const [updateProperty, { loading: updating }] = useMutation(UPDATE_PROPERTY);
	const propertyId = typeof router.query.propertyId === 'string' ? router.query.propertyId : '';

	const { data, loading: loadingProperty, error: loadError } = useQuery(GET_PROPERTY, {
		fetchPolicy: 'network-only',
		variables: { input: propertyId },
		skip: !propertyId,
	});

	useEffect(() => {
		if (router.isReady && user?.memberType !== 'AGENT') router.replace('/mypage?category=myProfile').then();
	}, [router.isReady, user?.memberType]);

	useEffect(() => {
		const property = data?.getProperty;
		if (!property) return;
		setForm({
			scholarshipTitle: property.scholarshipTitle ?? '',
			providerName: property.providerName ?? '',
			hostCountry: property.hostCountry ?? '',
			degreeLevels: property.degreeLevels ?? [],
			scholarshipType: property.scholarshipType ?? '',
			fundingCoverage: property.fundingCoverage ?? '',
			fieldOfStudy: property.fieldOfStudy ?? [],
			applicationDeadline: property.applicationDeadline ? new Date(property.applicationDeadline).toISOString().slice(0, 10) : '',
			languageRequirement: property.languageRequirement ?? '',
			eligibleNationalities: property.eligibleNationalities ?? [],
			officialApplicationUrl: property.officialApplicationUrl ?? '',
			description: property.description ?? '',
			scholarshipImages: property.scholarshipImages ?? [],
			submissionAction: ScholarshipSubmissionAction.SAVE_DRAFT,
		});
	}, [data]);

	const countryOptions = useMemo(() => {
		const displayNames = typeof Intl.DisplayNames !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
		return [...countries].map((code) => ({ code, name: displayNames?.of(code) ?? code })).sort((a, b) => a.name.localeCompare(b.name));
	}, []);

	const validate = useCallback((value: PropertyInput): FormErrors => {
		const next: FormErrors = {};
		if (value.scholarshipTitle.trim().length < 3) next.scholarshipTitle = 'Enter at least 3 characters.';
		if (value.providerName.trim().length < 2) next.providerName = 'Enter the university or provider.';
		if (!value.hostCountry) next.hostCountry = 'Select a country.';
		if (!value.degreeLevels.length) next.degreeLevels = 'Select a degree level.';
		if (!value.scholarshipType) next.scholarshipType = 'Select a scholarship type.';
		if (!value.fundingCoverage) next.fundingCoverage = 'Select funding coverage.';
		if (!value.fieldOfStudy.length) next.fieldOfStudy = 'Enter at least one field of study.';
		if (!value.applicationDeadline || new Date(`${value.applicationDeadline}T23:59:59`).getTime() <= Date.now()) next.applicationDeadline = 'Select a future deadline.';
		if (value.languageRequirement.trim().length < 2) next.languageRequirement = 'Enter the language requirement.';
		if (!value.eligibleNationalities.length || value.eligibleNationalities.some((code) => !/^(ALL|[A-Z]{2})$/.test(code))) next.eligibleNationalities = 'Use ALL or ISO two-letter country codes.';
		try { const url = new URL(value.officialApplicationUrl); if (url.protocol !== 'https:') throw new Error(); } catch { next.officialApplicationUrl = 'Enter a valid HTTPS URL.'; }
		if (value.description.trim().length < 20) next.description = 'Enter at least 20 characters.';
		if (!value.scholarshipImages.length) next.scholarshipImages = 'Upload at least one image.';
		return next;
	}, []);

	const setField = (field: keyof PropertyInput, value: unknown) => {
		setForm((current) => ({ ...current, [field]: value }));
		setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
	};

	const uploadImages = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files ?? []);
		if (!files.length) return;
		if (form.scholarshipImages.length + files.length > 5) return setErrors((current) => ({ ...current, scholarshipImages: 'A maximum of 5 images is allowed.' }));
		if (files.some((file) => file.size > 5 * 1024 * 1024)) return setErrors((current) => ({ ...current, scholarshipImages: 'Each image must be 5 MB or smaller.' }));
		setUploading(true);
		try {
			const payload = new FormData();
			payload.append('operations', JSON.stringify({ query: 'mutation ImagesUploader($files: [Upload!]!, $target: String!) { imagesUploader(files: $files, target: $target) }', variables: { files: files.map(() => null), target: 'property' } }));
			payload.append('map', JSON.stringify(Object.fromEntries(files.map((_, index) => [String(index), [`variables.files.${index}`]]))));
			files.forEach((file, index) => payload.append(String(index), file));
			const response = await axios.post(process.env.REACT_APP_API_GRAPHQL_URL as string, payload, { headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${getJwtToken()}` } });
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message);
			setField('scholarshipImages', [...form.scholarshipImages, ...response.data.data.imagesUploader]);
		} catch (error: any) {
			setErrors((current) => ({ ...current, scholarshipImages: error.message || 'Image upload failed.' }));
		} finally {
			setUploading(false);
			event.target.value = '';
		}
	};

	const submit = async (submissionAction: ScholarshipSubmissionAction) => {
		const next = { ...form, submissionAction, applicationDeadline: new Date(`${form.applicationDeadline}T23:59:59.000Z`).toISOString() };
		const validation = validate(next);
		setErrors(validation);
		if (Object.keys(validation).length) return;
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

	const field = (label: string, key: keyof PropertyInput, input: React.ReactNode, required = true) => (
		<Stack className="scholarship-field">
			<label htmlFor={String(key)}>{label}{required && <span aria-hidden="true"> *</span>}</label>
			{input}
			{errors[key] && <Typography className="field-error" role="alert">{errors[key]}</Typography>}
		</Stack>
	);

	if (user?.memberType !== 'AGENT') return null;
	if (loadingProperty) return <Stack alignItems="center" p={6}><CircularProgress /></Stack>;

	return (
		<div id="add-property-page">
			<Stack className="main-title-box"><Typography className="main-title">Create a Scholarship</Typography><Typography className="sub-title">Share an official scholarship opportunity with students.</Typography></Stack>
			{(loadError || errors.form) && <Alert severity="error">{loadError?.message || errors.form}</Alert>}
			<Stack className="config scholarship-form">
				<section><Typography className="section-title">Basic Information</Typography><div className="field-grid">
					{field('Scholarship Title', 'scholarshipTitle', <input id="scholarshipTitle" value={form.scholarshipTitle} placeholder="e.g. Global Excellence Scholarship" onChange={(e) => setField('scholarshipTitle', e.target.value)} />)}
					{field('University / Provider', 'providerName', <input id="providerName" value={form.providerName} placeholder="University or funding organization" onChange={(e) => setField('providerName', e.target.value)} />)}
					{field('Country', 'hostCountry', <select id="hostCountry" value={form.hostCountry} onChange={(e) => setField('hostCountry', e.target.value)}><option value="">Select a country</option>{countryOptions.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}</select>)}
					{field('Official Application URL', 'officialApplicationUrl', <input id="officialApplicationUrl" type="url" value={form.officialApplicationUrl} placeholder="https://…" onChange={(e) => setField('officialApplicationUrl', e.target.value)} />)}
				</div></section>
				<section><Typography className="section-title">Academic Information</Typography><div className="field-grid three-columns">
					{field('Degree Level', 'degreeLevels', <select id="degreeLevels" value={form.degreeLevels[0] ?? ''} onChange={(e) => setField('degreeLevels', e.target.value ? [e.target.value] : [])}><option value="">Select level</option>{Object.values(DegreeLevel).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Scholarship Type', 'scholarshipType', <select id="scholarshipType" value={form.scholarshipType} onChange={(e) => setField('scholarshipType', e.target.value)}><option value="">Select type</option>{Object.values(ScholarshipType).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Funding Coverage', 'fundingCoverage', <select id="fundingCoverage" value={form.fundingCoverage} onChange={(e) => setField('fundingCoverage', e.target.value)}><option value="">Select coverage</option>{Object.values(FundingCoverage).map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select>)}
					{field('Field of Study', 'fieldOfStudy', <input id="fieldOfStudy" value={form.fieldOfStudy.join(', ')} placeholder="e.g. Engineering, Public Health" onChange={(e) => setField('fieldOfStudy', e.target.value.split(',').map((item) => item.trim()).filter(Boolean))} />)}
				</div></section>
				<section><Typography className="section-title">Funding and Eligibility</Typography><div className="field-grid">
					{field('Application Deadline', 'applicationDeadline', <input id="applicationDeadline" type="date" min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)} value={String(form.applicationDeadline)} onChange={(e) => setField('applicationDeadline', e.target.value)} />)}
					{field('Language Requirement', 'languageRequirement', <input id="languageRequirement" value={form.languageRequirement} placeholder="e.g. IELTS 6.5 or equivalent" onChange={(e) => setField('languageRequirement', e.target.value)} />)}
					{field('Eligible Nationalities', 'eligibleNationalities', <input id="eligibleNationalities" value={form.eligibleNationalities.join(', ')} placeholder="ALL or country codes, e.g. US, KR" onChange={(e) => setField('eligibleNationalities', e.target.value.toUpperCase().split(',').map((item) => item.trim()).filter(Boolean))} />)}
				</div></section>
				<section><Typography className="section-title">Description</Typography>{field('Scholarship Overview', 'description', <textarea id="description" rows={7} value={form.description} placeholder="Describe the scholarship, eligibility, and benefits." onChange={(e) => setField('description', e.target.value)} />)}</section>
				<section><Typography className="section-title">Media</Typography><Typography className="upload-help">Upload Scholarship Images (JPEG or PNG, up to 5 MB each, maximum 5)</Typography>
					<Button variant="outlined" disabled={uploading || form.scholarshipImages.length >= 5} onClick={() => inputRef.current?.click()}>{uploading ? 'Uploading…' : 'Browse Images'}</Button>
					<input ref={inputRef} hidden type="file" multiple accept="image/jpeg,image/png" onChange={uploadImages} />
					{errors.scholarshipImages && <Typography className="field-error" role="alert">{errors.scholarshipImages}</Typography>}
					<div className="image-previews">{form.scholarshipImages.map((image, index) => <div key={image} className="image-preview"><img src={`${process.env.REACT_APP_API_URL}/${image}`} alt={`Scholarship preview ${index + 1}`} /><button type="button" aria-label={`Remove image ${index + 1}`} onClick={() => setField('scholarshipImages', form.scholarshipImages.filter((_, itemIndex) => itemIndex !== index))}>×</button></div>)}</div>
				</section>
				<Stack className="submission-actions" direction="row"><Button variant="outlined" disabled={creating || updating || uploading} onClick={() => submit(ScholarshipSubmissionAction.SAVE_DRAFT)}>Save Draft</Button><Button variant="contained" disabled={creating || updating || uploading} onClick={() => submit(ScholarshipSubmissionAction.SUBMIT_FOR_REVIEW)}>{creating || updating ? 'Saving…' : 'Submit for Review'}</Button></Stack>
			</Stack>
		</div>
	);
};

export default AddProperty;
