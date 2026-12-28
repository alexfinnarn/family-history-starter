// How a reader sends something. Email comes first: it needs no account, takes a photo from a
// phone, and stays private until you decide what to publish.
import config from '../../family.config';
import { slug } from './site';

export const EMAIL = config.email;
const ADDRESS = config.address.replace(/\/$/, '');
export const ISSUES = config.repo ? `${config.repo.replace(/\/$/, '')}/issues/new` : '';

const mail = (subject: string, body: string[]) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join('\r\n'))}`;
const QUESTIONS = ['What I have or know:', '', '', 'Who it shows or is about, and roughly when:', '', '', 'Is it OK to put on the website, where anyone can see it?', '', '', 'Name to credit:', ''];

/** An email about one passage, with a link back to it. */
export const writeAbout = (chapter: { id: string; title: string }, passage: string) =>
  mail(`${config.title}: ${chapter.title} - ${passage}`, [`About: ${ADDRESS}/chapters/${chapter.id}/#${slug(passage)}`, '', ...QUESTIONS]);
/** An email about anything else. */
export const write = mail(config.title, QUESTIONS);
