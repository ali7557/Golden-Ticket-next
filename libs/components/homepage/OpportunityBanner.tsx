import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

const OpportunityBanner = () => (
	<section className="opportunity-banner" aria-labelledby="opportunity-banner-title">
		<div className="opportunity-banner-media" aria-hidden="true">
			<Image
				src="/img/hero/photo7.jpg"
				alt=""
				fill
				sizes="(max-width: 768px) calc(100vw - 36px), (max-width: 1400px) calc(100vw - 64px), 1320px"
			/>
		</div>
		<div className="opportunity-banner-overlay" aria-hidden="true" />
		<div className="opportunity-banner-content">
			<span className="opportunity-banner-eyebrow">A world of opportunities</span>
			<h2 id="opportunity-banner-title">Your next chapter<br />could start anywhere.</h2>
			<p>Explore opportunities that can take you around the world.</p>
			<Link href="/property" className="opportunity-banner-cta">
				Explore scholarships <ArrowForwardRoundedIcon aria-hidden="true" />
			</Link>
		</div>
	</section>
);

export default OpportunityBanner;