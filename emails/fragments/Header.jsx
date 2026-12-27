import React from 'react';
import { Column, Img, Row, Section } from '@react-email/components';

const LOGO = 'https://raw.githubusercontent.com/daily-coding-problem/.github/main/assets/brand/avatar.png';

const Header = () => (
	<Section>
		<Row>
			<Column className="side" style={{ padding: '28px 40px 0' }}>
				<table role="presentation" cellPadding="0" cellSpacing="0" border="0">
					<tbody>
						<tr>
							<td style={{ width: '40px' }}>
								<Img src={LOGO} width="40" height="40" alt="" />
							</td>
							<td style={{ paddingLeft: '12px', fontSize: '16px', lineHeight: '22px', fontWeight: 700 }}>
								Daily Coding Problem
							</td>
						</tr>
					</tbody>
				</table>
			</Column>
		</Row>
	</Section>
);

export default Header;
