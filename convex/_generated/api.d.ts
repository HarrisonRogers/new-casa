/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as customStyles_actions_analyzeInspiration from "../customStyles/actions/analyzeInspiration.js";
import type * as customStyles_functions_requireStyleOwner from "../customStyles/functions/requireStyleOwner.js";
import type * as customStyles_functions_resolveStyleSnapshot from "../customStyles/functions/resolveStyleSnapshot.js";
import type * as customStyles_mutations_deleteStyle from "../customStyles/mutations/deleteStyle.js";
import type * as customStyles_mutations_saveStyle from "../customStyles/mutations/saveStyle.js";
import type * as customStyles_queries_getStyle from "../customStyles/queries/getStyle.js";
import type * as customStyles_queries_listStyles from "../customStyles/queries/listStyles.js";
import type * as designJobs_actions_generateDesign from "../designJobs/actions/generateDesign.js";
import type * as designJobs_actions_validateRoomPhoto from "../designJobs/actions/validateRoomPhoto.js";
import type * as designJobs_functions_buildDesignPrompt from "../designJobs/functions/buildDesignPrompt.js";
import type * as designJobs_functions_designAiConfiguration from "../designJobs/functions/designAiConfiguration.js";
import type * as designJobs_functions_exteriorDesignInstructions from "../designJobs/functions/exteriorDesignInstructions.js";
import type * as designJobs_functions_findActiveDesignJob from "../designJobs/functions/findActiveDesignJob.js";
import type * as designJobs_functions_formatBudget from "../designJobs/functions/formatBudget.js";
import type * as designJobs_functions_getConversationJobId from "../designJobs/functions/getConversationJobId.js";
import type * as designJobs_functions_getDesignJobChangeFlexibility from "../designJobs/functions/getDesignJobChangeFlexibility.js";
import type * as designJobs_functions_interiorDesignInstructions from "../designJobs/functions/interiorDesignInstructions.js";
import type * as designJobs_functions_prepareRefinement from "../designJobs/functions/prepareRefinement.js";
import type * as designJobs_functions_renderRoomImage from "../designJobs/functions/renderRoomImage.js";
import type * as designJobs_functions_roomPhotoValidation from "../designJobs/functions/roomPhotoValidation.js";
import type * as designJobs_functions_scheduleDesignGeneration from "../designJobs/functions/scheduleDesignGeneration.js";
import type * as designJobs_mutations_discardFailedDesignJob from "../designJobs/mutations/discardFailedDesignJob.js";
import type * as designJobs_mutations_expireDesignJob from "../designJobs/mutations/expireDesignJob.js";
import type * as designJobs_mutations_expireRefinement from "../designJobs/mutations/expireRefinement.js";
import type * as designJobs_mutations_finishDesignJob from "../designJobs/mutations/finishDesignJob.js";
import type * as designJobs_mutations_prepareDesignUpload from "../designJobs/mutations/prepareDesignUpload.js";
import type * as designJobs_mutations_retryDesignJob from "../designJobs/mutations/retryDesignJob.js";
import type * as designJobs_mutations_startDesignJob from "../designJobs/mutations/startDesignJob.js";
import type * as designJobs_mutations_startDesignRefinement from "../designJobs/mutations/startDesignRefinement.js";
import type * as designJobs_queries_getActiveDesignJob from "../designJobs/queries/getActiveDesignJob.js";
import type * as designJobs_queries_getDesignJob from "../designJobs/queries/getDesignJob.js";
import type * as designJobs_queries_getGenerationInput from "../designJobs/queries/getGenerationInput.js";
import type * as designJobs_queries_getLatestRefinement from "../designJobs/queries/getLatestRefinement.js";
import type * as designJobs_queries_resolveDesignChat from "../designJobs/queries/resolveDesignChat.js";
import type * as designJobs_validators_designJobView from "../designJobs/validators/designJobView.js";
import type * as designs_functions_deleteDesignFlythroughs from "../designs/functions/deleteDesignFlythroughs.js";
import type * as designs_functions_getDesignConversationId from "../designs/functions/getDesignConversationId.js";
import type * as designs_functions_requireDesignRoot from "../designs/functions/requireDesignRoot.js";
import type * as designs_functions_toDesignDetail from "../designs/functions/toDesignDetail.js";
import type * as designs_functions_toDesignListItem from "../designs/functions/toDesignListItem.js";
import type * as designs_mutations_deleteDesign from "../designs/mutations/deleteDesign.js";
import type * as designs_mutations_deleteDesignHistory from "../designs/mutations/deleteDesignHistory.js";
import type * as designs_mutations_markRefinementSeen from "../designs/mutations/markRefinementSeen.js";
import type * as designs_queries_getConversationDesign from "../designs/queries/getConversationDesign.js";
import type * as designs_queries_getCurrentUserDesign from "../designs/queries/getCurrentUserDesign.js";
import type * as designs_queries_listCurrentUserDesigns from "../designs/queries/listCurrentUserDesigns.js";
import type * as designs_queries_listDesignIterations from "../designs/queries/listDesignIterations.js";
import type * as designs_queries_listSidebarDesigns from "../designs/queries/listSidebarDesigns.js";
import type * as designs_validators_design from "../designs/validators/design.js";
import type * as generation_functions_consumeGenerationAllowance from "../generation/functions/consumeGenerationAllowance.js";
import type * as generation_functions_generationPolicy from "../generation/functions/generationPolicy.js";
import type * as generation_functions_requireGenerationEnabledForAction from "../generation/functions/requireGenerationEnabledForAction.js";
import type * as generation_mutations_authorizeImageAnalysis from "../generation/mutations/authorizeImageAnalysis.js";
import type * as generation_queries_isGenerationEnabled from "../generation/queries/isGenerationEnabled.js";
import type * as http from "../http.js";
import type * as lib_decodeJpegDataUrl from "../lib/decodeJpegDataUrl.js";
import type * as lib_imageFile from "../lib/imageFile.js";
import type * as lib_storeImage from "../lib/storeImage.js";
import type * as media_actions_resolvePrivateMedia from "../media/actions/resolvePrivateMedia.js";
import type * as media_functions_verifyMediaProxySecret from "../media/functions/verifyMediaProxySecret.js";
import type * as media_queries_resolvePrivateMedia from "../media/queries/resolvePrivateMedia.js";
import type * as roomFlythroughs_actions_generateFlythrough from "../roomFlythroughs/actions/generateFlythrough.js";
import type * as roomFlythroughs_actions_storeFlythroughVideo from "../roomFlythroughs/actions/storeFlythroughVideo.js";
import type * as roomFlythroughs_functions_buildFlythroughPrompt from "../roomFlythroughs/functions/buildFlythroughPrompt.js";
import type * as roomFlythroughs_functions_canRetryFlythroughSaving from "../roomFlythroughs/functions/canRetryFlythroughSaving.js";
import type * as roomFlythroughs_functions_downloadFlythroughVideo from "../roomFlythroughs/functions/downloadFlythroughVideo.js";
import type * as roomFlythroughs_functions_toFlythroughListItem from "../roomFlythroughs/functions/toFlythroughListItem.js";
import type * as roomFlythroughs_mutations_advanceFlythrough from "../roomFlythroughs/mutations/advanceFlythrough.js";
import type * as roomFlythroughs_mutations_finishFlythrough from "../roomFlythroughs/mutations/finishFlythrough.js";
import type * as roomFlythroughs_mutations_retrySavingFlythrough from "../roomFlythroughs/mutations/retrySavingFlythrough.js";
import type * as roomFlythroughs_mutations_saveFlythroughVideo from "../roomFlythroughs/mutations/saveFlythroughVideo.js";
import type * as roomFlythroughs_mutations_saveGatewayOperation from "../roomFlythroughs/mutations/saveGatewayOperation.js";
import type * as roomFlythroughs_mutations_startFlythrough from "../roomFlythroughs/mutations/startFlythrough.js";
import type * as roomFlythroughs_queries_getGenerationInput from "../roomFlythroughs/queries/getGenerationInput.js";
import type * as roomFlythroughs_queries_listCurrentUserFlythroughs from "../roomFlythroughs/queries/listCurrentUserFlythroughs.js";
import type * as roomFlythroughs_validators_roomFlythrough from "../roomFlythroughs/validators/roomFlythrough.js";
import type * as roomPhotoUploads_actions_preflightRoomPhotoUpload from "../roomPhotoUploads/actions/preflightRoomPhotoUpload.js";
import type * as roomPhotoUploads_actions_uploadRoomPhoto from "../roomPhotoUploads/actions/uploadRoomPhoto.js";
import type * as roomPhotoUploads_functions_deleteOwnedRoomPhoto from "../roomPhotoUploads/functions/deleteOwnedRoomPhoto.js";
import type * as roomPhotoUploads_functions_readRoomPhoto from "../roomPhotoUploads/functions/readRoomPhoto.js";
import type * as roomPhotoUploads_functions_uploadCorsHeaders from "../roomPhotoUploads/functions/uploadCorsHeaders.js";
import type * as roomPhotoUploads_mutations_recordUpload from "../roomPhotoUploads/mutations/recordUpload.js";
import type * as roomPhotoUploads_mutations_removeAbandonedUpload from "../roomPhotoUploads/mutations/removeAbandonedUpload.js";
import type * as schema_customStyles from "../schema/customStyles.js";
import type * as schema_designJobs from "../schema/designJobs.js";
import type * as schema_designs from "../schema/designs.js";
import type * as schema_roomFlythroughs from "../schema/roomFlythroughs.js";
import type * as schema_roomPhotoUploads from "../schema/roomPhotoUploads.js";
import type * as schema_shared from "../schema/shared.js";
import type * as schema_users from "../schema/users.js";
import type * as users_functions_getUserByTokenIdentifier from "../users/functions/getUserByTokenIdentifier.js";
import type * as users_functions_requireCurrentUser from "../users/functions/requireCurrentUser.js";
import type * as users_functions_requireUserIdentity from "../users/functions/requireUserIdentity.js";
import type * as users_functions_saveDesignPreferences from "../users/functions/saveDesignPreferences.js";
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
  "customStyles/actions/analyzeInspiration": typeof customStyles_actions_analyzeInspiration;
  "customStyles/functions/requireStyleOwner": typeof customStyles_functions_requireStyleOwner;
  "customStyles/functions/resolveStyleSnapshot": typeof customStyles_functions_resolveStyleSnapshot;
  "customStyles/mutations/deleteStyle": typeof customStyles_mutations_deleteStyle;
  "customStyles/mutations/saveStyle": typeof customStyles_mutations_saveStyle;
  "customStyles/queries/getStyle": typeof customStyles_queries_getStyle;
  "customStyles/queries/listStyles": typeof customStyles_queries_listStyles;
  "designJobs/actions/generateDesign": typeof designJobs_actions_generateDesign;
  "designJobs/actions/validateRoomPhoto": typeof designJobs_actions_validateRoomPhoto;
  "designJobs/functions/buildDesignPrompt": typeof designJobs_functions_buildDesignPrompt;
  "designJobs/functions/designAiConfiguration": typeof designJobs_functions_designAiConfiguration;
  "designJobs/functions/exteriorDesignInstructions": typeof designJobs_functions_exteriorDesignInstructions;
  "designJobs/functions/findActiveDesignJob": typeof designJobs_functions_findActiveDesignJob;
  "designJobs/functions/formatBudget": typeof designJobs_functions_formatBudget;
  "designJobs/functions/getConversationJobId": typeof designJobs_functions_getConversationJobId;
  "designJobs/functions/getDesignJobChangeFlexibility": typeof designJobs_functions_getDesignJobChangeFlexibility;
  "designJobs/functions/interiorDesignInstructions": typeof designJobs_functions_interiorDesignInstructions;
  "designJobs/functions/prepareRefinement": typeof designJobs_functions_prepareRefinement;
  "designJobs/functions/renderRoomImage": typeof designJobs_functions_renderRoomImage;
  "designJobs/functions/roomPhotoValidation": typeof designJobs_functions_roomPhotoValidation;
  "designJobs/functions/scheduleDesignGeneration": typeof designJobs_functions_scheduleDesignGeneration;
  "designJobs/mutations/discardFailedDesignJob": typeof designJobs_mutations_discardFailedDesignJob;
  "designJobs/mutations/expireDesignJob": typeof designJobs_mutations_expireDesignJob;
  "designJobs/mutations/expireRefinement": typeof designJobs_mutations_expireRefinement;
  "designJobs/mutations/finishDesignJob": typeof designJobs_mutations_finishDesignJob;
  "designJobs/mutations/prepareDesignUpload": typeof designJobs_mutations_prepareDesignUpload;
  "designJobs/mutations/retryDesignJob": typeof designJobs_mutations_retryDesignJob;
  "designJobs/mutations/startDesignJob": typeof designJobs_mutations_startDesignJob;
  "designJobs/mutations/startDesignRefinement": typeof designJobs_mutations_startDesignRefinement;
  "designJobs/queries/getActiveDesignJob": typeof designJobs_queries_getActiveDesignJob;
  "designJobs/queries/getDesignJob": typeof designJobs_queries_getDesignJob;
  "designJobs/queries/getGenerationInput": typeof designJobs_queries_getGenerationInput;
  "designJobs/queries/getLatestRefinement": typeof designJobs_queries_getLatestRefinement;
  "designJobs/queries/resolveDesignChat": typeof designJobs_queries_resolveDesignChat;
  "designJobs/validators/designJobView": typeof designJobs_validators_designJobView;
  "designs/functions/deleteDesignFlythroughs": typeof designs_functions_deleteDesignFlythroughs;
  "designs/functions/getDesignConversationId": typeof designs_functions_getDesignConversationId;
  "designs/functions/requireDesignRoot": typeof designs_functions_requireDesignRoot;
  "designs/functions/toDesignDetail": typeof designs_functions_toDesignDetail;
  "designs/functions/toDesignListItem": typeof designs_functions_toDesignListItem;
  "designs/mutations/deleteDesign": typeof designs_mutations_deleteDesign;
  "designs/mutations/deleteDesignHistory": typeof designs_mutations_deleteDesignHistory;
  "designs/mutations/markRefinementSeen": typeof designs_mutations_markRefinementSeen;
  "designs/queries/getConversationDesign": typeof designs_queries_getConversationDesign;
  "designs/queries/getCurrentUserDesign": typeof designs_queries_getCurrentUserDesign;
  "designs/queries/listCurrentUserDesigns": typeof designs_queries_listCurrentUserDesigns;
  "designs/queries/listDesignIterations": typeof designs_queries_listDesignIterations;
  "designs/queries/listSidebarDesigns": typeof designs_queries_listSidebarDesigns;
  "designs/validators/design": typeof designs_validators_design;
  "generation/functions/consumeGenerationAllowance": typeof generation_functions_consumeGenerationAllowance;
  "generation/functions/generationPolicy": typeof generation_functions_generationPolicy;
  "generation/functions/requireGenerationEnabledForAction": typeof generation_functions_requireGenerationEnabledForAction;
  "generation/mutations/authorizeImageAnalysis": typeof generation_mutations_authorizeImageAnalysis;
  "generation/queries/isGenerationEnabled": typeof generation_queries_isGenerationEnabled;
  http: typeof http;
  "lib/decodeJpegDataUrl": typeof lib_decodeJpegDataUrl;
  "lib/imageFile": typeof lib_imageFile;
  "lib/storeImage": typeof lib_storeImage;
  "media/actions/resolvePrivateMedia": typeof media_actions_resolvePrivateMedia;
  "media/functions/verifyMediaProxySecret": typeof media_functions_verifyMediaProxySecret;
  "media/queries/resolvePrivateMedia": typeof media_queries_resolvePrivateMedia;
  "roomFlythroughs/actions/generateFlythrough": typeof roomFlythroughs_actions_generateFlythrough;
  "roomFlythroughs/actions/storeFlythroughVideo": typeof roomFlythroughs_actions_storeFlythroughVideo;
  "roomFlythroughs/functions/buildFlythroughPrompt": typeof roomFlythroughs_functions_buildFlythroughPrompt;
  "roomFlythroughs/functions/canRetryFlythroughSaving": typeof roomFlythroughs_functions_canRetryFlythroughSaving;
  "roomFlythroughs/functions/downloadFlythroughVideo": typeof roomFlythroughs_functions_downloadFlythroughVideo;
  "roomFlythroughs/functions/toFlythroughListItem": typeof roomFlythroughs_functions_toFlythroughListItem;
  "roomFlythroughs/mutations/advanceFlythrough": typeof roomFlythroughs_mutations_advanceFlythrough;
  "roomFlythroughs/mutations/finishFlythrough": typeof roomFlythroughs_mutations_finishFlythrough;
  "roomFlythroughs/mutations/retrySavingFlythrough": typeof roomFlythroughs_mutations_retrySavingFlythrough;
  "roomFlythroughs/mutations/saveFlythroughVideo": typeof roomFlythroughs_mutations_saveFlythroughVideo;
  "roomFlythroughs/mutations/saveGatewayOperation": typeof roomFlythroughs_mutations_saveGatewayOperation;
  "roomFlythroughs/mutations/startFlythrough": typeof roomFlythroughs_mutations_startFlythrough;
  "roomFlythroughs/queries/getGenerationInput": typeof roomFlythroughs_queries_getGenerationInput;
  "roomFlythroughs/queries/listCurrentUserFlythroughs": typeof roomFlythroughs_queries_listCurrentUserFlythroughs;
  "roomFlythroughs/validators/roomFlythrough": typeof roomFlythroughs_validators_roomFlythrough;
  "roomPhotoUploads/actions/preflightRoomPhotoUpload": typeof roomPhotoUploads_actions_preflightRoomPhotoUpload;
  "roomPhotoUploads/actions/uploadRoomPhoto": typeof roomPhotoUploads_actions_uploadRoomPhoto;
  "roomPhotoUploads/functions/deleteOwnedRoomPhoto": typeof roomPhotoUploads_functions_deleteOwnedRoomPhoto;
  "roomPhotoUploads/functions/readRoomPhoto": typeof roomPhotoUploads_functions_readRoomPhoto;
  "roomPhotoUploads/functions/uploadCorsHeaders": typeof roomPhotoUploads_functions_uploadCorsHeaders;
  "roomPhotoUploads/mutations/recordUpload": typeof roomPhotoUploads_mutations_recordUpload;
  "roomPhotoUploads/mutations/removeAbandonedUpload": typeof roomPhotoUploads_mutations_removeAbandonedUpload;
  "schema/customStyles": typeof schema_customStyles;
  "schema/designJobs": typeof schema_designJobs;
  "schema/designs": typeof schema_designs;
  "schema/roomFlythroughs": typeof schema_roomFlythroughs;
  "schema/roomPhotoUploads": typeof schema_roomPhotoUploads;
  "schema/shared": typeof schema_shared;
  "schema/users": typeof schema_users;
  "users/functions/getUserByTokenIdentifier": typeof users_functions_getUserByTokenIdentifier;
  "users/functions/requireCurrentUser": typeof users_functions_requireCurrentUser;
  "users/functions/requireUserIdentity": typeof users_functions_requireUserIdentity;
  "users/functions/saveDesignPreferences": typeof users_functions_saveDesignPreferences;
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
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
