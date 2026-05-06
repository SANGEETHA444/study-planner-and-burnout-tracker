const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const auth = require('../middleware/auth');
const { validateResource } = require('../utils/validation');

// All routes are protected
router.use(auth);

// Resource routes
router.get('/', resourceController.getResources);
router.get('/tags', resourceController.getResourceTags);
router.get('/:id', resourceController.getResourceById);
router.post('/', validateResource, resourceController.createResource);
router.put('/:id', validateResource, resourceController.updateResource);
router.delete('/:id', resourceController.deleteResource);

module.exports = router;
