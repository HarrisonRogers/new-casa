/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as designs_actions_finalizeDesignResult from "../designs/actions/finalizeDesignResult.js";
import type * as designs_functions_requireDesignOwner from "../designs/functions/requireDesignOwner.js";
import type * as designs_mutations_saveDesignResult from "../designs/mutations/saveDesignResult.js";
import type * as designs_queries_listCurrentUserDesigns from "../designs/queries/listCurrentUserDesigns.js";
import type * as designs_validators_designListItem from "../designs/validators/designListItem.js";
import type * as designs_validators_saveDesignResult from "../designs/validators/saveDesignResult.js";
import type * as http from "../http.js";
import type * as products_functions_normalizeProductIdentity from "../products/functions/normalizeProductIdentity.js";
import type * as products_functions_upsertVerifiedProduct from "../products/functions/upsertVerifiedProduct.js";
import type * as schema_designs from "../schema/designs.js";
import type * as schema_products from "../schema/products.js";
import type * as schema_shared from "../schema/shared.js";
import type * as schema_users from "../schema/users.js";
import type * as users_functions_getUserByTokenIdentifier from "../users/functions/getUserByTokenIdentifier.js";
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
  "designs/actions/finalizeDesignResult": typeof designs_actions_finalizeDesignResult;
  "designs/functions/requireDesignOwner": typeof designs_functions_requireDesignOwner;
  "designs/mutations/saveDesignResult": typeof designs_mutations_saveDesignResult;
  "designs/queries/listCurrentUserDesigns": typeof designs_queries_listCurrentUserDesigns;
  "designs/validators/designListItem": typeof designs_validators_designListItem;
  "designs/validators/saveDesignResult": typeof designs_validators_saveDesignResult;
  http: typeof http;
  "products/functions/normalizeProductIdentity": typeof products_functions_normalizeProductIdentity;
  "products/functions/upsertVerifiedProduct": typeof products_functions_upsertVerifiedProduct;
  "schema/designs": typeof schema_designs;
  "schema/products": typeof schema_products;
  "schema/shared": typeof schema_shared;
  "schema/users": typeof schema_users;
  "users/functions/getUserByTokenIdentifier": typeof users_functions_getUserByTokenIdentifier;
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
