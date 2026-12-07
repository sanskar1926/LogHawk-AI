import type { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from "axios";
import { GlobalErrorHandler } from "../../errors";

export const requestInterceptor = (config: InternalAxiosRequestConfig) => {
  // Authentication Placeholder
  // const token = localStorage.getItem("token");
  // if (token) {
  //   config.headers.Authorization = `Bearer ${token}`;
  // }
  
  return config;
};

export const requestErrorInterceptor = (error: AxiosError) => {
  return Promise.reject(error);
};

export const responseInterceptor = (response: AxiosResponse) => {
  return response;
};

export const responseErrorInterceptor = (error: AxiosError) => {
  GlobalErrorHandler.handle(error);

  // Retry Placeholder logic could go here or via axios-retry
  
  return Promise.reject(error);
};
