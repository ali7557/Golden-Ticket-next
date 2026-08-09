import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Alert, Autocomplete, Button, Chip, CircularProgress, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material';
import axios from 'axios';
import { useRouter } from 'next/router';
import { APPLY_FOR_MENTOR, CREATE_MENTOR_SCHOLARSHIP_EXPERIENCE, UPDATE_MENTOR_SCHOLARSHIP_EXPERIENCE, UPDATE_MY_MENTOR_PROFILE } from '../../../apollo/user/mutation';
import { GET_MY_MENTOR_PROFILE, GET_MY_MENTOR_SCHOLARSHIP_EXPERIENCES, GET_PROPERTIES } from '../../../apollo/user/query';
import { getJwtToken } from '../../auth';
import { DegreeLevel } from '../../enums/property.enum';
import { BACKEND_STATIC_BASE_URL } from '../../config';

type Mode = 'profile' | 'addExperience' | 'experiences';
type MentorProfile = { biography?: string; expertise?: string[]; languages?: string[]; availableForMentoring?: boolean; verificationStatus: string; mentorStatus: string; rejectionReason?: string };
type Scholarship = { _id: string; scholarshipTitle?: string; providerName?: string; hostCountry?: string; degreeLevels?: DegreeLevel[]; fieldOfStudy?: string[] };
type ExperienceForm = {
	scholarshipId: string; universityName: string; hostCountry: string; degreeLevel: DegreeLevel | ''; fieldOfStudy: string;
	awardYear: string; studyStartYear: string; studyEndYear: string; currentStatus: string; experienceTitle: string;
	experienceSummary: string; applicationTips: string; interviewTips: string; advice: string; experienceImages: string[];
};

const emptyExperience: ExperienceForm = {
	scholarshipId: '', universityName: '', hostCountry: '', degreeLevel: '', fieldOfStudy: '', awardYear: '', studyStartYear: '', studyEndYear: '',
	currentStatus: 'CURRENT_STUDENT', experienceTitle: '', experienceSummary: '', applicationTips: '', interviewTips: '', advice: '', experienceImages: [],
};
const statusLabel = (value?: string) => value?.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) ?? 'Unknown';
const splitValues = (value: string) => value.split(',').map((item) => item.trim()).filter(Boolean);
const mediaUrl = (path: string) => /^https?:\/\//i.test(path) ? path : `${BACKEND_STATIC_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;

const MentorProfilePanel = () => {
	const { data, loading, error, refetch } = useQuery(GET_MY_MENTOR_PROFILE, { fetchPolicy: 'network-only', errorPolicy: 'all' });
	const profile: MentorProfile | undefined = data?.getMyMentorProfile;
	const [form, setForm] = useState({ biography: '', expertise: '', languages: '', availableForMentoring: true });
	const [initialized, setInitialized] = useState(false);
	const [message, setMessage] = useState('');
	const [apply, { loading: applying }] = useMutation(APPLY_FOR_MENTOR);
	const [update, { loading: updating }] = useMutation(UPDATE_MY_MENTOR_PROFILE);
	useEffect(() => {
		if (!profile || initialized) return;
		setForm({ biography: profile.biography ?? '', expertise: profile.expertise?.join(', ') ?? '', languages: profile.languages?.join(', ') ?? '', availableForMentoring: profile.availableForMentoring ?? true });
		setInitialized(true);
	}, [initialized, profile]);
	const submit = async () => {
		setMessage('');
		const input = { biography: form.biography.trim(), expertise: splitValues(form.expertise), languages: splitValues(form.languages), availableForMentoring: form.availableForMentoring };
		if (input.biography.length < 20 || !input.expertise.length || !input.languages.length) return setMessage('Add a biography of at least 20 characters, expertise, and languages.');
		try {
			if (!profile || profile.verificationStatus === 'DRAFT') await apply({ variables: { input } }); else await update({ variables: { input } });
			await refetch(); setMessage('Your mentor profile was submitted for review.');
		} catch (submitError: any) { setMessage(submitError.message); }
	};
	if (loading) return <CircularProgress size={28} />;
	const noProfile = !profile && Boolean(error);
	const isPending = profile?.verificationStatus === 'PENDING';
	return <Stack className="property-form mentor-profile-form" gap={3}>
		{profile?.verificationStatus === 'DRAFT' && <Alert severity="info">Complete your Mentor Profile and submit it for verification.</Alert>}
		{isPending && <Alert severity="info">Your Mentor application is under review.</Alert>}
		{profile && <Alert severity={profile.verificationStatus === 'VERIFIED' ? 'success' : profile.verificationStatus === 'REJECTED' ? 'error' : 'info'}>
			Status: {statusLabel(profile.verificationStatus)}{profile.rejectionReason ? ` — ${profile.rejectionReason}` : ''}
		</Alert>}
		{noProfile && <Alert severity="info">Complete your Mentor Profile to begin the verification process.</Alert>}
		{message && <Alert severity={message.startsWith('Your') ? 'success' : 'error'}>{message}</Alert>}
		<section className="form-section"><div className="section-heading"><span>01</span><div><h3>Mentor Profile</h3><p>Tell Golden Ticket students how you can help.</p></div></div>
			<div className="form-grid"><TextField multiline minRows={5} fullWidth label="Biography" value={form.biography} onChange={(event) => setForm({ ...form, biography: event.target.value })} />
			<TextField label="Expertise" helperText="Comma-separated" value={form.expertise} onChange={(event) => setForm({ ...form, expertise: event.target.value })} />
			<TextField label="Languages" helperText="Comma-separated" value={form.languages} onChange={(event) => setForm({ ...form, languages: event.target.value })} />
			<FormControlLabel control={<Switch checked={form.availableForMentoring} onChange={(event) => setForm({ ...form, availableForMentoring: event.target.checked })} />} label="Available for mentoring" /></div>
		</section>
		{!isPending && <Button variant="contained" disabled={applying || updating || profile?.verificationStatus === 'SUSPENDED'} onClick={submit}>{!profile || profile.verificationStatus === 'DRAFT' ? 'Submit Mentor Application' : 'Save and Resubmit'}</Button>}
	</Stack>;
};

const MentorExperienceForm = () => {
	const router = useRouter(); const inputRef = useRef<HTMLInputElement>(null);
	const experienceId = typeof router.query.experienceId === 'string' ? router.query.experienceId : '';
	const [search, setSearch] = useState(''); const [form, setForm] = useState<ExperienceForm>(emptyExperience); const [message, setMessage] = useState(''); const [uploading, setUploading] = useState(false);
	const { data: profileData, loading: profileLoading } = useQuery(GET_MY_MENTOR_PROFILE, { errorPolicy: 'ignore' });
	const { data: existingData } = useQuery(GET_MY_MENTOR_SCHOLARSHIP_EXPERIENCES, { variables: { input: { page: 1, limit: 100 } }, skip: !experienceId });
	const existing = existingData?.getMyMentorScholarshipExperiences?.list?.find((item: any) => item._id === experienceId);
	useEffect(() => {
		if (!existing) return;
		setForm({ scholarshipId: existing.scholarshipId, universityName: existing.universityName, hostCountry: existing.hostCountry, degreeLevel: existing.degreeLevel, fieldOfStudy: existing.fieldOfStudy, awardYear: String(existing.awardYear), studyStartYear: existing.studyStartYear ? String(existing.studyStartYear) : '', studyEndYear: existing.studyEndYear ? String(existing.studyEndYear) : '', currentStatus: existing.currentStatus, experienceTitle: existing.experienceTitle, experienceSummary: existing.experienceSummary, applicationTips: existing.applicationTips ?? '', interviewTips: existing.interviewTips ?? '', advice: existing.advice ?? '', experienceImages: existing.experienceImages ?? [] });
	}, [existing]);
	const verified = profileData?.getMyMentorProfile?.verificationStatus === 'VERIFIED' && profileData?.getMyMentorProfile?.mentorStatus === 'ACTIVE';
	const { data: scholarshipData, loading: scholarshipsLoading } = useQuery(GET_PROPERTIES, { variables: { input: { page: 1, limit: 20, sort: 'updatedAt', direction: 'DESC', search: { text: search } } } });
	const scholarships: Scholarship[] = scholarshipData?.getProperties?.list ?? [];
	const [createExperience, { loading: saving }] = useMutation(CREATE_MENTOR_SCHOLARSHIP_EXPERIENCE);
	const [updateExperience, { loading: updating }] = useMutation(UPDATE_MENTOR_SCHOLARSHIP_EXPERIENCE);
	const selectScholarship = (_: unknown, scholarship: Scholarship | null) => setForm({ ...form, scholarshipId: scholarship?._id ?? '', universityName: scholarship?.providerName ?? '', hostCountry: scholarship?.hostCountry ?? '', degreeLevel: scholarship?.degreeLevels?.[0] ?? '', fieldOfStudy: scholarship?.fieldOfStudy?.[0] ?? '' });
	const upload = async (files: File[]) => {
		if (!files.length) return; if (form.experienceImages.length + files.length > 5) return setMessage('A maximum of 5 images is allowed.');
		if (files.some((file) => !['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024)) return setMessage('Use JPEG/PNG images no larger than 5 MB.');
		setUploading(true); setMessage('');
		try {
			const payload = new FormData(); payload.append('operations', JSON.stringify({ query: 'mutation ImagesUploader($files: [Upload!]!, $target: String!) { imagesUploader(files: $files, target: $target) }', variables: { files: files.map(() => null), target: 'mentor-experience' } }));
			payload.append('map', JSON.stringify(Object.fromEntries(files.map((_, index) => [String(index), [`variables.files.${index}`]])))); files.forEach((file, index) => payload.append(String(index), file));
			const response = await axios.post(process.env.NEXT_PUBLIC_API_GRAPHQL_URL!, payload, { headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${getJwtToken()}` } });
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message); setForm({ ...form, experienceImages: [...form.experienceImages, ...response.data.data.imagesUploader] });
		} catch (uploadError: any) { setMessage(uploadError.message); } finally { setUploading(false); }
	};
	const submit = async () => {
		setMessage(''); if (!form.scholarshipId || !form.universityName || !form.hostCountry || !form.degreeLevel || !form.fieldOfStudy || !form.awardYear || form.experienceTitle.trim().length < 3 || form.experienceSummary.trim().length < 20) return setMessage('Complete every required field and provide an experience summary of at least 20 characters.');
		const input = { ...form, awardYear: Number(form.awardYear), studyStartYear: form.studyStartYear ? Number(form.studyStartYear) : undefined, studyEndYear: form.studyEndYear ? Number(form.studyEndYear) : undefined };
		try {
			if (experienceId) { const { scholarshipId: _, ...updateInput } = input; await updateExperience({ variables: { input: { ...updateInput, experienceId } } }); }
			else await createExperience({ variables: { input } });
			await router.push('/mypage?category=mentorExperiences');
		} catch (submitError: any) { setMessage(submitError.message); }
	};
	if (profileLoading) return <CircularProgress size={28} />; if (!verified) return <Alert severity="warning">A verified active Mentor Profile is required before adding scholarship experiences.</Alert>;
	return <Stack className="property-form mentor-experience-form" gap={3}>{experienceId && <Alert severity="info">Editing this experience will return it to Pending review.</Alert>}{message && <Alert severity="error">{message}</Alert>}
		<section className="form-section"><div className="section-heading"><span>01</span><div><h3>Scholarship</h3><p>Link your experience to an existing official scholarship.</p></div></div><div className="form-grid">
			<Autocomplete options={scholarships} loading={scholarshipsLoading} getOptionLabel={(option) => option.scholarshipTitle ?? option._id} onInputChange={(_, value) => setSearch(value)} onChange={selectScholarship} renderInput={(params) => <TextField {...params} label="Search Existing Scholarship *" />} />
			<TextField label="University *" value={form.universityName} onChange={(event) => setForm({ ...form, universityName: event.target.value })} /><TextField label="Country" value={form.hostCountry} inputProps={{ maxLength: 2 }} onChange={(event) => setForm({ ...form, hostCountry: event.target.value.toUpperCase() })} />
			<TextField select SelectProps={{ native: true }} label="Degree Level *" value={form.degreeLevel} onChange={(event) => setForm({ ...form, degreeLevel: event.target.value as DegreeLevel })}><option value="" />{Object.values(DegreeLevel).map((value) => <option key={value}>{value}</option>)}</TextField>
			<TextField label="Field of Study *" value={form.fieldOfStudy} onChange={(event) => setForm({ ...form, fieldOfStudy: event.target.value })} /><TextField type="number" label="Award Year *" value={form.awardYear} onChange={(event) => setForm({ ...form, awardYear: event.target.value })} />
		</div></section>
		<section className="form-section"><div className="section-heading"><span>02</span><div><h3>My Experience</h3></div></div><div className="form-grid"><TextField label="Experience Title *" value={form.experienceTitle} onChange={(event) => setForm({ ...form, experienceTitle: event.target.value })} /><TextField select SelectProps={{ native: true }} label="Current Status" value={form.currentStatus} onChange={(event) => setForm({ ...form, currentStatus: event.target.value })}>{['CURRENT_STUDENT','ALUMNI','AWARDEE'].map((value) => <option key={value}>{value}</option>)}</TextField><TextField type="number" label="Study Start Year" value={form.studyStartYear} onChange={(event) => setForm({ ...form, studyStartYear: event.target.value })} /><TextField type="number" label="Study End Year" value={form.studyEndYear} onChange={(event) => setForm({ ...form, studyEndYear: event.target.value })} /><TextField multiline minRows={5} fullWidth label="Experience Summary *" helperText="Share the application process, what helped you succeed, and what future applicants should know." value={form.experienceSummary} onChange={(event) => setForm({ ...form, experienceSummary: event.target.value })} /></div></section>
		<section className="form-section"><div className="section-heading"><span>03</span><div><h3>Advice</h3></div></div><div className="form-grid"><TextField multiline minRows={3} label="Application Tips" value={form.applicationTips} onChange={(event) => setForm({ ...form, applicationTips: event.target.value })} /><TextField multiline minRows={3} label="Interview Tips" value={form.interviewTips} onChange={(event) => setForm({ ...form, interviewTips: event.target.value })} /><TextField multiline minRows={3} label="Advice" value={form.advice} onChange={(event) => setForm({ ...form, advice: event.target.value })} /></div></section>
		<section className="form-section"><div className="section-heading"><span>04</span><div><h3>Media</h3><p>JPEG or PNG, up to five images.</p></div></div><input ref={inputRef} hidden multiple type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(Array.from(event.target.files ?? []))} /><Button variant="outlined" disabled={uploading} onClick={() => inputRef.current?.click()}>{uploading ? 'Uploading…' : 'Upload Experience Images'}</Button><Stack direction="row" gap={1} flexWrap="wrap">{form.experienceImages.map((image) => <Stack key={image} gap={0.5}><img src={mediaUrl(image)} alt="Experience preview" width={120} height={80} style={{ objectFit: 'cover', borderRadius: 8 }} /><Chip label={image.split('/').pop()} onDelete={() => setForm({ ...form, experienceImages: form.experienceImages.filter((value) => value !== image) })} /></Stack>)}</Stack></section>
		<Button variant="contained" disabled={saving || updating || uploading} onClick={submit}>{saving || updating ? 'Submitting…' : experienceId ? 'Save and Resubmit' : 'Submit Experience for Review'}</Button>
	</Stack>;
};

const MentorExperienceList = () => {
	const router = useRouter();
	const { data, loading, error, refetch } = useQuery(GET_MY_MENTOR_SCHOLARSHIP_EXPERIENCES, { variables: { input: { page: 1, limit: 20 } }, fetchPolicy: 'network-only' });
	const { data: scholarshipData } = useQuery(GET_PROPERTIES, { variables: { input: { page: 1, limit: 100, sort: 'updatedAt', direction: 'DESC', search: {} } } });
	const scholarshipNames = useMemo(() => new Map((scholarshipData?.getProperties?.list ?? []).map((item: Scholarship) => [item._id, item.scholarshipTitle])), [scholarshipData]);
	if (loading) return <CircularProgress size={28} />; if (error) return <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{error.message}</Alert>;
	const experiences = data?.getMyMentorScholarshipExperiences?.list ?? [];
	if (!experiences.length) return <Alert severity="info">No scholarship experiences yet.</Alert>;
	return <Stack gap={2}>{experiences.map((experience: any) => <Stack className="mypage-panel" p={2.5} gap={1} key={experience._id}><Stack direction="row" justifyContent="space-between" gap={2}><div><Typography variant="h6">{experience.experienceTitle}</Typography><Typography>{scholarshipNames.get(experience.scholarshipId) ?? experience.universityName}</Typography></div><Chip label={statusLabel(experience.verificationStatus)} /></Stack><Typography>{experience.universityName} · {experience.hostCountry} · {statusLabel(experience.degreeLevel)} · {experience.awardYear}</Typography><Typography>{experience.experienceSummary}</Typography><Stack direction="row" gap={1}>{experience.experienceImages?.map((image: string) => <img key={image} src={mediaUrl(image)} alt="Scholarship experience" width={100} height={68} style={{ objectFit: 'cover', borderRadius: 8 }} />)}</Stack>{experience.rejectionReason && <Alert severity="error">{experience.rejectionReason}</Alert>}<Button size="small" onClick={() => router.push({ pathname: '/mypage', query: { category: 'addMentorExperience', experienceId: experience._id } })}>Edit</Button></Stack>)}</Stack>;
};

const MentorWorkspace = ({ mode }: { mode: Mode }) => mode === 'profile' ? <MentorProfilePanel /> : mode === 'addExperience' ? <MentorExperienceForm /> : <MentorExperienceList />;
export default MentorWorkspace;
