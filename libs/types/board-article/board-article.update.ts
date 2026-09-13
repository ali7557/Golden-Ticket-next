import { BoardArticleStatus, BoardArticleStoryTopic } from '../../enums/board-article.enum';

export interface BoardArticleUpdate {
	_id: string;
	articleStatus?: BoardArticleStatus;
	storyTopic?: BoardArticleStoryTopic | null;
	relatedScholarshipId?: string | null;
	youtubeUrl?: string | null;
	articleTitle?: string;
	articleContent?: string;
	articleImage?: string;
}
