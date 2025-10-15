import { Router } from 'express';
import * as controller from './creator.controller';
    
const router = Router();

router.post('/approve-creator', controller.creatorApproval);
router.get('/check-approval/:address', controller.checkApproveCreator);

export default router;
