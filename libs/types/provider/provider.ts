import {
	ProviderOrganizationType,
	ProviderReviewAction,
	ProviderVerificationStatus,
} from '../../enums/provider-profile.enum';

export interface ProviderProfile {
	_id: string;
	memberId: string;
	organizationName: string;
	organizationType: ProviderOrganizationType;
	officialWebsite: string;
	country: string;
	officialEmail: string;
	organizationDescription?: string;
	contactPersonName?: string;
	contactPersonTitle?: string;
	contactPhone?: string;
	organizationLogo?: string;
	verificationStatus: ProviderVerificationStatus;
	rejectionReason?: string;
	reviewedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
}

export interface ProviderApplicationInput {
	organizationName: string;
	organizationType: ProviderOrganizationType;
	officialWebsite: string;
	country: string;
	officialEmail: string;
	verificationDocuments: string[];
	organizationDescription?: string;
	contactPersonName?: string;
	contactPersonTitle?: string;
	contactPhone?: string;
	organizationLogo?: string;
}

export interface ProviderProfileAdmin extends ProviderProfile {
	verificationDocuments: string[];
	reviewedByMemberId?: string;
}

export interface ProviderApplicationsInquiry {
	page: number;
	limit: number;
	verificationStatus?: ProviderVerificationStatus;
}

export interface ProviderApplicationReviewInput {
	profileId: string;
	action: ProviderReviewAction;
	reason?: string;
}

export interface ProviderProfilesAdmin {
	list: ProviderProfileAdmin[];
	metaCounter?: { total: number }[];
}
