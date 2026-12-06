import type { Meta, StoryObj } from "@storybook/react-vite";

import { PlatformServiceAccountDetailMockup } from "./platform-service-account-detail";

const meta = {
  title: "Mockups/Platform service accounts/Detail",
  component: PlatformServiceAccountDetailMockup,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PlatformServiceAccountDetailMockup>;

export default meta;
type Story = StoryObj<typeof meta>;

/* Tabs */
export const Details: Story = { args: { tab: "details" } };
export const Owners: Story = { args: { tab: "owners" } };
export const Gateways: Story = { args: { tab: "gateways" } };

/* Owners */
export const LastOwner: Story = {
  args: { state: "last-owner", tab: "owners" },
};
export const AddOwner: Story = { args: { modal: "add-owner", tab: "owners" } };
export const RemoveOwner: Story = {
  args: { modal: "remove-owner", tab: "owners" },
};

/* Gateways */
export const GatewaysEmpty: Story = {
  args: { state: "gateways-empty", tab: "gateways" },
};

/* Account status */
export const Disabled: Story = { args: { state: "disabled" } };
export const Provisioning: Story = { args: { state: "provisioning" } };
export const ApplyingChange: Story = { args: { state: "applying-change" } };

/* Page states */
export const Loading: Story = { args: { state: "loading" } };
export const NotFound: Story = { args: { state: "not-found" } };

/* Actions from the detail page */
export const DeleteBlocked: Story = { args: { modal: "delete-blocked" } };
