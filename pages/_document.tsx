import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="en">
			<Head>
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
