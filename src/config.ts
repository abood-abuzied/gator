import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

// ---- Public API ----

export function setUser(userName: string): void {
  const cfg = readConfig();
  cfg.currentUserName = userName;
  writeConfig(cfg);
}

export function readConfig(): Config {
  const filePath = getConfigFilePath();

  if (!fs.existsSync(filePath)) {
    throw new Error("Config file not found at ~/.gatorconfig.json");
  }

  const fileContents = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(fileContents);
  return validateConfig(parsed);
}

// ---- Internal Helpers ----

function getConfigFilePath(): string {
  return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void {
  const filePath = getConfigFilePath();

  // Convert camelCase -> snake_case for JSON
  const json = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };

  fs.writeFileSync(filePath, JSON.stringify(json, null, 2));
}

function validateConfig(rawConfig: any): Config {
  if (!rawConfig || typeof rawConfig !== "object") {
    throw new Error("Invalid config file format");
  }

  if (typeof rawConfig.db_url !== "string") {
    throw new Error("Config must include db_url string");
  }

  if (
    rawConfig.current_user_name &&
    typeof rawConfig.current_user_name !== "string"
  ) {
    throw new Error("current_user_name must be a string if provided");
  }

  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}