export function getMongoURI(
  username: string,
  password: string,
  host: string,
  port: string,
  databaseName: string,
): string {
  const encodedUsername = encodeURIComponent(username);
  const encodedPassword = encodeURIComponent(password);
  return `mongodb://${encodedUsername}:${encodedPassword}@${host}:${port}/${databaseName}?authSource=admin`;
}
