import { Application, Router } from "express";
import userRoute from "./user/user.routes";
import comicRoute from "./comic/comic.routes";
import comicChapterRoute from "./comic_chapter/comic_chapter.routes";
import comicPageRoute from "./comic_page/comic_page.routes";
import nftRoutes from "./nft/nft.routes";
import creatorRoute from "./creator/creator.routes";
import transactionRoute from "./transaction/transaction.routes";

export const routeList: { path: string; router: Router }[] = [
  { path: "/auth", router: userRoute },
  { path: "/comics", router: comicRoute },
  { path: "/comic_chapter", router: comicChapterRoute },
  { path: "/comic_page", router: comicPageRoute },
  { path: "/nfts", router: nftRoutes },
  { path: "/creators", router: creatorRoute },
  { path: "/transactions", router: transactionRoute },
];

export default function loadRoutes(app: Application) {
  routeList.forEach(({ path, router }) => {
    app.use(`/api${path}`, router);
  });
}
