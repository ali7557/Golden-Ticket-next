import { BoardArticleCategory, BoardArticleStatus, BoardArticleStoryTopic } from '../../enums/board-article.enum';
import { Direction } from '../../enums/common.enum';

export interface BoardArticleInput {
	articleCategory: BoardArticleCategory;
	storyTopic?: BoardArticleStoryTopic | null;
	relatedScholarshipId?: string | null;
	youtubeUrl?: string | null;
	articleTitle: string;
	articleContent: string;
	articleImage: string;
	memberId?: string;
}

interface BAISearch {
	articleCategory?: BoardArticleCategory;
	storyTopic?: BoardArticleStoryTopic;
	relatedScholarshipId?: string;
	text?: string;
}

export interface BoardArticlesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: BAISearch;
}

interface ABAISearch {
	articleStatus?: BoardArticleStatus;
	articleCategory?: BoardArticleCategory;
}

export interface AllBoardArticlesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: ABAISearch;
}
