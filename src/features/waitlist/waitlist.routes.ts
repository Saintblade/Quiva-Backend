import { Router } from 'express';
import * as controller from './waitlist.controller';

const router = Router();

router.get('/', controller.first);

export default router;
