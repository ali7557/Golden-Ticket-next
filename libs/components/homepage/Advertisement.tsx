import React from 'react';
import { Stack } from '@mui/material';

const Advertisement = () => {
	return (
		<Stack className={'video-frame'}>
			<video
				className="advertisement-video"
				autoPlay
				muted
				loop
				playsInline
				preload="auto"
				aria-label="Golden Ticket overview"
			>
				<source src="/video/ads.mov" type="video/mp4" />
			</video>
		</Stack>
	);
};

export default Advertisement;
