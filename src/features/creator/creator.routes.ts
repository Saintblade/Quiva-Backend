import { Router } from 'express';
import * as controller from './creator.controller';
    
const router = Router();

router.post('/approve-creator', controller.creatorApproval);
router.get('/check-approval/:address', controller.checkApproveCreator);
router.post('/approve-free-creator', controller.creatorFreeApproval);
router.get('/check-free-approval/:address', controller.checkFreeApproveCreator);
export default router;
