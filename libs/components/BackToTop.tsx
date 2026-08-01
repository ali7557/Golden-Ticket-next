import React, { useEffect, useRef, useState } from 'react';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';

const VISIBILITY_THRESHOLD = 600;
const EXIT_DURATION = 200;

const BackToTop = () => {
	const [rendered, setRendered] = useState(false);
	const [visible, setVisible] = useState(false);
	const renderedRef = useRef(false);
	const frameRef = useRef<number | null>(null);
	const exitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		const clearFrame = () => {
			if (frameRef.current !== null) {
				cancelAnimationFrame(frameRef.current);
				frameRef.current = null;
			}
		};

		const clearExitTimeout = () => {
			if (exitTimeoutRef.current !== null) {
				clearTimeout(exitTimeoutRef.current);
				exitTimeoutRef.current = null;
			}
		};

		const updateVisibility = () => {
			const shouldShow = window.scrollY > VISIBILITY_THRESHOLD;

			if (shouldShow) {
				clearExitTimeout();

				if (!renderedRef.current) {
					renderedRef.current = true;
					setRendered(true);
					clearFrame();
					frameRef.current = requestAnimationFrame(() => {
						setVisible(true);
						frameRef.current = null;
					});
				} else {
					setVisible(true);
				}

				return;
			}

			clearFrame();
			setVisible(false);

			if (renderedRef.current && exitTimeoutRef.current === null) {
				exitTimeoutRef.current = setTimeout(() => {
					renderedRef.current = false;
					setRendered(false);
					exitTimeoutRef.current = null;
				}, EXIT_DURATION);
			}
		};

		updateVisibility();
		window.addEventListener('scroll', updateVisibility, { passive: true });

		return () => {
			window.removeEventListener('scroll', updateVisibility);
			clearFrame();
			clearExitTimeout();
		};
	}, []);

	const handleBackToTop = () => {
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
	};

	if (!rendered) return null;

	return (
		<button
			className={`back-to-top ${visible ? 'is-visible' : ''}`}
			type="button"
			onClick={handleBackToTop}
			aria-label="Back to top"
			aria-describedby="back-to-top-tooltip"
			aria-hidden={!visible}
			tabIndex={visible ? 0 : -1}
		>
			<KeyboardArrowUpRoundedIcon aria-hidden="true" />
			<span id="back-to-top-tooltip" className="back-to-top-tooltip" role="tooltip">
				Back to top
			</span>
		</button>
	);
};

export default BackToTop;
