const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/diagnosisController');
const { jwtMiddleware } = require('../middleware/auth');
const { permit } = require('../middleware/rbac');
const { checkAdminRole } = require('../middleware/checkAdminRole');

router.get('/', jwtMiddleware, permit('Admin','Doctor','Receptionist'), ctrl.list);
router.get('/:id', jwtMiddleware, permit('Admin','Doctor','Receptionist'), ctrl.getById);
router.post('/', jwtMiddleware, checkAdminRole, ctrl.create);
router.put('/:id', jwtMiddleware, checkAdminRole, ctrl.update);
router.delete('/:id', jwtMiddleware, checkAdminRole, ctrl.remove);

module.exports = router;
