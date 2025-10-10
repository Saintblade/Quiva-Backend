import mongoose, { Model, Schema } from "mongoose";
import { IComicDocument, ComicStatus, PublishType } from "./comic.type";

const DEFAULT_COVER_IMAGE = "https://avatar.iran.liara.run/public";

const comicSchema = new Schema<IComicDocument>(
  {
    creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 1000 },
    coverImage: { type: String, default: DEFAULT_COVER_IMAGE },
    coverImageCid: { type: String },
    nftMetadataCid: { type: String },
    genre: { type: [String], required: true },
    tags: [String],
    chapters: [{ type: Schema.Types.ObjectId, ref: "ComicChapter" }],
    totalPages: { type: Number, default: 0 },
    status: {
      type: String,
      enum: Object.values(ComicStatus),
      default: ComicStatus.DRAFT,
    },
    publishType: { type: String, enum: Object.values(PublishType) },
    // price: Number,
    nftId: { type: Schema.Types.ObjectId, ref: "NFT" },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    publishedAt: Date,
  },
  { timestamps: true }
);

const ComicModel: Model<IComicDocument> = mongoose.model<IComicDocument>(
  "Comic",
  comicSchema
);
export default ComicModel;
