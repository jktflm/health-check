import { MailSlurp } from 'mailslurp-client';

const mailslurp = new MailSlurp({ apiKey: '51e98463cadb5fd29e79b9bb3f7cc59227af429e4257c6dc58bc37f0e26b83e4' });

(async () => {
  const inbox = await mailslurp.createInbox();
  console.log('✅ Fixed inbox created!');
  console.log(`Inbox ID: ${inbox.id}`);
  console.log(`Email Address: ${inbox.emailAddress}`);
})();
