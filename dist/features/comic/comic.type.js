"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MintStatus = exports.PublishType = exports.ComicStatus = void 0;
var ComicStatus;
(function (ComicStatus) {
    ComicStatus["DRAFT"] = "draft";
    ComicStatus["PUBLISHED"] = "published";
})(ComicStatus || (exports.ComicStatus = ComicStatus = {}));
var PublishType;
(function (PublishType) {
    PublishType["FREE"] = "free";
    PublishType["NFT"] = "nft";
})(PublishType || (exports.PublishType = PublishType = {}));
var MintStatus;
(function (MintStatus) {
    MintStatus["PENDING"] = "pending";
    MintStatus["MINTED"] = "minted";
    MintStatus["FAILED"] = "failed";
})(MintStatus || (exports.MintStatus = MintStatus = {}));
