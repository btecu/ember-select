import EmberRouter from '@ember/routing/router';
import EmberApp from 'ember-strict-application-resolver';

class Router extends EmberRouter {
  location = 'history';
  rootURL = '/';
}

export class App extends EmberApp {
  modules = {
    './router': Router,
    ...import.meta.glob('./templates/**/*', { eager: true }),
  };
}

Router.map(function () {});
