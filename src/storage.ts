import fs from 'fs/promises';
import path from 'path';

export interface SentArticle {
  guid: string;
  title: string;
  sentAt: string;
}

export class Storage {
  private storageFile: string;
  private sentArticles: Map<string, SentArticle>;

  constructor(storageFile: string) {
    this.storageFile = path.resolve(storageFile);
    this.sentArticles = new Map();
  }

  async load(): Promise<void> {
    try {
      const data = await fs.readFile(this.storageFile, 'utf-8');
      const articles: SentArticle[] = JSON.parse(data);

      for (const article of articles) {
        this.sentArticles.set(article.guid, article);
      }

      console.log(`Loaded ${this.sentArticles.size} sent articles from storage`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        console.log('No existing storage file found, starting fresh');
      } else {
        console.error('Error loading storage:', error);
      }
    }
  }

  async save(): Promise<void> {
    try {
      const articles = Array.from(this.sentArticles.values());
      const data = JSON.stringify(articles, null, 2);
      await fs.writeFile(this.storageFile, data, 'utf-8');
      console.log(`Saved ${articles.length} sent articles to storage`);
    } catch (error) {
      console.error('Error saving storage:', error);
      throw new Error(`Failed to save storage: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  hasBeenSent(guid: string): boolean {
    return this.sentArticles.has(guid);
  }

  markAsSent(guid: string, title: string): void {
    this.sentArticles.set(guid, {
      guid,
      title,
      sentAt: new Date().toISOString(),
    });
  }

  getStats(): { total: number; oldest?: string; newest?: string } {
    const articles = Array.from(this.sentArticles.values());

    if (articles.length === 0) {
      return { total: 0 };
    }

    articles.sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());

    return {
      total: articles.length,
      oldest: articles[0].sentAt,
      newest: articles[articles.length - 1].sentAt,
    };
  }
}
