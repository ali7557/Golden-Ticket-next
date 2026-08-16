export enum MentorVerificationStatus {
	DRAFT = 'DRAFT',
	PENDING = 'PENDING',
	VERIFIED = 'VERIFIED',
	REJECTED = 'REJECTED',
	SUSPENDED = 'SUSPENDED',
}

export enum MentorStatus {
	INACTIVE = 'INACTIVE',
	ACTIVE = 'ACTIVE',
}

export enum MentorReviewAction {
	APPROVE = 'APPROVE',
	REJECT = 'REJECT',
	SUSPEND = 'SUSPEND',
}

export enum MentorExperienceCurrentStatus {
	AWARDED_NOT_STARTED = 'AWARDED_NOT_STARTED',
	CURRENTLY_STUDYING = 'CURRENTLY_STUDYING',
	GRADUATED = 'GRADUATED',
}
