import type { Meta, StoryObj } from "@storybook/react-vite";
import { MockupParityFrame } from "../shell/mockup-template";
import { HomepagePageSurface } from "./homepage-page-surface";

const meta = {
  title: "Parity/Homepage",
  component: HomepagePageSurface,
  decorators: [
    (Story) => (
      <MockupParityFrame>
        <Story />
      </MockupParityFrame>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HomepagePageSurface>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Loaded: Story = { args: { state: "loaded" } };
export const PartialData: Story = { args: { state: "partial" } };
export const ClusterError: Story = { args: { state: "clusterError" } };
export const ClusterWarning: Story = { args: { state: "clusterWarning" } };
export const NothingNeedsAttention: Story = { args: { state: "noAttention" } };
export const PlatformRestricted: Story = {
  args: { state: "platformRestricted" },
};
