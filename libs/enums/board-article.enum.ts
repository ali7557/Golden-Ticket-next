export enum BoardArticleCategory {
	FREE = 'FREE',
	RECOMMEND = 'RECOMMEND',
	NEWS = 'NEWS',
	HUMOR = 'HUMOR',
}

export enum BoardArticleStoryTopic {
	LIFE_ABROAD = 'LIFE_ABROAD',
	SCHOLARSHIP_JOURNEY = 'SCHOLARSHIP_JOURNEY',
	ACADEMICS = 'ACADEMICS',
	CAREER = 'CAREER',
	CULTURE = 'CULTURE',
	MONEY_BUDGET = 'MONEY_BUDGET',
	HOUSING = 'HOUSING',
	VISA_ARRIVAL = 'VISA_ARRIVAL',
	STUDENT_TIPS = 'STUDENT_TIPS',
}

export const BOARD_ARTICLE_STORY_TOPIC_LABELS: Record<BoardArticleStoryTopic, string> = {
	LIFE_ABROAD: 'Life Abroad',
	SCHOLARSHIP_JOURNEY: 'Scholarship Journey',
	ACADEMICS: 'Academics',
	CAREER: 'Career',
	CULTURE: 'Culture',
	MONEY_BUDGET: 'Money & Budget',
	HOUSING: 'Housing',
	VISA_ARRIVAL: 'Visa & Arrival',
	STUDENT_TIPS: 'Student Tips',
};

export enum BoardArticleStatus {
	ACTIVE = 'ACTIVE',
	DELETE = 'DELETE',
}
