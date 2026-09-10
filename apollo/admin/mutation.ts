import { gql } from '@apollo/client';

export const REVIEW_MENTOR_APPLICATION_BY_ADMIN = gql`
	mutation ReviewMentorApplicationByAdmin($input: MentorApplicationReviewInput!) {
		reviewMentorApplicationByAdmin(input: $input) {
			_id
			memberId
			verificationStatus
			mentorStatus
			reviewedByMemberId
			reviewedAt
			rejectionReason
			updatedAt
		}
	}
`;

export const REVIEW_PROVIDER_APPLICATION_BY_ADMIN = gql`
	mutation ReviewProviderApplicationByAdmin($input: ProviderApplicationReviewInput!) {
		reviewProviderApplicationByAdmin(input: $input) {
			_id
			memberId
			verificationStatus
			reviewedByMemberId
			reviewedAt
			rejectionReason
			updatedAt
		}
	}
`;

/**************************
 *         MEMBER         *
 *************************/

export const UPDATE_MEMBER_BY_ADMIN = gql`
	mutation UpdateMemberByAdmin($input: MemberUpdate!) {
		updateMemberByAdmin(input: $input) {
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

/**************************
 *        PROPERTY        *
 *************************/

export const UPDATE_PROPERTY_BY_ADMIN = gql`
	mutation UpdatePropertyByAdmin($input: AdminPropertyUpdate!) {
		updatePropertyByAdmin(input: $input) {
			_id
			scholarshipTitle
			providerName
			hostCountry
			degreeLevels
			scholarshipType
			fundingCoverage
			applicationDeadline
			scholarshipImages
			scholarshipLogo
			scholarshipCoverImage
			publicationStatus
			adminReviewNote
			featured
			propertyViews
			propertyLikes
			memberId
			createdAt
			updatedAt
		}
	}
`;

export const REMOVE_PROPERTY_BY_ADMIN = gql`
	mutation RemovePropertyByAdmin($input: String!) {
		removePropertyByAdmin(propertyId: $input) {
			_id
			scholarshipTitle
			providerName
			hostCountry
			publicationStatus
			propertyViews
			propertyLikes
			memberId
			createdAt
			updatedAt
		}
	}
`;

/**************************
 *      BOARD-ARTICLE     *
 *************************/

export const UPDATE_BOARD_ARTICLE_BY_ADMIN = gql`
	mutation UpdateBoardArticleByAdmin($input: BoardArticleUpdate!) {
		updateBoardArticleByAdmin(input: $input) {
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

export const REMOVE_BOARD_ARTICLE_BY_ADMIN = gql`
	mutation RemoveBoardArticleByAdmin($input: String!) {
		removeBoardArticleByAdmin(articleId: $input) {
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

export const REMOVE_COMMENT_BY_ADMIN = gql`
	mutation RemoveCommentByAdmin($input: String!) {
		removeCommentByAdmin(commentId: $input) {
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
