"use client";

import { primary } from "@/components/ActionForm";

export const SubmitButton = ({ children }: { children: React.ReactNode }) => <button className={primary}>{children}</button>;
