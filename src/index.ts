import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

app.event("member_joined_channel", async ({ event, say }) => {
  if (event.channel === process.env.CHANNEL_ID) {
    await say(
      `<@${event.user}>  forcefully or not, u belong to blobscastle now. intro urself to sirblobthegreat & always say sir before his name`
    );
  }
});

(async () => {
  await app.start(process.env.PORT || 3000);
  app.logger.info("Your Slack bot is running!");
})();
