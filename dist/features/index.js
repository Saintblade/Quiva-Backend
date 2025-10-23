"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.routeList = void 0;
exports.default = loadRoutes;
const user_routes_1 = __importDefault(require("./user/user.routes"));
const comic_routes_1 = __importDefault(require("./comic/comic.routes"));
const comic_chapter_routes_1 = __importDefault(require("./comic_chapter/comic_chapter.routes"));
const comic_page_routes_1 = __importDefault(require("./comic_page/comic_page.routes"));
const nft_routes_1 = __importDefault(require("./nft/nft.routes"));
const creator_routes_1 = __importDefault(require("./creator/creator.routes"));
const transaction_routes_1 = __importDefault(require("./transaction/transaction.routes"));
exports.routeList = [
    { path: "/auth", router: user_routes_1.default },
    { path: "/comics", router: comic_routes_1.default },
    { path: "/comic_chapter", router: comic_chapter_routes_1.default },
    { path: "/comic_page", router: comic_page_routes_1.default },
    { path: "/nfts", router: nft_routes_1.default },
    { path: "/creators", router: creator_routes_1.default },
    { path: "/transactions", router: transaction_routes_1.default },
];
function loadRoutes(app) {
    exports.routeList.forEach(({ path, router }) => {
        app.use(`/api${path}`, router);
    });
}
