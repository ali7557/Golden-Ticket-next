import { DegreeLevel } from '../../enums/property.enum';
import { MentorExperienceCurrentStatus, MentorReviewAction, MentorVerificationStatus } from '../../enums/mentor.enum';

export interface MentorProfileInput {
	homeCountry: string;
	biography: string;
	expertise: string[];
	languages: string[];
	availableForMentoring: boolean;
}

export interface MentorScholarshipExperienceInput {
	scholarshipId: string;
	universityName: string;
	hostCountry: string;
	degreeLevel: DegreeLevel;
	fieldOfStudy: string;
	awardYear: number;
	studyStartYear?: number;
	studyEndYear?: number;
	currentStatus: MentorExperienceCurrentStatus;
	experienceTitle: string;
	experienceSummary: string;
	applicationTips?: string;
	interviewTips?: string;
	advice?: string;
	experienceImages?: string[];
}

export interface MentorScholarshipExperienceUpdate extends Omit<MentorScholarshipExperienceInput, 'scholarshipId'> {
	experienceId: string;
}

export interface MentorExperiencesInquiry {
	page: number;
	limit: number;
	verificationStatus?: MentorVerificationStatus;
}

export interface MentorApplicationsInquiry {
	page: number;
	limit: number;
	verificationStatus?: MentorVerificationStatus;
}

export interface MentorApplicationReviewInput {
	profileId: string;
	action: MentorReviewAction;
	reason?: string;
}
