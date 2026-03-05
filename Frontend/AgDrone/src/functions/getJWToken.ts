import { fetchAuthSession } from 'aws-amplify/auth';

async function currentSession() {
  try {
    const session = await fetchAuthSession();
    const accessToken = session.tokens?.idToken?.toString();
    return accessToken;
  } catch (err) {
    console.log(err);
  }
}

export default currentSession;