import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QueryResult, useMutation, useQuery, useReactiveVar } from '@apollo/client';
import {
	Alert, Autocomplete, Button, Chip, CircularProgress, Collapse, Dialog, DialogActions, DialogContent,
	DialogTitle, LinearProgress, MenuItem, Stack, Switch, TextField, Typography,
} from '@mui/material';
import { Add, Check, DeleteOutline, EditOutlined, ExpandMore, LockOutlined, SchoolOutlined } from '@mui/icons-material';
import axios from 'axios';
import {
	APPLY_FOR_MENTOR, CREATE_MENTOR_SCHOLARSHIP_EXPERIENCE, REMOVE_MENTOR_SCHOLARSHIP_EXPERIENCE,
	START_MENTOR_ONBOARDING, UPDATE_MENTOR_SCHOLARSHIP_EXPERIENCE, UPDATE_MY_MENTOR_PROFILE,
} from '../../../apollo/user/mutation';
import { GET_MY_MENTOR_SCHOLARSHIP_EXPERIENCES, GET_PROPERTIES } from '../../../apollo/user/query';
import { getJwtToken } from '../../auth';
import { BACKEND_STATIC_BASE_URL } from '../../config';
import { COUNTRY_CODES } from '../../constants/countries';
import { MentorExperienceCurrentStatus, MentorStatus, MentorVerificationStatus } from '../../enums/mentor.enum';
import { DegreeLevel } from '../../enums/property.enum';
import { MentorScholarshipExperience, MentorProfile } from '../../types/mentor/mentor';
import { MentorProfileInput, MentorScholarshipExperienceInput } from '../../types/mentor/mentor.input';
import { Property } from '../../types/property/property';
import { sweetConfirmAlert } from '../../sweetAlert';
import { userVar } from '../../../apollo/store';
import MemberAvatar from '../common/MemberAvatar';
import { isNoDataFoundError } from '../../utils';
import { useRouter } from 'next/router';
import ProviderWorkspace from './ProviderWorkspace';

const EXPERTISE_OPTIONS = [
	'Scholarship Applications', 'Personal Statements / SOP', 'Interview Preparation', 'University Selection',
	'Visa Guidance', 'Student Life', 'Studying Abroad',
	'Government Scholarships', 'Fully Funded Scholarships', 'Undergraduate Applications', 'Master\'s Applications',
	'PhD Applications', 'Research Proposals', 'Document Preparation', 'Language Preparation',
	'Academic Guidance', 'Career Guidance', 'Living Abroad / Cultural Adaptation',
];

const LANGUAGE_OPTIONS = [
	'Afrikaans', 'Albanian', 'Amharic', 'Arabic', 'Armenian', 'Azerbaijani', 'Bengali', 'Bosnian',
	'Bulgarian', 'Burmese', 'Chinese', 'Croatian', 'Czech', 'Danish', 'Dutch', 'English', 'Estonian',
	'Filipino', 'Finnish', 'French', 'Georgian', 'German', 'Greek', 'Gujarati', 'Hebrew', 'Hindi',
	'Hungarian', 'Icelandic', 'Indonesian', 'Italian', 'Japanese', 'Kannada', 'Kazakh', 'Khmer', 'Korean',
	'Kyrgyz', 'Lao', 'Latvian', 'Lithuanian', 'Malay', 'Malayalam', 'Marathi', 'Mongolian', 'Nepali',
	'Norwegian', 'Pashto', 'Persian', 'Polish', 'Portuguese', 'Punjabi', 'Romanian', 'Russian', 'Serbian',
	'Sinhala', 'Slovak', 'Slovenian', 'Spanish', 'Swahili', 'Swedish', 'Tajik', 'Tamil', 'Telugu', 'Thai',
	'Turkish', 'Turkmen', 'Ukrainian', 'Urdu', 'Uzbek', 'Vietnamese',
];

const MAX_LANGUAGES = 10;

const validateLanguages = (languages: string[]) => {
	const trimmed = languages.map((language) => language.trim());
	if (trimmed.some((language) => !language)) {
		return { languages: trimmed.filter(Boolean), error: 'Languages cannot be blank.' };
	}
	if (trimmed.length > MAX_LANGUAGES) {
		return { languages: trimmed, error: `Add no more than ${MAX_LANGUAGES} languages.` };
	}
	const normalized = trimmed.map((language) => language.toLocaleLowerCase());
	if (new Set(normalized).size !== normalized.length) {
		return { languages: trimmed, error: 'Each language must be unique.' };
	}
	return { languages: trimmed, error: undefined };
};

const regionNames = typeof Intl !== 'undefined' && 'DisplayNames' in Intl
	? new Intl.DisplayNames(['en'], { type: 'region' })
	: null;
const countryLabel = (code: string) => `${regionNames?.of(code) ?? code} (${code})`;

const STATUS_LABELS: Record<MentorVerificationStatus, string> = {
	[MentorVerificationStatus.DRAFT]: 'Draft',
	[MentorVerificationStatus.PENDING]: 'Pending Review',
	[MentorVerificationStatus.VERIFIED]: 'Verified',
	[MentorVerificationStatus.REJECTED]: 'Rejected',
	[MentorVerificationStatus.SUSPENDED]: 'Suspended',
};

const EXPERIENCE_STATUS_LABELS: Record<MentorVerificationStatus, string> = {
	[MentorVerificationStatus.DRAFT]: 'Draft',
	[MentorVerificationStatus.PENDING]: 'Pending Review',
	[MentorVerificationStatus.VERIFIED]: 'Published',
	[MentorVerificationStatus.REJECTED]: 'Rejected',
	[MentorVerificationStatus.SUSPENDED]: 'Suspended',
};

const STUDY_STATUS_LABELS: Record<MentorExperienceCurrentStatus, string> = {
	[MentorExperienceCurrentStatus.AWARDED_NOT_STARTED]: 'Awarded — Not Started',
	[MentorExperienceCurrentStatus.CURRENTLY_STUDYING]: 'Currently Studying',
	[MentorExperienceCurrentStatus.GRADUATED]: 'Graduated',
};

type ProfileForm = MentorProfileInput;
type ExperienceForm = Omit<MentorScholarshipExperienceInput, 'degreeLevel' | 'awardYear'> & {
	degreeLevel: DegreeLevel | '';
	awardYear: number | '';
};

const emptyProfile: ProfileForm = {
	homeCountry: '', biography: '', expertise: [], languages: [], availableForMentoring: true,
};

const emptyExperience: ExperienceForm = {
	scholarshipId: '', universityName: '', hostCountry: '', degreeLevel: '', fieldOfStudy: '', awardYear: '',
	currentStatus: MentorExperienceCurrentStatus.CURRENTLY_STUDYING, experienceTitle: '', experienceSummary: '',
	applicationTips: '', interviewTips: '', advice: '', experienceImages: [],
};

const mediaUrl = (path: string) => /^https?:\/\//i.test(path)
	? path
	: `${BACKEND_STATIC_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\/+/, '')}`;

const yearLabel = (experience: MentorScholarshipExperience) => {
	if (experience.studyStartYear && experience.studyEndYear) return `${experience.studyStartYear}–${experience.studyEndYear}`;
	if (experience.studyStartYear) return `${experience.studyStartYear}–Present`;
	return String(experience.awardYear);
};

type ProfileSection = 'personal' | 'mentor' | 'experience' | 'provider';
type ProfileFieldErrors = Partial<Record<'homeCountry' | 'biography' | 'expertise' | 'languages', string>>;

const MentorWorkspace = ({ personalInformation, profileQuery }: { personalInformation: React.ReactNode; profileQuery: QueryResult<{ getMyMentorProfile: MentorProfile }> }) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [activeSection, setActiveSection] = useState<ProfileSection>('personal');
	const [openMentorSection, setOpenMentorSection] = useState<'about' | 'expertise'>('about');
	const [profileForm, setProfileForm] = useState<ProfileForm>(emptyProfile);
	const [profileMessage, setProfileMessage] = useState('');
	const [profileErrors, setProfileErrors] = useState<ProfileFieldErrors>({});
	const [languageInput, setLanguageInput] = useState('');
	const [editorOpen, setEditorOpen] = useState(false);
	const [editingExperience, setEditingExperience] = useState<MentorScholarshipExperience | null>(null);
	const aboutPanelRef = useRef<HTMLDivElement>(null);
	const expertisePanelRef = useRef<HTMLDivElement>(null);
	const sectionInitializationRef = useRef(false);

	const profile = profileQuery.data?.getMyMentorProfile;
	const profileMissing = !profile && isNoDataFoundError(profileQuery.error);
	const verifiedActive = profile?.verificationStatus === MentorVerificationStatus.VERIFIED
		&& profile?.mentorStatus === MentorStatus.ACTIVE;
	const experiencesQuery = useQuery(GET_MY_MENTOR_SCHOLARSHIP_EXPERIENCES, {
		variables: { input: { page: 1, limit: 100 } }, skip: !verifiedActive, fetchPolicy: 'network-only', context: { allowNoDataFound: true },
	});
	const experiencesError = isNoDataFoundError(experiencesQuery.error) ? undefined : experiencesQuery.error;
	const experiences: MentorScholarshipExperience[] = experiencesQuery.data?.getMyMentorScholarshipExperiences?.list ?? [];

	const [startOnboarding, startState] = useMutation(START_MENTOR_ONBOARDING);
	const [applyForMentor, applyState] = useMutation(APPLY_FOR_MENTOR);
	const [updateProfile, updateState] = useMutation(UPDATE_MY_MENTOR_PROFILE);

	useEffect(() => {
		if (!router.isReady || sectionInitializationRef.current) return;
		sectionInitializationRef.current = true;
		if (router.query.section === 'mentor' || router.query.section === 'provider') {
			setActiveSection(router.query.section);
		}
	}, [router.isReady, router.query.section]);

	useEffect(() => {
		if (!profile) return;
		setProfileForm({
			homeCountry: profile.homeCountry ?? '', biography: profile.biography ?? '', expertise: profile.expertise ?? [],
			languages: profile.languages ?? [], availableForMentoring: profile.availableForMentoring ?? true,
		});
	}, [profile?._id, profile?.updatedAt]);

	const strengthItems = useMemo(() => {
		const personalComplete = Boolean(user.memberNick?.trim() && user.memberImage && user.memberPhone?.trim() && user.memberAddress?.trim());
		if (!profile) return [{ label: 'Personal information', complete: personalComplete }];
		const items = [
			{ label: 'Personal information', complete: personalComplete },
			{ label: 'Biography', complete: profileForm.biography.trim().length >= 20 },
			{ label: 'Expertise', complete: profileForm.expertise.length > 0 },
			{ label: 'Languages', complete: profileForm.languages.length > 0 },
			{ label: 'Mentor verification', complete: profile.verificationStatus === MentorVerificationStatus.VERIFIED },
		];
		if (verifiedActive) items.push({ label: 'Scholarship experience', complete: experiences.length > 0 });
		return items;
	}, [experiences.length, profile, profileForm, user.memberAddress, user.memberImage, user.memberNick, user.memberPhone, verifiedActive]);
	const completeness = Math.round((strengthItems.filter((item) => item.complete).length / strengthItems.length) * 100);

	const begin = async () => {
		setProfileMessage('');
		try {
			await startOnboarding();
			await profileQuery.refetch();
			setActiveSection('mentor');
		} catch (error: any) { setProfileMessage(error.message); }
	};

	const submitProfile = async () => {
		if (applyState.loading || updateState.loading) return;
		setProfileMessage('');
		const languageValidation = validateLanguages(profileForm.languages);
		const languages = languageValidation.languages;
		const input: ProfileForm = { ...profileForm, homeCountry: profileForm.homeCountry.trim(), biography: profileForm.biography.trim(), languages };
		const errors: ProfileFieldErrors = {
			...(!input.homeCountry && { homeCountry: 'Select your home country.' }),
			...(input.biography.length < 20 && { biography: 'Biography must contain at least 20 characters.' }),
			...(!input.expertise.length && { expertise: 'Select at least one area of expertise.' }),
			...(languageValidation.error
				? { languages: languageValidation.error }
				: !input.languages.length ? { languages: 'Add at least one language.' } : {}),
		};
		setProfileErrors(errors);
		const aboutSelector = errors.homeCountry ? '.mentor-home-country-field [role="combobox"]'
			: errors.biography ? '.mentor-biography-field textarea' : '';
		const expertiseSelector = errors.expertise ? '.mentor-expertise-field input'
			: errors.languages ? '.mentor-languages-field input' : '';
		if (aboutSelector || expertiseSelector) {
			setProfileMessage(Object.values(errors)[0] ?? 'Complete the required mentor profile fields.');
			const invalidSection = aboutSelector ? 'about' : 'expertise';
			const invalidSelector = aboutSelector || expertiseSelector;
			setOpenMentorSection(invalidSection);
			window.setTimeout(() => {
				const panel = invalidSection === 'about' ? aboutPanelRef.current : expertisePanelRef.current;
				const field = panel?.querySelector<HTMLElement>(invalidSelector);
				field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
				field?.focus();
			}, 220);
			return;
		}
		if (languages.some((language, index) => language !== profileForm.languages[index])) {
			setProfileForm(input);
		}
		setLanguageInput('');
		try {
			if (profile?.verificationStatus === MentorVerificationStatus.DRAFT) {
				await applyForMentor({ variables: { input } });
			} else {
				await updateProfile({ variables: { input } });
			}
			await profileQuery.refetch();
			setProfileMessage('Your mentor profile was submitted for review.');
		} catch (error: any) { setProfileMessage(error.message); }
	};

	if (profileQuery.loading) return <div className="mentor-loading"><CircularProgress size={28} /><span>Loading mentor profile…</span></div>;
	if (!profile && profileQuery.error && !profileMissing) return <Alert severity="error" action={<Button onClick={() => profileQuery.refetch()}>Retry</Button>}>{profileQuery.error.message}</Alert>;

	if (!profile) return (
		<div id="my-profile-page" className="unified-profile-workspace">
			<ProfileIdentity profile={undefined} completeness={completeness} strengthItems={strengthItems} onPrimaryAction={begin} primaryLabel={startState.loading ? 'Starting…' : 'Become a Mentor'} primaryDisabled={startState.loading} />
			<ProfileTabs activeSection={activeSection} onChange={setActiveSection} />
			{activeSection === 'personal' && personalInformation}
			{activeSection === 'mentor' && <section className="mentor-onboarding-empty">
				<div className="mentor-empty-icon"><SchoolOutlined /></div><span className="mentor-kicker">MENTOR PROFILE</span><h2>Become a Mentor</h2><p>Share your scholarship experience and help future students navigate applications, universities, and life abroad.</p>
				<div className="mentor-onboarding-benefits"><span><Check />Your mentoring expertise</span><span><Check />Languages</span><span><Check />Scholarship background</span><span><Check />Study experience</span></div>
				{profileMessage && <Alert severity="error">{profileMessage}</Alert>}<Button variant="contained" disabled={startState.loading} onClick={begin}>{startState.loading ? 'Starting…' : 'Become a Mentor'}</Button>
			</section>}
			{activeSection === 'experience' && <section className="mentor-editor-card mentor-experiences-section"><header><div><span>03</span><div><h3>Scholarship Experience</h3><p>Connect your scholarship background to your mentor profile.</p></div></div></header><div className="mentor-experience-locked"><LockOutlined /><div><strong>Available after your Mentor Profile is verified</strong><span>Start and complete your mentor profile before adding scholarship experience.</span></div></div></section>}
			{activeSection === 'provider' && <ProviderWorkspace />}
		</div>
	);

	const locked = profile.verificationStatus === MentorVerificationStatus.SUSPENDED;
	const savingProfile = applyState.loading || updateState.loading;
	return (
		<div id="my-profile-page" className="unified-profile-workspace">
		<ProfileIdentity profile={profile} completeness={completeness} strengthItems={strengthItems}
			onPrimaryAction={() => setActiveSection('mentor')}
			primaryLabel={profile.verificationStatus === MentorVerificationStatus.DRAFT ? 'Complete Mentor Profile' : profile.verificationStatus === MentorVerificationStatus.PENDING ? 'Pending Review' : profile.verificationStatus === MentorVerificationStatus.VERIFIED ? 'Profile Verified' : profile.verificationStatus === MentorVerificationStatus.REJECTED ? 'Update & Resubmit' : 'Profile Suspended'}
			primaryDisabled={profile.verificationStatus === MentorVerificationStatus.PENDING || profile.verificationStatus === MentorVerificationStatus.VERIFIED || profile.verificationStatus === MentorVerificationStatus.SUSPENDED} />
		<ProfileTabs activeSection={activeSection} onChange={setActiveSection} />
		{activeSection === 'personal' && personalInformation}

		{activeSection === 'mentor' && <div className="mentor-section-stack">
		<ProfileStatus profile={profile} />
		{profileMessage && <Alert severity={profileMessage.startsWith('Your') ? 'success' : 'error'}>{profileMessage}</Alert>}

		<section className={`mentor-editor-card mentor-accordion${openMentorSection === 'about' ? ' is-open' : ''}`}>
			<button type="button" className="mentor-accordion-trigger" aria-expanded={openMentorSection === 'about'} aria-controls="mentor-about-panel" onClick={() => setOpenMentorSection('about')}>
				<span className="mentor-accordion-number">01</span><span className="mentor-accordion-copy"><strong>About You</strong><small>Background and mentoring availability</small></span><ExpandMore className="mentor-accordion-chevron" />
			</button>
			<Collapse in={openMentorSection === 'about'}>
			<div id="mentor-about-panel" className="mentor-accordion-panel" ref={aboutPanelRef}>
			<div className="mentor-form-grid">
				<TextField className="mentor-home-country-field" select required label="Home Country" error={Boolean(profileErrors.homeCountry)} helperText={profileErrors.homeCountry} value={profileForm.homeCountry} onChange={(event) => { setProfileForm({ ...profileForm, homeCountry: event.target.value }); setProfileErrors((current) => ({ ...current, homeCountry: undefined })); }}>
					{COUNTRY_CODES.map((code) => <MenuItem key={code} value={code}>{countryLabel(code)}</MenuItem>)}
				</TextField>
				<div className="mentor-availability"><div><strong>Available for mentoring</strong><span>Let students know you are currently open to questions.</span></div><Switch checked={profileForm.availableForMentoring} onChange={(event) => setProfileForm({ ...profileForm, availableForMentoring: event.target.checked })} inputProps={{ 'aria-label': 'Available for mentoring' }} /></div>
				<TextField className="mentor-full-field mentor-biography-field" required multiline minRows={4} label="Biography" error={Boolean(profileErrors.biography)} helperText={profileErrors.biography ?? `${profileForm.biography.length}/3000 characters`} inputProps={{ maxLength: 3000 }} value={profileForm.biography} onChange={(event) => { setProfileForm({ ...profileForm, biography: event.target.value }); setProfileErrors((current) => ({ ...current, biography: undefined })); }} />
			</div>
			</div>
			</Collapse>
		</section>

		<section className={`mentor-editor-card mentor-accordion${openMentorSection === 'expertise' ? ' is-open' : ''}`}>
			<button type="button" className="mentor-accordion-trigger" aria-expanded={openMentorSection === 'expertise'} aria-controls="mentor-expertise-panel" onClick={() => setOpenMentorSection('expertise')}>
				<span className="mentor-accordion-number">02</span><span className="mentor-accordion-copy"><strong>Mentoring Expertise</strong><small>Expertise and languages</small></span><ExpandMore className="mentor-accordion-chevron" />
			</button>
			<Collapse in={openMentorSection === 'expertise'}>
			<div id="mentor-expertise-panel" className="mentor-accordion-panel mentor-expertise-panel" ref={expertisePanelRef}>
			<Autocomplete className="mentor-expertise-field" multiple options={EXPERTISE_OPTIONS} value={profileForm.expertise} onChange={(_, expertise) => { setProfileForm({ ...profileForm, expertise }); setProfileErrors((current) => ({ ...current, expertise: undefined })); }} renderInput={(params) => <TextField {...params} label="Expertise" required error={Boolean(profileErrors.expertise)} helperText={profileErrors.expertise} />} />
			<Autocomplete
				className="mentor-languages-field"
				multiple
				filterSelectedOptions
				options={LANGUAGE_OPTIONS}
				value={profileForm.languages}
				inputValue={languageInput}
				isOptionEqualToValue={(option, value) => option.toLocaleLowerCase() === value.toLocaleLowerCase()}
				getOptionDisabled={() => profileForm.languages.length >= MAX_LANGUAGES}
				onInputChange={(_, value) => setLanguageInput(value)}
				onChange={(_, languages) => {
					const validation = validateLanguages(languages);
					if (validation.error) {
						setProfileErrors((current) => ({ ...current, languages: validation.error }));
						return;
					}
					setProfileForm({ ...profileForm, languages: validation.languages });
					setLanguageInput('');
					setProfileErrors((current) => ({ ...current, languages: undefined }));
				}}
				renderInput={(params) => <TextField {...params} label="Languages" required placeholder="Search and add a language" error={Boolean(profileErrors.languages)} helperText={profileErrors.languages ?? `Select up to ${MAX_LANGUAGES} languages (${profileForm.languages.length}/${MAX_LANGUAGES})`} />}
			/>
			<div className="mentor-profile-actions"><Button variant="contained" disabled={savingProfile || locked} onClick={submitProfile}>{savingProfile ? 'Submitting…' : profile.verificationStatus === MentorVerificationStatus.DRAFT ? 'Submit for Review' : 'Save and Resubmit'}</Button></div>
			</div>
			</Collapse>
		</section>
		</div>}

		{activeSection === 'experience' && <section className="mentor-editor-card mentor-experiences-section">
			<header><div><span>03</span><div><h3>Scholarship Experience</h3><p>Connect your experience to an official Golden Ticket scholarship.</p></div></div>
				<Button startIcon={<Add />} variant="contained" disabled={!verifiedActive} onClick={() => { setEditingExperience(null); setEditorOpen(true); }}>Add Scholarship Experience</Button>
			</header>
			{!verifiedActive && <div className="mentor-experience-locked"><LockOutlined /><div><strong>Scholarship Experience locked</strong><span>Scholarship experiences become available after your Mentor Profile is Verified and Active.</span></div></div>}
			{verifiedActive && experiencesQuery.loading && <CircularProgress size={24} />}
			{verifiedActive && experiencesError && <Alert severity="error" action={<Button onClick={() => experiencesQuery.refetch()}>Retry</Button>}>{experiencesError.message}</Alert>}
			{verifiedActive && !experiencesQuery.loading && !experiences.length && <div className="mentor-experience-empty"><SchoolOutlined /><strong>No scholarship experiences yet</strong><span>Add your first verified scholarship journey.</span></div>}
			<div className="mentor-experience-list">{experiences.map((experience) => <ExperienceCard key={experience._id} experience={experience} onEdit={() => { setEditingExperience(experience); setEditorOpen(true); }} onRemoved={() => experiencesQuery.refetch()} />)}</div>
		</section>}

		{activeSection === 'provider' && <ProviderWorkspace />}
		<ExperienceDialog open={editorOpen} experience={editingExperience} onClose={() => setEditorOpen(false)} onSaved={async () => { setEditorOpen(false); await experiencesQuery.refetch(); }} />
	</div>
	);
};

const ProfileTabs = ({ activeSection, onChange }: { activeSection: ProfileSection; onChange: (section: ProfileSection) => void }) => (
	<nav className="profile-section-nav" aria-label="Profile sections">
		{([['personal', 'Personal Information'], ['mentor', 'Mentor Profile'], ['experience', 'Scholarship Experience'], ['provider', 'Organization / Provider']] as const).map(([value, label]) => <button type="button" className={activeSection === value ? 'is-active' : ''} onClick={() => onChange(value)} key={value}>{label}</button>)}
	</nav>
);

const ProfileIdentity = ({ profile, completeness, strengthItems, onPrimaryAction, primaryLabel, primaryDisabled }: { profile?: MentorProfile; completeness: number; strengthItems: { label: string; complete: boolean }[]; onPrimaryAction: () => void; primaryLabel: string; primaryDisabled: boolean }) => {
	const user = useReactiveVar(userVar);
	const displayName = user.memberFullName?.trim() || user.memberNick?.trim() || 'Golden Ticket member';
	const stateLabel = !profile ? 'Student Profile' : profile.verificationStatus === MentorVerificationStatus.VERIFIED ? 'Verified Mentor' : profile.verificationStatus === MentorVerificationStatus.PENDING ? 'Mentor Applicant' : STATUS_LABELS[profile.verificationStatus];
	return <section className="profile-identity-card"><div className="profile-identity-main"><MemberAvatar memberImage={user.memberImage} name={displayName} /><div><span className={`mentor-state-badge state-${profile?.verificationStatus?.toLowerCase() ?? 'member'}`}>{stateLabel}</span><h1>{displayName}</h1><p>@{user.memberNick}{profile?.homeCountry ? ` · ${countryLabel(profile.homeCountry)}` : ''}</p><small>{profile?.biography || 'Manage your personal identity and build a trusted mentor presence in one place.'}</small></div></div><div className="profile-strength-panel"><div className="profile-strength-top"><strong>{completeness}%</strong><span>Profile completeness</span></div><LinearProgress variant="determinate" value={completeness} /><div className="profile-strength-list">{strengthItems.map((item) => <span className={item.complete ? 'is-complete' : ''} key={item.label}><Check />{item.label}</span>)}</div><Button variant="contained" disabled={primaryDisabled} onClick={onPrimaryAction}>{primaryLabel}</Button></div></section>;
};

const ProfileStatus = ({ profile }: { profile: MentorProfile }) => {
	const severity = profile.verificationStatus === MentorVerificationStatus.VERIFIED ? 'success'
		: profile.verificationStatus === MentorVerificationStatus.REJECTED || profile.verificationStatus === MentorVerificationStatus.SUSPENDED ? 'error' : 'info';
	return <div className={`mentor-profile-status status-${severity}`} role="status"><strong>{STATUS_LABELS[profile.verificationStatus]}</strong><span>{profile.verificationStatus === MentorVerificationStatus.DRAFT && 'Complete the required sections and submit for review.'}{profile.verificationStatus === MentorVerificationStatus.PENDING && 'Your application is being reviewed.'}{profile.verificationStatus === MentorVerificationStatus.VERIFIED && 'Your mentor profile is verified and active.'}{profile.verificationStatus === MentorVerificationStatus.SUSPENDED && 'Your mentor profile is currently suspended.'}{profile.rejectionReason && profile.rejectionReason}</span></div>;
};

const ExperienceCard = ({ experience, onEdit, onRemoved }: { experience: MentorScholarshipExperience; onEdit: () => void; onRemoved: () => void }) => {
	const [removeExperience, removeState] = useMutation(REMOVE_MENTOR_SCHOLARSHIP_EXPERIENCE);
	const [removeError, setRemoveError] = useState('');
	const remove = async () => {
		if (!await sweetConfirmAlert('Remove this scholarship experience?')) return;
		setRemoveError('');
		try {
			await removeExperience({ variables: { experienceId: experience._id } });
			onRemoved();
		} catch (error: any) { setRemoveError(error.message); }
	};
	return <article className="mentor-experience-card">
		<div className="mentor-experience-main"><div><Chip size="small" label={EXPERIENCE_STATUS_LABELS[experience.verificationStatus]} className={`mentor-status-${experience.verificationStatus.toLowerCase()}`} /><h4>{experience.scholarship?.scholarshipTitle ?? experience.experienceTitle}</h4><p>{experience.universityName}</p><span>{experience.degreeLevel.replace(/_/g, ' ')} · {experience.fieldOfStudy}</span><span>{STUDY_STATUS_LABELS[experience.currentStatus]} · {yearLabel(experience)}</span></div>
			<div className="mentor-card-actions"><Button size="small" startIcon={<EditOutlined />} onClick={onEdit}>Edit</Button><Button size="small" className="mentor-remove-action" startIcon={<DeleteOutline />} disabled={removeState.loading} onClick={remove}>Remove</Button></div></div>
		{experience.rejectionReason && <Alert severity="error">{experience.rejectionReason}</Alert>}
		{removeError && <Alert severity="error">{removeError}</Alert>}
	</article>;
};

const ExperienceDialog = ({ open, experience, onClose, onSaved }: { open: boolean; experience: MentorScholarshipExperience | null; onClose: () => void; onSaved: () => void }) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const [form, setForm] = useState<ExperienceForm>(emptyExperience);
	const [selectedScholarship, setSelectedScholarship] = useState<Property | null>(null);
	const [searchText, setSearchText] = useState('');
	const [debouncedSearch, setDebouncedSearch] = useState('');
	const [message, setMessage] = useState('');
	const [uploading, setUploading] = useState(false);
	const currentYear = new Date().getFullYear();

	useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(searchText.trim()), 300); return () => clearTimeout(timer); }, [searchText]);
	useEffect(() => {
		if (!open) return;
		setMessage('');
		if (!experience) { setForm(emptyExperience); setSelectedScholarship(null); setSearchText(''); return; }
		setForm({
			scholarshipId: experience.scholarshipId, universityName: experience.universityName, hostCountry: experience.hostCountry,
			degreeLevel: experience.degreeLevel, fieldOfStudy: experience.fieldOfStudy, awardYear: experience.awardYear,
			studyStartYear: experience.studyStartYear, studyEndYear: experience.studyEndYear, currentStatus: experience.currentStatus,
			experienceTitle: experience.experienceTitle, experienceSummary: experience.experienceSummary,
			applicationTips: experience.applicationTips ?? '', interviewTips: experience.interviewTips ?? '', advice: experience.advice ?? '',
			experienceImages: experience.experienceImages ?? [],
		});
		setSelectedScholarship(experience.scholarship ? { ...experience.scholarship } as Property : null);
	}, [open, experience]);

	const matchedCountries = useMemo(() => {
		const normalized = debouncedSearch.toLowerCase();
		if (!normalized) return [];
		return COUNTRY_CODES.filter((code) => code.toLowerCase() === normalized || (regionNames?.of(code)?.toLowerCase().includes(normalized) ?? false));
	}, [debouncedSearch]);
	const scholarshipQuery = useQuery(GET_PROPERTIES, {
		variables: { input: { page: 1, limit: 20, sort: 'updatedAt', direction: 'DESC', search: matchedCountries.length ? { hostCountries: matchedCountries } : { text: debouncedSearch } } },
		skip: !open || Boolean(experience),
		context: { allowNoDataFound: true },
	});
	const scholarships: Property[] = scholarshipQuery.data?.getProperties?.list ?? [];
	const [createExperience, createState] = useMutation(CREATE_MENTOR_SCHOLARSHIP_EXPERIENCE);
	const [updateExperience, updateState] = useMutation(UPDATE_MENTOR_SCHOLARSHIP_EXPERIENCE);

	const selectScholarship = (_: unknown, scholarship: Property | null) => {
		setSelectedScholarship(scholarship);
		setForm({ ...form, scholarshipId: scholarship?._id ?? '', hostCountry: scholarship?.hostCountry ?? '', degreeLevel: scholarship?.degreeLevels?.[0] ?? '', fieldOfStudy: scholarship?.fieldOfStudy?.[0] ?? '' });
	};

	const upload = async (files: File[]) => {
		if (!files.length) return;
		if ((form.experienceImages?.length ?? 0) + files.length > 5) return setMessage('A maximum of five images is allowed.');
		if (files.some((file) => !['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024)) return setMessage('Use JPEG or PNG images no larger than 5 MB.');
		setUploading(true); setMessage('');
		try {
			const payload = new FormData();
			payload.append('operations', JSON.stringify({ query: 'mutation ImagesUploader($files: [Upload!]!, $target: String!) { imagesUploader(files: $files, target: $target) }', variables: { files: files.map(() => null), target: 'mentor-experience' } }));
			payload.append('map', JSON.stringify(Object.fromEntries(files.map((_, index) => [String(index), [`variables.files.${index}`]]))));
			files.forEach((file, index) => payload.append(String(index), file));
			const response = await axios.post(process.env.NEXT_PUBLIC_API_GRAPHQL_URL!, payload, { headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${getJwtToken()}` } });
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message);
			setForm({ ...form, experienceImages: [...(form.experienceImages ?? []), ...response.data.data.imagesUploader] });
		} catch (error: any) { setMessage(error.message); } finally { setUploading(false); }
	};

	const submit = async () => {
		setMessage('');
		if (!form.scholarshipId || !form.universityName.trim() || !form.hostCountry || !form.degreeLevel || !form.fieldOfStudy.trim() || !form.awardYear || form.experienceTitle.trim().length < 3 || form.experienceSummary.trim().length < 20) return setMessage('Complete every required field and provide at least 20 characters for My Experience.');
		if (form.studyStartYear && form.studyEndYear && form.studyEndYear < form.studyStartYear) return setMessage('Study end year cannot be before the start year.');
		if (form.currentStatus === MentorExperienceCurrentStatus.AWARDED_NOT_STARTED && form.studyEndYear) return setMessage('Awarded — Not Started cannot have a study end year.');
		const input: MentorScholarshipExperienceInput = { ...form, degreeLevel: form.degreeLevel as DegreeLevel, awardYear: Number(form.awardYear), studyStartYear: form.studyStartYear ? Number(form.studyStartYear) : undefined, studyEndYear: form.studyEndYear ? Number(form.studyEndYear) : undefined };
		if (!experience) {
			if (!input.applicationTips?.trim()) delete input.applicationTips;
			if (!input.interviewTips?.trim()) delete input.interviewTips;
			if (!input.advice?.trim()) delete input.advice;
		}
		try {
			if (experience) { const { scholarshipId: _scholarshipId, ...updateInput } = input; await updateExperience({ variables: { input: { ...updateInput, experienceId: experience._id } } }); }
			else await createExperience({ variables: { input } });
			await onSaved();
		} catch (error: any) { setMessage(error.message); }
	};

	return <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" className="mentor-experience-dialog">
		<DialogTitle>{experience ? 'Edit Scholarship Experience' : 'Add Scholarship Experience'}<span>Link your journey to an existing Golden Ticket scholarship.</span></DialogTitle>
		<DialogContent dividers><Stack gap={2.25}>
			{message && <Alert severity="error">{message}</Alert>}
			<Autocomplete disabled={Boolean(experience)} options={scholarships} loading={scholarshipQuery.loading} value={selectedScholarship} filterOptions={(options) => options} getOptionLabel={(option) => option.scholarshipTitle ?? ''} isOptionEqualToValue={(option, value) => option._id === value._id} onInputChange={(_, value) => setSearchText(value)} onChange={selectScholarship} renderOption={(props, option) => <li {...props} key={option._id}><div className="mentor-scholarship-option"><strong>{option.scholarshipTitle}</strong><span>{option.providerName} · {option.hostCountry}</span></div></li>} renderInput={(params) => <TextField {...params} required label="Search scholarships" placeholder="Search by title, provider, or country" />} />
			<div className="mentor-form-grid"><TextField required label="University" value={form.universityName} inputProps={{ maxLength: 160 }} onChange={(event) => setForm({ ...form, universityName: event.target.value })} /><TextField select required label="Host Country" value={form.hostCountry} onChange={(event) => setForm({ ...form, hostCountry: event.target.value })}>{COUNTRY_CODES.map((code) => <MenuItem key={code} value={code}>{countryLabel(code)}</MenuItem>)}</TextField>
				<TextField select required label="Degree Level" value={form.degreeLevel} onChange={(event) => setForm({ ...form, degreeLevel: event.target.value as DegreeLevel })}>{Object.values(DegreeLevel).map((value) => <MenuItem key={value} value={value}>{value.replace(/_/g, ' ')}</MenuItem>)}</TextField><TextField required label="Field / Major" value={form.fieldOfStudy} inputProps={{ maxLength: 160 }} onChange={(event) => setForm({ ...form, fieldOfStudy: event.target.value })} />
				<TextField select required label="Status" value={form.currentStatus} onChange={(event) => setForm({ ...form, currentStatus: event.target.value as MentorExperienceCurrentStatus, ...(event.target.value === MentorExperienceCurrentStatus.AWARDED_NOT_STARTED ? { studyEndYear: undefined } : {}) })}>{Object.values(MentorExperienceCurrentStatus).map((value) => <MenuItem key={value} value={value}>{STUDY_STATUS_LABELS[value]}</MenuItem>)}</TextField><TextField required type="number" label="Award Year" value={form.awardYear} inputProps={{ min: 1950, max: currentYear + 5 }} onChange={(event) => setForm({ ...form, awardYear: event.target.value ? Number(event.target.value) : '' })} />
				<TextField type="number" label="Study Start Year" value={form.studyStartYear ?? ''} inputProps={{ min: 1950, max: currentYear + 10 }} onChange={(event) => setForm({ ...form, studyStartYear: event.target.value ? Number(event.target.value) : undefined })} /><TextField disabled={form.currentStatus === MentorExperienceCurrentStatus.AWARDED_NOT_STARTED} type="number" label="Study End / Expected Graduation" value={form.studyEndYear ?? ''} inputProps={{ min: 1950, max: currentYear + 10 }} onChange={(event) => setForm({ ...form, studyEndYear: event.target.value ? Number(event.target.value) : undefined })} />
				<TextField className="mentor-full-field" required label="Experience Title" value={form.experienceTitle} inputProps={{ maxLength: 160 }} onChange={(event) => setForm({ ...form, experienceTitle: event.target.value })} /><TextField className="mentor-full-field mentor-experience-narrative" required multiline minRows={6} maxRows={14} label="My Experience" helperText="Share your scholarship journey, application process, interview experience, challenges, and advice for future students." value={form.experienceSummary} inputProps={{ maxLength: 10000 }} onChange={(event) => setForm({ ...form, experienceSummary: event.target.value })} />
			</div>
			<div className="mentor-experience-images"><Typography component="h3">Experience Images <span>(optional)</span></Typography>
				<input ref={inputRef} hidden multiple type="file" accept="image/jpeg,image/png" onChange={(event) => void upload(Array.from(event.target.files ?? []))} /><Button variant="outlined" disabled={uploading} onClick={() => inputRef.current?.click()}>{uploading ? 'Uploading…' : 'Upload Experience Images'}</Button><div className="mentor-image-list">{form.experienceImages?.map((image) => <div key={image}><img src={mediaUrl(image)} alt="Experience preview" /><Chip size="small" label="Remove" onDelete={() => setForm({ ...form, experienceImages: form.experienceImages?.filter((value) => value !== image) })} /></div>)}</div>
			</div>
		</Stack></DialogContent>
		<DialogActions><Button onClick={onClose}>Cancel</Button><Button variant="contained" disabled={createState.loading || updateState.loading || uploading} onClick={submit}>{createState.loading ? 'Publishing…' : updateState.loading ? 'Saving…' : experience ? 'Save Changes' : 'Publish Experience'}</Button></DialogActions>
	</Dialog>;
};

export default MentorWorkspace;
