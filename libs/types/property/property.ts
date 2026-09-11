import {
	DegreeLevel,
	FundingCoverage,
	PropertyLocation,
	PropertyStatus,
	PropertyType,
	ScholarshipStatus,
	ScholarshipType,
} from '../../enums/property.enum';
import { PublicMember } from '../member/member';

export interface MeLiked {
	memberId: string;
	likeRefId: string;
	myFavorite: boolean;
}
export interface TotalCounter {
	total: number;
}
export interface Property {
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
	applicationDeadline?: Date;
	officialApplicationUrl?: string;
	description?: string;
	scholarshipLogo?: string;
	scholarshipCoverImage?: string;
	scholarshipImages?: string[];
	publicationStatus?: ScholarshipStatus;
	adminReviewNote?: string;
	featured: boolean;
	propertyType: PropertyType;
	propertyStatus: PropertyStatus;
	propertyLocation: PropertyLocation;
	propertyAddress: string;
	propertyTitle: string;
	propertyPrice: number;
	propertySquare: number;
	propertyBeds: number;
	propertyRooms: number;
	propertyImages: string[];
	propertyDesc?: string;
	propertyBarter: boolean;
	propertyRent: boolean;
	propertyViews: number;
	propertyLikes: number;
	propertyComments: number;
	propertyRank: number;
	memberId: string;
	createdAt: Date;
	updatedAt: Date;
	meLiked?: MeLiked[];
	memberData?: PublicMember;
}
export interface Properties {
	list: Property[];
	metaCounter: TotalCounter[];
}
