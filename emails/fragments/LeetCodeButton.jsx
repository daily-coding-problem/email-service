import React from 'react';
import { Button } from '@react-email/components';

import { colors } from '../theme';

const LeetCodeButton = ({ href, children }) => (
	<Button
		className="button"
		href={href}
		style={{
			boxSizing: 'border-box',
			marginTop: '24px',
			padding: '13px 24px',
			backgroundColor: colors.violet,
			color: colors.white,
			fontSize: '16px',
			lineHeight: '22px',
			fontWeight: 700,
			textDecoration: 'none',
		}}
	>
		{children}
	</Button>
);

export default LeetCodeButton;
