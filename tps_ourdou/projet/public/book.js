// Book class for client-side logic
export class Book {
  constructor(
    title,
    author,
    totalPages,
    status,
    price,
    format,
    suggestedBy,
    pagesRead = 0
  ) {
    this.title = title;
    this.author = author;
    this.totalPages = totalPages;
    this.status = status;
    this.price = price || 0;
    this.pagesRead = Math.min(pagesRead, totalPages);
    this.format = format;
    this.suggestedBy = suggestedBy || "";
    this.finished = this.pagesRead >= this.totalPages;
  }

  currentlyAt() {
    const percentage =
      this.totalPages > 0
        ? ((this.pagesRead / this.totalPages) * 100).toFixed(1)
        : 0;
    return `Page ${this.pagesRead}/${this.totalPages} (${percentage}%)`;
  }

  updateProgress(pages) {
    this.pagesRead = Math.min(Math.max(0, pages), this.totalPages);
    this.finished = this.pagesRead >= this.totalPages;
  }

  getProgressPercentage() {
    return this.totalPages > 0 ? (this.pagesRead / this.totalPages) * 100 : 0;
  }

  deleteBook() {
    // This will be handled by server
    console.log(`Deleting book: ${this.title}`);
  }
}
