import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';
import { IconButton, Tooltip } from '@mui/material';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';

const ThemeToggle = () => {
	const { t } = useTranslation('common');
	const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

	useEffect(() => {
		setThemeMode(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
	}, []);

	const toggleTheme = () => {
		const nextTheme = themeMode === 'dark' ? 'light' : 'dark';
		setThemeMode(nextTheme);
		try {
			localStorage.setItem('gt-theme', nextTheme);
		} catch {
			// Keep the current session usable when storage is unavailable.
		}
		document.documentElement.dataset.theme = nextTheme;
		document.documentElement.style.colorScheme = nextTheme;
	};

	const label = t(themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
	return (
		<Tooltip title={label}>
			<IconButton className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
				<DarkModeOutlinedIcon className="theme-icon-dark" aria-hidden="true" />
				<LightModeOutlinedIcon className="theme-icon-light" aria-hidden="true" />
			</IconButton>
		</Tooltip>
	);
};

export default ThemeToggle;
