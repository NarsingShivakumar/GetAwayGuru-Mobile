import {baseApi} from '../../../api/baseApi';
import {ROUTES} from '../../../config/routes';
import type {AuthResponse, LoginInput, RefreshInput, SignupInput} from '../types/auth.types';

export const authApi = baseApi.injectEndpoints({
  endpoints: build => ({
    login: build.mutation<AuthResponse, LoginInput>({
      query: body => ({url: ROUTES.login, method: 'POST', body}),
    }),
    /** Ends the server-side session. Its access and refresh tokens stop working immediately. */
    logout: build.mutation<void, RefreshInput>({
      query: body => ({url: ROUTES.logout, method: 'POST', body}),
    }),
    signup: build.mutation<{message: string}, SignupInput>({
      query: body => ({url: ROUTES.signup, method: 'POST', body}),
    }),
  }),
});

export const {useLoginMutation, useLogoutMutation, useSignupMutation} = authApi;
