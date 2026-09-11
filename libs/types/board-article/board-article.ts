import { BoardArticleCategory, BoardArticleStatus, BoardArticleStoryTopic } from '../../enums/board-article.enum';
import { PublicMember } from '../member/member';
import { MeLiked, TotalCounter } from '../property/property';

export interface BoardArticle {
	_id: string;
	articleCategory: BoardArticleCategory;
	storyTopic?: BoardArticleStoryTopic | null;
	relatedScholarshipId?: string | null;
	youtubeUrl?: string | null;
	articleStatus: BoardArticleStatus;
	articleTitle: string;
	articleContent: string;
	articleImage: string;
	articleViews: number;
	articleLikes: number;
	articleComments: number;
	memberId: string;
	createdAt: Date;
	updatedAt: Date;
	/** from aggregation **/
	meLiked?: MeLiked[];
	memberData?: PublicMember;
}

export interface BoardArticles {
	list: BoardArticle[];
	metaCounter: TotalCounter[];
}
