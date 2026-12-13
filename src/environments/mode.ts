import { environment } from './environment';

const { firebase, omdbApiKey } = environment;
export const demo = ![
  omdbApiKey,
  firebase.apiKey,
  firebase.authDomain,
  firebase.projectId,
  firebase.appId,
].every((value) => value.trim());
