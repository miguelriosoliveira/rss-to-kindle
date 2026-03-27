import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import type { Config } from './config';

export class EmailSender {
  private transporter: Transporter;
  private config: Config;

  constructor(config: Config) {
    this.config = config;
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }

  async sendToKindle(articleTitle: string, epubBuffer: Buffer): Promise<void> {
    try {
      console.log(`Sending "${articleTitle}" to Kindle email: ${this.config.kindleEmail}`);

      // Sanitize filename
      const filename = this.sanitizeFilename(articleTitle) + '.epub';

      const mailOptions = {
        from: this.config.smtp.user,
        to: this.config.kindleEmail,
        subject: articleTitle,
        text: `New article from RSS feed: ${articleTitle}`,
        attachments: [
          {
            filename,
            content: epubBuffer,
            contentType: 'application/epub+zip',
          },
        ],
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`Successfully sent "${articleTitle}" to Kindle`);
    } catch (error) {
      console.error('Error sending email:', error);
      throw new Error(`Failed to send email to Kindle: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private sanitizeFilename(filename: string): string {
    // Remove or replace characters that are invalid in filenames
    return filename
      .replace(/[<>:"/\\|?*]/g, '-')
      .replace(/\s+/g, '_')
      .substring(0, 100); // Limit length
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log('SMTP connection verified successfully');
      return true;
    } catch (error) {
      console.error('SMTP connection verification failed:', error);
      return false;
    }
  }
}
