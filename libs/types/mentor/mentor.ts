import { DegreeLevel, ScholarshipStatus } from '../../enums/property.enum';
import { MentorExperienceCurrentStatus, MentorStatus, MentorVerificationStatus } from '../../enums/mentor.enum';
import { TotalCounter } from '../property/property';

export interface MentorProfile {
	_id: string;
	memberId: string;
	homeCountry?: string;
	biography?: string;
	expertise?: string[];
	languages?: string[];
	availableForMentoring?: boolean;
	verificationStatus: MentorVerificationStatus;
	mentorStatus: MentorStatus;
	rejectionReason?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface MentorProfileAdmin extends MentorProfile {
	reviewedByMemberId?: string;
	reviewedAt?: Date;
}

export interface MentorProfilesAdmin {
	list: MentorProfileAdmin[];
	metaCounter?: TotalCounter[];
}

export interface PublicMentorIdentity {
	_id: string;
	memberNick: string;
	memberFullName?: string;
	memberImage: string;
}

export interface PublicMentorProfile {
	_id: string;
	memberId: string;
	homeCountry?: string;
	biography?: string;
	expertise?: string[];
	languages?: string[];
	availableForMentoring?: boolean;
	member: PublicMentorIdentity;
	createdAt: Date;
	updatedAt: Date;
}

export interface PublicMentorProfiles {
	list: PublicMentorProfile[];
	metaCounter?: TotalCounter[];
}

export interface MentorScholarshipSummary {
	_id: string;
	scholarshipTitle?: string;
	providerName?: string;
	hostCountry?: string;
	scholarshipLogo?: string;
	scholarshipCoverImage?: string;
	scholarshipImages?: string[];
	publicationStatus?: ScholarshipStatus;
}

export interface PublicMentorExperience {
	_id: string;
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
	scholarship: MentorScholarshipSummary;
}

export interface PublicMentorDetail extends PublicMentorProfile {
	experiences: PublicMentorExperience[];
}

export interface MentorScholarshipExperience {
	_id: string;
	memberId: string;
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
	verificationStatus: MentorVerificationStatus;
	rejectionReason?: string;
	createdAt: Date;
	updatedAt: Date;
	scholarship?: MentorScholarshipSummary;
}

export interface MentorScholarshipExperiences {
	list: MentorScholarshipExperience[];
	metaCounter?: TotalCounter[];
}
