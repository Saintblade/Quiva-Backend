import {
  Document,
  Model,
  UpdateQuery,
  FilterQuery,
  isValidObjectId,
  PipelineStage,
  ClientSession,
  SortOrder,
} from "mongoose";
import { IRepository } from "./IRepository";

export type PopulateField =
  | string
  | {
      path: string;
      select?: string;
      populate?: PopulateField | PopulateField[];
      options?: any;
    };

class Repository<T extends Document> implements IRepository<T> {
  protected readonly _model: Model<T>;

  constructor(model: Model<T>) {
    this._model = model;
  }

  async create(entity: Partial<T>): Promise<T> {
    try {
      return await this._model.create(entity);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAll(
    selectField?: string | string[],
    query?: FilterQuery<T>,
    populateFields?: PopulateField | PopulateField[],
    limit = 20,
    skip = 0,
    sort: { [x: string]: SortOrder } = { createdAt: -1 }
  ): Promise<T[]> {
    try {
      const fieldsToSelect = this.formatSelectFields(selectField);
      let queryBuilder = this._model
        .find(query || {})
        .sort(sort)
        .select(fieldsToSelect)
        .limit(limit)
        .skip(skip);

      queryBuilder = this.applyPopulate(queryBuilder, populateFields);
      return await queryBuilder;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async findById(
    id: string,
    populateFields?: PopulateField | PopulateField[]
  ): Promise<T | null> {
    this.validateObjectId(id);
    try {
      let queryBuilder = this._model.findById(id);
      queryBuilder = this.applyPopulate(queryBuilder, populateFields);
      return await queryBuilder;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async findByEntity(
    query: FilterQuery<T>,
    selectField?: string | string[],
    populateFields?: PopulateField | PopulateField[]
  ): Promise<T | null> {
    try {
      const fieldsToSelect = this.formatSelectFields(selectField);
      let queryBuilder = this._model.findOne(query).select(fieldsToSelect);
      queryBuilder = this.applyPopulate(queryBuilder, populateFields);
      return await queryBuilder;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async findMany(
    query: FilterQuery<T>,
    selectField?: string | string[],
    populateFields?: PopulateField | PopulateField[],
    limit = 50,
    skip = 0
  ): Promise<T[]> {
    try {
      const fieldsToSelect = this.formatSelectFields(selectField);
      let queryBuilder = this._model
        .find(query)
        .select(fieldsToSelect)
        .limit(limit)
        .skip(skip);
      queryBuilder = this.applyPopulate(queryBuilder, populateFields);
      return await queryBuilder;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async exists(query: FilterQuery<T>): Promise<boolean> {
    try {
      return !!(await this._model.exists(query));
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async count(query?: FilterQuery<T>): Promise<number> {
    try {
      return await this._model.countDocuments(query || {});
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async aggregate(pipeline: PipelineStage[]): Promise<any[]> {
    try {
      return await this._model.aggregate(pipeline);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateById(id: string, update: UpdateQuery<T>): Promise<T | null> {
    this.validateObjectId(id);
    try {
      return await this._model.findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateOne(
    query: FilterQuery<T>,
    update: UpdateQuery<T>
  ): Promise<T | null> {
    try {
      return await this._model.findOneAndUpdate(query, update, {
        new: true,
        runValidators: true,
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateMany(
    query: FilterQuery<T>,
    update: UpdateQuery<T>
  ): Promise<number> {
    try {
      const res = await this._model.updateMany(query, update);
      return res.modifiedCount;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteById(id: string): Promise<T | null> {
    this.validateObjectId(id);
    try {
      return await this._model.findByIdAndDelete(id);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteOne(query: FilterQuery<T>): Promise<T | null> {
    try {
      return await this._model.findOneAndDelete(query);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteMany(query: FilterQuery<T>): Promise<number> {
    try {
      const res = await this._model.deleteMany(query);
      return res.deletedCount || 0;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async startTransaction(): Promise<ClientSession> {
    const session = await this._model.db.startSession();
    session.startTransaction();
    return session;
  }

  private formatSelectFields(selectField?: string | string[]): string {
    return selectField
      ? Array.isArray(selectField)
        ? selectField.join(" ")
        : selectField
      : "";
  }
  async createWithSession(
    entity: Partial<T>,
    session: ClientSession
  ): Promise<T> {
    try {
      const created = await this._model.create([entity], { session });
      return created[0];
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createManyWithSession(
    entities: Partial<T>[],
    session: ClientSession
  ): Promise<T[]> {
    try {
      return await this._model.create(entities, { session });
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async saveWithSession(doc: T, session: ClientSession): Promise<T> {
    try {
      return await doc.save({ session });
    } catch (error) {
      throw this.handleError(error);
    }
  }
  async updateWithSession(
    id: string,
    update: UpdateQuery<T>,
    session: ClientSession
  ): Promise<T | null> {
    this.validateObjectId(id);
    try {
      return await this._model.findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
        session,
      });
    } catch (error) {
      throw this.handleError(error);
    }
  }
  async findByIdWithSession(
    id: string,
    session: ClientSession,
    populateFields?: PopulateField | PopulateField[]
  ): Promise<T | null> {
    this.validateObjectId(id);
    try {
      let queryBuilder = this._model.findById(id).session(session);
      queryBuilder = this.applyPopulate(queryBuilder, populateFields);
      return await queryBuilder;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private applyPopulate(
    queryBuilder: any,
    populateFields?: PopulateField | PopulateField[]
  ): any {
    if (!populateFields) return queryBuilder;

    const applySinglePopulate = (query: any, popField: PopulateField) => {
      if (typeof popField === "string") {
        return query.populate(popField);
      } else {
        const { path, select, populate, options } = popField;
        const populateConfig: any = { path };

        if (select) populateConfig.select = select;
        if (populate) populateConfig.populate = populate;
        if (options) populateConfig.options = options;

        return query.populate(populateConfig);
      }
    };

    if (Array.isArray(populateFields)) {
      populateFields.forEach((popField) => {
        queryBuilder = applySinglePopulate(queryBuilder, popField);
      });
    } else {
      queryBuilder = applySinglePopulate(queryBuilder, populateFields);
    }

    return queryBuilder;
  }

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new Error("Not a valid ID");
    }
  }

  private handleError(error: unknown): Error {
    if (error instanceof Error) {
      return new Error(error.message);
    }
    return new Error("An unknown error occurred");
  }
}

export default Repository;
