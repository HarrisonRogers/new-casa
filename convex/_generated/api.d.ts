/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as designJobs_actions_generateProjectMetadata from "../designJobs/actions/generateProjectMetadata.js";
import type * as designJobs_actions_renderRoomImage from "../designJobs/actions/renderRoomImage.js";
import type * as designJobs_functions_designAiConfiguration from "../designJobs/functions/designAiConfiguration.js";
import type * as designJobs_functions_findActiveDesignJob from "../designJobs/functions/findActiveDesignJob.js";
import type * as designJobs_functions_formatBudget from "../designJobs/functions/formatBudget.js";
import type * as designJobs_mutations_discardFailedDesignJob from "../designJobs/mutations/discardFailedDesignJob.js";
import type * as designJobs_mutations_handleWorkflowComplete from "../designJobs/mutations/handleWorkflowComplete.js";
import type * as designJobs_mutations_prepareDesignUpload from "../designJobs/mutations/prepareDesignUpload.js";
import type * as designJobs_mutations_recordProjectMetadata from "../designJobs/mutations/recordProjectMetadata.js";
import type * as designJobs_mutations_recordRenderedImage from "../designJobs/mutations/recordRenderedImage.js";
import type * as designJobs_mutations_retryDesignJob from "../designJobs/mutations/retryDesignJob.js";
import type * as designJobs_mutations_saveCompletedDesign from "../designJobs/mutations/saveCompletedDesign.js";
import type * as designJobs_mutations_setDesignJobProgress from "../designJobs/mutations/setDesignJobProgress.js";
import type * as designJobs_mutations_startDesignJob from "../designJobs/mutations/startDesignJob.js";
import type * as designJobs_queries_getActiveDesignJob from "../designJobs/queries/getActiveDesignJob.js";
import type * as designJobs_queries_getDesignJob from "../designJobs/queries/getDesignJob.js";
import type * as designJobs_queries_getGenerationInput from "../designJobs/queries/getGenerationInput.js";
import type * as designJobs_validators_designJobView from "../designJobs/validators/designJobView.js";
import type * as designJobs_workflow from "../designJobs/workflow.js";
import type * as designJobs_workflowManager from "../designJobs/workflowManager.js";
import type * as designs_functions_requireDesignOwner from "../designs/functions/requireDesignOwner.js";
import type * as designs_mutations_deleteDesign from "../designs/mutations/deleteDesign.js";
import type * as designs_queries_listCurrentUserDesigns from "../designs/queries/listCurrentUserDesigns.js";
import type * as designs_validators_designListItem from "../designs/validators/designListItem.js";
import type * as schema_designJobs from "../schema/designJobs.js";
import type * as schema_designs from "../schema/designs.js";
import type * as schema_products from "../schema/products.js";
import type * as schema_shared from "../schema/shared.js";
import type * as schema_users from "../schema/users.js";
import type * as users_functions_getUserByTokenIdentifier from "../users/functions/getUserByTokenIdentifier.js";
import type * as users_functions_requireCurrentUser from "../users/functions/requireCurrentUser.js";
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
  "designJobs/actions/generateProjectMetadata": typeof designJobs_actions_generateProjectMetadata;
  "designJobs/actions/renderRoomImage": typeof designJobs_actions_renderRoomImage;
  "designJobs/functions/designAiConfiguration": typeof designJobs_functions_designAiConfiguration;
  "designJobs/functions/findActiveDesignJob": typeof designJobs_functions_findActiveDesignJob;
  "designJobs/functions/formatBudget": typeof designJobs_functions_formatBudget;
  "designJobs/mutations/discardFailedDesignJob": typeof designJobs_mutations_discardFailedDesignJob;
  "designJobs/mutations/handleWorkflowComplete": typeof designJobs_mutations_handleWorkflowComplete;
  "designJobs/mutations/prepareDesignUpload": typeof designJobs_mutations_prepareDesignUpload;
  "designJobs/mutations/recordProjectMetadata": typeof designJobs_mutations_recordProjectMetadata;
  "designJobs/mutations/recordRenderedImage": typeof designJobs_mutations_recordRenderedImage;
  "designJobs/mutations/retryDesignJob": typeof designJobs_mutations_retryDesignJob;
  "designJobs/mutations/saveCompletedDesign": typeof designJobs_mutations_saveCompletedDesign;
  "designJobs/mutations/setDesignJobProgress": typeof designJobs_mutations_setDesignJobProgress;
  "designJobs/mutations/startDesignJob": typeof designJobs_mutations_startDesignJob;
  "designJobs/queries/getActiveDesignJob": typeof designJobs_queries_getActiveDesignJob;
  "designJobs/queries/getDesignJob": typeof designJobs_queries_getDesignJob;
  "designJobs/queries/getGenerationInput": typeof designJobs_queries_getGenerationInput;
  "designJobs/validators/designJobView": typeof designJobs_validators_designJobView;
  "designJobs/workflow": typeof designJobs_workflow;
  "designJobs/workflowManager": typeof designJobs_workflowManager;
  "designs/functions/requireDesignOwner": typeof designs_functions_requireDesignOwner;
  "designs/mutations/deleteDesign": typeof designs_mutations_deleteDesign;
  "designs/queries/listCurrentUserDesigns": typeof designs_queries_listCurrentUserDesigns;
  "designs/validators/designListItem": typeof designs_validators_designListItem;
  "schema/designJobs": typeof schema_designJobs;
  "schema/designs": typeof schema_designs;
  "schema/products": typeof schema_products;
  "schema/shared": typeof schema_shared;
  "schema/users": typeof schema_users;
  "users/functions/getUserByTokenIdentifier": typeof users_functions_getUserByTokenIdentifier;
  "users/functions/requireCurrentUser": typeof users_functions_requireCurrentUser;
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

export declare const components: {
  workflow: import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflow">;
};
