import * as AmazonCognitoIdentity from 'amazon-cognito-identity-js';
import { fromCognitoIdentityPool } from '@aws-sdk/credential-providers';
// import { CognitoIdentityClient } from '@aws-sdk/client-cognito-identity';

// Authenticate against Cognito User Pool using the amazon-cognito-identity-js library,
// then exchange the ID token for AWS credentials via the v3 `fromCognitoIdentityPool` provider.
async function authenticateUser(username: string, password: string): Promise<any> {
	const authenticationDetails = new AmazonCognitoIdentity.AuthenticationDetails({
		Username: username,
		Password: password,
	});

	const poolData = {
		UserPoolId: 'us-east-2_TXL9A3S9b',
		ClientId: '3qk5sbuh97v9ok8429uqc52o58',
	};

	const userPool = new AmazonCognitoIdentity.CognitoUserPool(poolData);
	const cognitoUser = new AmazonCognitoIdentity.CognitoUser({ Username: username, Pool: userPool });

	return new Promise((resolve, reject) => {
		cognitoUser.authenticateUser(authenticationDetails, {
			onSuccess: async (result: any) => {
				const accessToken = result.getAccessToken().getJwtToken();

				// Replace with your region and identity pool id
				// const region = 'us-east-2';
				const identityPoolId = '...'; // your identity pool id here
				//const client = new CognitoIdentityClient({ region });

				try {
					const credsProvider = fromCognitoIdentityPool({
						identityPoolId,
						logins: {
							'cognito-idp.us-east-2.amazonaws.com/us-east-2_TXL9A3S9b': accessToken,
						},
					});

					const credentials = await credsProvider();
					resolve({ result, credentials });
				} catch (err) {
					reject(err);
				}
			},
			onFailure: (err: any) => {
				reject(err);
			},
		});
	});
}

async function signIn(name: string, pw: string): Promise<void> {
	try {
		await authenticateUser(name, pw);
	} catch (error) {
		return Promise.reject(error);
	}
}

export { signIn };