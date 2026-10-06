import type { Meta, StoryObj } from "@storybook/react-vite";
import { MockupParityFrame } from "../shell/mockup-template";
import { HomePageSurface } from "./home-page";

const meta = {
  title: "Parity/Home/Home page",
  component: HomePageSurface,
  decorators: [
    (Story) => (
      <MockupParityFrame>
        <Story />
      </MockupParityFrame>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof HomePageSurface>;
export default meta;
type Story = StoryObj<typeof meta>;
export const StandardUser: Story = { args: { state: "standard" } };
export const SystemAdministrator: Story = { args: { state: "admin" } };
export const CannotProvision: Story = { args: { state: "no-permission" } };
export const PartialHealthData: Story = { args: { state: "partial" } };
export const NothingNeedsAttention: Story = { args: { state: "clear" } };
export const ClusterNotRunning: Story = { args: { state: "cluster-down" } };
