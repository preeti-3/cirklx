import { MongoClient } from "mongodb";
import { setServers } from "node:dns";
import { isIP } from "node:net";

const globalDb = globalThis as typeof globalThis & {
  cirklMongo?: MongoClient;
  cirklDnsServers?: string;
};
export function mongoClient() {
  if (!process.env.MONGODB_URI)
    throw new Error("Configure MONGODB_URI before using content management.");
  const configuredServers = process.env.MONGODB_DNS_SERVERS?.trim();
  if (configuredServers && globalDb.cirklDnsServers !== configuredServers) {
    const servers = configuredServers.split(",").map((server) => server.trim());
    if (!servers.length || servers.some((server) => !isIP(server))) {
      throw new Error(
        "MONGODB_DNS_SERVERS must contain comma-separated DNS server IP addresses.",
      );
    }
    // Optional process-local override for networks whose default resolver refuses SRV lookups.
    // This does not change Windows or router DNS settings.
    setServers(servers);
    globalDb.cirklDnsServers = configuredServers;
  }
  return (globalDb.cirklMongo ??= new MongoClient(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 8000,
  }));
}
export function database() {
  return mongoClient().db(process.env.MONGODB_DB || "cirklx");
}
