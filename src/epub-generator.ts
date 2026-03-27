import Epub from 'epub-gen-memory';
import type { Article } from './rss-fetcher';

export interface Chapter {
  title: string;
  data: string;
}

export interface EpubOptions {
  title: string;
  author: string;
  content: Chapter[];
}

export class EpubGenerator {
  async generateFromArticle(article: Article): Promise<Buffer> {
    try {
      console.log(`Generating EPUB for article: ${article.title}`);

      const options: EpubOptions = {
        title: article.title,
        author: article.author || 'Unknown Author',
        content: [
          {
            title: article.title,
            data: this.formatContent(article),
          },
        ],
      };

      // Cast Epub to any to work around TypeScript issues with the library
      const EpubConstructor = Epub as any;
      const epub = new EpubConstructor(options, options.title);
      const buffer = await epub.genEpub();

      console.log(`Successfully generated EPUB for: ${article.title}`);
      return buffer;
    } catch (error) {
      console.error('Error generating EPUB:', error);
      throw new Error(`Failed to generate EPUB: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private formatContent(article: Article): string {
    let html = '';

    // Add article metadata
    if (article.author) {
      html += `<p><strong>Author:</strong> ${this.escapeHtml(article.author)}</p>`;
    }

    if (article.pubDate) {
      const date = new Date(article.pubDate);
      html += `<p><strong>Published:</strong> ${date.toLocaleString()}</p>`;
    }

    if (article.link) {
      html += `<p><strong>Source:</strong> <a href="${this.escapeHtml(article.link)}">${this.escapeHtml(article.link)}</a></p>`;
    }

    html += '<hr/>';

    // Add article content
    html += article.content;

    return html;
  }

  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }
}
