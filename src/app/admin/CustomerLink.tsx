"use client";

import { ActionForm, secondary } from "@/components/ActionForm";
import { makeResetLink } from "./actions";

export const CustomerLink = ({ id }: { id: string }) => (
  <ActionForm action={makeResetLink} className="flex flex-col items-start gap-2 break-all">
    <input type="hidden" name="id" value={id} />
    <button className={secondary}>Make password reset link</button>
  </ActionForm>
);
