import mongoose, { Schema, Model } from "mongoose";
import { IComicChapterDocument } from "./comic_chapter.type";

const comicChapterSchema = new Schema<IComicChapterDocument>(
  {
    comicId: { type: Schema.Types.ObjectId, ref: "Comic", required: true },
    chapterNumber: { type: Number, required: true },
    title: { type: String, required: true },
    pages: [{ type: Schema.Types.ObjectId, ref: "ComicPage" }],
  },
  { timestamps: true }
);

export const ComicChapterModel: Model<IComicChapterDocument> =
  mongoose.model<IComicChapterDocument>("ComicChapter", comicChapterSchema);
