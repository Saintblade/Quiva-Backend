import { Router } from 'express';
import * as controller from './nft.controller';

const router = Router();

router.get('/', controller.first);

export default router;
