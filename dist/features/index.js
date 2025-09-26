"use strict";
// import { Router } from "express";
// import fs from "fs";
// import path from "path";
// const router = Router();
// // Dynamically load all `*.routes.ts` or `*.routes.js` files from modules
// const modulesPath = path.join(__dirname, "../modules");
// fs.readdirSync(modulesPath).forEach((moduleFolder) => {
//   const routesFile = path.join(modulesPath, moduleFolder, `${moduleFolder}.routes.ts`);
//   const routesFileJs = path.join(modulesPath, moduleFolder, `${moduleFolder}.routes.js`);
//   if (fs.existsSync(routesFile) || fs.existsSync(routesFileJs)) {
//     // Import the route
//     const routeModule = require(fs.existsSync(routesFile) ? routesFile : routesFileJs);
//     // Use default export or named export
//     const route = routeModule.default || routeModule;
//     router.use(`/${moduleFolder}`, route);
//   }
// });
// export default router;
