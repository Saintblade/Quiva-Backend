import Repository from "./../../contract/repository";
import { IUserDocument, IUserModel } from "./user.type";
import { UserModel } from "./user.model";

class UserRepository extends Repository<IUserDocument> {
  protected readonly _model: IUserModel;

  constructor() {
    super(UserModel);
    this._model = UserModel;
  }

  async isUsernameTaken(
    username: string,
    excludeUserId?: string
  ): Promise<boolean> {
    return this._model.isUsernameTaken(username, excludeUserId);
  }
}

export default new UserRepository();
