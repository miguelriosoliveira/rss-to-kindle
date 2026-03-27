import dotenv from 'dotenv';

dotenv.config();

export interface Config {
  rssFeedUrl: string;
  kindleEmail: string;
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  };
  storageFile: string;
}

export function loadConfig(): Config {
  const rssFeedUrl = process.env.RSS_FEED_URL;
  const kindleEmail = process.env.KINDLE_EMAIL;
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = process.env.SMTP_PORT;
  const smtpSecure = process.env.SMTP_SECURE;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const storageFile = process.env.STORAGE_FILE || '.sent-articles.json';

  if (!rssFeedUrl) {
    throw new Error('RSS_FEED_URL environment variable is required');
  }

  if (!kindleEmail) {
    throw new Error('KINDLE_EMAIL environment variable is required');
  }

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    throw new Error('SMTP configuration is incomplete. Required: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS');
  }

  return {
    rssFeedUrl,
    kindleEmail,
    smtp: {
      host: smtpHost,
      port: parseInt(smtpPort, 10),
      secure: smtpSecure === 'true',
      user: smtpUser,
      pass: smtpPass,
    },
    storageFile,
  };
}
