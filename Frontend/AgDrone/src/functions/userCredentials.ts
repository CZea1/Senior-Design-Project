import bcrypt from 'bcrypt';
import APIRequests from './APIRequests';

interface UserCredentials {
  username: string;
  password: string; // please hash this
}

interface UserRecord {
  [key: string]: UserCredentials;
}

const users: UserRecord = {};

async function registerUser(username: string, plainPassword: string) {
  const hashedPassword = await hashPassword(plainPassword);
  users[username] = { username, password: hashedPassword };

  APIRequests.SignUpUser(username, hashedPassword).then((response) => {
    console.log("User registered successfully:", response);
  }).catch((error) => {
    console.error("Error registering user:", error);
  });
}

async function hashPassword(plainPassword: string): Promise<string> {
  const salt = await bcrypt.genSalt(Number.MAX_VALUE);
  const hashedPassword = await bcrypt.hash(plainPassword, salt);
  return hashedPassword;
}

export { registerUser, hashPassword, users };