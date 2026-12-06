import type { Meta, StoryObj } from "@storybook/react-vite";

import { PlatformServiceAccountsMockup } from "./platform-service-accounts";

const meta = {
  title: "Mockups/Platform service accounts/List",
  component: PlatformServiceAccountsMockup,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PlatformServiceAccountsMockup>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Collection states */
export const Default: Story = { args: { state: "loaded" } };
export const PlatformAdmin: Story = { args: { state: "admin" } };
export const Empty: Story = { args: { state: "empty" } };
export const FilteredEmpty: Story = { args: { state: "filtered-empty" } };
export const Loading: Story = { args: { state: "loading" } };
export const LoadError: Story = { args: { state: "error" } };
export const NoAccess: Story = { args: { state: "no-access" } };

/* Create flow */
export const Create: Story = { args: { modal: "create" } };
export const CreateValidationError: Story = {
  args: { modal: "create-invalid" },
};
export const CreateApiError: Story = { args: { modal: "create-error" } };
export const SecretAfterCreate: Story = { args: { modal: "secret" } };
export const LeaveWithoutSavingSecret: Story = {
  args: { modal: "secret-leave" },
};

/* Row actions */
export const Edit: Story = { args: { modal: "edit" } };
export const EditValidationError: Story = {
  args: { modal: "edit-invalid" },
};
export const RegenerateSecret: Story = { args: { modal: "regenerate" } };
export const RegeneratedSecret: Story = {
  args: { modal: "regenerate-secret" },
};
export const Disable: Story = { args: { modal: "disable" } };
export const Enabled: Story = { args: { toast: "enabled" } };
export const Delete: Story = { args: { modal: "delete" } };
export const DeleteWithGatewayAccess: Story = {
  args: { modal: "delete-warning" },
};
export const DeleteBlocked: Story = { args: { modal: "delete-blocked" } };
export const Deleted: Story = { args: { toast: "deleted" } };
