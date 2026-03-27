import Parser from 'rss-parser';

export interface Article {
  title: string;
  link: string;
  pubDate: string;
  content: string;
  author?: string;
  guid: string;
}

export class RSSFetcher {
  private parser: Parser;

  constructor() {
    this.parser = new Parser({
      customFields: {
        item: [
          ['content:encoded', 'content:encoded'],
          ['description', 'description'],
        ],
      },
    });
  }

  async fetchFeed(feedUrl: string): Promise<Article[]> {
    try {
      console.log(`Fetching RSS feed from: ${feedUrl}`);
      const feed = await this.parser.parseURL(feedUrl);

      const articles: Article[] = feed.items.map((item) => {
        // Use content:encoded if available, otherwise fall back to description
        const content = (item as any)['content:encoded'] || item.contentSnippet || item.content || '';

        return {
          title: item.title || 'Untitled',
          link: item.link || '',
          pubDate: item.pubDate || new Date().toISOString(),
          content,
          author: item.creator || item.author,
          guid: item.guid || item.link || '',
        };
      });

      console.log(`Successfully fetched ${articles.length} articles from RSS feed`);
      return articles;
    } catch (error) {
      console.error('Error fetching RSS feed:', error);
      throw new Error(`Failed to fetch RSS feed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
