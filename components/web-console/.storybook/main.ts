import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../app/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y","@storybook/addon-comments"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
};

export default config;
