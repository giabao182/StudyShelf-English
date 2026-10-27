const db = require('../config/db');
const { createReferenceService } = require('../services/catalogReferenceService');
const { referenceEndpoint } = require('./catalogReferenceHttp');
const authors = createReferenceService(db, 'authors');
exports.getAllAuthors = referenceEndpoint(() => authors.list());
exports.createAuthor = referenceEndpoint(req => authors.save(req.body), 201);
exports.updateAuthor = referenceEndpoint(req => authors.save(req.body, req.params.id));
exports.deleteAuthor = referenceEndpoint(req => authors.remove(req.params.id));
