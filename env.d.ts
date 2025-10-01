declare module "bun" {
  interface Env {
    BOT_TOKEN: string;
    CLIENT_ID: string;
    GUILD_ID: string;
    CREATE_VC: string;
    VC_CATEGORY: string;
  }
}
