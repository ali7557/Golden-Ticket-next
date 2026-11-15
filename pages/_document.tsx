import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
				<script
					dangerouslySetInnerHTML={{
						__html: `try { var theme = localStorage.getItem('gt-theme'); if (theme !== 'dark' && theme !== 'light') theme = 'light'; document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; } catch (_) { document.documentElement.dataset.theme = 'light'; }`,
					}}
				/>
				<link rel="icon" type="image/png" sizes="32x32" href="/img/logo/favicon.png" />
				<script src="https://telegram.org/js/telegram-web-app.js?63" defer />
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
