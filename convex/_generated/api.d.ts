/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as schema_designs from "../schema/designs.js";
import type * as schema_products from "../schema/products.js";
import type * as schema_shared from "../schema/shared.js";
import type * as schema_users from "../schema/users.js";
import type * as users_functions_requireUserIdentity from "../users/functions/requireUserIdentity.js";
import type * as users_mutations_completeOnboarding from "../users/mutations/completeOnboarding.js";
import type * as users_mutations_syncCurrentUser from "../users/mutations/syncCurrentUser.js";
import type * as users_mutations_updateDesignPreferences from "../users/mutations/updateDesignPreferences.js";
import type * as users_queries_getCurrentUser from "../users/queries/getCurrentUser.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "schema/designs": typeof schema_designs;
  "schema/products": typeof schema_products;
  "schema/shared": typeof schema_shared;
  "schema/users": typeof schema_users;
  "users/functions/requireUserIdentity": typeof users_functions_requireUserIdentity;
  "users/mutations/completeOnboarding": typeof users_mutations_completeOnboarding;
  "users/mutations/syncCurrentUser": typeof users_mutations_syncCurrentUser;
  "users/mutations/updateDesignPreferences": typeof users_mutations_updateDesignPreferences;
  "users/queries/getCurrentUser": typeof users_queries_getCurrentUser;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
