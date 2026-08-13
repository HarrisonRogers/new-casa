/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as designChats_mutations_createDesignChat from "../designChats/mutations/createDesignChat.js";
import type * as designChats_mutations_deleteDesignChat from "../designChats/mutations/deleteDesignChat.js";
import type * as designChats_queries_getDesignChat from "../designChats/queries/getDesignChat.js";
import type * as designChats_queries_listDesignChats from "../designChats/queries/listDesignChats.js";
import type * as designJobs_actions_analyzeRoom from "../designJobs/actions/analyzeRoom.js";
import type * as designJobs_actions_createPlan from "../designJobs/actions/createPlan.js";
import type * as designJobs_actions_designJobActionHelpers from "../designJobs/actions/designJobActionHelpers.js";
import type * as designJobs_actions_renderRoom from "../designJobs/actions/renderRoom.js";
import type * as designJobs_actions_searchProducts from "../designJobs/actions/searchProducts.js";
import type * as designJobs_actions_verifyProducts from "../designJobs/actions/verifyProducts.js";
import type * as designJobs_functions_completeDesignJob from "../designJobs/functions/completeDesignJob.js";
import type * as designJobs_functions_handleDesignJobComplete from "../designJobs/functions/handleDesignJobComplete.js";
import type * as designJobs_functions_loadDesignJobContext from "../designJobs/functions/loadDesignJobContext.js";
import type * as designJobs_functions_updateDesignJob from "../designJobs/functions/updateDesignJob.js";
import type * as designJobs_mutations_cancelDesignJob from "../designJobs/mutations/cancelDesignJob.js";
import type * as designJobs_mutations_startDesignJob from "../designJobs/mutations/startDesignJob.js";
import type * as designJobs_workflows_runDesignJob from "../designJobs/workflows/runDesignJob.js";
import type * as designs_actions_finalizeDesignResult from "../designs/actions/finalizeDesignResult.js";
import type * as designs_functions_requireDesignOwner from "../designs/functions/requireDesignOwner.js";
import type * as designs_mutations_saveDesignResult from "../designs/mutations/saveDesignResult.js";
import type * as designs_queries_listCurrentUserDesigns from "../designs/queries/listCurrentUserDesigns.js";
import type * as designs_validators_designListItem from "../designs/validators/designListItem.js";
import type * as designs_validators_saveDesignResult from "../designs/validators/saveDesignResult.js";
import type * as http from "../http.js";
import type * as notifications_mutations_dismissNotification from "../notifications/mutations/dismissNotification.js";
import type * as notifications_mutations_markNotificationRead from "../notifications/mutations/markNotificationRead.js";
import type * as notifications_queries_listUnreadNotifications from "../notifications/queries/listUnreadNotifications.js";
import type * as products_functions_normalizeProductIdentity from "../products/functions/normalizeProductIdentity.js";
import type * as products_functions_upsertVerifiedProduct from "../products/functions/upsertVerifiedProduct.js";
import type * as roomImages_actions_confirmRoomImageUpload from "../roomImages/actions/confirmRoomImageUpload.js";
import type * as roomImages_constants from "../roomImages/constants.js";
import type * as roomImages_functions_cleanupOrphanedRoomImage from "../roomImages/functions/cleanupOrphanedRoomImage.js";
import type * as roomImages_functions_getRoomImageUploadContext from "../roomImages/functions/getRoomImageUploadContext.js";
import type * as roomImages_functions_recordRoomImageUpload from "../roomImages/functions/recordRoomImageUpload.js";
import type * as roomImages_mutations_generateRoomImageUploadUrl from "../roomImages/mutations/generateRoomImageUploadUrl.js";
import type * as schema_designChats from "../schema/designChats.js";
import type * as schema_designJobs from "../schema/designJobs.js";
import type * as schema_designs from "../schema/designs.js";
import type * as schema_notifications from "../schema/notifications.js";
import type * as schema_products from "../schema/products.js";
import type * as schema_roomImages from "../schema/roomImages.js";
import type * as schema_shared from "../schema/shared.js";
import type * as schema_users from "../schema/users.js";
import type * as users_functions_getUserByTokenIdentifier from "../users/functions/getUserByTokenIdentifier.js";
import type * as users_functions_requireCurrentUser from "../users/functions/requireCurrentUser.js";
import type * as users_functions_requireUserIdentity from "../users/functions/requireUserIdentity.js";
import type * as users_mutations_completeOnboarding from "../users/mutations/completeOnboarding.js";
import type * as users_mutations_syncCurrentUser from "../users/mutations/syncCurrentUser.js";
import type * as users_mutations_updateDesignPreferences from "../users/mutations/updateDesignPreferences.js";
import type * as users_queries_getCurrentUser from "../users/queries/getCurrentUser.js";
import type * as workflow from "../workflow.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "designChats/mutations/createDesignChat": typeof designChats_mutations_createDesignChat;
  "designChats/mutations/deleteDesignChat": typeof designChats_mutations_deleteDesignChat;
  "designChats/queries/getDesignChat": typeof designChats_queries_getDesignChat;
  "designChats/queries/listDesignChats": typeof designChats_queries_listDesignChats;
  "designJobs/actions/analyzeRoom": typeof designJobs_actions_analyzeRoom;
  "designJobs/actions/createPlan": typeof designJobs_actions_createPlan;
  "designJobs/actions/designJobActionHelpers": typeof designJobs_actions_designJobActionHelpers;
  "designJobs/actions/renderRoom": typeof designJobs_actions_renderRoom;
  "designJobs/actions/searchProducts": typeof designJobs_actions_searchProducts;
  "designJobs/actions/verifyProducts": typeof designJobs_actions_verifyProducts;
  "designJobs/functions/completeDesignJob": typeof designJobs_functions_completeDesignJob;
  "designJobs/functions/handleDesignJobComplete": typeof designJobs_functions_handleDesignJobComplete;
  "designJobs/functions/loadDesignJobContext": typeof designJobs_functions_loadDesignJobContext;
  "designJobs/functions/updateDesignJob": typeof designJobs_functions_updateDesignJob;
  "designJobs/mutations/cancelDesignJob": typeof designJobs_mutations_cancelDesignJob;
  "designJobs/mutations/startDesignJob": typeof designJobs_mutations_startDesignJob;
  "designJobs/workflows/runDesignJob": typeof designJobs_workflows_runDesignJob;
  "designs/actions/finalizeDesignResult": typeof designs_actions_finalizeDesignResult;
  "designs/functions/requireDesignOwner": typeof designs_functions_requireDesignOwner;
  "designs/mutations/saveDesignResult": typeof designs_mutations_saveDesignResult;
  "designs/queries/listCurrentUserDesigns": typeof designs_queries_listCurrentUserDesigns;
  "designs/validators/designListItem": typeof designs_validators_designListItem;
  "designs/validators/saveDesignResult": typeof designs_validators_saveDesignResult;
  http: typeof http;
  "notifications/mutations/dismissNotification": typeof notifications_mutations_dismissNotification;
  "notifications/mutations/markNotificationRead": typeof notifications_mutations_markNotificationRead;
  "notifications/queries/listUnreadNotifications": typeof notifications_queries_listUnreadNotifications;
  "products/functions/normalizeProductIdentity": typeof products_functions_normalizeProductIdentity;
  "products/functions/upsertVerifiedProduct": typeof products_functions_upsertVerifiedProduct;
  "roomImages/actions/confirmRoomImageUpload": typeof roomImages_actions_confirmRoomImageUpload;
  "roomImages/constants": typeof roomImages_constants;
  "roomImages/functions/cleanupOrphanedRoomImage": typeof roomImages_functions_cleanupOrphanedRoomImage;
  "roomImages/functions/getRoomImageUploadContext": typeof roomImages_functions_getRoomImageUploadContext;
  "roomImages/functions/recordRoomImageUpload": typeof roomImages_functions_recordRoomImageUpload;
  "roomImages/mutations/generateRoomImageUploadUrl": typeof roomImages_mutations_generateRoomImageUploadUrl;
  "schema/designChats": typeof schema_designChats;
  "schema/designJobs": typeof schema_designJobs;
  "schema/designs": typeof schema_designs;
  "schema/notifications": typeof schema_notifications;
  "schema/products": typeof schema_products;
  "schema/roomImages": typeof schema_roomImages;
  "schema/shared": typeof schema_shared;
  "schema/users": typeof schema_users;
  "users/functions/getUserByTokenIdentifier": typeof users_functions_getUserByTokenIdentifier;
  "users/functions/requireCurrentUser": typeof users_functions_requireCurrentUser;
  "users/functions/requireUserIdentity": typeof users_functions_requireUserIdentity;
  "users/mutations/completeOnboarding": typeof users_mutations_completeOnboarding;
  "users/mutations/syncCurrentUser": typeof users_mutations_syncCurrentUser;
  "users/mutations/updateDesignPreferences": typeof users_mutations_updateDesignPreferences;
  "users/queries/getCurrentUser": typeof users_queries_getCurrentUser;
  workflow: typeof workflow;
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

export declare const components: {
  workflow: import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflow">;
};
