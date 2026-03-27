import { loadConfig } from './config';
import { RSSFetcher } from './rss-fetcher';
import { EpubGenerator } from './epub-generator';
import { EmailSender } from './email-sender';
import { Storage } from './storage';

async function main(): Promise<void> {
  console.log('=== RSS to Kindle Application ===\n');

  try {
    // Load configuration
    console.log('Loading configuration...');
    const config = loadConfig();
    console.log(`RSS Feed: ${config.rssFeedUrl}`);
    console.log(`Kindle Email: ${config.kindleEmail}\n`);

    // Initialize components
    const rssFetcher = new RSSFetcher();
    const epubGenerator = new EpubGenerator();
    const emailSender = new EmailSender(config);
    const storage = new Storage(config.storageFile);

    // Load sent articles history
    await storage.load();

    // Verify SMTP connection
    console.log('Verifying SMTP connection...');
    const isConnected = await emailSender.verifyConnection();
    if (!isConnected) {
      throw new Error('Failed to verify SMTP connection');
    }
    console.log();

    // Fetch RSS feed
    const articles = await rssFetcher.fetchFeed(config.rssFeedUrl);

    if (articles.length === 0) {
      console.log('No articles found in RSS feed');
      return;
    }

    // Filter out already sent articles
    const newArticles = articles.filter((article) => {
      const alreadySent = storage.hasBeenSent(article.guid);
      if (alreadySent) {
        console.log(`Skipping already sent article: ${article.title}`);
      }
      return !alreadySent;
    });

    console.log(`\nFound ${newArticles.length} new article(s) to process\n`);

    if (newArticles.length === 0) {
      console.log('No new articles to send');
      return;
    }

    // Process each new article
    let successCount = 0;
    let failureCount = 0;

    for (const article of newArticles) {
      try {
        console.log(`\n--- Processing: ${article.title} ---`);

        // Generate EPUB
        const epubBuffer = await epubGenerator.generateFromArticle(article);

        // Send to Kindle
        await emailSender.sendToKindle(article.title, epubBuffer);

        // Mark as sent
        storage.markAsSent(article.guid, article.title);
        successCount++;

        console.log(`✓ Successfully processed: ${article.title}`);
      } catch (error) {
        failureCount++;
        console.error(`✗ Failed to process article: ${article.title}`);
        console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    // Save storage
    if (successCount > 0) {
      await storage.save();
    }

    // Print summary
    console.log('\n=== Summary ===');
    console.log(`Successfully sent: ${successCount}`);
    console.log(`Failed: ${failureCount}`);

    const stats = storage.getStats();
    console.log(`\nTotal articles sent (all time): ${stats.total}`);

    if (stats.oldest && stats.newest) {
      console.log(`First article sent: ${new Date(stats.oldest).toLocaleString()}`);
      console.log(`Last article sent: ${new Date(stats.newest).toLocaleString()}`);
    }

    console.log('\n=== Done ===');
  } catch (error) {
    console.error('\n!!! Application Error !!!');
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

main();
