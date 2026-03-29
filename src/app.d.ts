/// <reference types="@sveltejs/kit" />

declare namespace App {
  interface Locals {
    userId?: string;
    email?: string;
    name?: string;
  }
  
  interface Error {
    message: string;
    status?: number;
  }
  
  interface PageState {}
}

export {};