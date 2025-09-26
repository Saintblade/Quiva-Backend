import { Router } from 'express';
import * as controller from './creator.controller';

const router = Router();

router.get('/', controller.first);

export default router;
