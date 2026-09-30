import type { Meta, StoryObj } from "@storybook/react-vite";

import { HomePageMockup } from "./home-page";

const meta = {
  title: "Mockups/Home/Home page",
  component: HomePageMockup,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HomePageMockup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StandardUser: Story = { args: { state: "standard" } };
export const SystemAdministrator: Story = { args: { state: "admin" } };
export const CannotProvision: Story = { args: { state: "no-permission" } };
export const PartialHealthData: Story = { args: { state: "partial" } };
export const NothingNeedsAttention: Story = { args: { state: "clear" } };
export const ClusterNotRunning: Story = { args: { state: "cluster-down" } };
