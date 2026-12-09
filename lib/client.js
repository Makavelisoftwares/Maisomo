import axios from "axios";

export const call = async (method, url, data) => (await axios({ method, url, data })).data;

export const errorMessage = (error) => error?.response?.data?.error ?? "Something went wrong. Please try again.";
