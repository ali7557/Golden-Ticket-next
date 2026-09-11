import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';
import { MeLiked, TotalCounter } from '../property/property';
import { MeFollowed } from '../follow/follow';

export interface Member {
	_id: string;
	memberType: MemberType;
	memberStatus: MemberStatus;
	memberAuthType: MemberAuthType;
	memberPhone: string;
	memberNick: string;
	memberPassword?: string;
	memberFullName?: string;
	memberImage?: string;
	memberAddress?: string;
	memberDesc?: string;
	memberProperties: number;
	memberRank: number;
	memberArticles: number;
	memberPoints: number;
	memberLikes: number;
	memberFollowers?: number;
	memberFollowings?: number;
	memberViews: number;
	memberComments: number;
	memberWarnings: number;
	memberBlocks: number;
	deletedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
	// Enable for authentications
	meLiked?: MeLiked[];
	meFollowed?: MeFollowed[];
	accessToken?: string;
}

export interface PublicMember {
	_id: string;
	memberType: MemberType;
	memberNick: string;
	memberFullName?: string;
	memberImage?: string;
	memberDesc?: string;
	memberProperties: number;
	memberArticles: number;
	memberFollowers: number;
	memberFollowings: number;
	meLiked?: MeLiked[];
	meFollowed?: MeFollowed[];
}

export interface PublicMembers {
	list: PublicMember[];
	metaCounter: TotalCounter[];
}
export interface Members {
	list: Member[];
	metaCounter: TotalCounter[];
}
