import {
	DegreeLevel,
	FundingCoverage,
	ScholarshipStatus,
	ScholarshipSubmissionAction,
	ScholarshipType,
} from '../../enums/property.enum';
export interface PropertyUpdate {
	_id: string;
	scholarshipTitle?: string;
	providerName?: string;
	hostCountry?: string;
	degreeLevels?: DegreeLevel[];
	scholarshipType?: ScholarshipType;
	fundingCoverage?: FundingCoverage;
	fieldOfStudy?: string[];
	languageRequirement?: string;
	eligibleNationalities?: string[];
	applicationDeadline?: Date | string;
	officialApplicationUrl?: string;
	description?: string;
	scholarshipLogo?: string;
	scholarshipCoverImage?: string;
	scholarshipImages?: string[];
	submissionAction?: ScholarshipSubmissionAction;
	publicationStatus?: ScholarshipStatus;
	adminReviewNote?: string;
	featured?: boolean;
}
