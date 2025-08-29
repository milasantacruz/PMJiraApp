export const jiraConfig = {
  // URLs de OAuth
  oauth: {
    authorizeUrl: 'https://auth.atlassian.com/authorize',
    tokenUrl: 'https://auth.atlassian.com/oauth/token',
  },

  // Scopes necesarios
  scopes: [
    'read:jira-work',
    'write:jira-work',
    'read:jira-user',
    'manage:jira-project',
  ],

  // Parámetros de autorización
  authParams: {
    audience: 'api.atlassian.com',
    responseType: 'code',
    prompt: 'consent',
  },
};
