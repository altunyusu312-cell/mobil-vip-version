export const defaults = { appName: 'Göktürk Dergisi', welcomeTitle: 'Bugüne bakış', tagline: 'GÖKTÜRK’TEN HAYATA', accentColor: '#b3261e', reportEnabled: true, speechEnabled: true, storiesEnabled: true, supportEmail: 'info@gokturkdergisi.com', websiteUrl: 'https://www.gokturkdergisi.com' };
export const kinds = ['news','magazine','author','column','venue','event','category','story','notification','emergency','digest','notice','poll'];
export const statuses = ['draft','review','scheduled','published','archived','deleted'];
export const reportStatuses = ['new','reviewing','resolved','rejected'];
export function clean(value: unknown, max: number) { return typeof value === 'string' ? value.trim().slice(0,max) : ''; }
