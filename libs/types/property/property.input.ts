import {
	DegreeLevel,
	FundingCoverage,
	PropertyLocation,
	PropertyStatus,
	PropertyType,
	ScholarshipStatus,
	ScholarshipSubmissionAction,
	ScholarshipType,
} from '../../enums/property.enum';
import { Direction } from '../../enums/common.enum';

export interface PropertyInput {
	scholarshipTitle: string;
	providerName: string;
	hostCountry: string;
	degreeLevels: DegreeLevel[];
	scholarshipType: ScholarshipType;
	fundingCoverage: FundingCoverage;
	fieldOfStudy: string[];
	languageRequirement: string;
	eligibleNationalities: string[];
	applicationDeadline: Date | string;
	officialApplicationUrl: string;
	description: string;
	scholarshipLogo: string;
	scholarshipCoverImage: string;
	scholarshipImages: string[];
	submissionAction?: ScholarshipSubmissionAction;
}

interface PISearch {
	memberId?: string;
	hostCountries?: string[];
	degreeLevels?: DegreeLevel[];
	scholarshipTypes?: ScholarshipType[];
	fundingCoverages?: FundingCoverage[];
	fieldsOfStudy?: string[];
	languageRequirement?: string;
	eligibleNationality?: string;
	deadlineBefore?: Date;
	deadlineAfter?: Date;
	providerName?: string;
	featured?: boolean;
	includeClosed?: boolean;
	text?: string;
	locationList?: PropertyLocation[];
	typeList?: PropertyType[];
	roomsList?: Number[];
	bedsList?: Number[];
	options?: string[];
	pricesRange?: { start: number; end: number };
	squaresRange?: { start: number; end: number };
	periodsRange?: { start: Date | number; end: Date | number };
}
export interface PropertiesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: PISearch;
}
export interface AgentPropertiesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: { publicationStatus?: ScholarshipStatus; text?: string; propertyStatus?: PropertyStatus };
}
export interface AllPropertiesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: {
		publicationStatus?: ScholarshipStatus;
		memberId?: string;
		providerName?: string;
		hostCountries?: string[];
		featured?: boolean;
		text?: string;
	};
}
