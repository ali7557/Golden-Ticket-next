import { gql } from '@apollo/client';

const PROVIDER_PROFILE_MUTATION_FIELDS = gql`
	fragment ProviderProfileMutationFields on ProviderProfile {
		_id memberId organizationName organizationType officialWebsite country officialEmail
		organizationDescription contactPersonName contactPersonTitle contactPhone organizationLogo
		verificationStatus rejectionReason reviewedAt createdAt updatedAt
	}
`;

export const APPLY_FOR_PROVIDER = gql`
	mutation ApplyForProvider($input: ProviderApplicationInput!) {
		applyForProvider(input: $input) { ...ProviderProfileMutationFields }
	}
	${PROVIDER_PROFILE_MUTATION_FIELDS}
`;

export const UPDATE_MY_PROVIDER_APPLICATION = gql`
	mutation UpdateMyProviderApplication($input: ProviderApplicationUpdate!) {
		updateMyProviderApplication(input: $input) { ...ProviderProfileMutationFields }
	}
	${PROVIDER_PROFILE_MUTATION_FIELDS}
`;

const MENTOR_PROFILE_MUTATION_FIELDS = gql`
	fragment MentorProfileMutationFields on MentorProfile {
		_id memberId homeCountry biography expertise languages availableForMentoring
		verificationStatus mentorStatus rejectionReason createdAt updatedAt
	}
`;

const MENTOR_EXPERIENCE_MUTATION_FIELDS = gql`
	fragment MentorExperienceMutationFields on MentorScholarshipExperience {
		_id memberId scholarshipId universityName hostCountry degreeLevel fieldOfStudy awardYear
		studyStartYear studyEndYear currentStatus experienceTitle experienceSummary applicationTips
		interviewTips advice experienceImages verificationStatus rejectionReason createdAt updatedAt
	}
`;

export const START_MENTOR_ONBOARDING = gql`
	mutation StartMentorOnboarding {
		startMentorOnboarding { ...MentorProfileMutationFields }
	}
	${MENTOR_PROFILE_MUTATION_FIELDS}
`;

export const APPLY_FOR_MENTOR = gql`
	mutation ApplyForMentor($input: MentorProfileInput!) {
		applyForMentor(input: $input) { ...MentorProfileMutationFields }
	}
	${MENTOR_PROFILE_MUTATION_FIELDS}
`;

export const UPDATE_MY_MENTOR_PROFILE = gql`
	mutation UpdateMyMentorProfile($input: MentorProfileUpdate!) {
		updateMyMentorProfile(input: $input) { ...MentorProfileMutationFields }
	}
	${MENTOR_PROFILE_MUTATION_FIELDS}
`;

export const CREATE_MENTOR_SCHOLARSHIP_EXPERIENCE = gql`
	mutation CreateMentorScholarshipExperience($input: MentorScholarshipExperienceInput!) {
		createMentorScholarshipExperience(input: $input) { ...MentorExperienceMutationFields }
	}
	${MENTOR_EXPERIENCE_MUTATION_FIELDS}
`;

export const UPDATE_MENTOR_SCHOLARSHIP_EXPERIENCE = gql`
	mutation UpdateMentorScholarshipExperience($input: MentorScholarshipExperienceUpdate!) {
		updateMentorScholarshipExperience(input: $input) { ...MentorExperienceMutationFields }
	}
	${MENTOR_EXPERIENCE_MUTATION_FIELDS}
`;

export const REMOVE_MENTOR_SCHOLARSHIP_EXPERIENCE = gql`
	mutation RemoveMentorScholarshipExperience($experienceId: String!) {
		removeMentorScholarshipExperience(experienceId: $experienceId) { ...MentorExperienceMutationFields }
	}
	${MENTOR_EXPERIENCE_MUTATION_FIELDS}
`;

/**************************
 *         MEMBER         *
 *************************/

export const SIGN_UP = gql`
	mutation Signup($input: MemberInput!) {
		signup(input: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberPhone
			memberNick
			memberFullName
			memberImage
			memberAddress
			memberDesc
			memberWarnings
			memberBlocks
			memberProperties
			memberRank
			memberArticles
			memberPoints
			memberLikes
			memberViews
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

export const LOGIN = gql`
	mutation Login($input: LoginInput!) {
		login(input: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberPhone
			memberNick
			memberFullName
			memberImage
			memberAddress
			memberDesc
			memberWarnings
			memberBlocks
			memberProperties
			memberRank
			memberPoints
			memberLikes
			memberViews
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

export const GOOGLE_LOGIN = gql`
	mutation GoogleLogin($input: GoogleLoginInput!) {
		googleLogin(input: $input) {
			requiresNickname
			signupTicket
			member {
				accessToken
			}
		}
	}
`;

export const COMPLETE_GOOGLE_SIGNUP = gql`
	mutation CompleteGoogleSignup($input: CompleteGoogleSignupInput!) {
		completeGoogleSignup(input: $input) {
			accessToken
		}
	}
`;

export const TELEGRAM_LOGIN = gql`
	mutation TelegramLogin($input: TelegramLoginInput!) {
		telegramLogin(input: $input) {
			requiresNickname
			signupTicket
			member {
				accessToken
			}
		}
	}
`;

export const TELEGRAM_MINI_APP_LOGIN = gql`
	mutation TelegramMiniAppLogin($input: TelegramMiniAppLoginInput!) {
		telegramMiniAppLogin(input: $input) {
			requiresNickname
			signupTicket
			member {
				accessToken
			}
		}
	}
`;

export const COMPLETE_TELEGRAM_SIGNUP = gql`
	mutation CompleteTelegramSignup($input: CompleteTelegramSignupInput!) {
		completeTelegramSignup(input: $input) {
			accessToken
		}
	}
`;

export const UPDATE_MEMBER = gql`
	mutation UpdateMember($input: MemberUpdate!) {
		updateMember(input: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberPhone
			memberNick
			memberFullName
			memberImage
			memberAddress
			memberDesc
			memberProperties
			memberRank
			memberArticles
			memberPoints
			memberLikes
			memberViews
			memberWarnings
			memberBlocks
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

export const LIKE_TARGET_MEMBER = gql`
	mutation LikeTargetMember($input: String!) {
		likeTargetMember(memberId: $input) {
			_id
			memberType
			memberStatus
			memberAuthType
			memberPhone
			memberNick
			memberFullName
			memberImage
			memberAddress
			memberDesc
			memberWarnings
			memberBlocks
			memberProperties
			memberRank
			memberPoints
			memberLikes
			memberViews
			deletedAt
			createdAt
			updatedAt
			accessToken
		}
	}
`;

/**************************
 *        PROPERTY        *
 *************************/

export const CREATE_PROPERTY = gql`
	mutation CreateProperty($input: PropertyInput!) {
		createProperty(input: $input) {
			_id
			scholarshipTitle
			providerName
			hostCountry
			degreeLevels
			scholarshipType
			fundingCoverage
			fieldOfStudy
			languageRequirement
			eligibleNationalities
			applicationDeadline
			officialApplicationUrl
			description
			scholarshipImages
			scholarshipLogo
			scholarshipCoverImage
			publicationStatus
			propertyType
			propertyStatus
			propertyLocation
			propertyAddress
			propertyTitle
			propertyPrice
			propertySquare
			propertyBeds
			propertyRooms
			propertyViews
			propertyLikes
			propertyImages
			propertyDesc
			propertyBarter
			propertyRent
			scholarshipType
			fundingCoverage
			applicationDeadline
			languageRequirement
			eligibleNationalities
			officialApplicationUrl
			memberId
			soldAt
			deletedAt
			constructedAt
			createdAt
			updatedAt
		}
	}
`;

export const UPDATE_PROPERTY = gql`
	mutation UpdateProperty($input: PropertyUpdate!) {
		updateProperty(input: $input) {
			_id
			scholarshipTitle
			providerName
			hostCountry
			degreeLevels
			scholarshipType
			fundingCoverage
			fieldOfStudy
			languageRequirement
			eligibleNationalities
			applicationDeadline
			officialApplicationUrl
			description
			scholarshipImages
			scholarshipLogo
			scholarshipCoverImage
			publicationStatus
			propertyType
			propertyStatus
			propertyLocation
			propertyAddress
			propertyTitle
			propertyPrice
			propertySquare
			propertyBeds
			propertyRooms
			propertyViews
			propertyLikes
			propertyImages
			propertyDesc
			propertyBarter
			propertyRent
			scholarshipType
			fundingCoverage
			applicationDeadline
			languageRequirement
			eligibleNationalities
			officialApplicationUrl
			memberId
			soldAt
			deletedAt
			constructedAt
			createdAt
			updatedAt
		}
	}
`;

export const LIKE_TARGET_PROPERTY = gql`
	mutation LikeTargetProperty($input: String!) {
		likeTargetProperty(propertyId: $input) {
			_id
			propertyType
			propertyStatus
			propertyLocation
			propertyAddress
			propertyTitle
			propertyPrice
			propertySquare
			propertyBeds
			propertyRooms
			propertyViews
			propertyLikes
			propertyImages
			propertyDesc
			propertyBarter
			propertyRent
			memberId
			soldAt
			deletedAt
			constructedAt
			createdAt
			updatedAt
		}
	}
`;

/**************************
 *      BOARD-ARTICLE     *
 *************************/

export const CREATE_BOARD_ARTICLE = gql`
	mutation CreateBoardArticle($input: BoardArticleInput!) {
		createBoardArticle(input: $input) {
			_id
			articleCategory
			articleStatus
			articleTitle
			articleContent
			articleImage
			articleViews
			articleLikes
			memberId
			createdAt
			updatedAt
		}
	}
`;

export const UPDATE_BOARD_ARTICLE = gql`
	mutation UpdateBoardArticle($input: BoardArticleUpdate!) {
		updateBoardArticle(input: $input) {
			_id
			articleCategory
			articleStatus
			articleTitle
			articleContent
			articleImage
			articleViews
			articleLikes
			memberId
			createdAt
			updatedAt
		}
	}
`;

export const LIKE_TARGET_BOARD_ARTICLE = gql`
	mutation LikeTargetBoardArticle($input: String!) {
		likeTargetBoardArticle(articleId: $input) {
			_id
			articleCategory
			articleStatus
			articleTitle
			articleContent
			articleImage
			articleViews
			articleLikes
			memberId
			createdAt
			updatedAt
		}
	}
`;

/**************************
 *         COMMENT        *
 *************************/

export const CREATE_COMMENT = gql`
	mutation CreateComment($input: CommentInput!) {
		createComment(input: $input) {
			_id
			commentStatus
			commentGroup
			commentContent
			commentRefId
			memberId
			createdAt
			updatedAt
		}
	}
`;

export const UPDATE_COMMENT = gql`
	mutation UpdateComment($input: CommentUpdate!) {
		updateComment(input: $input) {
			_id
			commentStatus
			commentGroup
			commentContent
			commentRefId
			memberId
			createdAt
			updatedAt
		}
	}
`;

/**************************
 *         FOLLOW        *
 *************************/

export const SUBSCRIBE = gql`
	mutation Subscribe($input: String!) {
		subscribe(input: $input) {
			_id
			followingId
			followerId
			createdAt
			updatedAt
		}
	}
`;

export const UNSUBSCRIBE = gql`
	mutation Unsubscribe($input: String!) {
		unsubscribe(input: $input) {
			_id
			followingId
			followerId
			createdAt
			updatedAt
		}
	}
`;

/**************************
 *           AI           *
 *************************/

export const AI_CHAT = gql`
	mutation AiChat($input: AiChatInput!) {
		aiChat(input: $input) {
			answer
			suggestions
			conversationId
			authenticated
		}
	}
`;
