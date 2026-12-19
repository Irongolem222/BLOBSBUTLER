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

app.message(/\bblob\b/i, async ({ message, say }) => {
  if (message.subtype === undefined && message.channel === process.env.CHANNEL_ID) {
    const text = message.text ?? "";
    if (/\bblob\s+suck/i.test(text)) {
      await say({
        text: ":ban:",
        thread_ts: message.ts,
      });

    } else {
      await say({
        text: ":marineblob:",
        thread_ts: message.ts,
      });
    }
  }
});


app.command("/blobsbutler", async ({ command, ack, respond, client }) => {
  await ack();

  if (command.user_id !== process.env.ADMIN_USER_ID) {
    await respond("Only the channel admin can use this command.");
    return;
  }

  if (command.channel_id !== process.env.CHANNEL_ID) {
    await respond("Run this command inside the configured channel.");
    return;
  }

  const [action, rawTarget] = command.text.trim().split(/\s+/);

  if (action?.toLowerCase() !== "ban" || !rawTarget) {
    await respond("Usage: `/blobsbutler ban @username`");
    return;
  }

  const match = rawTarget.match(/^<@([UW][A-Z0-9]+)(?:\|[^>]+)?>$/);
  if (!match) {
    await respond("Mention the user using autocomplete (for example, `@username`).");
    return;
  }

  const targetUserId = match[1];
  if (targetUserId === command.user_id) {
    await respond("You cannot remove yourself with this command.");
    return;
  }

  try {
    await client.conversations.kick({
      channel: command.channel_id,
      user: targetUserId,
    });
    await respond(`Removed <@${targetUserId}> from <#${command.channel_id}>.`);
  } catch (error) {
    const slackError =
      (error as { data?: { error?: string } })?.data?.error ?? "unknown_error";
    await respond(`Could not remove <@${targetUserId}> (Slack error: \`${slackError}\`).`);
  }
});

(async () => {
  await app.start(process.env.PORT || 3000);
  app.logger.info("Your Slack bot is running!");
})();
