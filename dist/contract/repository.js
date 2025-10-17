"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
class Repository {
    constructor(model) {
        this._model = model;
    }
    create(entity) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this._model.create(entity);
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    getAll(selectField_1, query_1, populateFields_1) {
        return __awaiter(this, arguments, void 0, function* (selectField, query, populateFields, limit = 20, skip = 0, sort = { createdAt: -1 }) {
            try {
                const fieldsToSelect = this.formatSelectFields(selectField);
                let queryBuilder = this._model
                    .find(query || {})
                    .sort(sort)
                    .select(fieldsToSelect)
                    .limit(limit)
                    .skip(skip);
                queryBuilder = this.applyPopulate(queryBuilder, populateFields);
                return yield queryBuilder;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    findById(id, populateFields) {
        return __awaiter(this, void 0, void 0, function* () {
            this.validateObjectId(id);
            try {
                let queryBuilder = this._model.findById(id);
                queryBuilder = this.applyPopulate(queryBuilder, populateFields);
                return yield queryBuilder;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    findByEntity(query, selectField, populateFields) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const fieldsToSelect = this.formatSelectFields(selectField);
                let queryBuilder = this._model.findOne(query).select(fieldsToSelect);
                queryBuilder = this.applyPopulate(queryBuilder, populateFields);
                return yield queryBuilder;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    findMany(query_1, selectField_1, populateFields_1) {
        return __awaiter(this, arguments, void 0, function* (query, selectField, populateFields, limit = 50, skip = 0) {
            try {
                const fieldsToSelect = this.formatSelectFields(selectField);
                let queryBuilder = this._model
                    .find(query)
                    .select(fieldsToSelect)
                    .limit(limit)
                    .skip(skip);
                queryBuilder = this.applyPopulate(queryBuilder, populateFields);
                return yield queryBuilder;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    exists(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return !!(yield this._model.exists(query));
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    count(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this._model.countDocuments(query || {});
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    aggregate(pipeline) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this._model.aggregate(pipeline);
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    updateById(id, update) {
        return __awaiter(this, void 0, void 0, function* () {
            this.validateObjectId(id);
            try {
                return yield this._model.findByIdAndUpdate(id, update, {
                    new: true,
                    runValidators: true,
                });
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    updateOne(query, update) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this._model.findOneAndUpdate(query, update, {
                    new: true,
                    runValidators: true,
                });
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    updateMany(query, update) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield this._model.updateMany(query, update);
                return res.modifiedCount;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    deleteById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            this.validateObjectId(id);
            try {
                return yield this._model.findByIdAndDelete(id);
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    deleteOne(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this._model.findOneAndDelete(query);
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    deleteMany(query) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const res = yield this._model.deleteMany(query);
                return res.deletedCount || 0;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    startTransaction() {
        return __awaiter(this, void 0, void 0, function* () {
            const session = yield this._model.db.startSession();
            session.startTransaction();
            return session;
        });
    }
    formatSelectFields(selectField) {
        return selectField
            ? Array.isArray(selectField)
                ? selectField.join(" ")
                : selectField
            : "";
    }
    createWithSession(entity, session) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const created = yield this._model.create([entity], { session });
                return created[0];
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    createManyWithSession(entities, session) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this._model.create(entities, { session });
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    saveWithSession(doc, session) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield doc.save({ session });
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    updateWithSession(id, update, session) {
        return __awaiter(this, void 0, void 0, function* () {
            this.validateObjectId(id);
            try {
                return yield this._model.findByIdAndUpdate(id, update, {
                    new: true,
                    runValidators: true,
                    session,
                });
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    findByIdWithSession(id, session, populateFields) {
        return __awaiter(this, void 0, void 0, function* () {
            this.validateObjectId(id);
            try {
                let queryBuilder = this._model.findById(id).session(session);
                queryBuilder = this.applyPopulate(queryBuilder, populateFields);
                return yield queryBuilder;
            }
            catch (error) {
                throw this.handleError(error);
            }
        });
    }
    applyPopulate(queryBuilder, populateFields) {
        if (!populateFields)
            return queryBuilder;
        const applySinglePopulate = (query, popField) => {
            if (typeof popField === "string") {
                return query.populate(popField);
            }
            else {
                const { path, select, populate, options } = popField;
                const populateConfig = { path };
                if (select)
                    populateConfig.select = select;
                if (populate)
                    populateConfig.populate = populate;
                if (options)
                    populateConfig.options = options;
                return query.populate(populateConfig);
            }
        };
        if (Array.isArray(populateFields)) {
            populateFields.forEach((popField) => {
                queryBuilder = applySinglePopulate(queryBuilder, popField);
            });
        }
        else {
            queryBuilder = applySinglePopulate(queryBuilder, populateFields);
        }
        return queryBuilder;
    }
    validateObjectId(id) {
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            throw new Error("Not a valid ID");
        }
    }
    handleError(error) {
        if (error instanceof Error) {
            return new Error(error.message);
        }
        return new Error("An unknown error occurred");
    }
}
exports.default = Repository;
