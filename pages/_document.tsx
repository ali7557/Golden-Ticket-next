import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
				<meta name="robots" content="index,follow" />
				<link rel="icon" type="image/svg+xml" href="/img/logo/golden-ticket-symbol.svg" />

				{/* SEO */}
				<meta name="keyword" content={'Golden Ticket, scholarships, mentors, student stories'} />
				<meta
					name={'description'}
					content={
						'Discover global scholarships, connect with mentors, and learn from student stories on Golden Ticket. | ' +
						'Находите международные стипендии, общайтесь с наставниками и читайте истории студентов на Golden Ticket. | ' +
						'Golden Ticket에서 전 세계 장학금을 찾고, 멘토와 연결하며, 학생들의 이야기를 만나보세요.'
					}
				/>
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
