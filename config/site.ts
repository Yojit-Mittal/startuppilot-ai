import { APP_NAME, APP_DESCRIPTION, APP_URL } from "@/constants";

export const siteConfig = {
  name: APP_NAME,
  description: APP_DESCRIPTION,
  url: APP_URL,
  ogImage: `${APP_URL}/og.jpg`,
  links: {
    twitter: "https://twitter.com/startuppilot",
    github: "https://github.com/startuppilot",
  },
};

export type SiteConfig = typeof siteConfig;
