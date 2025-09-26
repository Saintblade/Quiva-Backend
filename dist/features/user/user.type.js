"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasRole = exports.Roles = void 0;
var Roles;
(function (Roles) {
    Roles["READER"] = "reader";
    Roles["CREATOR"] = "creator";
    Roles["ADMIN"] = "admin";
    Roles["SUPERADMIN"] = "superadmin";
})(Roles || (exports.Roles = Roles = {}));
const hasRole = (user, role) => user.role.includes(role);
exports.hasRole = hasRole;
