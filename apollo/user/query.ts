import { gql } from '@apollo/client';

const PROVIDER_PROFILE_FIELDS = gql`
	fragment ProviderProfileFields on ProviderProfile {
		_id memberId organizationName organizationType officialWebsite country officialEmail
		organizationDescription contactPersonName contactPersonTitle contactPhone organizationLogo
		verificationStatus rejectionReason reviewedAt createdAt updatedAt
	}
`;

export const GET_MY_PROVIDER_APPLICATION = gql`
	query GetMyProviderApplication {
		getMyProviderApplication { ...ProviderProfileFields }
	}
	${PROVIDER_PROFILE_FIELDS}
`;

const MENTOR_PROFILE_FIELDS = gql`
	fragment MentorProfileFields on MentorProfile {
		_id
		memberId
		homeCountry
		biography
		expertise
		languages
		availableForMentoring
		verificationStatus
		mentorStatus
		rejectionReason
		createdAt
		updatedAt
	}
`;

const MENTOR_EXPERIENCE_FIELDS = gql`
	fragment MentorExperienceFields on MentorScholarshipExperience {
		_id
		memberId
		scholarshipId
		universityName
		hostCountry
		degreeLevel
		fieldOfStudy
		awardYear
		studyStartYear
		studyEndYear
		currentStatus
		experienceTitle
		experienceSummary
		applicationTips
		interviewTips
		advice
		experienceImages
		verificationStatus
		rejectionReason
		createdAt
		updatedAt
		scholarship {
			_id
			scholarshipTitle
			providerName
			hostCountry
			scholarshipImages
			publicationStatus
		}
	}
`;

export const GET_MY_MENTOR_PROFILE = gql`
	query GetMyMentorProfile {
		getMyMentorProfile {
			...MentorProfileFields
		}
	}
	${MENTOR_PROFILE_FIELDS}
`;

export const GET_MY_MENTOR_SCHOLARSHIP_EXPERIENCES = gql`
	query GetMyMentorScholarshipExperiences($input: MentorExperiencesInquiry!) {
		getMyMentorScholarshipExperiences(input: $input) {
			list { ...MentorExperienceFields }
			metaCounter { total }
		}
	}
	${MENTOR_EXPERIENCE_FIELDS}
`;

export const GET_MENTORS = gql`
	query GetMentors($input: MentorProfilesInquiry!) {
		getMentors(input: $input) {
			list {
				_id
				memberId
				homeCountry
				biography
				expertise
				languages
				availableForMentoring
				member {
					_id
					memberNick
					memberFullName
					memberImage
				}
				createdAt
				updatedAt
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MENTOR_DETAIL = gql`
	query GetMentorDetail($memberId: String!) {
		getMentorDetail(memberId: $memberId) {
			_id
			memberId
			homeCountry
			biography
			expertise
			languages
			availableForMentoring
			member {
				_id
				memberNick
				memberFullName
				memberImage
			}
			createdAt
			updatedAt
			experiences {
				_id
				universityName
				hostCountry
				degreeLevel
				fieldOfStudy
				awardYear
				studyStartYear
				studyEndYear
				currentStatus
				experienceTitle
				experienceSummary
				experienceImages
				scholarship {
					_id
					scholarshipTitle
					providerName
					hostCountry
					scholarshipImages
					publicationStatus
				}
			}
		}
	}
`;

/**************************
 *         MEMBER         *
 *************************/

export const GET_AGENTS = gql`
	query GetAgents($input: AgentsInquiry!) {
		getAgents(input: $input) {
			list {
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
				meLiked {
					memberId
					likeRefId
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MEMBER = gql(`
	query GetMember($input: String!) {
		getMember(memberId: $input) {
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
			memberArticles
			memberPoints
			memberLikes
			memberViews
			memberFollowings
			memberFollowers
			memberRank
			memberWarnings
			memberBlocks
			deletedAt
			createdAt
			updatedAt
			accessToken
			meFollowed {
						followingId
						followerId
						myFollowing
					}
		}
	}
`);

/**************************
 *        PROPERTY        *
 *************************/

export const GET_PROPERTY = gql`
	query GetProperty($input: String!) {
		getProperty(propertyId: $input) {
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
			memberData {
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
				memberPoints
				memberLikes
				memberViews
				deletedAt
				createdAt
				updatedAt
				accessToken
			}
			meLiked {
				memberId
				likeRefId
				myFavorite
			}
		}
	}
`;

export const GET_PROPERTIES = gql`
	query GetProperties($input: PropertiesInquiry!) {
		getProperties(input: $input) {
			list {
				_id
				scholarshipTitle
				providerName
				hostCountry
				degreeLevels
				scholarshipType
				fundingCoverage
				fieldOfStudy
				applicationDeadline
				description
				scholarshipImages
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
				propertyRank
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
				memberData {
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
				}
				meLiked {
					memberId
					likeRefId
					myFavorite
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_AGENT_PROPERTIES = gql`
	query GetAgentProperties($input: AgentPropertiesInquiry!) {
		getAgentProperties(input: $input) {
			list {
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
			metaCounter {
				total
			}
		}
	}
`;

export const GET_FAVORITES = gql`
	query GetFavorites($input: OrdinaryInquiry!) {
		getFavorites(input: $input) {
			list {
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
				propertyComments
				propertyRank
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
				memberData {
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
					memberArticles
					memberPoints
					memberLikes
					memberViews
					memberComments
					memberFollowings
					memberFollowers
					memberRank
					memberWarnings
					memberBlocks
					deletedAt
					createdAt
					updatedAt
					accessToken
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_VISITED = gql`
	query GetVisited($input: OrdinaryInquiry!) {
		getVisited(input: $input) {
			list {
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
				propertyComments
				propertyRank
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
				memberData {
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
					memberArticles
					memberPoints
					memberLikes
					memberViews
					memberComments
					memberFollowings
					memberFollowers
					memberRank
					memberWarnings
					memberBlocks
					deletedAt
					createdAt
					updatedAt
					accessToken
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *      BOARD-ARTICLE     *
 *************************/

export const GET_BOARD_ARTICLE = gql`
	query GetBoardArticle($input: String!) {
		getBoardArticle(articleId: $input) {
			_id
			articleCategory
			articleStatus
			articleTitle
			articleContent
			articleImage
			articleViews
			articleLikes
			articleComments
			memberId
			createdAt
			updatedAt
			memberData {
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
			}
			meLiked {
				memberId
				likeRefId
				myFavorite
			}
		}
	}
`;

export const GET_BOARD_ARTICLES = gql`
	query GetBoardArticles($input: BoardArticlesInquiry!) {
		getBoardArticles(input: $input) {
			list {
				_id
				articleCategory
				articleStatus
				articleTitle
				articleContent
				articleImage
				articleViews
				articleLikes
				articleComments
				memberId
				createdAt
				updatedAt
				meLiked {
					memberId
					likeRefId
					myFavorite
				}
				memberData {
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
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         COMMENT        *
 *************************/

export const GET_COMMENTS = gql`
	query GetComments($input: CommentsInquiry!) {
		getComments(input: $input) {
			list {
				_id
				commentStatus
				commentGroup
				commentContent
				commentRefId
				memberId
				createdAt
				updatedAt
				memberData {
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
			metaCounter {
				total
			}
		}
	}
`;

/**************************
 *         FOLLOW        *
 *************************/
export const GET_MEMBER_FOLLOWERS = gql`
	query GetMemberFollowers($input: FollowInquiry!) {
		getMemberFollowers(input: $input) {
			list {
				_id
				followingId
				followerId
				createdAt
				updatedAt
				meLiked {
					memberId
					likeRefId
					myFavorite
				}
				meFollowed {
					followingId
					followerId
					myFollowing
				}
				followerData {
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
					memberArticles
					memberPoints
					memberLikes
					memberViews
					memberComments
					memberFollowings
					memberFollowers
					memberRank
					memberWarnings
					memberBlocks
					deletedAt
					createdAt
					updatedAt
				}
			}
			metaCounter {
				total
			}
		}
	}
`;

export const GET_MEMBER_FOLLOWINGS = gql`
	query GetMemberFollowings($input: FollowInquiry!) {
		getMemberFollowings(input: $input) {
			list {
				_id
				followingId
				followerId
				createdAt
				updatedAt
				followingData {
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
					memberArticles
					memberPoints
					memberLikes
					memberViews
					memberComments
					memberFollowings
					memberFollowers
					memberRank
					memberWarnings
					memberBlocks
					deletedAt
					createdAt
					updatedAt
					accessToken
				}
				meLiked {
					memberId
					likeRefId
					myFavorite
				}
				meFollowed {
					followingId
					followerId
					myFollowing
				}
			}
			metaCounter {
				total
			}
		}
	}
`;
