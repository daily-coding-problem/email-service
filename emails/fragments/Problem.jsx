import React from 'react';
import { Column, Row, Section } from '@react-email/components';

import LeetCodeButton from './LeetCodeButton';
import Title from './Title';

const Problem = ({ title, link, difficulty, questionId, content }) => (
	<Section>
		<Row>
			<Column className="side" style={{ padding: '0 40px' }}>
				<Title details={[difficulty, questionId && `LeetCode problem ${questionId}`].filter(Boolean).join(', ')}>
					{title}
				</Title>
				<LeetCodeButton href={link}>Solve on LeetCode</LeetCodeButton>
				<div style={{ paddingTop: '12px' }} dangerouslySetInnerHTML={{ __html: content }} />
			</Column>
		</Row>
	</Section>
);

export default Problem;
