import Imap from 'imap';
if (!process.env.IMAP_USER) {
    throw new Error("IMAP_USER environment variable is not defined");
  }
  if (!process.env.IMAP_PASSWORD) {
    throw new Error("IMAP_PASSWORD environment variable is not defined");
  }
const imap = new Imap({
  user: process.env.IMAP_USER,
  password: process.env.IMAP_PASSWORD, 
  host: process.env.IMAP_HOST || 'imap.gmail.com',
  port: 993,
  tls: true,
  tlsOptions: { rejectUnauthorized: false },
  debug: console.log
});

imap.once('ready', () => console.log('✅ Connected!'));
imap.once('error', err => console.error('❌ Error:', err));
imap.once('end', () => console.log('Connection ended'));
imap.connect();
