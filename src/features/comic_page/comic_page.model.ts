import mongoose, { Schema, Model } from "mongoose";
import { IComicPageDocument, PageContentType } from "./comic_page.type";

const comicPageSchema = new Schema<IComicPageDocument>(
  {
    chapterId: {
      type: Schema.Types.ObjectId,
      ref: "ComicChapter",
      required: true,
    },
    pageNumber: {
      type: Number,
      required: true,
    },
    contentType: {
      type: String,
      enum: Object.values(PageContentType),
      default: PageContentType.IMAGE,
    },
    imageUrl: { type: String },
    imageCid: { type: String },
    textContent: { type: String },
    designTemplate: { type: String },
  },
  { timestamps: true }
);

export const ComicPageModel: Model<IComicPageDocument> =
  mongoose.model<IComicPageDocument>("ComicPage", comicPageSchema);
