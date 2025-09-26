import { Router } from 'express';
import * as controller from './library.controller';

const router = Router();

router.get('/', controller.first);

export default router;
