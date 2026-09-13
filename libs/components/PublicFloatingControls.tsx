import React, { useEffect, useRef } from 'react';
import BackToTop from './BackToTop';
import Chat from './Chat';

const PublicFloatingControls = () => {
	const controlsRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const controls = controlsRef.current;
		const footer = document.getElementById('footer');
		if (!controls || !footer) return undefined;

		let animationFrame = 0;
		const updateFooterLift = () => {
			animationFrame = 0;
			const footerTop = footer.getBoundingClientRect().top;
			const visibleFooterHeight = Math.max(0, window.innerHeight - footerTop);
			controls.style.setProperty('--floating-footer-lift', `${visibleFooterHeight}px`);
		};
		const scheduleUpdate = () => {
			if (!animationFrame) animationFrame = window.requestAnimationFrame(updateFooterLift);
		};

		scheduleUpdate();
		window.addEventListener('scroll', scheduleUpdate, { passive: true });
		window.addEventListener('resize', scheduleUpdate);

		const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;
		resizeObserver?.observe(footer);

		return () => {
			window.removeEventListener('scroll', scheduleUpdate);
			window.removeEventListener('resize', scheduleUpdate);
			resizeObserver?.disconnect();
			if (animationFrame) window.cancelAnimationFrame(animationFrame);
		};
	}, []);

	return (
		<div className="public-floating-actions" ref={controlsRef}>
			<BackToTop />
			<Chat />
		</div>
	);
};

export default PublicFloatingControls;
