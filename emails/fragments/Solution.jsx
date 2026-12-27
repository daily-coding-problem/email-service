import React from 'react';
import { Column, Heading, Hr, Row, Section } from '@react-email/components';

import { colors } from '../theme';
import LeetCodeButton from './LeetCodeButton';
import Title from './Title';

const describe = (difficulty, topics) =>
	[difficulty, Array.isArray(topics) && topics.length > 0 && `Topics: ${topics.join(', ')}`].filter(Boolean).join('. ');

const Solution = ({ title, link, difficulty, topics, solution, content }) => (
	<Section>
		<Row>
			<Column className="side" style={{ padding: '0 40px' }}>
				<Title details={describe(difficulty, topics)}>{`How to solve ${title}`}</Title>
				<div dangerouslySetInnerHTML={{ __html: solution }} />
				<LeetCodeButton href={link}>Try it on LeetCode</LeetCodeButton>
				<Hr style={{ margin: '40px 0 0', border: 0, borderTop: `1px solid ${colors.line}` }} />
				<Heading as="h2" style={{ margin: '32px 0 0', fontSize: '22px', lineHeight: '28px', fontWeight: 700 }}>
					The problem
				</Heading>
				<div dangerouslySetInnerHTML={{ __html: content }} />
			</Column>
		</Row>
	</Section>
);

export default Solution;
