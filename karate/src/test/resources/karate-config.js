function fn() {
  // Environment selection — pass via: mvn test -Dkarate.env=staging
  var env = karate.env;
  karate.log('karate.env =', env);

  if (!env) {
    env = 'dev';
  }

  var config = {
    env: env,
    apiBaseUrl: 'http://localhost:3000/api',
    authUser: 'testuser@example.com',
    authPass: 'TestPass123!',
    connectTimeout: 5000,
    readTimeout: 10000
  };

  // Environment overrides
  if (env === 'staging') {
    config.apiBaseUrl = 'https://staging-api.example.com/api';
  } else if (env === 'production') {
    config.apiBaseUrl = 'https://api.example.com/api';
    config.authUser = karate.properties['auth.user'];  // from CI secrets
    config.authPass = karate.properties['auth.pass'];
  }

  // Global headers applied to every request
  karate.configure('headers', { 'Content-Type': 'application/json' });
  karate.configure('connectTimeout', config.connectTimeout);
  karate.configure('readTimeout', config.readTimeout);

  // Retry config for flaky endpoints
  karate.configure('retry', { count: 3, interval: 2000 });

  return config;
}
