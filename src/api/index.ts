/** Shared API infrastructure. Endpoint hooks are exported from each feature (`features/<name>`), not from here. */
export {baseApi} from './baseApi';
export {API_TAGS, type ApiTag} from './apiTags';
export {getActiveBaseUrl} from './baseQuery';
export {errorMessage, isApiError, toApiError, type ApiError} from './apiError';
