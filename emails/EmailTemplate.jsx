import React from 'react';
import { Body, Container, Head, Html, Preview } from '@react-email/components';

import { styleContent, summarize } from './content';
import Footer from './fragments/Footer';
import Header from './fragments/Header';
import Problem from './fragments/Problem';
import Solution from './fragments/Solution';
import { colors, fonts } from './theme';

// Only improves phones: a mail app that ignores it shows the same email with wider sides
const PHONE_STYLES =
	'@media (max-width:480px){.side{padding-left:20px!important;padding-right:20px!important}.button{display:block!important;text-align:center!important}.code{font-size:12px!important;line-height:19px!important}}';

const EmailTemplate = ({ title, link, content, solution, difficulty, questionId, topics, unsubscribeToken }) => (
	<Html lang="en">
		<Head>
			<title>{title}</title>
			<meta name="color-scheme" content="light" />
			<meta name="supported-color-schemes" content="light" />
			<style dangerouslySetInnerHTML={{ __html: PHONE_STYLES }} />
		</Head>
		<Body style={{ margin: 0, backgroundColor: colors.white, color: colors.ink, fontFamily: fonts.sans }}>
			<Preview>{solution ? `How to solve ${title}, step by step.` : summarize(content)}</Preview>
			<Container style={{ maxWidth: '640px', width: '100%', backgroundColor: colors.white }}>
				<Header />
				{solution ? (
					<Solution
						title={title}
						link={link}
						difficulty={difficulty}
						topics={topics}
						solution={styleContent(solution, 2)}
						content={styleContent(content, 3)}
					/>
				) : (
					<Problem
						title={title}
						link={link}
						difficulty={difficulty}
						questionId={questionId}
						content={styleContent(content, 2)}
					/>
				)}
				<Footer unsubscribeToken={unsubscribeToken} />
			</Container>
		</Body>
	</Html>
);

export default EmailTemplate;
