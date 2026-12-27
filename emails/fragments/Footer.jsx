import React from 'react';
import { Column, Link, Row, Section, Text } from '@react-email/components';

import { colors } from '../theme';

const API_SERVICE_URL = process.env.REACT_APP_API_SERVICE || 'http://localhost:8080/api/v1/subscriptions';

// The padding makes the link 44px high, enough for a finger
const linkStyle = { display: 'inline-block', padding: '11px 0', color: colors.muted, textDecoration: 'underline' };

// The mail-service finds the link by its rel and offers the same address to the mail app's own unsubscribe button
const Unsubscribe = ({ token }) =>
	token ? (
		<Link
			rel="unsubscribe"
			href={`${API_SERVICE_URL}/unsubscribe?token=${encodeURIComponent(token)}`}
			style={linkStyle}
		>
			Unsubscribe
		</Link>
	) : (
		<Link href="#" style={linkStyle}>
			Unsubscribe
		</Link>
	);

const Footer = ({ unsubscribeToken }) => (
	<Section style={{ marginTop: '40px', borderTop: `1px solid ${colors.line}` }}>
		<Row>
			<Column className="side" style={{ padding: '24px 40px' }}>
				<Text style={{ margin: 0, fontSize: '14px', lineHeight: '22px', color: colors.muted }}>
					You get this email because you signed up for one coding problem a day.
					<br />
					<Unsubscribe token={unsubscribeToken} />
				</Text>
			</Column>
		</Row>
	</Section>
);

export default Footer;
