import React from 'react';
import { Heading, Text } from '@react-email/components';

import { colors } from '../theme';

const Title = ({ children, details }) => (
	<>
		<Heading as="h1" style={{ margin: '32px 0 0', fontSize: '30px', lineHeight: '36px', fontWeight: 700 }}>
			{children}
		</Heading>
		{details && (
			<Text style={{ margin: '8px 0 0', fontSize: '16px', lineHeight: '24px', color: colors.muted }}>{details}</Text>
		)}
	</>
);

export default Title;
